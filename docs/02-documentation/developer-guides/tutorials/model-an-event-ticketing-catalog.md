---
description: Model an event ticketing catalog in Squidex with references, arrays, field rules and schema scripts, then query it with GraphQL.
---

# Model an Event Ticketing Catalog

This guide models the content side of a ticketing website: venues, performers and events, each event with its own list of ticket types. The goal is a model that editors can work with in the Squidex editor and that a website can read in a single request.

The guide also covers four things you are likely to hit when you try this yourself:

* Field rules show and hide fields in the editor, but the API does not apply them.
* A field pattern has to match the whole value, not just a part of it.
* The `mustBePublished` setting on a references field does not reject drafts on its own.
* Deleting a venue that an event points to is allowed unless you ask Squidex to check first.

Every step below was run on Squidex Cloud with the Free plan, against a new app, using Node.js 24. The outputs are copied from those runs.

## Prerequisites

* A Squidex Cloud account. The Free plan is enough: it allows 20,000 API calls per month, and this whole guide uses only a few dozen.
* Node.js 20.12 or later. The scripts use the built-in `fetch` and `process.loadEnvFile`, so there is nothing to install.
* Basic knowledge of schemas and content in Squidex. If you are new to them, read [Schemas](../../concepts/schemas/README.md) and [Content](../../concepts/content/README.md) first.

:::info

The examples use `https://cloud.squidex.io`. If you host Squidex yourself, put your own URL in the `.env` file instead.

:::

## Decide What Belongs in Squidex

Before you create a single field, decide which data is content and which data is transactional. A ticketing system has both, and only one of them belongs in a CMS.

| Data | Where it lives | Why |
| --- | --- | --- |
| Venues, performers, event descriptions, ticket types and prices | Squidex | Editors write and review it, it changes a few times a day at most, and the website reads it constantly. |
| Orders, payments, seat holds and the number of tickets left | Your ticketing or payment system | It changes on every purchase, needs transactions, and must never be edited by hand in a content editor. |

The `allocation` field you will see on ticket types is the number of tickets you plan to sell for that tier. It is a content decision made by the organizer. The number of tickets *left* is calculated by your order system and should not be written back to Squidex on every sale. Besides the data integrity problem, each write is an API call, and API calls are what your plan is measured in.

Keep the Squidex content ID of the event and the ticket type name in your order records. That is enough to link an order to the content it was sold from.

## Step 1: Create the App and Get API Credentials

Log in to [Squidex Cloud](https://cloud.squidex.io), click **New App**, enter a name and click **Create**. App names are global on Squidex Cloud, so add something unique to the name, such as your initials. This guide uses `ticketing-guide-jg`.

![Creating the app](/assets/event-ticketing-catalog/01-create-app.png)

Every new app comes with a client called `default` that has the **Owner** role. You will use it to create the schemas and the sample content. Open **Settings** > **Clients** and copy the **Client Id** and **Client Secret** of that client.

Create a folder for the scripts and add a `.env` file to it:

```bash
SQUIDEX_URL=https://cloud.squidex.io
SQUIDEX_APP=ticketing-guide-jg
SQUIDEX_CLIENT_ID=ticketing-guide-jg:default
SQUIDEX_CLIENT_SECRET=paste-the-secret-here
```

:::caution

The Owner client can change and delete everything in the app. Use it for setup scripts only. Step 8 creates a separate read-only client for the website.

:::

The next file is a small helper that gets an access token with the client credentials flow and sends requests to the API. All other scripts import it. Save it as `squidex.mjs`:

```javascript
// Minimal helper around the Squidex REST API (Node.js 20.12+, no dependencies).
process.loadEnvFile(new URL('./.env', import.meta.url));

const { SQUIDEX_URL, SQUIDEX_APP, SQUIDEX_CLIENT_ID, SQUIDEX_CLIENT_SECRET } = process.env;
export const app = SQUIDEX_APP;

let token;
export async function getToken(clientId = SQUIDEX_CLIENT_ID, clientSecret = SQUIDEX_CLIENT_SECRET) {
  const res = await fetch(`${SQUIDEX_URL}/identity-server/connect/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
      scope: 'squidex-api',
    }),
  });
  if (!res.ok) throw new Error(`Token request failed: ${res.status}`);
  return (await res.json()).access_token;
}

export async function api(method, path, body, accessToken) {
  token ??= await getToken();
  const res = await fetch(`${SQUIDEX_URL}/api${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken ?? token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const err = new Error(`${method} ${path} -> ${res.status}`);
    err.status = res.status;
    err.details = json;
    throw err;
  }
  return json;
}
```

When a request fails, the helper keeps the response body in `err.details`. Squidex returns the validation messages there, which you will need in Step 7.

## Step 2: Choose a Field Type for Each Relationship

The modelling decisions are in this step. The JSON comes later.

An event is related to three other things, and each relationship gets a different field type:

* **Venue: a References field.** A venue exists before the event and is used by many events. When the venue changes its address, every event should show the new address without anyone editing the events. That is what references are for: the event stores only the ID of the venue. The field allows one item at most.
* **Performers: a References field.** Same reasoning. A performer plays many events, and the website will probably have a page per performer that lists them.
* **Ticket types: an Array field.** "General admission, 25,000 ARS, 400 tickets" makes no sense outside its event, nobody reuses it, and it should be copied and deleted together with the event. An Array field keeps these items inside the event, and editors manage them on the same screen.

Why not a Components field for the ticket types? Components are useful when the items can have different shapes, for example a page made of text blocks, galleries and quotes. All ticket types have the same four fields, and an Array field with nested fields describes that directly. If you later need different kinds of tiers, such as a seated tier with a section and row, that is the moment to switch to components.

The online/in-person choice is a single String field with two allowed values. An online event has a stream URL and no venue. An in-person event has a venue and no stream URL. Step 4 and Step 5 make the editor and the API follow that rule.

## Step 3: Create the Schemas

The three schemas are defined as plain objects in `schemas.mjs`. The `events` schema needs the IDs of the other two schemas for its references fields, so it is a function:

```javascript
// Schema definitions for the ticketing catalog. Order matters:
// "events" references "venues" and "performers", so those are created first.
const field = (name, properties, extra = {}) => ({
  name,
  partitioning: 'invariant',
  properties,
  ...extra,
});

export const venues = {
  name: 'venues',
  isPublished: true,
  fields: [
    field('name', { fieldType: 'String', isRequired: true, maxLength: 100 }),
    field('city', { fieldType: 'String', isRequired: true }),
    field('address', { fieldType: 'String', editor: 'TextArea' }),
    field('capacity', { fieldType: 'Number', isRequired: true, minValue: 1 }),
    field('location', { fieldType: 'Geolocation' }),
  ],
  fieldsInReferences: ['data.name', 'data.city'],
  fieldsInLists: ['data.name', 'data.city', 'data.capacity'],
};

export const performers = {
  name: 'performers',
  isPublished: true,
  fields: [
    field('name', { fieldType: 'String', isRequired: true }),
    field('genre', {
      fieldType: 'String',
      editor: 'Dropdown',
      allowedValues: ['Rock', 'Jazz', 'Tango', 'Electronic', 'Folk'],
    }),
    field('bio', { fieldType: 'String', editor: 'TextArea' }),
  ],
  fieldsInReferences: ['data.name'],
  fieldsInLists: ['data.name', 'data.genre'],
};

const formatScript = `
var data = ctx.data;
var format = data.format && data.format.iv;
var venues = data.venue && data.venue.iv;
var streamUrl = data.streamUrl && data.streamUrl.iv;

if (format === 'in-person' && (!venues || venues.length === 0)) {
  reject('An in-person event needs a venue.');
} else if (format === 'online' && !streamUrl) {
  reject('An online event needs a stream URL.');
}
`;

export const events = (venuesId, performersId) => ({
  name: 'events',
  isPublished: true,
  fields: [
    field('title', { fieldType: 'String', isRequired: true }),
    field('slug', {
      fieldType: 'String',
      isRequired: true,
      isUnique: true,
      pattern: '^[a-z0-9]+(-[a-z0-9]+)*$',
      patternMessage: 'Use lowercase letters, numbers and single dashes.',
    }),
    field('format', {
      fieldType: 'String',
      isRequired: true,
      editor: 'Radio',
      allowedValues: ['in-person', 'online'],
      defaultValue: 'in-person',
    }),
    field('startsAt', { fieldType: 'DateTime', isRequired: true, editor: 'DateTime' }),
    field('venue', {
      fieldType: 'References',
      schemaIds: [venuesId],
      maxItems: 1,
      editor: 'Dropdown',
    }),
    field('streamUrl', {
      fieldType: 'String',
      pattern: 'https://.+',
      patternMessage: 'Use a full https:// URL.',
    }),
    field('performers', {
      fieldType: 'References',
      schemaIds: [performersId],
      isRequired: true,
      mustBePublished: true,
      allowDuplicates: false,
    }),
    field(
      'ticketTypes',
      { fieldType: 'Array', isRequired: true, minItems: 1, uniqueFields: ['name'] },
      {
        nested: [
          { name: 'name', properties: { fieldType: 'String', isRequired: true } },
          { name: 'price', properties: { fieldType: 'Number', isRequired: true, minValue: 0 } },
          {
            name: 'currency',
            properties: {
              fieldType: 'String',
              isRequired: true,
              editor: 'Dropdown',
              allowedValues: ['ARS', 'USD', 'EUR'],
            },
          },
          { name: 'allocation', properties: { fieldType: 'Number', minValue: 1 } },
        ],
      },
    ),
  ],
  fieldRules: [
    { action: 'Hide', field: 'venue', condition: "data.format.iv === 'online'" },
    { action: 'Require', field: 'venue', condition: "data.format.iv === 'in-person'" },
    { action: 'Hide', field: 'streamUrl', condition: "data.format.iv === 'in-person'" },
    { action: 'Require', field: 'streamUrl', condition: "data.format.iv === 'online'" },
  ],
  // Field rules only run in the editor UI. This script enforces the same
  // conditions for every write, including API clients.
  scripts: {
    create: formatScript,
    update: formatScript,
  },
  fieldsInLists: ['data.title', 'data.startsAt', 'data.format', 'data.venue'],
  fieldsInReferences: ['data.title'],
});
```

A few settings in this file are worth a closer look:

* `slug` combines `isUnique` with a `pattern`. Squidex checks the uniqueness on the server, so two events cannot get the same URL, no matter which client writes them.
* `venue` uses `maxItems: 1`. There is no separate "single reference" field type in Squidex, so a references field with a maximum of one item is the way to model it.
* `ticketTypes` uses `uniqueFields: ['name']`, which rejects two tiers with the same name inside one event.
* `fieldsInReferences` decides what an editor sees when an event points to a venue. Without it, the editor shows only IDs.
* `performers` is required and uses `mustBePublished: true`. Step 7 shows what that combination does, because it is not what the name suggests.

:::info

A pattern must match the whole value. Squidex wraps your pattern in `^` and `$` before it checks the value. The first version of this schema used `^https://` for the stream URL, and every valid URL failed with `streamUrl.iv: Must follow the pattern.` The working pattern is `https://.+`.

:::

The script `01-create-schemas.mjs` creates the schemas in the right order and skips the ones that already exist:

```javascript
import { api, app } from './squidex.mjs';
import { venues, performers, events } from './schemas.mjs';

const existing = await api('GET', `/apps/${app}/schemas`);
const byName = Object.fromEntries(existing.items.map((s) => [s.name, s]));

async function ensure(definition) {
  if (byName[definition.name]) {
    console.log(`= ${definition.name} already exists (${byName[definition.name].id})`);
    return byName[definition.name].id;
  }
  const created = await api('POST', `/apps/${app}/schemas`, definition);
  console.log(`+ created ${created.name} (${created.id}) with ${created.fields.length} fields`);
  return created.id;
}

const venuesId = await ensure(venues);
const performersId = await ensure(performers);
await ensure(events(venuesId, performersId));
```

Run it:

```bash
node 01-create-schemas.mjs
```

```text
+ created venues (b2e14b31-73fa-456e-bad9-b57487083766) with 5 fields
+ created performers (ba296ab1-0c00-4fd8-8afa-8be6da62a442) with 3 fields
+ created events (f0916d12-6d7b-4bdf-8be1-fabd271e5a68) with 8 fields
```

Open **Schemas** > **events** to check the result. The ticket type fields are shown as nested fields under `ticketTypes`.

![The events schema](/assets/event-ticketing-catalog/02-events-schema-fields.png)

## Step 4: Show Only the Fields That Apply

The `fieldRules` section of the schema adds four rules. You can see them in the schema under the **More** tab, in the **Field Rules** section:

![Field rules of the events schema](/assets/event-ticketing-catalog/03-field-rules.png)

Each rule has an action (`Disable`, `Hide` or `Require`), a field, and a JavaScript condition that is evaluated against the content data. Here the venue is hidden and the stream URL is required for online events, and the other way round for in-person events. For more examples, see [Field Rules](../../concepts/schemas/field-rules.md).

Open **Content** > **events** and click **New**. With **in-person** selected, the editor shows the venue and hides the stream URL:

![Editor for an in-person event](/assets/event-ticketing-catalog/05-editor-in-person.png)

Select **online**, and the venue disappears while the stream URL appears:

![Editor for an online event](/assets/event-ticketing-catalog/06-editor-online.png)

The `Require` rule also works in the editor. An in-person event with every other field filled in, but no venue, cannot be saved:

![The editor rejects an in-person event without a venue](/assets/event-ticketing-catalog/07-ui-require-venue.png)

## Step 5: Apply the Same Rules to API Writes

Field rules are evaluated by the editor in the browser, not by the API. I tested this before adding the script below: I sent an in-person event without a venue and an online event without a stream URL to the Content API, and Squidex accepted and published both:

```text
ACCEPTED  in-person event without venue -> 31c8d6cd-b738-4977-89bc-f3cd1c511885
ACCEPTED  online event without streamUrl -> 488cae80-78fb-46ee-90a9-adc25597d4f9
```

For a ticketing site, that matters. Events are often imported from a promoter's spreadsheet or synced from another system, and those writes never go through the editor.

To enforce a rule for every write, use a schema script. The `events` schema in Step 3 already includes one, assigned to both the **Create** and **Update** scripts:

```javascript
var data = ctx.data;
var format = data.format && data.format.iv;
var venues = data.venue && data.venue.iv;
var streamUrl = data.streamUrl && data.streamUrl.iv;

if (format === 'in-person' && (!venues || venues.length === 0)) {
  reject('An in-person event needs a venue.');
} else if (format === 'online' && !streamUrl) {
  reject('An online event needs a stream URL.');
}
```

`reject()` stops the operation, and the message is returned to the client as a validation error, as you will see in Step 7. You can see and change the script in the schema under **Scripts** > **Create**:

![The create script of the events schema](/assets/event-ticketing-catalog/04-create-script.png)

Keep both: the field rules give editors a clean form, and the script protects the data from everything else. For other things scripts can do, see [Scripting](../scripting/README.md).

## Step 6: Add Sample Content

`02-seed-content.mjs` creates two venues, three performers and three events, one of them online. The `iv` helper wraps every value in the `iv` key that Squidex uses for fields that are not localized. The `publish=true` query parameter publishes each item in the same request. Like the schema script, it can run more than once and skips items that already exist.

```javascript
import { api, app } from './squidex.mjs';

const iv = (data) =>
  Object.fromEntries(Object.entries(data).map(([key, value]) => [key, { iv: value }]));

async function upsert(schema, keyField, data) {
  const filter = encodeURIComponent(`data/${keyField}/iv eq '${data[keyField]}'`);
  const found = await api('GET', `/content/${app}/${schema}?$filter=${filter}`);
  if (found.items.length > 0) {
    console.log(`= ${schema}: ${data[keyField]} (${found.items[0].id})`);
    return found.items[0].id;
  }
  const created = await api('POST', `/content/${app}/${schema}?publish=true`, iv(data));
  console.log(`+ ${schema}: ${data[keyField]} (${created.id}, ${created.status})`);
  return created.id;
}

const riachuelo = await upsert('venues', 'name', {
  name: 'Sala Riachuelo',
  city: 'Buenos Aires',
  address: 'Av. Pedro de Mendoza 1800',
  capacity: 450,
  location: { latitude: -34.6345, longitude: -58.3631 },
});
const parque = await upsert('venues', 'name', {
  name: 'Teatro del Parque',
  city: 'Rosario',
  capacity: 1200,
});

const trio = await upsert('performers', 'name', { name: 'Trío Bandoneón Sur', genre: 'Tango' });
const kites = await upsert('performers', 'name', { name: 'Paper Kites Collective', genre: 'Folk' });
const pulse = await upsert('performers', 'name', { name: 'Pulse Unit', genre: 'Electronic' });

await upsert('events', 'slug', {
  title: 'Tango Night at the Riverside',
  slug: 'tango-night-riverside-2027',
  format: 'in-person',
  startsAt: '2027-03-12T23:00:00Z',
  venue: [riachuelo],
  performers: [trio],
  ticketTypes: [
    { name: 'General admission', price: 25000, currency: 'ARS', allocation: 400 },
    { name: 'Front row', price: 60000, currency: 'ARS', allocation: 50 },
  ],
});
await upsert('events', 'slug', {
  title: 'Folk and Electronics Double Bill',
  slug: 'folk-electronics-double-bill',
  format: 'in-person',
  startsAt: '2027-04-02T22:30:00Z',
  venue: [parque],
  performers: [kites, pulse],
  ticketTypes: [{ name: 'General admission', price: 18000, currency: 'ARS', allocation: 1200 }],
});
await upsert('events', 'slug', {
  title: 'Pulse Unit Live Stream',
  slug: 'pulse-unit-live-stream',
  format: 'online',
  startsAt: '2027-02-20T01:00:00Z',
  streamUrl: 'https://stream.example.com/pulse-unit',
  performers: [pulse],
  ticketTypes: [{ name: 'Stream pass', price: 8, currency: 'USD' }],
});
```

```bash
node 02-seed-content.mjs
```

```text
+ venues: Sala Riachuelo (bc5d3e7d-ed69-48bd-96c4-8b95b7c4a69d, Published)
+ venues: Teatro del Parque (c39511b5-2d65-4242-aad5-d2dd6ec7d3fb, Published)
+ performers: Trío Bandoneón Sur (a13994cf-503a-4f2d-a57d-491c952358ad, Published)
+ performers: Paper Kites Collective (0a571b74-1ffa-4ee5-bb4f-f729f32cc809, Published)
+ performers: Pulse Unit (820d6c72-2050-4562-8ad2-3d0be607b249, Published)
+ events: tango-night-riverside-2027 (51d4d70b-183a-4804-9241-5f54381dbbd6, Published)
+ events: folk-electronics-double-bill (515d5fd5-b28d-4eec-96db-5e0ebec26806, Published)
+ events: pulse-unit-live-stream (7a369fae-d93b-4813-9123-a2318cf6ebf9, Published)
```

The event list in the editor shows the fields from `fieldsInLists`:

![The events list](/assets/event-ticketing-catalog/10-events-list.png)

## Step 7: Check What the API Enforces

A model is only as good as the data it rejects. `03-validation-checks.mjs` sends deliberately broken events and prints whether Squidex accepted or rejected each one. It deletes everything it manages to create at the end.

```javascript
// Sends deliberately broken content to see which rules the API enforces.
import { api, app } from './squidex.mjs';

const iv = (data) =>
  Object.fromEntries(Object.entries(data).map(([key, value]) => [key, { iv: value }]));
const one = async (schema, filter) =>
  (await api('GET', `/content/${app}/${schema}?$filter=${encodeURIComponent(filter)}`)).items[0];

const venue = await one('venues', "data/name/iv eq 'Sala Riachuelo'");
const performer = await one('performers', "data/name/iv eq 'Pulse Unit'");

const base = {
  title: 'Validation probe',
  slug: 'validation-probe',
  format: 'in-person',
  startsAt: '2027-05-01T20:00:00Z',
  venue: [venue.id],
  performers: [performer.id],
  ticketTypes: [{ name: 'General admission', price: 10, currency: 'USD' }],
};

async function probe(label, data, query = '?publish=true') {
  try {
    const created = await api('POST', `/content/${app}/events${query}`, iv(data));
    console.log(`ACCEPTED  ${label} -> ${created.id}`);
    return created;
  } catch (e) {
    console.log(`REJECTED  ${label} -> ${e.status}: ${e.details?.details?.join(' | ')}`);
  }
}

await probe('duplicate slug', { ...base, slug: 'tango-night-riverside-2027' });
await probe('slug with spaces', { ...base, slug: 'Tango Night' });
await probe('performer used as venue', { ...base, venue: [performer.id] });
await probe('two venues', { ...base, venue: [venue.id, venue.id] });
await probe('no ticket types', { ...base, ticketTypes: [] });
await probe('duplicate ticket type name', {
  ...base,
  ticketTypes: [
    { name: 'VIP', price: 10, currency: 'USD' },
    { name: 'VIP', price: 20, currency: 'USD' },
  ],
});
await probe('negative price', { ...base, ticketTypes: [{ name: 'GA', price: -1, currency: 'USD' }] });

// Field rules: an in-person event without a venue, an online event without a stream URL.
const noVenue = await probe('in-person event without venue', { ...base, venue: [] });
const { venue: _v, ...online } = base;
const noStream = await probe('online event without streamUrl', { ...online, slug: 'probe-online', format: 'online' });

// mustBePublished: the only performer is still a draft.
const draft = await api('POST', `/content/${app}/performers`, iv({ name: 'Unannounced Guest' }));
console.log(`(draft performer ${draft.id} status=${draft.status})`);
const draftRef = await probe('only performer is a draft', { ...base, slug: 'probe-draft', performers: [draft.id] });
const mixedRef = await probe('published + draft performer', {
  ...base,
  slug: 'probe-mixed',
  performers: [performer.id, draft.id],
});

// The update script runs too: switch an existing event to online without a stream URL.
const tango = await one('events', "data/slug/iv eq 'tango-night-riverside-2027'");
try {
  await api('PUT', `/content/${app}/events/${tango.id}`, { ...tango.data, format: { iv: 'online' } });
  console.log('ACCEPTED  update to online without streamUrl');
} catch (e) {
  console.log(`REJECTED  update to online without streamUrl -> ${e.status}: ${e.details?.details?.join(' | ')}`);
}

// Referential integrity on delete.
try {
  await api('DELETE', `/content/${app}/venues/${venue.id}?checkReferrers=true`);
  console.log('ACCEPTED  delete referenced venue with checkReferrers=true');
} catch (e) {
  console.log(`REJECTED  delete referenced venue with checkReferrers=true -> ${e.status}: ${e.details?.message}`);
}

// Clean up whatever the probes created.
for (const item of [noVenue, noStream, draftRef, mixedRef].filter(Boolean)) {
  await api('DELETE', `/content/${app}/events/${item.id}`);
}
await api('DELETE', `/content/${app}/performers/${draft.id}`);
console.log('cleanup done');
```

```bash
node 03-validation-checks.mjs
```

```text
REJECTED  duplicate slug -> 400: slug.iv: Another content with the same value exists.
REJECTED  slug with spaces -> 400: slug.iv: Use lowercase letters, numbers and single dashes.
REJECTED  performer used as venue -> 400: venue.iv[1]: Reference '820d6c72-2050-4562-8ad2-3d0be607b249' has invalid schema.
REJECTED  two venues -> 400: venue.iv: Must not contain duplicate values. | venue.iv: Must not have more than 1 item(s).
REJECTED  no ticket types -> 400: ticketTypes.iv: Field is required.
REJECTED  duplicate ticket type name -> 400: ticketTypes.iv: Must not contain items with duplicate 'name' fields.
REJECTED  negative price -> 400: ticketTypes.iv[1].price: Must be greater or equal to 0.
REJECTED  in-person event without venue -> 400: An in-person event needs a venue.
REJECTED  online event without streamUrl -> 400: An online event needs a stream URL.
(draft performer 56d13c30-be47-4200-a992-9e1ee09b4081 status=Draft)
REJECTED  only performer is a draft -> 400: performers.iv: Field is required.
ACCEPTED  published + draft performer -> b14d3650-71f4-44cf-82a2-de62c1d3116f
REJECTED  update to online without streamUrl -> 400: An online event needs a stream URL.
REJECTED  delete referenced venue with checkReferrers=true -> 400: Content is referenced by another content and cannot be deleted or unpublished.
cleanup done
```

Most results are what you would expect. Three of them need some explanation.

**The script runs on updates too.** Switching an existing in-person event to online without adding a stream URL is rejected, because the same code is assigned to the **Update** script.

**`mustBePublished` filters, it does not reject.** An event whose only performer is a draft is rejected, but the message is `Field is required`, not a message about the draft. An event with one published and one draft performer is accepted. The setting tells Squidex to ignore unpublished references when it counts the items for `isRequired`, `minItems` and `maxItems`. It only protects you in combination with one of those settings. That is why `performers` is required in this model: an event cannot be published with announced performers who are still drafts.

**Deleting a referenced venue is allowed unless you check.** With `checkReferrers=true`, the delete fails because an event still points to the venue. Without that parameter, the delete succeeds. I tried it on a separate test app, deleting the venue of the double bill event without the parameter:

```text
deleted venue without checkReferrers: f0299e2d-58da-4114-941d-99c097c2c809
REST raw venue field: {"iv":[]}
GraphQL venue: {"title":"Folk and Electronics Double Bill","venue":[]}
```

There is no error and no broken ID, but the in-person event now has no venue, which is exactly the state the script was written to prevent. Any tool or integration that deletes content through the API should send `checkReferrers=true`.

## Step 8: Read the Catalog with a Read-Only Client

The website only reads content, so it should not use the Owner client. `04-create-reader-client.mjs` creates a client called `website` with the **Reader** role and appends its secret to `.env`. You can also do this in **Settings** > **Clients**.

```javascript
// Creates a read-only client for the website and stores its secret in .env.
import { appendFileSync } from 'node:fs';
import { api, app } from './squidex.mjs';

const clients = await api('GET', `/apps/${app}/clients`);
if (clients.items.some((c) => c.id === 'website')) {
  console.log('= client "website" already exists');
} else {
  const created = await api('POST', `/apps/${app}/clients`, { id: 'website' });
  const website = created.items.find((c) => c.id === 'website');
  await api('PUT', `/apps/${app}/clients/website`, { role: 'Reader' });
  appendFileSync(new URL('./.env', import.meta.url), `WEBSITE_CLIENT_SECRET=${website.secret}\n`);
  console.log(`+ client "${app}:website" created with role Reader (secret saved to .env)`);
}

const after = await api('GET', `/apps/${app}/clients`);
console.log(after.items.map((c) => `${c.id}: ${c.role}`).join('\n'));
```

```bash
node 04-create-reader-client.mjs
```

```text
+ client "ticketing-guide-jg:website" created with role Reader (secret saved to .env)
default: Owner
website: Reader
```

![The clients of the app](/assets/event-ticketing-catalog/09-clients.png)

`05-query-as-website.mjs` reads the catalog with that client. The first query loads upcoming events with their venue, performers and ticket types in one request. References are resolved by GraphQL, so the website does not need a second request per venue. The second query goes the other way: for every venue it lists the events that point to it, using the `referencing<Schema>Contents` field that Squidex adds to the GraphQL schema for each schema. The script also shows the same filters over REST and checks that the client cannot write.

```javascript
// Reads the catalog the way a website would: with the read-only "website" client.
import { api, app, getToken } from './squidex.mjs';

const token = await getToken(`${app}:website`, process.env.WEBSITE_CLIENT_SECRET);

async function graphql(query, variables = {}) {
  const res = await api('POST', `/content/${app}/graphql`, { query, variables }, token);
  if (res.errors) throw new Error(JSON.stringify(res.errors));
  return res.data;
}

// 1. Upcoming events with venue, performers and ticket types in one request.
const upcoming = await graphql(
  `query Upcoming($filter: String!) {
    queryEventsContents(filter: $filter, orderby: "data/startsAt/iv asc") {
      id
      flatData {
        title
        slug
        format
        startsAt
        streamUrl
        venue { flatData { name city } }
        performers { flatData { name genre } }
        ticketTypes { name price currency }
      }
    }
  }`,
  { filter: 'data/startsAt/iv gt 2027-03-01T00:00:00Z' },
);
console.log('--- events after 2027-03-01');
console.log(JSON.stringify(upcoming, null, 2));

// 2. The other direction: which events point at each venue?
const venues = await graphql(`{
  queryVenuesContents(orderby: "data/name/iv asc") {
    id
    flatData { name city capacity }
    referencingEventsContents { flatData { title startsAt } }
  }
}`);
console.log('--- venues and the events that reference them');
console.log(JSON.stringify(venues, null, 2));

// 3. REST filters on a reference field and on a field inside the array.
const venueId = venues.queryVenuesContents.find((v) => v.flatData.name === 'Sala Riachuelo').id;
const atVenue = await api('GET', `/content/${app}/events?$filter=${encodeURIComponent(`data/venue/iv eq '${venueId}'`)}`, null, token);
console.log(`--- REST: events at Sala Riachuelo: ${atVenue.items.map((e) => e.data.slug.iv).join(', ')}`);
const cheap = await api('GET', `/content/${app}/events?$filter=${encodeURIComponent('data/ticketTypes/iv/price lt 20000')}`, null, token);
console.log(`--- REST: events with a ticket type under 20000: ${cheap.items.map((e) => e.data.slug.iv).join(', ')}`);

// 4. The website client must not be able to write.
try {
  await api('POST', `/content/${app}/events`, { title: { iv: 'Should fail' } }, token);
  console.log('--- write with website client: ACCEPTED (unexpected)');
} catch (e) {
  console.log(`--- write with website client: REJECTED with ${e.status}`);
}
```

```bash
node 05-query-as-website.mjs
```

```text
--- events after 2027-03-01
{
  "queryEventsContents": [
    {
      "id": "51d4d70b-183a-4804-9241-5f54381dbbd6",
      "flatData": {
        "title": "Tango Night at the Riverside",
        "slug": "tango-night-riverside-2027",
        "format": "in-person",
        "startsAt": "2027-03-12T23:00:00Z",
        "streamUrl": null,
        "venue": [
          {
            "flatData": {
              "name": "Sala Riachuelo",
              "city": "Buenos Aires"
            }
          }
        ],
        "performers": [
          {
            "flatData": {
              "name": "Trío Bandoneón Sur",
              "genre": "Tango"
            }
          }
        ],
        "ticketTypes": [
          {
            "name": "General admission",
            "price": 25000,
            "currency": "ARS"
          },
          {
            "name": "Front row",
            "price": 60000,
            "currency": "ARS"
          }
        ]
      }
    },
    {
      "id": "515d5fd5-b28d-4eec-96db-5e0ebec26806",
      "flatData": {
        "title": "Folk and Electronics Double Bill",
        "slug": "folk-electronics-double-bill",
        "format": "in-person",
        "startsAt": "2027-04-02T22:30:00Z",
        "streamUrl": null,
        "venue": [
          {
            "flatData": {
              "name": "Teatro del Parque",
              "city": "Rosario"
            }
          }
        ],
        "performers": [
          {
            "flatData": {
              "name": "Paper Kites Collective",
              "genre": "Folk"
            }
          },
          {
            "flatData": {
              "name": "Pulse Unit",
              "genre": "Electronic"
            }
          }
        ],
        "ticketTypes": [
          {
            "name": "General admission",
            "price": 18000,
            "currency": "ARS"
          }
        ]
      }
    }
  ]
}
--- venues and the events that reference them
{
  "queryVenuesContents": [
    {
      "id": "bc5d3e7d-ed69-48bd-96c4-8b95b7c4a69d",
      "flatData": {
        "name": "Sala Riachuelo",
        "city": "Buenos Aires",
        "capacity": 450
      },
      "referencingEventsContents": [
        {
          "flatData": {
            "title": "Tango Night at the Riverside",
            "startsAt": "2027-03-12T23:00:00Z"
          }
        }
      ]
    },
    {
      "id": "c39511b5-2d65-4242-aad5-d2dd6ec7d3fb",
      "flatData": {
        "name": "Teatro del Parque",
        "city": "Rosario",
        "capacity": 1200
      },
      "referencingEventsContents": [
        {
          "flatData": {
            "title": "Folk and Electronics Double Bill",
            "startsAt": "2027-04-02T22:30:00Z"
          }
        }
      ]
    }
  ]
}
--- REST: events at Sala Riachuelo: tango-night-riverside-2027
--- REST: events with a ticket type under 20000: folk-electronics-double-bill, pulse-unit-live-stream
--- write with website client: REJECTED with 403
```

A few things to note in the output:

* The online event on February 20 is not in the first result, because the filter only asks for events after March 1.
* `venue` is a list, even with `maxItems: 1`. Read the first item in your templates.
* The REST filter `data/ticketTypes/iv/price lt 20000` searches inside the array. It returns every event that has at least one tier under 20,000, so it mixes currencies. In a real site, filter by currency as well, or store prices in a single currency.
* The `website` client gets `403` when it tries to create content.

You can run the same queries in the browser under **API** > **GraphQL**, which is a good place to try them before you put them in code:

![The GraphQL explorer with the referencing query](/assets/event-ticketing-catalog/08-graphql-referencing.png)

## Troubleshooting

**`Must follow the pattern.` for a value that looks valid.** The pattern must match the whole value. Add `.*` or `.+` where the value can continue, or set a `patternMessage` so editors know what is expected.

**`Reference '...' has invalid schema.`** The ID belongs to content in a schema that is not in the `schemaIds` of the field, for example a performer ID in the `venue` field.

**`Field is required.` on a references field that has an ID in it.** The field uses `mustBePublished` and the referenced content is a draft. Publish the referenced content first.

**The API accepts content that the editor rejects.** The editor is applying a field rule. Add the same condition to a Create and Update script, as in Step 5.

**`403` from the Content API.** The client role does not allow the operation. Reader clients can only read.

## Summary

The model in this guide uses each field type for what it is good at:

* References for things that exist on their own and are shared: venues and performers.
* An Array field for things that only exist inside an event: ticket types.
* Field rules to give editors a form that matches the event format.
* A schema script to enforce the same rules for every write.
* A unique, validated slug for URLs.
* A separate Reader client for the website.

Orders and remaining ticket counts stay in the system that sells the tickets, linked to Squidex by the event ID.

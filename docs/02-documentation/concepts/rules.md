---
description: Rules are Used to Automate Workflows by Reacting to Events
---

# Rules

:::tip New to the examples?

These examples use the **FoodCrunch** sample project — see [Introduction and Use Case](../introduction-and-use-case.md) for the schemas and data they refer to.

:::

:::info Rules are now flows

Rules used to be a **trigger** plus a single **action**. Since Squidex 7.19 the action has
been replaced by a **flow** — an ordered sequence of **steps**. A rule is now a **trigger**
plus a **flow**. Existing rules are migrated to flows automatically on upgrade, so nothing
needs to be rewritten. See [Migrating from actions to flows](#migrating-from-actions-to-flows)
at the end of this page.

:::

For step-by-step examples, see the guides in this section:

* [Publish an Event to Azure Queues using Rules](rules/publish-an-event-to-azure-queues-using-rules.md)
* [Populate Elasticsearch Index](rules/populate-elasticsearch-index.md)

## Concepts

### Event

Whenever you make a change in Squidex, such as creating content or updating settings, an event is created. An event describes what happened in the past and has a unique name, for example `ContentChanged`. You can react to events by defining rules.

### Trigger and flow

A rule has two parts:

1.  A **Trigger** that defines when to run the rule. This is also called **If** in the UI.
    A trigger has a type (for example _Content changed_ or _Asset changed_) and an optional
    **condition** — a JavaScript expression that must return `true` for the flow to run.

    ![Triggers in rules](/images/squidex/triggers-in-rules.png)
2.  A **Flow** that defines what to do. This is otherwise called **Then** in the UI. A flow is
    an ordered sequence of **steps** that run one after another. Each step performs a single
    operation, such as calling a webhook, sending an email or pushing data to a search index.

    ![Steps in a flow](/images/squidex/steps-in-a-flow.png)

To create a rule go to **Rules** (1) and click **+ Add Rule** (2) or **+ New Rule**.

![Creating a rule](/images/squidex/creating-a-rule.png)

The final list of rules would look something similar to the screenshot below:

![A rule that posts an update when content has changed](/images/squidex/a-rule-that-posts-an-update-when-content-has-changed.png)

## Triggers

The trigger decides **which events** a rule reacts to. The following trigger types are available:

| Trigger             | Reacts to                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------ |
| **Content changed** | Content items being created, updated, published, unpublished, status-changed or deleted.   |
| **Asset changed**   | Assets being uploaded, replaced, annotated or deleted.                                      |
| **Comment**         | Comments, for example when a user is mentioned.                                             |
| **Schema changed**  | Schemas being created, updated or deleted.                                                  |
| **Usage**           | API usage exceeding a configured limit within a number of days.                             |
| **Cron job**        | A schedule, so the flow runs on a time basis rather than in reaction to a change.           |

:::info Cron jobs

A cron trigger runs the flow on a schedule (for example _every day at 6 AM_). To protect the
system, a flow cannot run more often than **every 4 hours**.

:::

### Conditions

Most triggers accept an optional **condition**: a JavaScript expression that must evaluate to
`true` for the flow to run. This lets a single rule react to a narrow set of events instead of
creating many overlapping rules.

Here are some examples:

Specific asset events:

```javascript
event.type == 'Created' || event.type == 'Updated'
```

Large assets only:

```javascript
event.fileSize > 100000000
```

Images only:

```javascript
event.isImage
```

The condition has access to the full enriched event (described under
[Flow execution](#flow-execution) below).

## Flows and steps

A **flow** is an ordered list of **steps**. When the trigger matches, the steps run from top to
bottom. To build a flow, open the rule and click **Add Step**, then choose the step type and
configure it.

![Adding a step to a flow](/images/squidex/steps-in-a-flow.png)

### Step types

Each step performs one operation. The step types that used to exist as single "rule actions" are
now available as flow steps, and new ones are added over time. The exact list is shown in the UI
when you add a step; common examples include:

* **Webhook** — send the event to an HTTP endpoint (see [Webhooks](#webhooks) below).
* **Send email** — send an email over SMTP.
* **Search indexing** — push content to Algolia, Elasticsearch, OpenSearch or Typesense.
* **Messaging / chat** — post to Slack, Discord or Microsoft Teams.
* **Queues** — enqueue a message to an Azure Storage Queue or an Azure Service Bus queue/topic.
* **Content** — create, update (upsert/patch) or delete content items.
* **Notification** — send an in-app notification to a user.
* **Script** — run a custom script for advanced logic.

:::info

The text settings of most steps support placeholders and expressions so that you can build the
payload from the event data. See [Rule formatting](../developer-guides/rule-formatting/).

:::

### Branching with the If step

A flow can branch with an **If** step. This lets you react differently depending on the content
of the event — for example, send a Slack message for published items but only an email for
drafts — instead of creating several rules with overlapping conditions.

### Error handling and retries

Steps run in sequence. If a step fails, Squidex retries it several times with increasing delays
before giving up (see [Execution](#4-execution)). Each step has an **Ignore error** option:

> Ignore when this step fails and continue with the next step (after all retries), otherwise
> completes the flow.

In other words, if **Ignore error** is off (the default) and a step keeps failing, the flow
stops. If it is on, the flow continues with the next step even when that step could not complete.

## Flow execution

To run a flow for an event the following steps are performed:

1. **Enrichment**: The event is enriched with additional information.
2. **Matching**: The matching rules are determined by comparing the trigger (and its condition) with the enriched event.
3. **Formatting**: A flow job is created and stored. It contains all the information needed to run the flow for the current event.
4. **Execution**: The job is read from the store and the steps are executed. Steps that do not succeed are retried later.

### 1. Enrichment

Events contain only the bare minimum of information. For the `ContentPublished` event only the id of the content that has been published is needed. All other information can be derived. In addition to that, only metadata is stored, such as the time stamp and the ID of the user who created the content. This is common for all events. However, for the next steps additional information is needed. Therefore, these are retrieved from the system and enriched events are created.

The enriched events have the following structure:

#### Content Events

```javascript
{
    "id": "123...", // Id of the content.
    "actor": { "type": "subject", "id": "123..." }, // Id of the user
    "appId": { "name": "my-app", "id": "123..." }, // App name and id
    "created": "2018-01-01T12:00:00Z",
    "createdBy":  { "type": "subject", "id": "123..." },
    "data": { // Content data
        "city": {
            "en": "Munich",
            "de": "München"
        },
        "population": {
            "iv": 123000
        }
    },
    "lastModified": "2018-01-01T12:00:00Z",
    "lastModifiedBy": { "type": "subject", "id": "123..." },
    "schemaId": { "name": "my-schema", "id": "123..." }, // Schema id
    "status": "Draft", // Status of the content, defined by the workflow
    "timestamp": "2018-01-01T12:00:00Z",
    "type": "Created", // The type of the event.
    "user": { // The user information.
        "id": "123...",
        "name": "John Doe",
        "email": "john@email.com"
    },
    "version": 1 // Version of the content, increased with any operation
}
```

The content event type can be one of the following values:

* `Created`: The content has been created.
* `Updated`: The content has been updated.
* `Published`: The status of the content has been changed to `Published`.
* `Unpublished`: The status of the content has been changed from `Published` to another status.
* `StatusChanged`: The status has been changed, e.g. `Draft` to `Archived`.
* `Deleted`: The content has been deleted.

#### Asset Events

```javascript
{
    "id": "123...", // Id of the asset
    "actor": { "type": "subject", "id": "123..." }, // Id of the user
    "appId": { "name": "my-app", "id": "123..." }, // App name and id
    "created": "2018-01-01T12:00:00Z",
    "createdBy": "subject:123",
    "fileName": "Avatar.png",
    "fileSize:": 512000,
    "fileVersion": 1,
    "isImage": true,
    "lastModified": "2018-01-01T12:00:00Z",
    "lastModifiedBy": { "type": "subject", "id": "123..." },
    "mimeType": "image/png",
    "pixelHeight": 600,
    "pixelWidth": 800,
    "timestamp": "2018-01-01T12:00:00Z",
    "type": "Created", // The type of the event.
    "user": { // User information
        "id": "123...",
        "name": "John Doe",
        "email": "john@email.com"
    },
    "version": 1 // Version of the asset, increased with any operation
}
```

The asset event type can be one of the following values:

* `Created`: The asset has been uploaded.
* `Updated`: The file of the asset has been replaced with a newer version.
* `Annotated`: The metadata or slug has been changed.
* `Deleted`: The asset has been deleted.

It is important to understand the structure because it is used in the matching step. Furthermore, some steps just pass the enriched event over to other systems. For example, the webhook step adds the event to the request body in (almost) the same format.

### 2. Matching

Let's have a look at a trigger definition first:

![Triggers when a blog post is published or restored](/images/squidex/triggers-when-a-blog-post-is-published-or-restored.png)

In the matching process, it is checked whether the flow should run. There are several conditions:

1. The event type must match the trigger:
   * A rule with an `Asset changed` trigger can only handle asset events.
   * A rule with a `Content changed` trigger can only handle content events.
2. If a condition is defined it must evaluate to `true`.

A condition is a JavaScript expression that must return `true` to run the flow. See the examples
under [Conditions](#conditions) above.

:::info Loop protection

Events that were created by another rule are skipped, to prevent endless loops.

:::

### 3. Formatting

When configuring a step, several settings must be defined. For example, a step that posts a
social-media update has to define the text to publish.

Almost all text settings for steps support placeholders that allow information from the enriched event to be integrated. Furthermore, JavaScript expressions are used for complex use cases.

More information can be found at:

[rule-formatting](../developer-guides/rule-formatting/)

### 4. Execution

Each step is executed on its own and Squidex will make several attempts to run a failing step:

1. The first attempt occurs a few seconds after the event has happened.
2. The next attempt occurs after 5 minutes.
3. The next attempt occurs after 1 hour.
4. Another attempt occurs after 6 hours.
5. The next attempt occurs following 12 hours.

Jobs expire after 2 days and are deleted automatically. When a step has exhausted its retries,
the [Ignore error](#error-handling-and-retries) option decides whether the flow continues with
the next step or stops.

## Simulator

Before you enable a rule you can test it with the **Simulator**, which replays the last events
against the rule without actually running the steps. For each event the simulator shows how far
the rule got in the pipeline:

1. The event is queried from the database.
2. The event is enriched with additional data.
3. The trigger type is checked.
4. The condition is evaluated.

Events that would run the flow are shown as _Success_; events that are filtered out are shown as
_Skipped_, together with the reason. This is useful to confirm that your trigger and condition
select exactly the events you expect.

:::info

You may not see any successful event if there are no relevant operations that meet the conditions
of the rule.

:::

## Migrating from actions to flows

The flow system is backwards compatible. When you upgrade to Squidex 7.19 or later, **existing
rules are migrated to flows automatically** — the single action of each rule becomes a flow with
one step, so you do not have to rewrite anything.

There are a few things to be aware of:

* **Rule logs are not migrated.** Because the database representation changed, existing rule log
  entries (the history of past executions) could not be carried over.
* **Clear failed items first.** If you have failing items in your rule log, it is recommended to
  let them succeed (or to disable the rule enqueue in the administration section until the queue
  has been processed) before you upgrade. If the rule log is clean, there is nothing to do.
* **Obsolete types are removed.** If a rule used a trigger or action type that no longer exists,
  the simulator reports a _STOP_ with the reason that the type is obsolete and has been removed.

## Webhooks

The **Webhook** step is the most flexible step. You provide an HTTP endpoint to Squidex and each event is sent to this endpoint as a `POST` request.

#### Request Headers

* `X-Application` and `User-Agent`

Used to identify the sender and has the static value: `Squidex Webhook`

* `X-Signature`

The signature can be used to verify that a request is from Squidex and not from a potential attacker. The signature is calculated in the following way:

```
ToBase64String(Sha256(RequestBody + Secret))
```

Do **not expose** the secret to the public, always keep it private.

### Verifying the Signature

To confirm a request really came from Squidex, recompute the signature on your side from the **raw**
request body (before any JSON parsing — parsing and re-serializing can change bytes and break the
check) and the shared secret, then compare it against the `X-Signature` header.

Node.js (Express):

```javascript
import crypto from "crypto";
import express from "express";

const SECRET = process.env.SQUIDEX_WEBHOOK_SECRET;
const app = express();

// Capture the raw body so the signature is computed over the exact bytes received.
app.use(express.raw({ type: "application/json" }));

app.post("/squidex-webhook", (req, res) => {
    const body = req.body.toString("utf8");
    const expected = crypto
        .createHash("sha256")
        .update(body + SECRET)
        .digest("base64");

    const received = req.headers["x-signature"];

    // Constant-time comparison to avoid timing attacks.
    const ok =
        received &&
        crypto.timingSafeEqual(Buffer.from(received), Buffer.from(expected));

    if (!ok) {
        return res.sendStatus(401);
    }

    const event = JSON.parse(body);
    // ... handle the event ...
    res.sendStatus(200);
});
```

ASP.NET Core (C#):

```csharp
using System.Security.Cryptography;
using System.Text;

static bool IsValid(string rawBody, string? signature, string secret)
{
    var hash = SHA256.HashData(Encoding.UTF8.GetBytes(rawBody + secret));
    var expected = Convert.ToBase64String(hash);

    return signature is not null &&
        CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(expected),
            Encoding.UTF8.GetBytes(signature));
}
```

### Consumer Best Practices

The endpoint you expose is called by Squidex for every matching event, so build it to be robust:

* **Respond quickly with a `2xx`.** Acknowledge the request as soon as you have stored or queued it,
  and do the real work asynchronously. A slow endpoint is treated as a failure and
  [retried](#4-execution).
* **Be idempotent.** Because failed steps are retried, the same event can arrive more than once. Use
  the content `id` together with the `version` from the payload to detect and skip duplicates.
* **Expect retries, not ordering.** Retries happen after increasing delays and events may arrive out
  of order; do not assume a strict sequence. Compare the `version` to ignore stale events.
* **Return the right status.** A `2xx` marks the delivery as handled; any other response is counted as
  a failure and the step is retried until it exhausts its attempts.

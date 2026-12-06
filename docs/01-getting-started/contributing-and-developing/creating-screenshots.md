---
description: How to Create and Update the Screenshots Used in the Squidex Documentation.
---

# Creating Screenshots

The screenshots in this documentation are **scripted and reproducible**. Instead of capturing images
by hand, you declare *what* to capture — a page and a few selectors — and regenerate every image with a
single command. This keeps the screenshots consistent, easy to refresh when the UI changes, and lets
the numbered annotations stay perfectly aligned.

:::warning

Never hand-place, crop, edit or fabricate a documentation screenshot. Always generate it with the
harness described below, so it reflects the real product and can be regenerated later.

:::

The harness lives in the [`screenshots/`](https://github.com/squidex/squidex-docs2/tree/master/screenshots)
folder of the docs repository. This page is a walkthrough; the
[`screenshots/README.md`](https://github.com/squidex/squidex-docs2/blob/master/screenshots/README.md)
is the full reference.

## How It Works

The harness uses [Playwright](https://playwright.dev) and runs three projects in order:

| Project      | Does                                                                                  |
| ------------ | ------------------------------------------------------------------------------------- |
| `login`      | Logs in once and caches the authentication state.                                     |
| `docs-setup` | Seeds a fixed app (`docs-screens`) with schemas, content, an asset and a rule, so every run sees identical data. |
| `capture`    | Walks the catalogue in `shots.ts` and writes one PNG (and one anchors file) per entry into `static/images`. |

## 1. Declare the Shot

Every screenshot is one entry in [`screenshots/shots.ts`](https://github.com/squidex/squidex-docs2/blob/master/screenshots/shots.ts).
The `name` is the output path under `static/images` (without the extension), so choose something
descriptive and stable:

```ts
{
    name: 'schemas/schema-list',       // -> static/images/schemas/schema-list.png
    url: 'schemas',                    // relative to /app/<appName>/
    anchors: {
        addSchema: 'button[aria-label="Create Schema"]',
    },
},
```

The most useful options are:

| Option    | Purpose                                                                                   |
| --------- | ----------------------------------------------------------------------------------------- |
| `url`     | The page to open, relative to the seeded app (or absolute if it starts with `/`).           |
| `prepare` | A function to set the page up first — open a dialog, type into the editor, wait for an element. |
| `clip`    | A selector to crop to a single element (a dialog, card or panel) instead of the full page. |
| `pad`     | Breathing room around a clipped element.                                                   |
| `mask`    | Selectors whose content changes between runs (timestamps, random ids) and should be hidden. |
| `anchors` | A map of callout id → selector, measured at capture time (see [Annotations](#2-annotate-drift-proof)). |

## 2. Annotate (Drift-Proof)

Annotations are **not** baked into the image. For every `anchor` selector, the capture measures the
element's position and writes it to a `<name>.anchors.json` file next to the PNG. The docs then overlay
numbered callouts at those positions with the `<Annotated>` / `<Callout>` components. Because the
positions are regenerated together with the image, a callout can never drift out of alignment, and the
callout *text* stays in Markdown — searchable and translatable.

A page that uses annotations must be an `.mdx` file:

```mdx
import shot from '@site/static/images/rules/rule-builder.anchors.json';
import { Annotated, Callout } from '@site/src/components/Annotated';

<Annotated src="/images/rules/rule-builder.png" anchors={shot}>
  <Callout n="1" anchor="addTrigger">Pick a trigger</Callout>
  <Callout n="2" anchor="addStep" box>Add an action</Callout>
</Annotated>
```

External console screenshots (Azure, GCP, IIS, identity providers) have no DOM to measure, so they use
manual percentage coordinates instead — the same component with `at="x% y%"`:

```mdx
<Annotated src="/images/azure/create-web-app.png">
  <Callout n="1" at="24% 61%">Choose the Docker option</Callout>
</Annotated>
```

:::info Always mention every label in the prose

For accessibility and so the page still reads correctly without the image, reference every annotated
label by its number in the surrounding text, for example: "click the **Export** button (1)".

:::

A plain screenshot without annotations needs no anchors — just embed it with normal Markdown:

```md
![The Rich Text editor](/images/schemas/rich-text-editor.png)
```

## 3. Capture

:::warning Always capture against the latest Docker version — never the Cloud

All screenshots must be generated against a local Squidex running the **latest Docker image**
(`squidex/squidex:latest`), not against Squidex Cloud. The Cloud instance can run a different version
and you cannot control which features are enabled there, so capturing against it produces inconsistent,
quickly-outdated images. The `docker-compose.yml` in the `screenshots/` folder already pins the latest
image and serves Squidex at `http://localhost:5000` — run `docker compose pull` to make sure you have
the newest build before you capture.

:::

Start the local instance, then run the harness against it (the harness defaults to
`BASE__URL=http://localhost:5000`, so you do not need to set it):

```bash
cd screenshots
docker compose pull             # get the newest squidex/squidex:latest image
docker compose up -d            # start Squidex at http://localhost:5000
# wait until http://localhost:5000/healthz returns 200

npm install
npm run setup-browsers          # one-time: install the Chromium build Playwright uses

# Provide a login that exists on your local instance:
E2E_USER=you@example.com \
E2E_PASSWORD=... \
npm run capture
```

To regenerate a single screenshot while iterating, run the `capture` project directly and filter by
name (the app is already seeded, so you can skip the setup step):

```bash
npx playwright test --project=capture --no-deps -g "schemas/rich-text-editor"
```

Credentials are passed as environment variables and must never be committed. Set `COLOR_SCHEME=dark`
to capture the dark theme instead of the default light theme.

## 4. Review and Submit

The run writes the regenerated `*.png` and `*.anchors.json` files under `static/images`. Review the
visual diff, make sure `npm run build` reports no broken links or anchors, and include the images in
your pull request.

:::info Only capture what exists on your instance

Capture only features that are actually available on the instance you run against. Some features need
extra configuration — for example the AI assistant needs an OpenAI key — and cannot be captured on a
plain local instance. Leave those as text until a configured instance is available rather than faking a
screenshot.

:::

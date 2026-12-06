# Documentation screenshots

Scripted, reproducible screenshots for the Squidex docs. Instead of capturing images by hand,
you declare *what* to capture (a page + selectors) and regenerate every image with one command.

The approach mirrors the main repo's end-to-end tests
([`squidex/squidex` → `tools/e2e`](https://github.com/squidex/squidex/tree/master/tools/e2e)):
Playwright, the same [page objects](tests/pages), the same login flow, and a seeded "given" app so
every run sees identical content. The page objects under [`tests/pages`](tests/pages) are vendored
from `tools/e2e` — keep them in sync when the admin UI changes.

## How it works

Three Playwright projects run in order:

| Project      | File                                   | Does                                              |
| ------------ | -------------------------------------- | ------------------------------------------------- |
| `login`      | `tests/given-login/_setup.ts`          | Logs in once, caches auth in `playwright/.auth`.  |
| `docs-setup` | `tests/docs/_setup.ts`                 | Seeds a fixed app (`docs-screens`) + schemas + content + asset + rule. |
| `capture`    | `tests/docs/capture.spec.ts`           | Walks [`shots.ts`](shots.ts), writes PNGs into `../static/images`. |

[`shots.ts`](shots.ts) is the catalogue: each entry has a descriptive `name` (the output path),
a `url`, optional `prepare` steps, dynamic regions to `mask`, and `anchors`.

## Annotations (drift-proof)

Annotations are **not** baked into the PNG. The capture writes a `<name>.anchors.json` next to each
image, holding the measured position of every `anchor` selector as a percentage of the image. The
docs overlay numbered callouts at those positions with the [`<Annotated>`](../src/components/Annotated)
MDX component, so:

- the callout **text** stays in Markdown — searchable and translatable;
- the callout **position** is regenerated with the image — it can never drift out of alignment.

```mdx
import shot from '@site/static/images/rules/rule-builder.anchors.json';
import { Annotated, Callout } from '@site/src/components/Annotated';

<Annotated src="/images/rules/rule-builder.png" anchors={shot}>
  <Callout n="1" anchor="addTrigger">Pick a trigger</Callout>
  <Callout n="2" anchor="addStep" box>Add an action</Callout>
</Annotated>
```

External console screenshots (Azure, GCP, IIS, identity providers) have no DOM to measure, so they
use manual percentage coordinates instead — same component, `at="x% y%"`:

```mdx
<Annotated src="/images/azure/create-web-app.png">
  <Callout n="1" at="24% 61%">Choose the Docker option</Callout>
</Annotated>
```

## Running

> **Always capture against the latest Docker version, never the Cloud.** The Cloud can run a different
> version with different features enabled, which produces inconsistent, quickly-outdated images. The
> bundled `docker-compose.yml` pins `squidex/squidex:latest` and serves Squidex at
> `http://localhost:5000` (the harness default `BASE__URL`).

```bash
cd screenshots
docker compose pull             # get the newest squidex/squidex:latest image
docker compose up -d            # start Squidex at http://localhost:5000 (wait for /healthz = 200)

npm install
npm run setup-browsers          # one-time: install the Chromium build Playwright uses

# Provide a login that exists on your local instance:
E2E_USER=you@example.com \
E2E_PASSWORD=... \
npm run capture
```

Credentials are read as Playwright options (`userEmail` / `userPassword`) via env vars; never commit
them.

Output: regenerated `*.png` and `*.anchors.json` under `static/images/...`. Review the visual diff,
then commit.

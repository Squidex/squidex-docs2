# Squidex Documentation

The [Squidex](https://squidex.io) documentation, built with [Docusaurus](https://docusaurus.io).
Content lives in [`docs/`](docs/) as Markdown/MDX; the site is published to GitHub Pages.

## Develop

```bash
npm install
npm start          # local dev server with hot reload
```

## Build

```bash
npm run build      # outputs static site to build/
npm run serve      # preview the production build locally
```

## Deploy

Pushing to `master` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml),
which builds the site and publishes it to GitHub Pages.

The site is served at the custom domain **https://docs.squidex.io** (published via
[`static/CNAME`](static/CNAME)).

**One-time setup:**

1. Point a DNS `CNAME` record for `docs.squidex.io` at `squidex.github.io`.
2. In the repo on GitHub: **Settings → Pages → Build and deployment → Source** = **GitHub Actions**,
   and set **Custom domain** to `docs.squidex.io`.

To build for the project-pages URL instead (`https://squidex.github.io/squidex-docs2/`), set
`SITE_URL` / `SITE_BASE_URL` — see the hosting notes at the top of
[`docusaurus.config.js`](docusaurus.config.js).

## Structure

| Path | Purpose |
| --- | --- |
| `docs/` | Documentation pages (Markdown/MDX) |
| `static/assets`, `static/images` | Images referenced by the docs |
| `static/img` | Logos and favicon |
| `sidebars.js` | Sidebar navigation |
| `docusaurus.config.js` | Site config, navbar, footer, redirects, search |
| `src/css/custom.css` | Squidex brand theme |
| `scripts/migrate-gitbook.mjs` | One-time GitBook → Docusaurus migration script (historical) |
| `integrated-help/` | **Canonical** in-app help snippets (edit these) |
| `05-integrated/` | Generated mirror of `integrated-help/` — **do not edit** |

## In-app help (`integrated-help/` and `05-integrated/`)

The Squidex admin UI loads contextual help straight from a fixed raw GitHub path:
`https://raw.githubusercontent.com/squidex/squidex-docs2/master/05-integrated/<page>.md`.
Raw URLs can't redirect, and older/self-hosted Squidex installs are pinned to that path, so
`05-integrated/` must keep serving those files.

Edit help content in **`integrated-help/`** only, then run:

```bash
npm run sync-help   # regenerates 05-integrated/ as an exact copy
```

Commit both folders. CI fails if they drift out of sync. (These files are not part of the
documentation site.)

## Search

Search uses [Algolia DocSearch](https://docsearch.algolia.com). It needs three values,
configured in the `algolia` block of [`docusaurus.config.js`](docusaurus.config.js):

- `appId`, `apiKey` (the **public, search-only** key), `indexName`

Get them one of two ways:

1. **Free DocSearch program** — apply at <https://docsearch.algolia.com/apply/>. Algolia crawls
   the **live** site (so deploy first) and emails you the credentials and a crawler config.
2. **Your own Algolia account** — create an index, run the
   [DocSearch crawler](https://github.com/algolia/docsearch) against the built site, and use that
   app's credentials.

Provide the values via env vars at build time (`ALGOLIA_APP_ID`, `ALGOLIA_API_KEY`,
`ALGOLIA_INDEX_NAME`) or edit the fallbacks in the config. Until real credentials are set, the
search box renders but returns no results.

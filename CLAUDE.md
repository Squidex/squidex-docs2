# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Working agreement (important)

- **Do not create git commits on your own.** Make the requested changes in the working
  tree and leave them staged/unstaged for the user to review and commit. Only commit when
  the user explicitly asks you to.
- **Do not create, switch, or reset git branches on your own.** Work on whatever branch is
  already checked out. Only create or change branches when the user explicitly asks.
- Never push, force-push, merge, or rewrite history unless explicitly asked.
- It's fine to run read-only git commands (`status`, `diff`, `log`) and to build/preview.

## What this repo is

The [Squidex](https://squidex.io) documentation, built with [Docusaurus](https://docusaurus.io)
and hosted on GitHub Pages at **https://docs.squidex.io**. (Migrated from GitBook.)

## Commands

```bash
npm install        # install dependencies
npm start          # local dev server with hot reload
npm run build      # production build into build/
npm run serve      # preview the production build locally
```

## Layout

| Path | Purpose |
| --- | --- |
| `docs/` | Documentation pages (Markdown/MDX). Numeric folder prefixes (`01-`, `02-`, `04-`) are kept in the URLs on purpose — `numberPrefixParser` is disabled in the config. |
| `static/assets`, `static/images` | Images referenced by the docs |
| `static/img` | Logos and favicon |
| `static/CNAME` | Publishes the `docs.squidex.io` custom domain |
| `sidebars.js` | Sidebar navigation |
| `docusaurus.config.js` | Site config: navbar, footer, redirects, Algolia search, hosting |
| `src/css/custom.css` | Squidex brand theme (colours, fonts) |
| `scripts/migrate-gitbook.mjs` | One-time GitBook → Docusaurus migration script (historical) |
| `05-integrated/` | In-app help snippets — **not part of the docs site** (see below) |
| `exporter/` | Unrelated RAG/vector-store ingester; leave it alone unless asked |

## Conventions and gotchas

- **`.md` vs `.mdx`:** `markdown.format` is `detect`, so `.md` files are CommonMark and `.mdx`
  files are MDX. Pages that need React components (e.g. `<Tabs>`) use `.mdx`.
- **`05-integrated/`:** the Squidex admin UI loads contextual help directly from a hard-coded
  raw-GitHub path: `https://raw.githubusercontent.com/squidex/squidex-docs2/master/05-integrated/<page>.md`.
  Raw URLs can't redirect and older/self-hosted installs are pinned to that path, so **these
  files must stay at `05-integrated/` on `master`.** Edit them in place; they are not rendered
  by the docs site.
- **Search:** Algolia DocSearch, configured in the `algolia` block of `docusaurus.config.js`.
  It needs `appId` / `apiKey` (public search key) / `indexName`, provided via env vars
  (`ALGOLIA_APP_ID`, `ALGOLIA_API_KEY`, `ALGOLIA_INDEX_NAME`) or the fallbacks in the config.
- **Hosting:** `.github/workflows/deploy.yml` builds and deploys to GitHub Pages on every push
  to `master`. Custom domain is set via `static/CNAME`; URL/baseUrl can be overridden with the
  `SITE_URL` / `SITE_BASE_URL` env vars.
- **Screenshots:** Add a screenshot whenever it helps the reader understand a UI feature. Generate it
  with the Playwright harness in `screenshots/` (`npm run capture`) - never hand-place, edit or fabricate
  an image. Each run writes a PNG plus a `<name>.anchors.json` sidecar. The docs overlay numbered badges
  with the `<Annotated>` / `<Callout>` MDX components (`src/components/Annotated/`); badge positions are
  chosen at capture time, so they never drift. **Always mention every annotated label in the surrounding
  prose, referenced by its number** (e.g. "click the **Export** button (1)"), so the page still reads
  correctly without the image and for screen readers. Only capture features that exist on the instance
  you run against: features needing extra configuration (e.g. the AI assistant, which needs an OpenAI
  key) can't be captured locally - leave those as text until a configured instance is available.
- Keep the build clean: `npm run build` should report no broken links or anchors.

## Code style

These follow the conventions used across the other projects in this workspace (e.g. `D:\squidex`,
`squidex-tools/website`):

- Use the same prefix for related variables, e.g. `tagsControl` / `tagsImportant` (or `postsAll` /
  `postsTaken`) instead of `controlTags` / `allPosts`, so related names group together.
- Use named constants for magic numbers.
- Use strict TypeScript types; avoid `any`.
- Write comments only to explain *why*, kept short; let good names explain *what*.

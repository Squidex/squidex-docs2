# Docs TODO — Top 20 Improvements

A prioritized list of changes for the Squidex documentation (Docusaurus site at
https://docs.squidex.io). Each item notes *why* and *where*. Findings are grounded in
the current repo state; the production build (`npm run build`) is currently clean of
broken links.

Legend: 🔴 high impact · 🟡 medium · 🟢 polish

---

## Content correctness & migration cleanup

- [x] **1. 🔴 Fix "raw URL as link text" everywhere (~118 occurrences).** GitBook migration
  left links like `[https://github.com/squidex/squidex](https://github.com/squidex/squidex)`
  that render the full URL as the visible text. Replace with descriptive labels
  (e.g. "the Squidex GitHub repo"). Find them with:
  `grep -rnoE "\[https?://[^]]+\]\(https?://[^)]+\)" docs`.

- [x] **2. 🔴 Fix bare `.md` / path link text on the landing page.** `docs/README.md` shows
  link text like `introduction-and-use-case.md` and `installation`. These read like broken
  internal references to users. Give them human labels ("Introduction & first steps",
  "Installation instructions").

- [x] **3. 🔴 Resolve "coming soon" / unfinished sections.** Either write the content or
  remove the promise. Known spots:
  - `docs/01-getting-started/installation/external-identity-providers/README.md:9` ("More options coming soon.")
  - `docs/02-documentation/concepts/notifications.md:25` ("installation instructions (coming soon)").

- [x] **4. 🟡 Verify the stray GitBook tag in Liquid docs.** `rule-formatting/liquid.md:51`
  contains `{% asset 'ref', id %}` — confirm this is intended Liquid syntax (likely yes) and
  not a half-migrated GitBook block; fence/escape it so MDX/Markdown renders it verbatim.

## Freshness & accuracy

- [x] **5. 🔴 Refresh framework versions in quick-start guides.** Angular, React and Vue blog
  guides all require "Node.js 16 or above"
  (`quick-start-guides/*.md:15`). Node 16 is EOL — bump to a current LTS and re-test the steps.

- [x] **6. 🟡 Audit SDK version guidance.** `.NET` SDK pages split on v15
  (`software-development-kits/net-standard/`), Java shows `1.0.0`, and PHP/TypeScript pages
  need a currency check against published package versions. Confirm each version/package
  name is still shipping and update code snippets.

- [x] **7. 🟡 Re-check `.NET` DI example links.** Several SDK pages link to
  `aspnetcore-7.0` docs. Point to a current/"latest" ASP.NET Core version to avoid a dated
  feel.

- [x] **8. 🟡 Review deprecated/legacy hosting platforms.** `install-on-heroku.md` (and its
  mention in `installation/README.md`) — Heroku's free tier is gone; confirm the platform is
  still supported/recommended or mark it legacy. Do the same sweep across the other
  `platforms/install-on-*.md` pages for stale provider UI/screenshots.

- [x] **9. 🟡 Confirm the 3.0 API compatibility page still belongs under `04-next`.**
  `docs/04-next/3.0-compatibility.md` documents a 2.0→3.0 transition that is years old. Decide
  whether it is historical reference (move/relabel) or should be retired.

- [x] **10. 🟢 Keep the roadmap pointer current.** `roadmap.md` points to a Trello board;
  verify the board is still maintained and public, or replace with wherever the roadmap lives
  now.

## Metadata, SEO & navigation

- [x] **11. 🟡 Add `description:` front matter to pages missing it.** Improves SEO and search
  snippets. Missing on at least: `installation/configuration.md`, `installation/install-docker.md`,
  `platforms/install-on-azure-arm.md`, `platforms/README.md`, `installation/README.md`,
  `developer-guides/README.md`.

- [x] **12. 🟡 Enable "Last updated" (and optionally reading time) on docs.** Add
  `showLastUpdateTime` / `showLastUpdateAuthor` to the `docs` preset options in
  `docusaurus.config.js`. Readers currently can't tell how fresh a page is.

- [x] **13. 🟢 Add a custom 404 page.** Given the volume of migrated/redirected URLs, a helpful
  404 (`src/pages/404.js`) with search + top links reduces dead-ends when a redirect is missed.

- [x] **14. 🟢 Tighten broken-link policy once content is clean.** Build is clean today, so
  consider switching `onBrokenLinks` / `onBrokenAnchors` from `'warn'` to `'throw'` in
  `docusaurus.config.js` to prevent regressions in CI.

## Clarity & structure

- [x] **15. 🟡 Split the giant scripting reference.** `developer-guides/scripting/README.md`
  is ~500+ lines covering many topics. Break into subpages (basics, HTTP requests, helper
  methods, examples) with a short overview, so each is navigable and linkable.

- [x] **16. 🟡 Clarify Cloud vs. self-hosted base URLs in examples.** Many samples hardcode
  `https://cloud.squidex.io` (~26 pages). Add a consistent note that self-hosters should
  substitute their own domain, ideally via a reusable snippet/callout.

- [x] **17. 🟢 Standardize admonitions.** Convert prose "Note:/Important:/Hint:" lines to
  Docusaurus admonitions (`:::note`, `:::tip`, `:::caution`) for consistent styling and
  scannability across the docs.

## Assets & quality

- [x] **18. 🟡 Audit images (~376 referenced).** Check for missing/oversized/retina-blurry
  screenshots, and add meaningful `alt` text for accessibility. Replace any screenshots that
  show an outdated admin UI.

- [x] **19. 🟢 Add a link checker to CI.** External links (forum, Trello, cloud endpoints,
  third-party docs) aren't validated by the build. Add a scheduled external-link check so dead
  outbound links get caught over time.

- [x] **20. 🟢 Review landing/entry experience.** `docs/README.md` is a thin welcome. Consider a
  clearer "choose your path" layout (Cloud vs. self-host vs. contributor), prominent search,
  and links to the most-visited pages (API, rules, schemas) to orient new users.

---

### Notes
- Keep `05-integrated/` untouched here — those files are in-app help loaded from a hard-coded
  raw-GitHub path and are not part of this site (see `CLAUDE.md`).
- Re-run `npm run build` after changes; it should continue to report no broken links/anchors.

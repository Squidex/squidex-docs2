# Docs TODO — content gaps vs. the current Squidex feature set

Comparison of the docs in this repo against Squidex capabilities through **v7.24.0 (2026‑09‑28)**,
based on the [Squidex CHANGELOG](https://github.com/Squidex/squidex/blob/master/CHANGELOG.md).

Priority legend: 🔴 wrong/misleading today · 🟠 major feature undocumented · 🟡 thin/stale content.

---

## 🔴 Factually wrong or misleading right now

1. ✅ **Rewrite the Rules docs for the new Flows system.**
   `docs/02-documentation/concepts/rules.md` (and the whole `rule-formatting/` section) describes the
   old *Trigger → Action* model. v7.19.0 replaced it with a **flows** system ("Rules: New workflow
   (flows) system"). The page is now structurally wrong: it should explain flows, flow steps, and how
   existing rules map onto them. Highest‑impact item on this list.

2. ✅ **Fix the false GraphQL‑mutations statement.**
   `api-overview/README.md` says *"Mutations have not yet been implemented…"*. GraphQL mutations exist
   (v7.14.0 fixed JSON variables in mutations, implying they shipped earlier). Remove the claim and add
   a short mutations section with an example.

3. ✅ **Correct the content‑status / "Archived" description.**
   `concepts/content/README.md` lists only Draft / Published / Archived and barely mentions workflows.
   Status is workflow‑driven and configurable; rewrite to reference the Workflows concept rather than a
   fixed 3‑state model.

4. ✅ **Fix the DateTime API example typo.**
   In `concepts/schemas/README.md` the DateTime sample is `"iv": 2021-01-10T00:00:00z"` — missing the
   opening quote and lowercase `z`. Should be a valid quoted ISO‑8601 string.

5. ✅ **Audit the Cloud CDN section.**
   *Done:* `api-overview/README.md` no longer marks the CDN as BETA. It is implemented via Fastly, the
   `contents.squidex.io` endpoints are current, and the "costs reduced by 50%" claim still holds and was kept.

---

## 🟠 Major features with no documentation

6. ✅ **AI features (OpenAI / DALL·E).** Documented in `concepts/ai.md`: the chat assistant with
   conversation history (v7.19.0), text/article generation with `<IMG>` image placeholders (v7.14.0),
   DALL·E image generation, AI schema generation (v7.21.0), and the `CHATBOT__OPENAI__*` configuration.

7. ✅ **Rich Text field.** Added a Rich Text field-type section to `concepts/schemas/README.md`
   (JSON document, GraphQL `html`/`markdown`/`text` rendering, embedded assets/content and the
   `plainHtml` node), and added the Rich Text option to the String-editor list.

8. ✅ **Database / storage backends.** Added a "Database and storage" section to
   `installation/configuration.md` covering `STORE__TYPE` / `EVENTSTORE__TYPE`, the SQL providers
   (Postgres, MySQL, SQL Server) with the MySQL caveats, the MongoDB derivates (FerretDB, DocumentDB,
   CosmosDB) and the `assetStore` options.

9. ✅ **Content export to CSV/JSON.** v7.24.0 added background export jobs
   (`POST apps/{app}/schemas/{schema}/contents/export`) and an export dialog. Document it in the content
   and API sections.

10. ✅ **Bulk / update statements (Upsert, Update, Patch).** Added a "Bulk operations" section to
    `api-overview/README.md` documenting `POST /api/content/{app}/{schema}/bulk`, every job type
    (Upsert, Create, Update, Patch, ChangeStatus, Delete, Validate), the job fields and request
    options, with an example and a note about the asset bulk endpoint.

11. ✅ **Auto‑translation.** Added an "Automatic Translation" section to `concepts/localization.md`
    covering the **Autotranslate** UI action, the DeepL / Google Cloud provider configuration keys and
    a pointer to the `translate` scripting helper (already documented in the scripting reference's
    Execution and Variables page).

12. ✅ **Asset scripting.** Already covered on this branch: the scripting `README.md` documents how to
    define asset scripts (Annotate/Create/Move/Delete/Update) and `scripting/execution-and-variables.md`
    documents the asset `ctx` variables and the `command` object. No further change needed.

13. ✅ **Cron‑job rule/flow trigger.** Already documented in `concepts/rules.md`: the Cron job trigger
    is listed in the triggers table with the 4‑hour minimum interval note. No further change needed.

14. ✅ **Content indexes.** Added an "Indexes" section (UI tab + `indexes` API endpoints, background
    job behaviour) and a "Deleting a Schema" section (soft vs. `?permanent=true` deletion) to
    `concepts/schemas/README.md`.

15. ✅ **New schema field capabilities.** Added a "Search Fields" section (up to 4 contains-match
    fields alongside the full-text index) and a "User Info" field type (API key + role, `ApiKey`
    auth header, Default Role) to `concepts/schemas/README.md`.

---

## 🟡 Thin, empty, or stale pages

16. ✅ **Empty landing pages.** Filled `concepts/README.md` with a grouped index of all concept pages,
    and `software-development-kits/README.md` with an overview table of the four SDKs.

17. ✅ **Reconcile the SDK list.** Updated the SDK landing page description and added a table listing
    .NET (`Squidex.ClientLibrary`), TypeScript/JavaScript (`@squidex/squidex`), Java (`io.squidex:squidex`)
    and PHP (`squidex/squidex`) with their registries, plus a note that the TypeScript SDK is the JS/Node
    one (no separate JS package).

18. ✅ **Flesh out the Content concept page.** Added "Versions and History" (version/ETag, view/compare/
    restore, the `GET .../{id}/{version}` endpoint), "Drafts" (New Draft, published vs. draft, `X-Unpublished`)
    and "Editing Multiple Items" (list multi-select + the bulk API) sections to `concepts/content/README.md`.

19. ✅ **Team‑level identity / custom OIDC.** Added a "Single Sign-On with a Custom OIDC Server" section to
    `concepts/teams.md` (domain, display name, authority, client, DNS verification, auth API), an "Additional
    OIDC Options" table incl. the `oidcPrompt` parameter to `installation/install-identity.md`, and
    cross-links from `external-identity-providers/README.md`.

20. **Refresh stale references, screenshots and scripting reference.**
    - ✅ Verified Subscriptions pricing / API limits in `subscriptions.md` against the live pricing page
      (Free 20k, Basic 100k/300k, Pro 500k/1.5M, Business 1.5M/4.5M, 0.2€ / 1000 overage) — still current.
    - ✅ Confirmed the Roadmap Trello board link in `roadmap.md` still resolves to the public "Squidex
      Roadmap" board — still canonical.
    - ✅ Added the scripting `console.log/info/warn/error/debug` helpers to
      `developer-guides/scripting/execution-and-variables.md`.
    - ⬜ **Remaining:** audit/reshoot the dated 2022–2023 `static/images/squidex/*.png` screenshots (dark
      theme / current UI). This is a large, self-contained migration (define a shot in `screenshots/shots.ts`
      per image, capture against a configured instance, repoint each doc) — best done as its own effort.

---

### Notes
- `04-next/3.0-compatibility.md` is already clearly marked as a historical reference — leave as‑is.
- Several items above pair a *concept* page with an *API/developer‑guide* page; update both so they stay
  consistent.

---

# Round 2 — content & editorial quality (vs. the Docs Program goals)

Items 1–20 above close *feature* gaps. These 20 target **how the docs read and are organised**, measured
against [`squidex-docs-program.md`](docs/01-getting-started/contributing-and-developing/squidex-docs-program.md):
a clear goal and audience per page, *explain the system not just the clicks*, build on existing pages instead
of duplicating, stay self-contained and reproducible, and reference every numbered screenshot callout in prose.

**No catch-all pages.** The program names *Best Practices* and *FAQ* as content *categories*, but we do **not**
want standalone "Best Practices" or "FAQ" pages — that content belongs inside the specific topic page it
relates to (performance notes on the API/schema pages, a hardening section in the installation pages, common
questions answered where the feature is documented). The items below place each piece on a real topic page.

Priority legend: 🔴 wrong/misleading today · 🟠 missing category or major content · 🟡 thin/editorial.

## 🔴 Wrong or broken-looking right now

21. ✅ **Fix the leftover GitBook bare-filename links.** *Done:* replaced the filename link text with each
    target page's title and dropped the stray `"mention"` attributes across 43 files (repo-wide). Nearly every concept/developer page opens with a
    link whose *text is the filename*, e.g. `[introduction-and-use-case.md](../introduction-and-use-case.md)`
    (see `concepts/rules.md`, `concepts/schemas/README.md`, `concepts/apps.md`, `concepts/localization.md`,
    `concepts/permissions.md`, `concepts/workflows.md`, `api-overview/authentication.md`). Others carry a
    stray `"mention"` title (`developer-guides/workflows.md`). They render as literal filenames and read as
    broken. Replace with descriptive link text (ideally a styled admonition, "New here? Start with the
    FoodCrunch use case"). Repo-wide pass.

22. ✅ **Correct the Roles & Permissions page.** *Done:* fixed the "no write access" typo, removed the stray
    Editor sentence from the Developer role, and added an intro + Roles note distinguishing *contributor*
    from *client* permissions. `concepts/permissions.md` has a typo that inverts meaning —
    *"gives you read access to all schemas in your App, but now write access"* (should be **no** write
    access) — and the **Developer** role paragraph has a stray pasted sentence about the Editor role. While
    there, clearly separate *client* permissions from *contributor/user* permissions, which the page
    currently blurs.

## 🟠 Major content missing from existing pages

23. ✅ **Expand external identity providers beyond Azure AD.** *Done:* rewrote the README with a "How it
    works" section (redirect-URL table, enable/disable rule) and Microsoft, Google, GitHub and custom-OIDC
    sections, each with the verified `IDENTITY__*` keys and `/signin-*` redirect URLs. `installation/external-identity-providers/`
    is ~90 words with a single Azure AD walkthrough. Add the other common providers on the same page
    (Google, GitHub and a generic OIDC/OAuth setup), each with the config keys and redirect URL, so
    self-hosters aren't left to guess from one example.

24. ✅ **Add content-modelling guidance inside the Schemas section.** *Done:* added a "Modelling
    Relationships" page under the schemas section (shared-vs-owned decision, references, one-to-many /
    many-to-many, direction rule, arrays vs. components, singletons, hierarchies/menus), wired it into the
    sidebar and cross-linked it from the Schemas README. `schemas/README.md` documents field
    *types* but never *how to model a use case*. Add a "Modelling relationships" page (or section) under
    the schemas section: references vs. components vs. arrays vs. nested schemas, one-to-many / many-to-many
    and reference **direction** (the schemas page warns about it in one line — expand it), singleton /
    "settings" schemas, and modelling a hierarchy or menu. Keep it on the schemas topic, not a new category.

25. ✅ **Answer the recurring questions where the feature is documented.** *Done:* added an explicit "Why
    is my content not returned by the API?" answer to the Content page and a "Cloud or self-hosting cheaper?"
    entry to the Subscriptions FAQ. Token lifetime (authentication), `iv`/fallback (localization) and CDN
    caching (api-overview) were already answered clearly on their topic pages, so they were left as-is to
    avoid duplication. Instead of an FAQ page, fold the
    common forum questions into the relevant topic page as short, clearly-headed answers: token lifetime →
    authentication; `iv` meaning and fallback → localization; "why is my content not in the API"
    (publish/workflow) → content/workflows; Cloud vs. self-hosted cost → subscriptions; CDN caching →
    api-overview. Each a tight paragraph that links onward.

26. ⬜ **Fill the empty Tutorials landing.** `developer-guides/tutorials/README.md` is a heading with no body,
    and the existing `building-a-nextjs-blog-with-squidex.md` is not introduced or linked from it. Add an
    intro (audience, what each tutorial builds) and link the Next.js tutorial — or merge Tutorials with
    Quick-Start so there is one clear "build something" entry point.

27. ⬜ **Rewrite the Quick-Start landing.** `quick-start-guides/README.md` is three bare filename links and a
    vague intro. The program is explicit that a good quick-start *states prerequisites and explains the
    decisions*. Add: who it's for, prerequisites (a Squidex App + client), what each guide teaches, and
    expected outcome — with descriptive links, not `vue.js-blog-with-squidex.md`.

28. ⬜ **Add a dedicated GraphQL guide.** GraphQL lives only inside `api-overview/README.md`. Developers need
    a standalone page: queries, `flatData` vs. nested data, filtering & pagination, resolving references and
    assets, components/union types, and when to prefer GraphQL over REST (tie to the cost table).

29. ⬜ **Add an API errors & status-codes reference.** No page documents the standard error body, validation
    error shape, `401/403` (auth/permission), `409/412` (optimistic concurrency via `expectedVersion`) or
    `429` (rate limit). Authentication only hints at `401`. One reference page, cross-linked from
    api-overview and authentication.

30. ⬜ **Add a "Consuming webhooks" how-to.** `concepts/rules.md` gives the `X-Signature` formula
    (`ToBase64String(Sha256(RequestBody + Secret))`) but no worked verification example, no sample payload
    per step, and no consumer-side guidance (idempotency, responding fast, handling retries). Add this as a
    section on the rules/webhooks page with a Node and C# verification snippet.

31. ⬜ **Expand the Assets concept page.** `concepts/assets/README.md` (~200 words) covers upload/folders but
    omits the main developer story: image **delivery** URL parameters (resize, `format`=webp/avif, quality,
    `mode`/focus-point cropping), the resizer service (link `configuration/deploying-the-image-resizer-service.md`),
    the protected-asset token flow, and metadata extraction. Pair with `assets-api.md`.

32. ⬜ **Add a security / hardening section to the installation docs.** `installation/configuration.md` is a
    reference, not guidance. Add a hardening section *on the installation/configuration pages themselves*:
    HTTPS/reverse proxy and correct base URL, the initial admin user, rotating secrets, `IDENTITY__SHOWPII`,
    CORS, and disabling open sign-up. Keep it with installation — not a separate best-practices page.

33. ⬜ **Add an "Upgrading Squidex" guide.** Self-hosters have no proactive upgrade path — only the reactive
    "my migration is broken" entry in troubleshooting. Document: back up first, how to move the Docker tag,
    how migrations run on start-up, and how to read the CHANGELOG for breaking changes.

34. ⬜ **Add a backup & disaster-recovery guide.** `concepts/backups.md`, `troubleshooting/restore-deleted-apps.md`
    and the `mongodump` steps in troubleshooting are scattered. Consolidate into one strategy page: what the
    built-in backup includes vs. a raw DB dump, where backups live, scheduling, and *testing your restore* —
    Cloud vs. self-hosted.

## 🟡 Thin or editorial

35. ⬜ **Flesh out the Apps concept page.** `concepts/apps.md` (~190 words) lists what an App contains but not
    how to *create* one, transfer/leave one, the App-vs-Team relationship, or the settings overview.
    Explain the system, not just the parts list.

36. ⬜ **Standardise the platform install pages to one template.** Depth is wildly uneven —
    `install-on-weeny-cloud.md` (~70 words), `install-on-render.md` (~160), `install-on-heroku.md` (~310) vs.
    the fuller ones. Define a template (prerequisites → steps → required env/config → verify the instance →
    first login → link to troubleshooting) and bring the thin pages up to it, so each is self-contained.

37. ⬜ **Add a Glossary.** Core terms (`iv`/invariant, partitioning, flow/trigger/step, enriched event,
    component vs. reference, master/fallback language, App vs. Team) are re-defined inline across many pages.
    A glossary gives one canonical definition to link to and cuts duplication.

38. ⬜ **De-duplicate the FoodCrunch boilerplate.** The identical *"This documentation is based on the
    FoodCrunch use case…"* block is pasted at the top of ~10 pages. Replace with a single reusable admonition
    component, and make `introduction-and-use-case.md` unmistakably the "read this first" page (audit it for
    the full sample schema + "what you'll build" so the cross-references actually pay off).

39. ⬜ **Audit the query/filter page for pagination & performance.** Verify `api-overview/api.mdx` documents
    `$top`/`$skip` and their limits, total-count headers, `$search` vs. `$filter`, and cursor-style paging;
    add a performance note cross-linking the new custom **Indexes** (schemas page) so large-collection
    queries are covered.

40. ⬜ **Screenshot editorial pass (program rule).** The program requires *every numbered callout to be named
    in the prose by its number*, and images to carry meaningful alt text. Audit pages with numbered
    screenshots (e.g. `concepts/workflows.md`, `concepts/permissions.md`, `developer-guides/workflows.md`)
    for callouts that appear in the image but not the text, and fix weak/duplicated alt text. Also expand the
    thin `developer-guides/scripting/use-cases.md` with a few concrete recipes while in this area.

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

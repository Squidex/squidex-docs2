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

10. **Bulk / update statements (Upsert, Update, Patch).** v7.14.0 added these; v7.24.0's "Create content"
    flow step supports upsert + patch. Document the bulk/update API — currently absent.

11. **Auto‑translation.** Scripting `translate` method (v7.7.0) and the UI translation flow are
    undocumented. Add to `concepts/localization.md` and the scripting helper reference.

12. **Asset scripting.** v7.4.0 added scripting to asset queries. The `scripting/` section only covers
    content; add an asset‑scripting page and asset script variables.

13. **Cron‑job rule/flow trigger.** v7.19.0 added a cron trigger (min 4h interval). Document it alongside
    the content/asset triggers in the rules/flows docs.

14. **Content indexes.** v7.16.0 added APIs and UI to create indexes for contents (plus permanent schema
    deletion via API). Both are undocumented and relevant to performance/ops.

15. **New schema field capabilities.** v7.22.0 added **Search fields** (string fields added to full‑text
    search) and **User Info fields** (hold API keys for auth). Add both to the schema docs.

---

## 🟡 Thin, empty, or stale pages

16. **Empty landing pages.** `concepts/README.md` and `software-development-kits/README.md` contain only a
    heading. Add real overviews/indexes.

17. **Reconcile the SDK list.** The SDK page description says only ".NET Standard and TypeScript", but
    Java and PHP pages exist. Confirm the full set (incl. JS), add a JS/Node entry if applicable, and note
    current package versions.

18. **Flesh out the Content concept page.** Add content versioning, drafts vs. published versions,
    comparing/restoring a version (v7.2.0 fetch‑by‑version endpoint), and bulk editing — the page is
    currently ~40 lines and mostly a happy‑path screenshot walk‑through.

19. **Team‑level identity / custom OIDC.** v7.14.0 added custom OIDC servers for teams and an OIDC
    `prompt` parameter. Add to `installation/external-identity-providers/` and the Teams concept page.

20. **Refresh stale references, screenshots and scripting reference.**
    - Verify Subscriptions pricing / the API cost table (`subscriptions.md`, `api-overview`) against
      current plans.
    - Confirm the Roadmap Trello board link (`roadmap.md`) is still the canonical source.
    - Many screenshots are dated 2022–2023 and predate the v7.24.0 **dark theme** and UI changes — audit
      and reshoot the most outdated ones.
    - Add the new scripting `console.log/info/warn/error/debug` helpers (v7.24.0) to the scripting
      reference.

---

### Notes
- `04-next/3.0-compatibility.md` is already clearly marked as a historical reference — leave as‑is.
- Several items above pair a *concept* page with an *API/developer‑guide* page; update both so they stay
  consistent.

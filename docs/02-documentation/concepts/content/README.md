---
description: Learn About Adding and Viewing Your Content on Squidex
---

# Content

:::tip New to the examples?

These examples use the **FoodCrunch** sample project — see [Introduction and Use Case](../../introduction-and-use-case.md) for the schemas and data they refer to.

:::

**Content** is where you can add or view your actual (existing) content.

:::info

Content can only be added on a published schema.

:::

Every content item has a **status**. The available statuses, and the transitions allowed between them,
come from the schema's **workflow**, so they are fully configurable rather than a fixed set. Out of the
box a schema uses the default workflow with three statuses:

1. **Draft** - a new or unpublished item; it is not served by the content API. Clicking **Save** keeps an item in draft.
2. **Published** - the item is live and returned by the content API. Clicking **Save and Publish** moves it here.
3. **Archived** - the item is retired and hidden from the normal content list.

Because status is workflow-driven, you can add your own statuses, restrict who may perform a transition,
and gate transitions on conditions. See the [Workflows](../workflows.md) concept for details.

:::info Why is my content not returned by the API?

This is the most common surprise for new users. The content API serves the **published** version of
an item only. If you created an item but `GET /api/content/{app}/{schema}` returns nothing, the item
is almost certainly still in **Draft** — use **Save and Publish** (or move it to Published through its
workflow). To read unpublished items deliberately, send the `X-Unpublished` header (see
[Drafts](#drafts) below). Note also that content can only be added on a **published schema**.

:::

To add content to your schema click on the **Schema** (1) i.e `startups` (in this example) and then click **+ New** (2).

![Add/view content](/images/squidex/add-view-content.png)

Then add content depending on the schema. For our _FoodCrunch_ use case, we will add information about a few emerging food startups.

![Adding Content](/images/squidex/adding-content.png)

When complete, click **Save** (3) if you don't want to publish immediately or, click **Save and Publish** if you want to publish immediately.

![Saving the content](/images/squidex/saving-the-content.png)

### Other operations on content

* Clone
* Delete
* [Schedule a status change](scheduled-publishing.md), for example to publish at a later date
* [Export to CSV or JSON](export.mdx)

## Versions and History

Every change to a content item creates a new **version**. The version is a steadily increasing number
that is also returned as an `ETag` by the API, so you can use it for [optimistic concurrency](../../developer-guides/api-overview/README.md)
(pass `expectedVersion` to make a write fail if the item has changed in the meantime).

In the content editor you can open the **History** of an item to:

* **View** an earlier version — the editor shows a banner such as _Viewing version 5_.
* **Compare** a version with the current one to see what changed.
* **Restore** a version, which copies its data into a new version so nothing is lost.

You can also fetch a specific version through the API:

`GET /api/content/{app}/{schema}/{id}/{version}`

## Drafts

A published content item is live: every change you save is immediately served by the content API. When
you need to prepare a larger change without affecting the live version, create a **New Draft**.

While a draft exists, the item has two versions: the **published** version that the API keeps serving,
and the new draft version you edit. When the draft is ready, publish it to replace the live version; or
discard it to keep the published version unchanged.

:::info

By default the content API returns the published version. Add the `X-Unpublished` header (or query the
item by its draft version) to retrieve the draft instead.

:::

## Editing Multiple Items

To change many items at once, select them in the content list with the checkboxes and apply an action —
for example publish, unpublish or delete the whole selection. For larger, scripted changes (importing
data, patching a field across all items, changing status by query) use the
[bulk endpoint](../../developer-guides/api-overview/README.md#bulk-operations) of the API.

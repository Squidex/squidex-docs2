---
description: Learn About Adding and Viewing Your Content on Squidex
---

# Content

This documentation is based on the _FoodCrunch_ use case. Please open the link below alongside this page to understand the examples.

[introduction-and-use-case.md](../../introduction-and-use-case.md)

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

To add content to your schema click on the **Schema** (1) i.e `startups` (in this example) and then click **+ New** (2).

![Add/view content](/images/squidex/add-view-content.png)

Then add content depending on the schema. For our _FoodCrunch_ use case, we will add information about a few emerging food startups.

![Adding Content](/images/squidex/adding-content.png)

When complete, click **Save** (3) if you don't want to publish immediately or, click **Save and Publish** if you want to publish immediately.

![Saving the content](/images/squidex/saving-the-content.png)

### Other operations on content

* Clone
* Delete
* [Export to CSV or JSON](export.mdx)

---
description: How to Model Relationships and Structured Data Between Your Content.
---

# Modelling Relationships

This documentation is based on the _FoodCrunch_ use case. Please open the link below alongside this page to understand the examples.

[Introduction and Use Case](../../introduction-and-use-case.md)

The [Schemas](README.md) page describes every field *type*. This guide is about the decision that
comes before you pick a type: **how to structure content that relates to other content.** Squidex
gives you four tools for this — references, components, arrays and nested schemas — and choosing the
right one up front saves a painful migration later.

## The Core Question: Shared or Owned?

Almost every modelling decision comes down to one question about the related data:

* **Is it shared and managed on its own?** A startup is referenced by many articles, has its own
  editing workflow and its own URL. It exists independently of any article that mentions it. Use a
  **Reference**.
* **Does it only exist as part of its parent?** The list of founders of a startup has no meaning
  on its own, is never queried independently and is edited together with the startup. Embed it with
  an **Array** or a **Component**.

If you are unsure, ask whether an editor would ever open that item on its own. If yes, it is a
reference; if no, it is embedded.

## References: Linking Independent Content

A [Reference field](README.md#references) stores the IDs of other content items. Both sides are
created, edited and published independently, which makes references the right tool for genuine
relationships between first-class content.

### One-to-Many

In _FoodCrunch_, a `magazine` article is written about one `startup`, but a startup can appear in
many articles. This is a **one-to-many** relationship.

Model it by putting a reference field **on the "many" side** — add a `startup` reference to the
`magazine` schema — and restrict it to a single item with the field's **max items = 1** validation.
Each article then points at its startup, and you find all articles for a startup by querying
articles that reference it.

### Many-to-Many

If an article could cover several startups and a startup appears in many articles, use the same
reference field but allow more than one item. The relationship is still stored on one side only.

### Choose the Direction Deliberately

:::warning

Always store the reference on the side that has **few** links, and point it at the side that has
many. A `magazine` article references a handful of startups; a `startup` could be referenced by
thousands of articles. Referencing startups *from* articles is cheap; trying to list every article
*on* the startup would mean a field with thousands of IDs — slow to load and awkward to edit.

:::

When you delete a referenced item, Squidex removes its ID from all referencing content with a
background clean-up job that can take a few minutes. Always handle the short window where a reference
still points at deleted content — see the note on the [References field](README.md#references).

## Embedded Data: Arrays, Nested Schemas and Components

When the related data is *owned* by its parent, embed it. There are three ways to do so.

### Arrays and Nested Schemas

An [Array field](README.md#array) holds a list of items that all share the **same** structure, the
*nested schema*. The founders of a startup — each with a `name` and a `position` — are a natural
array: the data is a fixed shape, lives only inside the startup and is never queried on its own.

Use an array when:

* every item has the same fields, and
* the data belongs to exactly one parent.

### Components

A [Component](README.md#component) (single) or [Components](README.md#components) (list) field embeds
items whose structure is defined by **another schema**, and — crucially — the list can **mix
different schemas**. This is how you build flexible, block-based content: a page body made of a
*text block*, an *image block* and a *quote block*, in any order.

Reach for components instead of an array when the embedded items can be of **different types**. Reach
for an array when they are all the same.

### Reference vs. Component — a Quick Comparison

| You want…                                                        | Use           |
| ---------------------------------------------------------------- | ------------- |
| Content edited and published on its own, reused in many places   | **Reference** |
| Content that only exists inside its parent, always one shape     | **Array**     |
| Embedded blocks that can be of several different shapes          | **Components** |
| A single embedded block of a fixed shape                         | **Component** |

## Singleton ("Settings") Schemas

Sometimes you need exactly **one** content item: global site settings, a homepage configuration, a
footer. Create the schema with the **Singleton** type. Squidex creates a single content item with a
fixed, predictable ID, so your application can fetch it without first querying for it, and editors
cannot accidentally create a second one.

Use singletons for configuration-style content that there should only ever be one of.

## Hierarchies and Menus

Tree structures — a navigation menu, nested categories — are a special case of references.

* Give the schema a **self-reference** field (a category that references its parent category) to
  model arbitrary depth. Keep the reference on the child pointing at the parent, following the
  [direction rule](#choose-the-direction-deliberately) above.
* For an **ordered** structure such as a navigation menu, prefer a singleton "menu" schema with a
  [Components](README.md#components) field, where each component is a menu entry that in turn
  references the target content. The order is then explicit and editable by drag-and-drop, which a
  pure reference graph cannot give you.

## Rules of Thumb

* Model the reference on the side with fewer links; point it at the side with many.
* Embed data that has no life of its own; reference data that does.
* Same shape → array; mixed shapes → components.
* Exactly one of something → singleton schema.
* Always handle content that references a just-deleted item.

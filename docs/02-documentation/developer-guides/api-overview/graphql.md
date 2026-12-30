---
description: Query and shape your content with the generated GraphQL API.
---

# GraphQL

:::tip New to the examples?

These examples use the **FoodCrunch** sample project — see [Introduction and Use Case](../../introduction-and-use-case.md) for the schemas and data they refer to.

:::

Every App has its own [GraphQL](https://graphql.org) endpoint that is **generated from your schemas**,
so the available query fields, arguments and types always match your content model. This page is a
practical guide to querying it; for the endpoint basics and content **mutations** (creating and
updating content) see the [GraphQL section of the API overview](README.md#content-graphql-api).

:::info Base URL

The examples use the Squidex Cloud base URL `https://cloud.squidex.io`. Replace it with your own
domain for a self-hosted installation.

:::

## The Endpoint and the Explorer

The GraphQL endpoint for an App is:

```
https://cloud.squidex.io/api/content/{app}/graphql
```

Open it in a browser to get **GraphiQL**, an interactive explorer with auto-completion and the full,
always-current documentation for *your* schemas — the fastest way to discover the exact field names.

:::info Schema cache

The generated GraphQL schema is cached per App with a time-to-live of **10 minutes**, so it can take
up to 10 minutes before changes to your Squidex schemas appear in the GraphQL endpoint.

:::

## Generated Query Fields

For every schema, Squidex generates a set of query fields. For a schema named `startups` (GraphQL type
name `Startups`) you get:

| Field                              | Returns                                                            |
| ---------------------------------- | ----------------------------------------------------------------- |
| `queryStartupsContents`            | A list of content items.                                          |
| `queryStartupsContentsWithTotal`   | `{ total, items }` — the list plus the total count, for paging.   |
| `findStartupsContent`              | A single item by `id`.                                            |
| `findStartupsSingleton`            | The single item of a [singleton](../../concepts/schemas/modelling-relationships.md#singleton-settings-schemas) schema. |

There is also `queryContentsByIds` to fetch items of **any** schema by their IDs.

## `flatData` vs. `data`

Each content item exposes its fields in two shapes:

* **`data`** mirrors the raw API: every field is partitioned by language, so you read
  `data { name { iv } }` for a non-localized field or `data { description { en } }` for a localized one.
* **`flatData`** flattens each field to a single value using the requested or fallback language, so you
  read `flatData { name }`. This is usually what you want.

```graphql
{
  queryStartupsContents {
    id
    flatData {
      name
      description
    }
  }
}
```

## Filtering, Sorting and Paging

The query fields accept the following arguments:

| Argument  | Description                                                                           |
| --------- | ------------------------------------------------------------------------------------- |
| `top`     | The maximum number of items to return (page size).                                    |
| `skip`    | The number of items to skip — combine with `top` to page through results.             |
| `filter`  | An [OData `$filter` expression](api.mdx) to select items, e.g. `data/name/iv eq 'FoodCo'`. |
| `orderby` | An OData ordering expression, e.g. `data/name/iv asc`.                                 |
| `search`  | A full-text search term across all fields.                                            |

```graphql
{
  queryStartupsContentsWithTotal(
    top: 20
    skip: 0
    filter: "data/funding/iv gt 100"
    orderby: "data/name/iv asc"
  ) {
    total
    items {
      id
      flatData { name funding }
    }
  }
}
```

Use `...WithTotal` whenever you need to show "page X of Y": `total` is the full count ignoring `top`
and `skip`, while `items` is the current page.

## Resolving References

A reference field resolves directly to the referenced content, so you can fetch related items in a
**single request** instead of making a second call per ID. In _FoodCrunch_, a `magazine` article
references a `startup`:

```graphql
{
  queryMagazineContents {
    flatData {
      title
      startup {
        flatData { name }
      }
    }
  }
}
```

When a reference field allows **more than one schema**, it resolves to a union type; select the fields
per schema with inline fragments. _FoodCrunch_ has no such field, so this example uses a hypothetical
`related` field that can reference both startups and magazine articles:

```graphql
flatData {
  related {
    __typename
    ... on Startups { flatData { name } }
    ... on Magazine { flatData { title } }
  }
}
```

### Backlinks

From a referenced item you can also walk the relationship **backwards** with the generated
`referencing...` and `references...` fields — for example, from a startup, list the articles that
reference it:

```graphql
{
  queryStartupsContents {
    flatData { name }
    referencingMagazineContents {
      flatData { title }
    }
  }
}
```

## Assets

An asset field resolves to the asset objects, so you can read an image's URL and metadata inline. In
_FoodCrunch_, a `magazine` article has its teaser images in the `image` field:

```graphql
{
  queryMagazineContents {
    flatData {
      title
      image {
        id
        url
        fileName
        fileSize
        mimeType
        pixelWidth
        pixelHeight
      }
    }
  }
}
```

See the [Assets API](assets-api.md) for resizing and transforming the image behind `url`.

## Components

A [component](../../concepts/schemas/modelling-relationships.md#components) field can hold items of
different schemas, so it resolves to a union type. Select fields with inline fragments, exactly like a
multi-schema reference. This example uses a hypothetical `blocks` field with `textBlock` and
`imageBlock` component schemas, which are not part of _FoodCrunch_:

```graphql
flatData {
  blocks {
    __typename
    ... on TextBlockComponent { text }
    ... on ImageBlockComponent { image { url } }
  }
}
```

## GraphQL or REST?

GraphQL is the better choice when you want to **shape the response** and **follow relationships in one
round trip** — fetch an article, its teaser images and its referenced startup in a single request,
returning only the fields you name. The REST [Content API](README.md) is simpler for straightforward
reads and writes and is the only option for some management operations.

Keep two cost/caching points in mind (see the [cost table](README.md#cloud-costs) and
[CDN section](README.md#how-caching-works)):

* On Squidex Cloud a GraphQL query costs **2 API calls** versus 1 for a REST content query.
* The CDN only caches `GET` requests. GraphQL is usually sent as a `POST`, which bypasses the CDN cache;
  the endpoint also [accepts `GET`](https://graphql.org/learn/serving-over-http/#http-methods-headers-and-body)
  if you want cacheable queries.

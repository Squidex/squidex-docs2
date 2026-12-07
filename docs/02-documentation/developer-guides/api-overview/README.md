---
description: An Overview of the Different APIs
---

# API

This documentation is based on the _FoodCrunch_ use case. Please open the link below alongside this page to understand the examples.

[Introduction and use case](../../introduction-and-use-case.md)

:::info Base URL

The examples throughout the documentation use the Squidex Cloud base URL
`https://cloud.squidex.io`. If you run a self-hosted installation, replace it with
your own domain (for example `https://squidex.my-company.com`) in every URL.

:::

## Introduction

With the API you can:

* Create, change or query your content.
* Upload, download or query assets.
* Create complex queries with the GraphQL endpoint.
* Execute all management operations such as creating Apps, schemas, rules and update settings.

The Management UI uses the same API endpoints. If you can perform an action manually you can also perform the same action with code.

The next paragraph will give you a short introduction about the different API endpoints. There are also some useful links to additional pages about specific aspects of the API.

## API Endpoints

Technically, the API has only a single endpoint, but the API is distributed in several parts, with different principles and generated documentations.

### Content API

Each App has its own content API. The documentation is generated when you change your schemas and is tailored for your content structure. The documentation is cached and it might take a few minutes to be able to use the newest version for your App and schemas.

You can find the link to your Content API in the API section of the Management UI.

![Content API](/images/squidex/content-api.png)

For example, this this is the Content API for the App that serves the content for the Squidex website:

[the squidex-website API docs](https://cloud.squidex.io/api/content/squidex-website/docs)

### Content GraphQL API

For a practical guide to querying — filtering, paging, resolving references and assets, and components
— see the dedicated [GraphQL](graphql.md) page.

The [GraphQL](https://graphql.org) endpoint is also generated per App. The documentation is provided by GraphiQL, an integrated, interactive query editor. This endpoint can be used to query content items and assets, and to create, update and delete content items with [mutations](#mutations). The generated schema is cached for each API, with a time to live (TTL) of 10 minutes. Therefore, it can take up to 10 minutes before schema changes are reflected in the GraphQL endpoint.

![GraphQL](/images/squidex/graphql.png)

#### Mutations

In addition to queries, the GraphQL endpoint can create, update and delete content items. Like the query fields, the mutation fields are **generated from your schemas**, so the exact field names and input types are always visible in the interactive GraphiQL explorer for your App.

For each schema the following mutations are generated. The example field names below are for a schema named `blog`; `!` marks a required argument.

| Mutation            | Arguments                                                  | Description                                                                       |
| ------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `createBlogContent` | `data!`, `publish`, `status`, `id`                         | Create a content item. Set `publish: true` to publish it immediately.             |
| `updateBlogContent` | `id`, `data!`, `expectedVersion`                           | Update the data of a content item.                                                |
| `upsertBlogContent` | `id!`, `data!`, `publish`, `patch`, `status`, `expectedVersion` | Create the content item, or update it if it already exists.                  |
| `patchBlogContent`  | `id`, `data!`, `expectedVersion`                           | Update individual fields of a content item.                                       |
| `changeBlogContent` | `id!`, `status!`, `dueTime`, `expectedVersion`             | Change the status of a content item, e.g. to publish it. `dueTime` schedules it.  |
| `deleteBlogContent` | `id!`, `expectedVersion`                                   | Delete a content item.                                                            |

:::info

`createBlogContent` and the update/patch mutations accept an `id`, which is optional for create and
update/patch (Squidex generates one when omitted). The `data` argument has the same shape as the
content JSON, so every field is partitioned by language (`iv` for non-localized fields).

:::

A simple example that creates and immediately publishes a blog post:

```graphql
mutation {
  createBlogContent(
    data: {
      title: { iv: "Sustainable eating by FoodCo" }
      text: { iv: "..." }
    }
    publish: true
  ) {
    id
    version
    data {
      title { iv }
    }
  }
}
```

:::info Optimistic concurrency

Pass `expectedVersion` with the version you expect the content to have, and the mutation fails if
the item has been changed in the meantime. Omit it (the default is "any version") to skip the check.

:::

### General API

The rest of the API is the same for all your Apps. This includes endpoints to query and manipulate Apps, schemas, assets, rules and all settings.

For Squidex Cloud, the generated documentation can be found at:

[the Squidex API documentation](https://cloud.squidex.io/api/docs)

![General API](/images/squidex/general-api.png)

## Exporting content

You can export all content items of a schema to a **CSV** or **JSON** file. The export runs as a
background job; the equivalent UI is described in [Exporting Content](../../concepts/content/export.mdx).

Start an export with:

`POST /api/apps/{app}/schemas/{schema}/contents/export`

| Field         | Type    | Description                                                                      |
| ------------- | ------- | ------------------------------------------------------------------------------- |
| `format`      | string  | `Csv` or `Json`.                                                                |
| `unpublished` | boolean | Export the latest version of each item instead of only the published version.    |
| `fields`      | string  | Optional, comma-separated list of columns, e.g. `id, Title=data.title.iv`.        |

Example:

```bash
curl -X POST \
  https://cloud.squidex.io/api/apps/{app}/schemas/{schema}/contents/export \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{ "format": "Csv", "unpublished": false, "fields": "id, Title=data.title.iv" }'
```

The endpoint returns `204 No Content` and queues a background job. Poll the jobs of the app with
`GET /api/apps/{app}/jobs`; each finished export job exposes a `download` link under `_links` that
serves the generated file.

## Bulk operations

Instead of one request per content item, you can create, change or delete many items in a single
call. This is the fastest way to import data or to apply the same change to a set of items.

`POST /api/content/{app}/{schema}/bulk`

The body contains a list of `jobs`; each job carries its own update `type`:

| Type             | Description                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------- |
| `Upsert`         | Create the item, or update it if an item with the given `id` already exists.                 |
| `Create`         | Create a new item.                                                                           |
| `Update`         | Replace the data of an existing item.                                                        |
| `Patch`          | Update only the fields that are present in `data`, leaving the rest untouched.               |
| `ChangeStatus`   | Move the item to another `status` (for example to publish it), optionally at a `dueTime`.    |
| `Delete`         | Delete the item. Set `permanent: true` to delete it irreversibly.                            |
| `Validate`       | Validate the item without changing it.                                                       |

Each job accepts the following fields:

| Field             | Type    | Description                                                                               |
| ----------------- | ------- | ----------------------------------------------------------------------------------------- |
| `type`            | string  | One of the update types above.                                                            |
| `id`              | string  | The ID of the item to change. Optional for `Create`/`Upsert` (Squidex generates one).     |
| `query`           | object  | An alternative to `id`: a query that selects the items to change (see [Querying](api.mdx)). |
| `data`            | object  | The content data, partitioned by language, for `Upsert`, `Create`, `Update` and `Patch`.  |
| `status`          | string  | The target status for `ChangeStatus` and `Upsert`.                                        |
| `dueTime`         | string  | Optional ISO-8601 time to schedule a status change instead of applying it immediately.    |
| `permanent`       | boolean | Delete the item permanently instead of soft-deleting it (for `Delete`).                   |
| `expectedCount`   | number  | The number of items a `query` is expected to match; raise it to change more than one.      |
| `expectedVersion` | number  | The version the item must have, for optimistic concurrency. Defaults to "any version".    |

The request itself also accepts a few options:

| Field                  | Type    | Description                                                                          |
| ---------------------- | ------- | ------------------------------------------------------------------------------------ |
| `doNotScript`          | boolean | Skip schema scripts for faster inserts. Default: `true`.                              |
| `doNotValidate`        | boolean | Skip validation for faster inserts. Default: `false`.                                 |
| `enrichRequiredFields` | boolean | Also enrich required fields with their default values. Default: `false`.             |

Example that upserts one item and publishes another:

```bash
curl -X POST \
  https://cloud.squidex.io/api/content/{app}/{schema}/bulk \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "jobs": [
      {
        "type": "Upsert",
        "id": "1a8f...",
        "data": { "title": { "iv": "Sustainable eating by FoodCo" } },
        "status": "Published"
      },
      {
        "type": "ChangeStatus",
        "id": "2b9e...",
        "status": "Published"
      }
    ]
  }'
```

The response is an array with one result per job, each reporting the `contentId` and whether it
succeeded, so you can map failures back to the job that caused them.

:::info

The same mechanism exists for assets at `POST /api/apps/{app}/assets/bulk`, with jobs for annotating,
moving and deleting assets.

:::

## Cloud CDN

The Cloud version provides CDN endpoints for professional and business plans.

The CDN is implemented using [Fastly](https://www.fastly.com).

### Endpoints

There are dedicated endpoints provided for different parts of the API. The CDN isn't that valuable for management end points, such as querying schemas and settings (where you always want to retrieve the current version).  Furthermore, getting the caching behavior correct to provide up-to-date information  is not an easy task, so the decision has been made to provide specialized endpoints.

#### Contents CDN

The content CDN endpoint only provides access to your content items, including the GraphQL endpoint.

The endpoint format is: `https://contents.squidex.io/<app>/<schema>` instead of `https://cloud.squidex.io/api/contents/<app>/<schema>`.

#### Assets CDN

The assets CDN endpoint only provides access to your content items and should be used for images.

The endpoint format is `https://contents.squidex.io/<app>/<asset-id>` instead of `https://cloud.squidex.io/api/assets/<app>/<asset-id>`.

### How Caching works

In general caching only works for GET requests.

Therefore, you will not leverage the caching system of the CDN provider when you query content items using GraphQL and POST requests. However, the GraphQL specification and our implementation supports [POST, as well as GET](https://graphql.org/learn/serving-over-http/#http-methods-headers-and-body).

The CDN provider uses the URL and the authentication states as cache keys. When you make requests with a user access token, the bearer token is used as an additional cache key. When the bearer token is created for an App client, the name of the client is used. This means that when you create a new access token for the client and then repeat the request again, you will get the cached version because the name of the client has not changed.

In addition to that, we make use of [surrogate keys](https://docs.fastly.com/en/guides/purging-api-cache-with-surrogate-keys). Surrogate keys are an HTTP response header that contain IDs that make up the HTTP response. For example, when you retrieve a single content item, the response is dependent upon the content item itself, the related schema and the App it belongs to. Therefore, we also add the App ID and schema ID together with the content ID as a response header. When the App or schema ID is changed we send a purge notification to the CDN provider to delete all cached entries that contains the changed ID. This means that changing App settings such as roles, contributors and clients, purges all cached content items. This is useful when you restrict a client's permissions.

:::info

Surrogate keys header has a limitation of 16KB. Therefore, we can only serve around 400 keys.

:::

### Pricing

The same pricing structures as described in the next paragraph are applied but the costs for cached requests are reduced by 50%.

## Cloud Costs

The pricing for the Cloud version mainly depends on the number of API calls but not all API endpoints have associated costs:

| Action                                     | Costs |
| ------------------------------------------ | ----- |
| Query apps / Modify apps                   | 0 / 1 |
| Query schemas / Modify schemas             | 0 / 1 |
| Query clients / Modify clients             | 0 / 1 |
| Query contributors / Modify contributors   | 0 / 1 |
| Query languages / Modify languages         | 0 / 1 |
| Query patterns / Modify patterns           | 0 / 1 |
| Query roles / Modify roles                 | 0 / 1 |
| Query histories                            | 0     |
| Query rules / Modify rules                 | 1 / 1 |
| Query rule events / Modify rule events     | 0 / 0 |
| Query workflows / Modify workflows         | 0 / 1 |
| Query assets / Modify assets               | 1 / 1 |
| Query asset folders / Modify asset folders | 1 / 1 |
| Query asset content                        | 0.5   |
| Query contents                             | 1     |
| Query contents with GraphQL                | 2     |
| Modify contents                            | 1     |

Modifications include creations, updates and deletions.

## Additional Reference

If you want to jump into the details of how to use the API, the following articles can be helpful.

### How to Get Started with Postman

[Getting started with Postman](postman.md)

### How to Retrieve an Access Token

[Authentication](authentication.md)

### How to Use the Query System to Filter Content

[Querying and filtering content](api.mdx)

### How to Query Content with GraphQL

[GraphQL](graphql.md)

### How to Download and Resize Assets

[Assets API](assets-api.md)

### How Errors and Status Codes Work

[Errors and Status Codes](errors.md)

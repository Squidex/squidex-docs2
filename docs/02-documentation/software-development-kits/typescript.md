---
description: Learn how to use the TypeScript SDK for Node and Browsers.
---

# TypeScript

## Introduction

The SDK is mostly generated from the OpenAPI specification. You can read the [API documentation](https://cloud.squidex.io/api/docs) online.

This means that the API is fully covered, including all endpoints used by the frontend. You can also use the SDK to create and configure Apps, schemas and rules.

Use this SDK in your TypeScript or JavaScript application to integrate with Squidex CMS.

## Install the SDK

The SDK is available on [npm](https://www.npmjs.com/package/@squidex/squidex) registry. You can install it with:

```bash
npm install @squidex/squidex --save
```

or

```bash
yarn add @squidex/squidex
```

The SDK has no dependencies. It requires TypeScript 4.5 or newer and a runtime with `fetch`, for example Node.js 18 or any current browser.

:::info

This page describes version 2 of the SDK. The option `environment` of version 1 is now called `url`, `timeoutInMs` is called `timeout`, and the interceptors have been replaced by `fetcher` and `middleware`.

:::

## Instantiate the SDK

The `SquidexClient` is the main entry point for the SDK. It provides the properties for all endpoints.

You can instantiate the client using the following code snippet:

```typescript
import { SquidexClient } from "@squidex/squidex";

const client = new SquidexClient({
    appName: "your-app",
    clientId: "your-app:default",
    clientSecret: "xxx",
    url: "https://cloud.squidex.io"
});
```

The `url` parameter is optional if you are using Squidex Cloud.

### Additional Configuration

In this article, we will cover some of the important configuration values only. Have a look at the source code for all available options: [SquidexClient.ts](https://github.com/Squidex/squidex-samples/blob/master/sdks/typescript/src/wrapper/SquidexClient.ts)

#### Timeout

Configure a timeout in milliseconds to cancel unresponsive requests.

```typescript
const client = new SquidexClient({
    ...
    timeout: 5000
});
```

#### Custom Headers

Add headers to all requests. For example, the following header returns flat content without the `iv` level:

```typescript
const client = new SquidexClient({
    ...
    customHeaders: {
        "X-Flatten": "1"
    }
});
```

#### Token Store

The SDK uses the client ID and the client secret to acquire a bearer token, and handles invalidation and expiration automatically. By default the token is stored inside the client and therefore a new token is acquired when the client is cleaned by the garbage collector. However, one can define where the token is stored.

You can store the token in the browser's local storage:

```typescript
import { SquidexClient, StorageTokenStore } from "@squidex/squidex";

const client = new SquidexClient({
    ...
    tokenStore: new StorageTokenStore()
});
```

You can also store the token in the browser's session storage, under a custom key:

```typescript
const client = new SquidexClient({
    ...
    tokenStore: new StorageTokenStore(sessionStorage, "MyTokenKey")
});
```

To store the token somewhere else, implement the interface `TokenStore`.

:::warning

The client secret can be read by everybody when you use the SDK in the browser. Only do this for internal tools, and use a client with a restricted role.

:::

#### Middleware

Use the `middleware` option to run code before and after each request, for example to write a log:

```typescript
const client = new SquidexClient({
    ...
    middleware: {
        pre: async context => {
            console.log("Request", context.url);
        },
        post: async context => {
            console.log("Response", context.url, context.response.status);
        }
    }
});
```

#### Custom Fetcher

The SDK uses the global `fetch` function. Use the `fetcher` option to replace it, for example to repeat requests when the server cannot be reached:

```typescript
const NUM_ATTEMPTS = 5;

const client = new SquidexClient({
    ...
    fetcher: async (input, init) => {
        for (let attempt = 1; ; attempt++) {
            try {
                // Without await, a failed request would not be caught here and never retried.
                return await fetch(input, init);
            } catch (ex) {
                if (attempt === NUM_ATTEMPTS) {
                    throw ex;
                }
            }
        }
    }
});
```

## Use the Client

To use the client you have to use the correct property.

For example, to create a schema use the `schemas` property.

```typescript
const createdSchema =
    await client.schemas.postSchema({
        name: "my-schema",
        fields: [{
            name: "field1",
            properties: {
                fieldType: "String",
            },
        }],
        isPublished: true,
    });
```

To create or query contents, use the `contents` property.

```typescript
const createdContent =
    await client.contents.postContent("my-schema", {
        field1: {
            iv: "My-Value"
        }
    }, { publish: true });

const contents =
    await client.contents.getContents("my-schema", { $top: 20 });
```

### GraphQL

GraphQL returns contents with their references in one request:

```typescript
const result = await client.contents.postGraphQL({
    body: {
        query: "query($top: Int!) { queryBlogContents(top: $top) { id flatData { title } } }",
        variables: { top: 5 },
    },
    languages: "en",
});

for (const post of result.data.queryBlogContents) {
    console.log(post.flatData.title);
}
```

Errors in the query do not throw an exception. They are returned as `errors`. Use `unpublished: true` to get drafts.

### Error Handling

The SDK uses exceptions for error handling.

Refer to the code snippet below for an example:

```typescript
import { SquidexClient, SquidexError } from "@squidex/squidex";

const client = new SquidexClient({
    ...
});

try {
    await client.contents.postContent("my-schema", { ... });
} catch (ex) {
    if (ex instanceof SquidexError && ex.statusCode === 400) {
        console.log("Validation Error");
    }
}
```

There is also a class for each status code, for example `SquidexNotFoundError` or `SquidexForbiddenError`. The property `body` contains the error object from the API with detailed information about the problem, especially for validation errors.

## Limitations

As of this writing, the SDK has the following limitations:

1. The SDK is published as CommonJS. In ESM projects, enable [esModuleInterop](https://www.typescriptlang.org/tsconfig#esModuleInterop) in your `tsconfig.json`.
2. When logging an instance of the `SquidexError` class, only the message is written. Log the property `body` to see the details.

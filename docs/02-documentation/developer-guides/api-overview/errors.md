---
description: The error response format, HTTP status codes and how to handle them.
---

# Errors and Status Codes

The API uses standard HTTP status codes and returns a consistent error body, so you can handle
failures the same way everywhere. This page describes that body, lists the status codes you will see
and explains how to deal with the ones that need special handling.

## The Error Response

Whenever a request fails, the API returns a JSON body with the following shape:

```json
{
    "message": "Validation error.",
    "errorCode": "OBJECT_NOT_FOUND",
    "details": [
        "name: Field is required."
    ],
    "traceId": "00-6f1e...-01",
    "type": "https://tools.ietf.org/html/rfc7231#section-6.5.1",
    "statusCode": 400
}
```

| Field        | Description                                                                               |
| ------------ | ----------------------------------------------------------------------------------------- |
| `message`    | A human-readable summary of what went wrong.                                              |
| `errorCode`  | An optional, stable machine-readable code (for example `OBJECT_NOT_FOUND`).               |
| `details`    | An optional list of detailed messages — used mainly for validation, one entry per problem. |
| `traceId`    | An identifier for the request; quote it when you ask for support so the team can find the log. |
| `type`       | An optional link to more information about the status code.                               |
| `statusCode` | The HTTP status code, repeated here for convenience.                                      |

## Status Codes

| Code | Meaning                | When it happens                                                                        |
| ---- | ---------------------- | -------------------------------------------------------------------------------------- |
| 200  | OK                     | A successful read or update.                                                           |
| 201  | Created                | A resource was created.                                                                |
| 204  | No Content             | A successful request with no body, for example a delete or a queued background job.    |
| 400  | Bad Request            | [Validation](#validation-errors-400) failed, or the request was otherwise malformed.   |
| 401  | Unauthorized           | The access token is [missing, invalid or expired](#authentication-401).                |
| 403  | Forbidden              | The client or user lacks the required [permission](#permissions-403), or a script rejected the operation. |
| 404  | Not Found              | The App, schema or content item does not exist (or you cannot see it).                 |
| 408  | Request Timeout        | The request was cancelled before it completed.                                         |
| 409  | Conflict               | The change conflicts with the current state, for example creating an item whose ID already exists. |
| 410  | Gone                   | The content item has been deleted.                                                     |
| 412  | Precondition Failed    | [Optimistic concurrency](#optimistic-concurrency-412) — the item changed since the version you expected. |
| 429  | Too Many Requests      | You exceeded your [API quota or rate limit](#rate-limits-and-quota-429).               |
| 500  | Internal Server Error  | An unexpected error. Retry; if it persists, report it with the `traceId`.              |

## Validation Errors (400)

When a write fails validation, the status is `400` and the `details` array lists each problem,
typically prefixed with the field name:

```json
{
    "message": "Validation error.",
    "details": [
        "name: Field is required.",
        "fundingInMn: Must be greater than '0'."
    ],
    "statusCode": 400
}
```

Show these to the editor or log them; each entry points at the field that needs fixing.

## Authentication (401)

A `401` means the request was not authenticated. Access tokens are valid for 30 days but can expire
sooner (for example when a server certificate is replaced), so treat `401` as "fetch a new token and
retry once". See [Authentication](authentication.md#how-to-deal-with-the-access-token) for the
recommended retry pattern.

## Permissions (403)

A `403` means the identity is authenticated but not **authorized**: the client or user does not hold
the required permission, or a schema [script](../scripting/README.md) called `disallow(...)`. Check the
role assigned to the client or contributor — see [Roles & Permissions](../../concepts/permissions.md).

## Optimistic Concurrency (412)

Every content item has a version, returned as an `ETag`. To avoid overwriting someone else's change,
pass the version you expect — `expectedVersion` in the API (or the `If-Match` header). If the item was
modified in the meantime, the write fails with `412 Precondition Failed` and nothing is changed. Fetch
the current item, re-apply your change and retry. Omit `expectedVersion` (the default is "any version")
to skip the check. See [Versions and History](../../concepts/content/README.md#versions-and-history).

## Rate Limits and Quota (429)

On Squidex Cloud each plan includes a number of API calls and has a hard blocking limit above it. When
you exceed the blocking limit, further calls return `429 Too Many Requests` until the next period.
Reduce call volume (cache responses, use the [CDN](README.md#cloud-cdn), batch writes with the
[bulk endpoint](README.md#bulk-operations)) or move to a larger plan. See
[Subscriptions](../../concepts/subscriptions.md#what-happens-when-i-exceed-the-api-limits) for the
per-plan numbers.

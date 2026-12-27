---
description: Learn how to use the Python SDK.
---

# Python

## Introduction

The SDK is mostly generated from the OpenAPI specification. You can read the [API documentation](https://cloud.squidex.io/api/docs) online.

This means that the API is fully covered, including all endpoints used by the frontend. You can also use the SDK to create and configure Apps, schemas and rules.

Use this SDK in your Python application to integrate with Squidex CMS.

## Install the SDK

The SDK is available on [PyPI](https://pypi.org/project/squidex/) and requires Python 3.10 or newer. You can install it with:

```bash
pip install squidex
```

## Instantiate the SDK

The `SquidexClient` is the main entry point for the SDK. It provides the properties for all endpoints.

You can instantiate the client using the following code snippet:

```python
from squidex import SquidexClient

client = SquidexClient(
    app_name="my-app",
    client_id="my-app:default",
    client_secret="xxx",
    url="https://cloud.squidex.io",
)
```

The `url` parameter is optional if you are using Squidex Cloud.

The SDK uses the client ID and the client secret to acquire a bearer token, and handles invalidation and expiration automatically. The token is kept in memory, so create the client once and reuse it.

### Additional Configuration

| Parameter | Description |
| --- | --- |
| `timeout` | The timeout per request in seconds. |
| `custom_headers` | A `dict` with headers that are sent with each request. |
| `verify_ssl` | Set it to `False` to accept self signed certificates in test environments. |

## Use the Client

To use the client you have to use the correct property.

For example, to create a schema use the `schemas` property. There is one class for each field type, so the type is set automatically.

```python
from squidex import CreateSchemaDto, StringFieldPropertiesDto, UpsertSchemaFieldDto

created_schema = client.schemas.post_schema(
    CreateSchemaDto(
        name="my-schema",
        is_published=True,
        fields=[
            UpsertSchemaFieldDto(name="field1", properties=StringFieldPropertiesDto()),
        ],
    )
)
```

In order to work with contents, use the `contents` property. The data of a content item is a normal `dict`.

```python
created_content = client.contents.post_content(
    "my-schema",
    {"field1": {"iv": "My Value"}},
    publish=True,
)

contents = client.contents.get_contents("my-schema")

for content in contents.items:
    print(content.id, content.data["field1"]["iv"])
```

### GraphQL

GraphQL returns contents with their references in one request:

```python
result = client.contents.post_graphql(
    body={
        "query": "query($top: Int!) { queryBlogContents(top: $top) { id flatData { title } } }",
        "variables": {"top": 5},
    },
    languages="en",
)

for post in result["data"]["queryBlogContents"]:
    print(post["flatData"]["title"])
```

Errors in the query do not raise an exception. They are returned as `errors`. Use `unpublished=True` to get drafts.

### Error Handling

The SDK uses exceptions for error handling.

Refer to the code snippet below for an example:

```python
from squidex import ApiException, NotFoundException

try:
    client.schemas.get_schema("my-schema")
except NotFoundException:
    print("The schema does not exist.")
except ApiException as error:
    print(error.status, error.body)
```

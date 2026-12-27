---
description: Learn how to use the Go SDK.
---

# Go

## Introduction

The SDK is mostly generated from the OpenAPI specification. You can read the [API documentation](https://cloud.squidex.io/api/docs) online.

This means that the API is fully covered, including all endpoints used by the frontend. You can also use the SDK to create and configure Apps, schemas and rules.

Use this SDK in your Go application to integrate with Squidex CMS.

## Install the SDK

The SDK is available on [pkg.go.dev](https://pkg.go.dev/github.com/squidex/sdk-go) and requires Go 1.25 or newer. You can install it with:

```bash
go get github.com/squidex/sdk-go
```

## Instantiate the SDK

The `Client` is the main entry point for the SDK. It provides the fields for all endpoints.

You can instantiate the client using the following code snippet:

```go
import squidex "github.com/squidex/sdk-go"

client, err := squidex.NewClient(squidex.Options{
	AppName:      "my-app",
	ClientID:     "my-app:default",
	ClientSecret: "xxx",
	URL:          "https://cloud.squidex.io",
})
```

The `URL` is optional if you are using Squidex Cloud.

The SDK uses the client ID and the client secret to acquire a bearer token, and handles invalidation and expiration automatically. The token is kept in memory, so create the client once and reuse it. You can use it from several goroutines.

### Additional Configuration

| Option | Description |
| --- | --- |
| `Headers` | A map with headers that are sent with each request. |
| `HTTPClient` | An `*http.Client`, for example to configure a timeout, a proxy or self signed certificates. |

## Use the Client

To use the client you have to use the correct field.

For example, to create a schema use the `Schemas` field. There is one struct for each field type, so the type is set automatically. Optional values are pointers, which you can create with `squidex.Ptr`.

```go
createdSchema, err := client.Schemas.PostSchema(ctx, squidex.CreateSchemaDto{
	Name:        "my-schema",
	IsPublished: squidex.Ptr(true),
	Fields: []squidex.UpsertSchemaFieldDto{
		{Name: "field1", Properties: squidex.FieldPropertiesDto{Value: &squidex.StringFieldPropertiesDto{}}},
	},
})
```

In order to work with contents, describe the data with a struct and create a client for the schema.

```go
type MyData struct {
	Field1 map[string]string `json:"field1"`
}

contents := squidex.ContentsOf[MyData](client, "my-schema")

createdContent, err := contents.Create(ctx,
	MyData{Field1: map[string]string{"iv": "My Value"}},
	&squidex.ContentsPostContentOptions{Publish: squidex.Ptr(true)},
)
if err != nil {
	return err
}

result, err := contents.Query(ctx, squidex.QueryDto{}, nil)
if err != nil {
	return err
}

for _, content := range result.Items {
	fmt.Println(content.Id, content.Data.Field1["iv"])
}
```

The `Contents` field of the client provides all other endpoints for contents. The data is a `json.RawMessage` there.

### GraphQL

GraphQL returns contents with their references in one request:

```go
type Result struct {
	Posts []struct {
		FlatData struct {
			Title string `json:"title"`
		} `json:"flatData"`
	} `json:"posts"`
}

query := "query($top: Int!) { posts: queryBlogContents(top: $top) { flatData { title } } }"
variables := map[string]any{"top": 5}

result, err := squidex.GraphQL[Result](ctx, client, query, variables, &squidex.ContentsPostGraphQLOptions{
	Languages: squidex.Ptr("en"),
})
if err != nil {
	return err
}

for _, post := range result.Posts {
	fmt.Println(post.FlatData.Title)
}
```

Errors in the query are returned as `*squidex.GraphQLError`. Set `Unpublished` to get drafts.

### Error Handling

The SDK returns an `*squidex.Error` when the API returns an error.

Refer to the code snippet below for an example:

```go
_, err := client.Schemas.GetSchema(ctx, "my-schema")

var apiError *squidex.Error
if errors.As(err, &apiError) && apiError.StatusCode == http.StatusNotFound {
	fmt.Println("The schema does not exist.")
} else if err != nil {
	return err
}
```

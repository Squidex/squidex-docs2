---
description: Easy installation and setup of the Java SDK.
---

# Java

## Introduction

The SDK is mostly generated from the OpenAPI specification. You can read the [API documentation](https://cloud.squidex.io/api/docs) online.

This means that the API is fully covered, including all endpoints used by the frontend. You can also use the SDK to create and configure Apps, schemas and rules.

Use this SDK in your Java application to integrate with Squidex CMS.

## Install the SDK

The SDK is available on [Maven Central](https://central.sonatype.com/artifact/io.squidex/squidex) and requires Java 11 or newer. The installation depends on your build system. Replace the version below with the latest release shown on Maven Central.

:::info

This page describes version 2 of the SDK. In contrast to version 1, the classes have no builders and every request is sent with `execute()`.

:::

### Gradle

Add the dependency in your `build.gradle`:

```groovy
dependencies {
    implementation 'io.squidex:squidex:2.1.0'
}
```

### Maven

Add the dependency in your `pom.xml`:

```xml
<dependency>
    <groupId>io.squidex</groupId>
    <artifactId>squidex</artifactId>
    <version>2.1.0</version>
</dependency>
```

## Instantiate the SDK

The `SquidexClient` is the main entry point for the SDK. It provides the properties for all endpoints.

You can instantiate the client using the following code snippet:

```java
import com.squidex.api.SquidexClient;

SquidexClient squidex = SquidexClient.builder()
    .appName("my-app")
    .clientId("my-app:default")
    .clientSecret("xxx")
    .url("https://your.squidex-deployment")
    .build();
```

The `url` parameter is optional if you are using Squidex Cloud.

### Additional Configuration

In this article, we will cover some of the important configuration values only. The client is based on the [OkHttp](https://square.github.io/okhttp/) library to support all platforms including Android. Therefore many configuration options are available through passing a custom client to Squidex. This client gets cloned to make customizations, for example for authentication.

#### Timeout

Configure a timeout to cancel unresponsive requests.

```java
OkHttpClient client = new OkHttpClient.Builder()
    .connectTimeout(10, TimeUnit.SECONDS)
    .writeTimeout(10, TimeUnit.SECONDS)
    .readTimeout(30, TimeUnit.SECONDS)
    .build();

SquidexClient squidex = SquidexClient.builder()
    ...
    .httpClient(client)
    .build();
```

The default timeouts of OkHttp are 10 seconds.

Read more: [the OkHttp timeouts recipe](https://square.github.io/okhttp/recipes/#timeouts-kt-java)

#### Token Store

The SDK uses the client ID and the client secret to acquire a bearer token, and handles invalidation and expiration automatically. By default the token is stored inside the client and therefore a new token is acquired when the client is cleaned by the garbage collector. However, one can define where the token is stored by implementing the interface `TokenStore`.

```java
SquidexClient squidex = SquidexClient.builder()
    ...
    .tokenStore(new MyTokenStore())
    .build();
```

#### Ignore Certificates

By default the certificates are validated. But for test environments it might be necessary to connect to instances with self signed certificates only. Therefore we have introduced an option to ignore the certificate chain:

```java
SquidexClient squidex = SquidexClient.builder()
    ...
    .trustAllCerts(true)
    .build();
```

## Use the Client

To use the client you have to use the correct property. The DTO classes are in the package `com.squidex.api.types`.

For example, to create a schema use the `schemas` property.

```java
CreateSchemaDto request = new CreateSchemaDto()
    .name("my-schema")
    .isPublished(true)
    .fields(List.of(
        new UpsertSchemaFieldDto()
            .name("field1")
            .properties(new StringFieldPropertiesDto())));

SchemaDto createdSchema = squidex.schemas().postSchema(request).execute();
```

In order to work with contents, use the `contents` property. Optional parameters are set before the request is sent.

```java
Map<String, Map<String, Object>> data = Map.of(
    "field1", Map.of(
        "iv", "My Value"
    )
);

ContentDto createdContent = squidex.contents().postContent("my-schema", data).publish(true).execute();

ContentsDto contents = squidex.contents().getContents("my-schema").execute();
```

### GraphQL

GraphQL returns contents with their references in one request:

```java
Map<String, Object> query = Map.of(
    "query", "query($top: Int!) { queryBlogContents(top: $top) { id flatData { title } } }",
    "variables", Map.of("top", 5));

Object result = squidex.contents().postGraphQL().body(query).languages("en").execute();
```

The result consists of maps and lists. Convert it with Gson if you want to use your own classes. Errors in the query do not throw an exception. They are returned as `errors`. Use `unpublished(true)` to get drafts.

### Error Handling

The SDK uses exceptions for error handling.

Refer to the code snippet below for an example:

```java
import com.squidex.api.core.ApiException;

try {
    squidex.apps().postApp(new CreateAppDto().name("my-app")).execute();
} catch (ApiException ex) {
    if (ex.getCode() == 400) {
        System.out.println("App probably already exists.");
    } else {
        throw ex;
    }
}
```

## Limitations

The data of content items is untyped, because it depends on your schemas. Use maps as shown above, or convert the data to your own classes.

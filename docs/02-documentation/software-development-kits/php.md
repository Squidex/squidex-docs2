---
description: Software Development Kit for all PHP platforms
---

# PHP

## Introduction

The SDK is mostly generated from the OpenAPI specification. You can read the [API documentation](https://cloud.squidex.io/api/docs) online.

This means that the API is fully covered, including all endpoints used by the frontend. You can also use the SDK to create and configure Apps, schemas and rules.

Use this SDK in your PHP application to integrate with Squidex CMS.

## Install the SDK

The SDK is available on [Packagist](https://packagist.org/packages/squidex/squidex) and requires PHP 7.4 or newer. You can install it with [Composer](https://getcomposer.org/):

```sh
composer require squidex/squidex
```

## Instantiate the SDK

The `SquidexClient` is the main entry point for the SDK. It provides the properties for all endpoints.

You can instantiate the client using the following code snippet:

```php
use Squidex\Client\Configuration;
use Squidex\Client\SquidexClient;

require_once __DIR__ . '/vendor/autoload.php';

$config = new Configuration();
$config->setClientId('my-app:default');
$config->setClientSecret('client-secret');
$config->setAppName('my-app');
$config->setHost('https://cloud.squidex.io');

$client = new SquidexClient($config);
```

The `host` parameter is optional if you are using Squidex Cloud.

### Additional Configuration

In this article, we will cover some of the important configuration values only. Have a look at the source code for all available options:\
[Configuration.php](https://github.com/Squidex/squidex-samples/blob/master/sdks/php/lib/Configuration.php)

#### Timeout

Configure a timeout in seconds to cancel unresponsive requests.

```php
$config = new Configuration();
...
$config->setTimeout(60.0);
```

The default timeout is 30 seconds.

#### Token Store

The SDK uses the client ID and the client secret to acquire a bearer token, and handles invalidation and expiration automatically. By default the token is stored inside the client and therefore a new token is acquired when the client is cleaned by the garbage collector. However, one can define where the token is stored by implementing the interface `SquidexTokenStore`.

```php
$config = new Configuration();
...
$config->setTokenStore(new MyTokenStore());
```

#### Ignore Certificates

By default the certificates are validated. But for test environments it might be necessary to connect to instances with self signed certificates only. Therefore we have introduced an option to ignore the certificate chain:

```php
$config = new Configuration();
...
$config->setIgnoreCertificates(true);
```

## Use the Client

To use the client you have to use the correct property.

For example, to create a schema use the `schemas` property.

```php
use Squidex\Client\Model\CreateSchemaDto;
use Squidex\Client\Model\StringFieldPropertiesDto;
use Squidex\Client\Model\UpsertSchemaFieldDto;

$field = new UpsertSchemaFieldDto();
$field->setName('field1');
$field->setProperties(new StringFieldPropertiesDto());

$request = new CreateSchemaDto();
$request->setName("my-schema");
$request->setIsPublished(true);
$request->setFields([$field]);

$createdSchema = $client->schemas()->postSchema($request);
```

In order to work with contents, use the `contents` property.

```php
$data = [
    'field1' => [
        'iv' => 'My Value'
    ]
];

// Named arguments require PHP 8.
$createdContent = $client->contents()->postContent('my-schema', $data, publish: true);

$contents = $client->contents()->getContents('my-schema');
```

### GraphQL

GraphQL returns contents with their references in one request:

```php
$result = $client->contents()->postGraphQL(
    body: [
        'query' => 'query($top: Int!) { queryBlogContents(top: $top) { id flatData { title } } }',
        'variables' => ['top' => 5],
    ],
    languages: 'en',
);

foreach ($result->data->queryBlogContents as $post) {
    echo $post->flatData->title . PHP_EOL;
}
```

Errors in the query do not throw an exception. They are returned as `errors`. Use `unpublished: true` to get drafts.

### Error Handling

The SDK uses exceptions for error handling.

Refer to the code snippet below for an example:

```php
use Squidex\Client\ApiException;
use Squidex\Client\Model\CreateAppDto;

try {
    $request = new CreateAppDto();
    $request->setName('my-app');

    $client->apps()->postApp($request);
} catch (ApiException $e) {
    if ($e->getCode() == 400) {
        echo "App probably already exists.\n";
    } else {
        throw $e;
    }
}
```

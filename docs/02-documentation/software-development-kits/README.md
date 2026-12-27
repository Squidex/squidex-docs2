---
description: Squidex provides official SDKs for .NET, TypeScript/JavaScript, Java, PHP, Python and Go.
---

# Software Development Kits

Squidex offers official SDKs for several platforms. All of them are mostly generated from the
[OpenAPI specification](https://cloud.squidex.io/api/docs), so they cover the full API — not only
reading and writing content, but also managing Apps, schemas and rules.

| SDK | Platforms | Package | Version |
| --- | --- | --- | --- |
| [.NET](net-standard/README.md) | .NET Standard 2.0, .NET 8, .NET 10 | `Squidex.ClientLibrary` | [![Version on nuget.org](https://img.shields.io/nuget/v/Squidex.ClientLibrary?label=)](https://www.nuget.org/packages/Squidex.ClientLibrary/) |
| [TypeScript](typescript.md) | Node.js and browsers (TypeScript and JavaScript) | `@squidex/squidex` | [![Version on npm](https://img.shields.io/npm/v/@squidex/squidex?label=)](https://www.npmjs.com/package/@squidex/squidex) |
| [Java](java.md) | Java 11 or newer (Gradle / Maven) | `io.squidex:squidex` | [![Version on Maven Central](https://img.shields.io/maven-central/v/io.squidex/squidex?label=)](https://central.sonatype.com/artifact/io.squidex/squidex) |
| [PHP](php.md) | PHP 7.4 or newer | `squidex/squidex` | [![Version on Packagist](https://img.shields.io/packagist/v/squidex/squidex?label=)](https://packagist.org/packages/squidex/squidex) |
| [Python](python.md) | Python 3.10 or newer | `squidex` | [![Version on PyPI](https://img.shields.io/pypi/v/squidex?label=)](https://pypi.org/project/squidex/) |
| [Go](go.md) | Go 1.25 or newer | `github.com/squidex/sdk-go` | [![Version on pkg.go.dev](https://img.shields.io/github/v/tag/Squidex/sdk-go?label=)](https://pkg.go.dev/github.com/squidex/sdk-go) |

:::info

The TypeScript SDK works in both Node.js and the browser and is written in TypeScript, so it is also
the SDK to use for plain **JavaScript** projects — there is no separate JavaScript package.

:::

:::warning

The SDKs log in with the _Client Secret_. Use them on your server only, and never ship a secret to the
browser. Websites that run completely in the browser can call the API with an
[anonymous client](../developer-guides/api-overview/authentication.md) instead, like the
[React, Angular and Vue starters](../../01-getting-started/quick-start-guides/README.md).

:::

Because the SDKs are generated, each package tracks the API closely; check the version in the
table before pinning a dependency. If your platform is not listed, you can
call the [REST API](../developer-guides/api-overview/README.md) directly or generate your own client
from the OpenAPI specification.

## Source Code

All SDKs are developed in one repository:
[squidex-samples](https://github.com/Squidex/squidex-samples/tree/master/sdks). Please open issues and
pull requests there. The repositories `sdk-dotnet`, `sdk-node`, `sdk-java`, `sdk-php`, `sdk-python` and
`sdk-go` are read-only copies.

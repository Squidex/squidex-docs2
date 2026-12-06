---
description: Squidex provides official SDKs for .NET, TypeScript/JavaScript, Java and PHP.
---

# Software Development Kits

Squidex offers official SDKs for several platforms. All of them are mostly generated from the
[OpenAPI specification](https://cloud.squidex.io/api/docs), so they cover the full API — not only
reading and writing content, but also managing Apps, schemas and rules.

| SDK | Platforms | Package | Registry |
| --- | --- | --- | --- |
| [.NET](net-standard/README.md) | .NET / .NET Standard | `Squidex.ClientLibrary` | [nuget.org](https://www.nuget.org/packages/Squidex.ClientLibrary/) |
| [TypeScript](typescript.md) | Node.js and browsers (TypeScript and JavaScript) | `@squidex/squidex` | [npm](https://www.npmjs.com/package/@squidex/squidex) |
| [Java](java.md) | Java (Gradle / Maven) | `io.squidex:squidex` | [Maven Central](https://mvnrepository.com/artifact/io.squidex/squidex) |
| [PHP](php.md) | PHP | `squidex/squidex` | [Packagist](https://packagist.org/packages/squidex/squidex) |

:::info

The TypeScript SDK works in both Node.js and the browser and is written in TypeScript, so it is also
the SDK to use for plain **JavaScript** projects — there is no separate JavaScript package.

:::

Because the SDKs are generated, each package tracks the API closely; always check the linked registry
for the latest published version before pinning a dependency. If your platform is not listed, you can
call the [REST API](../developer-guides/api-overview/README.md) directly or generate your own client
from the OpenAPI specification.

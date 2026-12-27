---
description: Learn How to Quickly Get Started With Squidex
---

# Quick Start Guides

The fastest way to see Squidex working is to run a **starter**: a complete website with example content
that you can use as the starting point for your own project. You create an App from a template, download
the code for your framework and enter the name of your App.

**Who this is for:** front-end and full-stack developers who want a concrete, working result first.
If you prefer a deeper, decision-by-decision build, see the [Tutorials](../../02-documentation/developer-guides/tutorials/README.md)
instead.

➡️ [Run a Starter](run-a-starter.mdx)

## Choose Your Starter

| Starter | What it shows |
| --- | --- |
| [Hotel](https://github.com/Squidex/squidex-samples/tree/master/starters/hotel) | Website of a hotel group with a journal in two languages: pages built from components, references, search and paging, hotels inside of rich text, a custom editor and a form that creates content. |
| [Profile](https://github.com/Squidex/squidex-samples/tree/master/starters/profile) | Personal profile on a single page. The simple starter to learn the basics. |
| [Compose](https://github.com/Squidex/squidex-samples/tree/master/starters/compose) | Landing pages that editors build with drag and drop inside of Squidex. Only for React. |
| [Editor](https://github.com/Squidex/squidex-samples/tree/master/starters/editor) | Minimal custom editor for your own ideas. For Angular, React and Vue. |

[![Screenshot of the hotel starter](https://raw.githubusercontent.com/Squidex/squidex-samples/master/starters/hotel/screenshot.jpg)](https://github.com/Squidex/squidex-samples/tree/master/starters/hotel)

## Choose Your Framework

The hotel and the profile look the same in every framework:

| Framework | Hotel | Profile | Requests to Squidex |
| --- | --- | --- | --- |
| Next.js | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/hotel/nextjs) | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/profile/nextjs) | On the server |
| ASP.NET Core MVC | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/hotel/csharp-controller) | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/profile/csharp-controller) | On the server |
| ASP.NET Core Razor Pages | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/hotel/csharp-pages) | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/profile/csharp-pages) | On the server |
| Go | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/hotel/go) | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/profile/go) | On the server |
| Java with Spring Boot | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/hotel/java) | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/profile/java) | On the server |
| PHP with Laravel | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/hotel/php) | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/profile/php) | On the server |
| Python with Django | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/hotel/python) | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/profile/python) | On the server |
| React | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/hotel/react) | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/profile/react) | In the browser |
| Angular | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/hotel/angular) | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/profile/angular) | In the browser |
| Vue | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/hotel/vue) | [Code](https://github.com/Squidex/squidex-samples/tree/master/starters/profile/vue) | In the browser |

The versions with a server keep the _Client Secret_ private. In the hotel starter, only they contain the
preview of drafts, live updates, the feed and the sitemap.

If you use another framework, implement the [specification of the hotel starter](https://github.com/Squidex/squidex-samples/tree/master/starters/hotel#specification).
It describes all pages and queries.

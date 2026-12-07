---
description: Learn How to Quickly Get Started With Squidex
---

# Quick Start Guides

These guides are the fastest way to see Squidex working with your framework of choice. Each one builds
the same small example — a **blog** — so you can pick the guide for your stack and have content flowing
into a running front end in a few minutes.

**Who these are for:** front-end and full-stack developers who want a concrete, copy-along starting
point. If you prefer a deeper, decision-by-decision build, see the [Tutorials](../../02-documentation/developer-guides/tutorials/README.md)
instead.

## Before You Start

You need:

* A Squidex App. The examples use [Squidex Cloud](../squidex-cloud.md) (`cloud.squidex.io`), but you
  can replace the Cloud URL with your own [self-hosted](../installation/README.md) domain anywhere it
  appears.
* A **client** in that App to call the API, and the access token it provides — see
  [Authentication](../../02-documentation/developer-guides/api-overview/authentication.md).
* A working development environment for the framework you choose below.

## Choose Your Framework

Each guide covers creating the blog schema, connecting to the Content API and rendering the posts:

* [React.js Blog with Squidex](react.js-blog-with-squidex.md)
* [Vue.js Blog with Squidex](vue.js-blog-with-squidex.md)
* [Angular Blog with Squidex](angular-blog-with-squidex.md)

By the end you will have a running app that reads content from Squidex over the API — a foundation you
can extend with your own schemas and pages.

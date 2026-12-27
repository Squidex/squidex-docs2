---
description: Learn About the Different Concepts in Squidex.
---

# Concepts

This section explains the building blocks of Squidex and how they fit together. If you are new to
Squidex, the recommended reading order is roughly top to bottom: you create an **App**, define its
structure with **Schemas**, and then add **Content** and **Assets**.

## Structure and content

* [Apps](apps.md) — the top-level container for your content, schemas, settings and collaborators.
* [Teams](teams.md) — group several Apps to share a subscription and sign-in configuration.
* [Schemas](schemas/README.md) — define the structure of your content with typed fields; see also [Modelling Relationships](schemas/modelling-relationships.md) and [Field Rules](schemas/field-rules.md).
* [Content](content/README.md) — create and manage content items, including [Scheduled Publishing](content/scheduled-publishing.md) and [Exporting Content](content/export.mdx).
* [Assets](assets/README.md) — upload and organize files; see also [Querying Assets](assets/querying-assets.md).
* [Localization](localization.md) — manage content in multiple languages and other partitions.
* [Custom Partitions](custom-partitions.mdx) — manage content per market, product or any other dimension (work in progress).

## Automation and intelligence

* [Rules](rules.md) — react to changes with flows, for example to call a webhook or populate a search index; see also [Publish an Event to Azure Queues using Rules](rules/publish-an-event-to-azure-queues-using-rules.md) and [Populate Elasticsearch Index](rules/populate-elasticsearch-index.md).
* [Workflows](workflows.md) — model the statuses a content item can move through and who may change them.
* [AI Features](ai.md) — the OpenAI-powered chat assistant, text and image generation and schema generation.

## Operations and administration

* [Roles & Permissions](permissions.md) — control who can do what in an App.
* [Notifications](notifications.md) — in-app and email notifications.
* [Dashboard](dashboard.md) — the per-App overview of usage and activity.
* [Backups](backups.md) — back up and restore an App.
* [Migrations](migrations.md) — move content and configuration between Apps or installations.
* [Subscriptions](subscriptions.md) — billing and quotas on Squidex Cloud; see also [App vs. Team Subscriptions](subscriptions/app-subscriptions-v-s-team-subscriptions.md).

For the APIs and SDKs that let you work with these concepts from code, see the
[Developer Guides](../developer-guides/README.md) and the
[Software Development Kits](../software-development-kits/README.md).

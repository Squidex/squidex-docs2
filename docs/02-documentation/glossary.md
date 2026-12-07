---
description: Definitions of the core Squidex terms used throughout the documentation.
---

# Glossary

A quick reference to the terms used across the documentation. Each entry links to the page where the
concept is explained in full.

### App

The top-level container for everything you build: schemas, content, assets, settings and
collaborators. An App's name is part of every API URL and cannot be changed later.
See [Apps](concepts/apps.md).

### Team

A grouping of several Apps that share one subscription and sign-in configuration. An App can be
transferred to a team. See [Teams](concepts/teams.md).

### Schema

The definition of a content type — a set of typed fields. Content can only be created against a
published schema. See [Schemas](concepts/schemas/README.md).

### Content item

A single record that follows a schema, with a version and a status. See [Content](concepts/content/README.md).

### Asset

An uploaded file (image, video, document, …). Images can be resized and converted on the fly from URL
parameters. See [Assets](concepts/assets/README.md).

### Field

A single typed value in a schema (string, number, reference, component, …). See the field types in
[Schemas](concepts/schemas/README.md#field-types).

### Reference

A field that links to other independent content items by ID. Contrast with a **component**, which
embeds content that only exists inside its parent. See
[Modelling Relationships](concepts/schemas/modelling-relationships.md).

### Component

Content defined by another schema and embedded inside a content item. A components field can hold a
mix of different schemas. See [Modelling Relationships](concepts/schemas/modelling-relationships.md#components).

### Partitioning

The mechanism that lets a single field hold several values under different keys — most commonly one
value per language. See [Localization](concepts/localization.md#why-is-this-called-partitioning).

### `iv` (invariant)

The partition key used for **non-localized** fields. Localized fields use language codes (`en`, `de`,
…) as keys instead. See [Localization](concepts/localization.md).

### Master / fallback language

The master language is the default a field falls back to when a value is missing in the requested
language; a field can also have an explicit chain of fallback languages. See
[Localization](concepts/localization.md#language-settings).

### Rule

Automation that reacts to events: a **trigger** plus a **flow**. See [Rules](concepts/rules.md).

### Trigger

The part of a rule that decides which events it reacts to, with an optional JavaScript condition.
See [Rules](concepts/rules.md#triggers).

### Flow / Step

A flow is the ordered sequence of **steps** a rule runs when its trigger matches; each step performs
one operation (webhook, email, search indexing, …). See [Rules](concepts/rules.md#flows-and-steps).

### Enriched event

An event expanded with the full data needed to run a flow (content data, user, app and schema info).
See [Flow execution](concepts/rules.md#flow-execution).

### Workflow

The set of statuses a content item can have and the transitions allowed between them. See
[Workflows](concepts/workflows.md).

### Client

An application identity that authenticates against the API with a client ID and secret, assigned a
role. See [Authentication](developer-guides/api-overview/authentication.md).

### Contributor

A person invited to an App, assigned a role that controls what they can do. See
[Roles & Permissions](concepts/permissions.md).

### Role / Permission

A permission is a fine-grained, dot-notation grant; a role bundles permissions and is assigned to
contributors and clients. See [Roles & Permissions](concepts/permissions.md).

### Singleton

A schema that has exactly one content item with a fixed ID — useful for global settings. See
[Modelling Relationships](concepts/schemas/modelling-relationships.md#singleton-settings-schemas).

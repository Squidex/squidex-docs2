---
description: Learn How to Use Scripting to Implement More Validation and Security Solutions
---

# Scripting

## Introduction

This documentation is based on the _FoodCrunch_ use case. Please open the link below alongside this page to understand the examples.

[Introduction and use case](../../introduction-and-use-case.md)

## Why Scripting?

Some business rules around security and validation are hard to solve with a generic feature that works for everybody and is easy to use. The workflow system has limitations as well and you cannot write permissions that depend on the data of the content.

In general, scripting can be used to handle gaps in the Squidex feature set.

### Scripting for Content

You can create scripts that run whenever a content item is created, updated, deleted, queried or when the status changes (e.g. from Draft to Published).

Scripts can be defined in the schema editor:

1. Go to your **App** (1).
2. Go to the **Schema** (2) settings.
3. Select the schema (3) you want to write a script for, i.e `startups` in this example.
4. Select the **Scripts** (4) tab
5. Select the tab (5), depending on when you want the script to run, to work with the editor.

![Creating a script](/images/squidex/creating-a-script.png)

In the editor, you can define scripts for the following actions:

* **Query** script is executed whenever a content item is queried with the API, but not when queried by the Management UI.
* **Prepare Query** is called once for all content items of the current query. It can be used to precompute or prefetch data.
* **Create** script is executed before a content item is created.
* **Change** script is executed before the status of a content item is changed. When you use scheduling to change the status of a content item in the future, the script is called just before the status is changed and not when you schedule it. This can also stop your scheduling, when the script fails or it rejects the change.
* **Delete** script is executed before a content item is deleted.
* **Update** script is executed before a content item is updated.

Content creation and updates happen in the following order:

1. The content item is loaded. If it does not exist, the API responds with 404 (NotFound).
2. The data from the request is validated. The API responds with 400 (BadRequest) for invalid data.
3. **The script is executed.**
4. The data from the request is enriched with configured default values.
5. The constraints, such as unique fields are checked.

This means that you have the guarantee in your scripts, that the data is always valid and that you cannot violate constraints such as unique fields when you auto-generate or change content data.

:::info

Scripts are executed for the REST endpoint as well as for the GraphQL endpoint.

:::

### Scripting for Assets

Asset scripts can be defined in the settings:

1. Go to your App (1).
2. Go to the **Settings** (2).
3. Select the **Asset Scripts** (3) menu item.
4. Select the script type (4) you want to edit.

![Scripting for Assets](/images/squidex/scripting-for-assets.png)

In the editor you can define scripts for the following actions:

* **Annotate** script is executed before the metadata of an asset is changed.
* **Create** script is executed before an asset is created.
* **Moved** script is executed before an asset is moved to another folder.
* **Delete** script is executed before an asset is deleted.
* **Update** script is executed before an asset is replaced with a new file.

## In This Section

* [Execution and Variables](execution-and-variables.md) — the scripting sandbox, the `ctx` variables and the built-in methods.
* [Scripting Use Cases](use-cases.md) — practical examples for validation, security and computed fields.
* [Scripting Helper Methods](scripting-helper-methods.md) — the shared helper functions available to scripts and rules.

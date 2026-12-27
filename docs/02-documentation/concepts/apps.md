---
description: Apps are Used to Group Content for Projects, Teams or Applications.
---

# Apps

:::tip New to the examples?

These examples use the **FoodCrunch** sample project — see [Introduction and Use Case](../introduction-and-use-case.md) for the schemas and data they refer to.

:::

## What is an App?

An App in Squidex is the highest level of organization for your content. An App could represent a project, a team or an application in your organization or structure. This is where the schema, actual content, assets and settings etc., live.

![Apps overview in Squidex (self-hosted) or Squidex Cloud](/images/squidex/apps-overview-in-squidex-self-hosted-or-squidex-cloud.png)

An App is made up of the following:

* A display name, description and logo to make it discoverable in the overview.
* **Schemas** to define the structure of your content.
* **Content** itself.
* **Assets** such as images, that belong to your App and are linked to your content.
* **Rules** to model business workflows.
* **Custom Workflow** definitions.
* **Collaborators** who can work on your content with roles and permissions.
*   A subscription and an associated plan in the Squidex Cloud.\

:::info

    Subscriptions and plans are applicable only when using Squidex Cloud (https://cloud.squidex.io/)

:::

![Dashboard of an App](/images/squidex/dashboard-of-an-app.png)

## Creating an App

An App is the first thing you create. From the Apps overview, click **New App**, give it a name and
confirm. The name is part of every API URL for the App (for example
`/api/content/{app}/{schema}`) and cannot be changed later, so choose it carefully — lowercase and
hyphenated works well.

You can also start from a **template** (for example a hotel website) instead of an empty App, which pre-creates
schemas and sample content you can adapt.

## App Settings

Everything that belongs to an App is managed under its **Settings**, including:

* **Clients** — the credentials applications use to call the API (see [Authentication](../developer-guides/api-overview/authentication.md)).
* **Contributors** — the people invited to the App, each with a [role](permissions.md).
* **Roles** — the permission sets you assign to contributors and clients.
* **Languages** — the languages used for [localized](localization.md) content.
* **Workflows**, **Rules**, **Backups** and the **Subscription** (on Cloud).

## Apps and Teams

An App belongs either to the user who created it or to a **[Team](teams.md)**. A team groups several
Apps so they can share one subscription and sign-in configuration — useful when an organization runs
many Apps. You can **transfer an App to a team** at any time from the App's settings; see
[Transferring an App to a Team](teams.md#transferring-an-app-to-a-team).

## Leaving or Deleting an App

* **Leaving:** a contributor who no longer needs access can be removed from the App's **Contributors**
  list (or remove themselves). This does not delete any content; it only revokes that person's access.
* **Deleting:** an **Owner** can delete the whole App from its settings. Deletion is a soft delete by
  default, so the App can be recovered — see [Restoring Deleted Apps](../../01-getting-started/installation/troubleshooting-and-support/restore-deleted-apps.md).
  On a self-hosted installation the `apps:deletePermanent` option can make deletions permanent and
  therefore unrecoverable.

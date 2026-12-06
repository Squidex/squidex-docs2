---
description: >-
  A Team is Used to Group Apps for Sharing a Subscription and for Easier
  Management
---

# Teams

This documentation is based on the _FoodCrunch_ use case. Please open the link below alongside this page to understand the examples.

[introduction-and-use-case.md](../introduction-and-use-case.md)

Teams are primarily beneficial for the Squidex Cloud where an organization has multiple Apps and wishes to share the subscription.

The _Teams_ capability solves the following problems:

* Generally, subscriptions are associated with the single user who creates it. So, in a situation where this it must be transferred to another user, it can be inconvenient.
* Since subscriptions are bound to a single App, it cannot be shared among multiple Apps for scenarios such as grouping and distributing the cost amongst Apps.

### Creating a Team

To create a team, click **Apps and Team** (1) and click **Create Team** (2).

![Creating a Team - Step 1](/images/squidex/creating-a-team-step-1.png)

Next, enter a **Name** (3) for the team and click **Create** (4).

![Creating a Team - Step 2](/images/squidex/creating-a-team-step-2.png)

### Managing Subscriptions

In order to manage subscriptions for a team, navigate to **Settings** (1) and then click **Subscription** (2).

![Managing subscription](/images/squidex/managing-subscription.png)

A subscription is shared among all Apps in the team.

### Transferring an App to a Team

Once a team is created, you can move an App to the team. To do so, navigate to the App, click **Settings** (1) and then more **Settings** (2). Then, select the team from the dropdown under **Transfer to team** (3) and click **Transfer** (4).

![Transferring an app to a team](/images/squidex/transferring-an-app-to-a-team.png)

:::info

Only when a user has permissions for the App and the team, can they transfer the App to the team.

:::

At this point, you won't see a confirmation or the screen won't change. A way to verify that the App has moved to a team is to check in your Welcome dashboard or on the Team dashboard.

In this example, we moved the _FoodCrunch_ App to the _FoodCrunch_ team.

![App part of a team](/images/squidex/app-part-of-a-team.png)

Once an App has moved to a team, the subscription for the App can only be managed by the team.

![Subscription management of app](/images/squidex/subscription-management-of-app.png)

### Managing Quota (for Multiple Apps)

As a Subscription is shared among all Apps that are part of the team, the quota for a subscription is also shared.

If you wish to limit API calls for certain Apps (e.g. to protect your API contingent for other Apps that are more important), you can set the Max API Calls parameter for each client in an App.

![Setting API limits for clients](/images/squidex/setting-api-limits-for-clients.png)

### Team Dashboard

Every team has a dashboard similar to an App and displays the same statistics, including the Apps associated with the team.

![Team Dashboard](/images/squidex/team-dashboard.png)

### Single Sign-On with a Custom OIDC Server

A team can connect its own **OpenID Connect (OIDC)** identity provider, so members sign in to Squidex
with their normal business accounts (single sign-on). This is configured under **Settings → Authentication**
on the team and applies to everyone whose email address uses the team's domain.

Enable **Custom OIDC Server** and fill in:

* **Domain** — the email domain of your users (for example `my-company.com`). When a user enters an email address with this domain, they are redirected to your authentication server.
* **Display Name** — the text shown on the sign-in button.
* **Authority** — the URL of your OIDC authority (identity server).
* **Client ID** and **Client Secret** — the credentials of the application you registered with your provider.
* **Signout Redirect URL** — optional URL to return to after signing out.

Allow the **Redirect URL** shown in the dialog in your provider's configuration.

:::info Domain verification

Users can only sign in through your server after you have proven that you own the domain. The UI shows a
**DNS TXT record** (a record name and value) to add to your domain; once it is in place, click **Verify**.

:::

This can also be managed through the API: read or set the scheme with `GET` / `POST /api/teams/{team}/auth`,
and trigger domain verification with `POST /api/teams/{team}/auth/verify`.

:::info

A single, installation-wide custom OIDC provider can also be configured by the operator of a self-hosted
Squidex. See [External Identity Providers](../../01-getting-started/installation/external-identity-providers/README.md).

:::

### Deleting a Team

At the moment a team cannot be deleted.

### Other Important Information About Teams

* You can add contributors to a team but there is no provision for roles at the moment.
* A team contributor can only manage the subscription of the team and does not have automatic access to associated Apps.


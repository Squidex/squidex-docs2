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
* Since subscriptions are bound to a single App, it cannot be shared among multiple Apps for scenarios such as grouping and distributing the cost amongst Apps.&#x20;

### Creating a Team

To create a team, click **Apps and Team** (1) and click **Create Team** (2).

<div align="left">

![Creating a Team - Step 1](/assets/2023-03-17_19-23.png)

</div>

Next, enter a **Name** (3) for the team and click **Create** (4).

<div align="left">

![Creating a Team - Step 2](/assets/2023-03-17_19-24.png)

</div>

### Managing Subscriptions

In order to manage subscriptions for a team, navigate to **Settings** (1) and then click **Subscription** (2).

![Managing subscription](/assets/2023-03-20_22-42.png)

A subscription is shared among all Apps in the team.

### Transferring an App to a Team

Once a team is created, you can move an App to the team. To do so, navigate to the App, click **Settings** (1) and then more **Settings** (2). Then, select the team from the dropdown under **Transfer to team** (3) and click **Transfer** (4).

<div align="left">

![Transferring an app to a team](/assets/2023-03-20_22-51-2.png)

</div>

:::info

Only when a user has permissions for the App and the team, can they transfer the App to the team.

:::

At this point, you won't see a confirmation or the screen won't change. A way to verify that the App has moved to a team is to check in your Welcome dashboard or on the Team dashboard.&#x20;

In this example, we moved the _FoodCrunch_ App to the _FoodCrunch_ team.

<div align="left">

![App part of a team](/assets/2023-03-20_23-04.png)

</div>

Once an App has moved to a team, the subscription for the App can only be managed by the team.

![Subscription management of app](/assets/2023-03-20_23-27.png)

### Managing Quota (for Multiple Apps)

As a Subscription is shared among all Apps that are part of the team, the quota for a subscription is also shared.&#x20;

If you wish to limit API calls for certain Apps (e.g. to protect your API contingent for other Apps that are more important), you can set the Max API Calls parameter for each client in an App.

<div align="left">

![Setting API limits for clients](/assets/2023-03-20_23-42.png)

</div>

### Team Dashboard

Every team has a dashboard similar to an App and displays the same statistics, including the Apps associated with the team.

<div align="left">

![Team Dashboard](/assets/2023-03-20_23-16.png)

</div>

### Deleting a Team

At the moment a team cannot be deleted.

### Other Important Information About Teams

* You can add contributors to a team but there is no provision for roles at the moment.&#x20;
* A team contributor can only manage the subscription of the team and does not have automatic access to associated Apps.


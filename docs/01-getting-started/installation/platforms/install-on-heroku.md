---
description: Install on Heroku
---

# Install on Heroku

:::caution

Heroku discontinued its free product tiers in November 2022, so a deployment now
requires a paid plan (for example an Eco dyno plus a paid MongoDB add-on). If you are
looking for a low-cost option, consider [Render](install-on-render.md),
[VULTR](install-on-vultr.md) or [Docker](install-on-docker.md) instead.

:::

## 1. Use the 1-Click Deploy Button

[![Deploy to Heroku](https://img.shields.io/badge/-Deploy%20to%20Heroku-430098?style=for-the-badge\&logo=heroku\&logoColor=ffffff)](https://heroku.com/deploy?template=https://github.com/Squidex/squidex)

## 2. Fill in the details

Make sure that you fill in the **App name** (1) field with something unique, and then fill the **DOMAIN** (2) variable with the external domain you want your Squidex instance to be available on.

You can ignore _MONGO\_USERNAME_ and _MONGO\_PASSWORD_ for now.

![Fill Details](/images/squidex/fill-details.png)

When you are done, click **Deploy App**.

## 3. Wait for the Deployment to Complete

![Deployment Started](/images/squidex/deployment-started.png)

![Deployment Finished](/images/squidex/deployment-finished.png)

When it's finished, click **Manage app** (1).

## 4. Create MongoDB database and credentials

On the Dashboard, click **ObjectRocket for MongoDB** (1)**.**

![Open ObjectRocket Dashboard](/images/squidex/open-objectrocket-dashboard.png)

On the ObjectRocket Dashboard, click **DATABASES** (1) and then **Add Database** (2).

![Open Databases](/images/squidex/open-databases.png)

Enter the **database name** (1) (must be `squidex`), the **Username** and the **Password** (2). Keep note of those, as you will need them for the next step.

![Create Database](/images/squidex/create-database.png)

## 5. Fill In the Database Credentials

Back at the Heroku Dashboard, click **Settings** (1), then click **Reveal Config Vars** (2).

![Settings](/images/squidex/settings.png)

Fill the fields `MONGO_PASSWORD` (1) and `MONGO_USERNAME` (2) with the same credentials you provided in the previous step.

![Config Vars](/images/squidex/config-vars.png)

You should then be ready to go!

## Troubleshooting

Please check the logs by clicking **More**, and then **View logs.**

![Logs](/images/squidex/logs.png)

### Restart Dynos

In case the deployment gets stuck, go to the top right of the dashboard, click **More** and then **Restart all dynos**.

### More issues?

For other issues, it is likely that you have a configuration problem not related to hosting under Heroku. Checkout the following documentation:

[configuration.md](../configuration.md)

---
description: How to safely upgrade a self-hosted Squidex installation.
---

# Upgrading Squidex

This guide is for **self-hosted** installations. On [Squidex Cloud](../squidex-cloud.md) upgrades are
handled for you, so there is nothing to do.

Squidex is distributed as a Docker image, so an upgrade means running a newer image against your
existing database. Done in the right order it is routine, but a few steps protect you from a bad
release or a failed migration.

## 1. Back Up First

Always take a backup before upgrading, and make sure you can actually restore it. An upgrade may run a
one-way database migration, so a backup is your only way back. See
[Backups](../../02-documentation/concepts/backups.md#choosing-a-backup-strategy) for what to back up
(the App data and, for a full safety net, a MongoDB-level dump).

## 2. Read the Changelog

Breaking changes and required manual steps are called out in the
[Squidex CHANGELOG](https://github.com/Squidex/squidex/blob/master/CHANGELOG.md). Read the entries
between your current version and the target version before you start — occasionally a release needs a
configuration change or a one-off migration flag.

:::tip

Know which version you are on before you begin. The current version is shown on the Squidex dashboard.
If you are several major versions behind, upgrade one major version at a time rather than jumping
straight to the latest.

:::

## 3. Move the Image Tag

Point your deployment at the new image tag and recreate the container. Pin a specific version rather
than `latest` so your environments are reproducible and you know exactly what you are running.

For a Docker Compose setup:

```yaml
services:
  squidex:
    image: squidex/squidex:7.24.0   # the version you are upgrading to
```

Then recreate the container:

```bash
docker-compose pull squidex
docker-compose up -d squidex
```

On Kubernetes, update the image tag in your `values.yaml` / manifest and roll out the deployment.

## 4. Let Migrations Run on Start-Up

When Squidex starts against a database from an older version, it detects the version gap and runs any
required **migrations automatically** before it begins serving requests. This can take a while on a
large database — watch the logs and wait until the instance reports that it is ready.

:::warning Run a single instance during the migration

If you run **multiple instances**, scale down to **one** for the upgrade so the migration does not run
in parallel on several nodes. Once the instance is up and healthy, scale back out. If a migration is
interrupted (for example by a restart mid-way), see
[My Migration is Broken](troubleshooting-and-support/README.md#my-migration-is-broken).

:::

## 5. Verify

After the instance is healthy:

* Sign in and confirm the dashboard shows the new version.
* Check the [health endpoints](configuration.md#health-checks).
* Spot-check that an App's content and assets load and that the API responds.

If something is wrong, roll back to the previous image tag and, if a migration had already changed the
database, restore the backup from step 1.

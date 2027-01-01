---
description: Run Squidex and MongoDB together on a single Weeny Cloud VM.
---

# Install on Weeny Cloud

This guide runs Squidex and MongoDB together on a single [Weeny Cloud](https://weeny.cloud) VM.

## Prerequisites

* A [Weeny Cloud](https://weeny.cloud) account.

## Deploy

[Deploy Squidex on Weeny Cloud](https://weeny.cloud/deploy/squidex) to run Squidex and MongoDB on one VM with persistent storage and a private HTTPS address.

## First Login and Next Steps

Open the generated address and sign in as `admin@example.invalid`. Read the initial password from `/data/squidex/config.env` on the VM. Then create your first [App](../../../02-documentation/concepts/apps.md) and [schema](../../../02-documentation/concepts/schemas/README.md).

Keep the database, uploaded assets, and data-protection keys when moving or restoring the instance.

See the [deployment guide](https://weeny.cloud/recipes/squidex) for the Compose configuration and backup instructions.

## Troubleshooting

For configuration and runtime problems see [Configuration](../configuration.md) and [Troubleshooting and Support](../troubleshooting-and-support/README.md).

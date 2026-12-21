---
description: Instructions for installing Squidex on your own infrastructure.
---

# Installation Instructions

Squidex runs anywhere you can run its Docker image together with a MongoDB database. Pick the platform
closest to your environment below.

Each platform guide follows the same shape so you know what to expect:

1. **Prerequisites** — what you need before you start.
2. **Deploy** — the steps to get Squidex and its database running.
3. **Required configuration** — the settings that matter, above all `URLS__BASEURL`.
4. **First login** — signing in as the administrator and creating your first App.
5. **Troubleshooting** — where to look when something goes wrong.

Two things apply to **every** installation regardless of platform:

* [Configuration Options](configuration.md), including [securing a production installation](configuration.md#securing-a-production-installation).
* [Troubleshooting and Support](troubleshooting-and-support/README.md).

## Choose your Target Platform

If you want to install Squidex on a bare metal server or virtual machine.

* [Install with IIS under Windows](platforms/install-on-iis.md)
* [Install with Docker (Linux, OS X, Windows)](platforms/install-on-docker.md)
* [Install on Kubernetes](platforms/install-on-kubernetes.md)

## Choose your Cloud provider

If you want to install Squidex in the Cloud.

* [Install on Azure App Service](platforms/install-on-azure.md)
* [Install as Azure Containers (ARM)](platforms/install-on-azure-arm.md)
* [Install on AWS EC2 using Docker](platforms/install-on-aws-ec2.md)
* [Install on Google Cloud Platform (GCP)](platforms/install-on-gcp.md)
* [Install on Heroku](platforms/install-on-heroku.md)
* [Install on Render](platforms/install-on-render.md)
* [Install on VULTR](platforms/install-on-vultr.md)
* [Install on Weeny Cloud](platforms/install-on-weeny-cloud.md)

## How to Configure Squidex

For all installations.

* [Configuration Options](configuration.md)
* [Securing a Production Installation](configuration.md#securing-a-production-installation)
* [Upgrading Squidex](upgrading.md)

## Optional: Sign in with an External Identity Provider

To let users sign in to Squidex with an existing account, for example from Microsoft Entra ID (Azure AD).

* [External Identity Providers](external-identity-providers/README.md)

## Deprecated

These guides are kept for existing installations only. Do not use them for new setups.

* [Install Identity](install-identity.md) — Squidex Identity, a single sign-on server for your end users, is no longer maintained.
* [Install on AWS](platforms/install-on-aws.md) — the AWS Marketplace image it describes is no longer available.
  Use [AWS EC2 using Docker](platforms/install-on-aws-ec2.md) instead.

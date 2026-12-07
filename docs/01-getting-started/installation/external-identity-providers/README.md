---
description: Instructions to using external Identity Providers with Squidex
---

# External Identity Providers

Squidex has **built-in** support for signing in with Microsoft (Azure AD / Entra ID), Google and
GitHub, as well as any standards-compliant **OpenID Connect (OIDC)** provider. This lets your users
sign in with an account they already have instead of creating a dedicated Squidex password.

You do not need the (deprecated) Squidex Identity server for any of this — the providers below are
configured directly on your Squidex installation.

## How It Works

Every provider is enabled by setting a handful of values, either as environment variables (shown
below) or in the `identity` section of `appsettings.json`. When a provider's values are empty or
`null`, that provider is **disabled** and its button does not appear on the sign-in page.

Each provider also needs a **redirect URL** (sometimes called the callback or reply URL) registered
in the provider's own console. The redirect URL always follows the same pattern — your Squidex
domain plus a provider-specific path:

| Provider  | Redirect URL                                  |
| --------- | --------------------------------------------- |
| Microsoft | `https://<your-squidex-domain>/signin-microsoft` |
| Google    | `https://<your-squidex-domain>/signin-google`    |
| GitHub    | `https://<your-squidex-domain>/signin-github`    |
| OIDC      | `https://<your-squidex-domain>/signin-oidc`      |

After you set the values, restart Squidex. A **Login** and **Signup** button for each configured
provider then appears automatically on the sign-in page.

:::info

How you set environment variables depends on how Squidex is hosted (Docker `.env`, Kubernetes
`values.yaml`, Azure App Service configuration, …). The [Azure AD / Entra ID](azure-ad-oauth-with-squidex.md)
walkthrough shows concrete examples for each of these hosting options; the same places are used for
the Google, GitHub and OIDC variables.

:::

## Microsoft (Azure AD / Entra ID)

Register an application in the Azure portal, set its redirect URI to `/signin-microsoft`, and copy
the client ID, secret and tenant ID into the variables below.

| Variable                    | Description             |
| --------------------------- | ----------------------- |
| `IDENTITY__MICROSOFTCLIENT` | Application (client) ID |
| `IDENTITY__MICROSOFTSECRET` | Client secret value     |
| `IDENTITY__MICROSOFTTENANT` | Directory (tenant) ID (leave empty to allow any tenant) |

See the full step-by-step guide: [Azure AD (OAuth) with Squidex](azure-ad-oauth-with-squidex.md).

## Google

1. Open the [Google Cloud Console](https://console.cloud.google.com) and go to
   **APIs & Services → Credentials**.
2. Click **Create Credentials → OAuth client ID** and choose **Web application**.
3. Under **Authorized redirect URIs** add `https://<your-squidex-domain>/signin-google`.
4. Create the client and copy the **Client ID** and **Client secret**.

Then configure Squidex:

| Variable                 | Description   |
| ------------------------ | ------------- |
| `IDENTITY__GOOGLECLIENT` | Client ID     |
| `IDENTITY__GOOGLESECRET` | Client secret |

## GitHub

1. In GitHub, go to **Settings → Developer settings → OAuth Apps** and click **New OAuth App**
   (this works for a personal account or an organization).
2. Set the **Authorization callback URL** to `https://<your-squidex-domain>/signin-github`.
3. Register the app, then copy the **Client ID** and generate a **Client secret**.

Then configure Squidex:

| Variable                 | Description   |
| ------------------------ | ------------- |
| `IDENTITY__GITHUBCLIENT` | Client ID     |
| `IDENTITY__GITHUBSECRET` | Client secret |

## Custom OpenID Connect Provider

Any OIDC-compliant provider (Okta, Auth0, Keycloak, a corporate identity server, …) can be used.
Register Squidex as a client in your provider and set the redirect URI to
`https://<your-squidex-domain>/signin-oidc`. Then configure the following:

| Variable                | Description                                                      |
| ----------------------- | ---------------------------------------------------------------- |
| `IDENTITY__OIDCNAME`    | The label shown on the sign-in button, for example `Company SSO`. |
| `IDENTITY__OIDCAUTHORITY` | The authority (issuer) URL of your provider.                    |
| `IDENTITY__OIDCCLIENT`  | The client ID issued by your provider.                           |
| `IDENTITY__OIDCSECRET`  | The client secret.                                               |

Scopes, the response type, the `prompt` parameter and other fine-tuning are described under
[Additional OIDC options](../install-identity.md#additional-oidc-options).

## Single Sign-On per Team (Squidex Cloud)

On Squidex Cloud you cannot change the server configuration, but each **team** can connect its own
OIDC provider for single sign-on. See
[Teams](../../../02-documentation/concepts/teams.md#single-sign-on-with-a-custom-oidc-server).

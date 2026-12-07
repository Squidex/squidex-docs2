---
description: Learn How to Install Squidex Identity
---

# Install Identity (Deprecated)

## About Squidex Identity

The Squidex Identity server is based on the Squidex Headless CMS. It implements the OpenID Connect and OAuth 2.0 protocols to act as a central, single sign-on server.

> [Squidex Identity on GitHub](https://github.com/Squidex/squidex-identity)

:::warning

Squidex Identity is no longer maintained.

:::

## 1. Setup of Squidex Identity

### 1.1. Clone Squidex.Identity

Clone the Squidex identity repository with the following command:

```
git clone https://github.com/Squidex/squidex-identity.git
```

### 1.2. Create an Identity App

You can create the App with predefined schemas either in the Cloud or in your custom installation:

![Create Identity App](/images/identity/create-identity-app.png)

### 1.3. Update the Identity Configuration

Update the configuration with the URL to your Squidex instance along with the Client ID and Secret of the default client.

![Copy Default Client](/images/identity/copy-default-client.png)

Update the configuration file at: `Squidex.Identity/appsettings.json`.

```javascript
"app": {
    // ...
    "url": "https://cloud.squidex.io",
    "clientId": "identity:default",
    "clientSecret": "xxx",
    // ...
}
```

Of course, you can also use environment variables, e.g.

* `APP__URL=https://cloud.squidex.io`
* `APP__CLIENTID=identity:default`
* `APP__CLIENTSECRET=xxx`

## 2. General Application Settings:

If you create an identity App in Squidex you will see a schema with the settings where you can upload a logo, footer text, privacy settings and so on.

Most settings are optional but you must setup credentials to an SMTP server.

![Site Setting](/images/identity/site-setting.png)

Email Delivery Service:

* [Mailjet](https://www.mailjet.com)
* [SendGrid](https://www.sendgrid.com)

## 3. External Authentication Providers

If you want to use external authentication providers, you can set them up in the authentication schemes section. Here is an example for Google:

You have to create an OAuth 2.0-Client-IDs in the Google Developer console. You must define the `redirect_uri` in this process and you must use `http://localhost:3500/signin-google`.

The redirect URLs for other authentication providers are:

* `http://localhost:3500/signin-twitter`
* `http://localhost:3500/signin-facebook`
* `http://localhost:3500/signin-github`

![Authentication Schemes](/images/identity/authentication-schemes.png)

## 4. External Clients

When you want to connect an external application to Squidex identity, you have to configure a client. This is a little bit complicated, but you can find all settings here: [the IdentityServer client reference](http://docs.identityserver.io/en/latest/reference/client.html)

### Squidex as an External Client

You can also setup Squidex as an external client, so that the same users can also login to manage content.

During first step, you have to create a new client:

![Creating a new client in Squidex Identity](/images/identity/self-hosted.png)

![Configuring the client details in Squidex Identity](/images/identity/self-hosted-2.png)

In the second step you have to update the Squidex configuration at `Squidex/appsettings.json`.

```javascript
"identity": {
    ...
    "oidcName": "selfHostedName",
    "oidcAuthority": "http://localhost:3500/",
    "oidcClient": "client:selfHosted",
    "oidcSecret": "xxx",
    ...
}
```

Then you can register at Squidex identity.

![Registering Squidex as an external client in Squidex Identity](/images/identity/self-hosted-3.png)

### Additional OIDC Options

The custom OIDC provider can be fine-tuned with further settings under `identity`:

| Setting                      | Description                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `oidcPrompt`                 | The OIDC `prompt` parameter sent to the provider, for example `login` (force re-authentication), `consent` or `select_account`. Leave `null` to omit it. |
| `oidcScopes`                 | The scopes to request. Defaults to `email`.                                                                   |
| `oidcResponseType`           | `id_token` (default) or `code`.                                                                               |
| `oidcMetadataAddress`        | An explicit metadata (discovery) URL, if it differs from the authority.                                       |
| `oidcGetClaimsFromUserInfoEndpoint` | Set to `true` to load claims from the user-info endpoint instead of the token.                        |
| `oidcRequireVerifiedEmail`   | Require the `email_verified` claim; only users with a verified email can create or claim an account.          |
| `oidcOnSignoutRedirectUrl`   | Where to redirect the user after signing out.                                                                 |

These are set with environment variables as well, for example `IDENTITY__OIDCPROMPT=login`.

:::info

On Squidex Cloud, teams can configure their own OIDC provider without touching the server
configuration. See [Teams](../../02-documentation/concepts/teams.md#single-sign-on-with-a-custom-oidc-server).

:::

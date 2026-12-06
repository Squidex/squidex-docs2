---
description: Instructions to using external Identity Providers with Squidex
---

# External Identity Providers

This section provides methods to configure external identity providers with your installation of Squidex.

* [Azure AD / Entra ID (OAuth)](azure-ad-oauth-with-squidex.md)

Squidex also has built-in support for Google and GitHub logins, and any
standards-compliant OpenID Connect provider can be configured. See the
[identity configuration](../install-identity.md) for the general settings and the
[additional OIDC options](../install-identity.md#additional-oidc-options) (scopes, response type,
the `prompt` parameter and more).

On Squidex Cloud, each **team** can connect its own OIDC provider for single sign-on without server
configuration — see [Teams](../../../02-documentation/concepts/teams.md#single-sign-on-with-a-custom-oidc-server).

---
description: How to Retrieve Access Tokens to Gain Access to the API
---

# Authentication

:::tip New to the examples?

These examples use the **FoodCrunch** sample project — see [Introduction and Use Case](../../introduction-and-use-case.md) for the schemas and data they refer to.

:::

## Introduction

Squidex uses OpenID Connect and OAuth2.0 as authentication protocols. Both are state-of-the-art specifications and adopted by a lot of internet services. You have already used these protocols before, when logging in with your Google account to a third-party website.

The implementation uses [OpenIddict](https://documentation.openiddict.com), an open-source OpenID Connect server for ASP.NET Core. (Squidex versions before 7.0 used IdentityServer4.)

## Basic Authentication Flow

First, let's talk about the general authentication flow.

### 1. Generate Clients

Before you gain an access token you must create a client first. A client is just another name for an application and could be a mobile App, a public website, single page application or a backend server.

If you create a new App, it will already have a default client.

![Default Client](/images/squidex/default-client.png)

Each client also has a role assigned to define which updates or queries can be performed with the client. This is particularly useful when your client is a public application that can easily be reverse engineered, like a mobile App or single page application. You can store your client credentials (_Client ID_ and _Client Secret_) in the application but you have to ensure that you only give your client the necessary permissions and not more.

Read more about permissions in the following link.

[Roles & Permissions](../../concepts/permissions.md)

### 2. Request a Token

The client ID and secret cannot be used directly in the API calls. You have to create an additional request to the identity-server first to gain an access token. This token is then valid for 30 days.

Send a `POST` request to the Squidex Identity token endpoint:

```
POST https://cloud.squidex.io/identity-server/connect/token
Content-Type: application/x-www-form-urlencoded
```

with the following form-encoded parameters:

| Parameter | Value |
| --- | --- |
| `grant_type` | `client_credentials` |
| `client_id` | `<YOUR_CLIENT_ID>` |
| `client_secret` | `<YOUR_CLIENT_SECRET>` |
| `scope` | `squidex-api` |

A successful request returns the access token:

```json
{
    "access_token": "<YOUR_ACCESS_TOKEN>",
    "expires_in": 2592000,
    "token_type": "Bearer",
    "scope": "squidex-api"
}
```

Or simply create a request with curl:

```bash
curl \
    -X POST 'https://cloud.squidex.io/identity-server/connect/token' \
    -H 'Content-Type: application/x-www-form-urlencoded' \
    -d 'grant_type=client_credentials&client_id=<YOUR_CLIENT_ID>&client_secret=<YOUR_CLIENT_SECRET>&scope=squidex-api'
```

### 3. Use the Token

Add the returned token to all consecutive requests:

```bash
Authorization: Bearer <YOUR_ACCESS_TOKEN>
```

## How to Deal With the Access Token

A frequently asked question is how to deal with the access token, because there are a few challenges:

1. The token is only valid for 30 days.
2. The token might expire sooner, for example, when a certificate is replaced on the server.
3. You need an additional request to get the token.

Our recommendation is to use the following pattern (pseudo code):

```javascript
function makeRequest(url, body) {
    let token = getTokenFromCache();
    
    if (!token) {
        token = getToken(clientId, clientSecret);
        
        storeTokenInCache(token, days: 30);
    }
    
    let response = makeRequestToSquidex(url, body);
    
    // Token has probably expired. 
    if (response.status == 401) {
        // Request the token again.
        token = getToken(clientId, clientSecret);
        
        storeTokenInCache(token, days: 30);
        
        // Try the request again.
        response = makeRequestToSquidex(url, body);
    }
    
    // You can still have a 401 here, but it is very likely not caused by an expired token.
    return response;
}
```

As you can see, we use a simple memory cache to keep our token. We request a new token when it has expired in the cache or on the server and before the first request (after our application started).

You can also request multiple tokens in parallel, for example, when you have a cluster of servers. There is no need to sync the access tokens between your servers or to keep them in a centralized cache.

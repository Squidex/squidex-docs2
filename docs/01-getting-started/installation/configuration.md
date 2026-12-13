---
description: How to configure Squidex with appsettings files and environment variables.
---

# Configuration

## Configuration Model

We use the [ASP.NET Core Configuration](https://docs.microsoft.com/en-us/aspnet/core/fundamentals/configuration) model for all settings.

You can configure Squidex using the following methods:

1. The `appsettings.json` file.
2. The `appsettings.Production.json` file.
3. Environment variables.
4. Command line arguments.

The ordering is important. Command line arguments override other settings, environment variables override the JSON files and so on. Using a combination of all these options can be very helpful.

Read the comments of the `appsettings.json` file to understand all configuration settings.

In this example we want to override the following setting from the configuration file:

```javascript
{
  "assetStore": {
    "folder": {
      "path": "MyAssets"
    }
  }
}
```

If you combine all keys from the JSON root to the setting you get the full key of this setting.

Aggregate the keys by two underscores to get the name of the environment variable:

```
ASSETSTORE__FOLDER__PATH="MyAssets"
```

Aggregate the keys by using a colon and you get the name of the command line argument

```
assetstore:folder:path="MyAssets"
```

Casing does not matter.

## Important Settings

We assume that you use environment variables to store the settings. Therefore we use the notation with the two underscores.

#### Settings and Environment Variables

These are the most important settings:

| Setting                   | Description                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `URLS__BASEURL`           | The base URL under which Squidex is running. It is used to generate hyperlinks and to make redirects with the correct host name. In some environments, Squidex is running behind several proxies, e.g. cloudflare, google load balancer and so on. In these cases the original host name might get lost. Therefore we introduced this configuration value.                                                                 |
| `IDENTITY__ADMINEMAIL`    | The email address of the admin user. You can also set the admin email with the initial setup screen.                                                                                                                                                                                                                                                                                                                       |
| `IDENTITY__ADMINPASSWORD` | The password of the admin user (Must contain lowercase, uppercase letter, number and special character). You can also set the admin password with the initial setup screen.                                                                                                                                                                                                                                                |
| `CLUSTERING__MODE`        | Until version 7, Squidex uses [Microsoft Orleans](https://dotnet.github.io/orleans/index.html) for clustering. It is technology, which was written for online games, such as Halo. With Orleans you develop small classes that are deployed automatically to a cluster of nodes. To enable clustering you have to set this setting to `Mongo`, which means that a MongoDB table is used to store the state of the cluster. |

Set

* `IDENTITY__GOOGLECLIENT`
* `IDENTITY__GITHUBCLIENT`
* `IDENTITY__MICROSOFTCLIENT`

to empty to disable authentication with third party providers.

#### Health Checks

Many systems support health checks to determinate the health of a service. For example load balancers periodically call an endpoint of the service to remove dead nodes from the list of available nodes and to stop serving HTTP requests to these nodes.

Squidex provides the following health checks:

* `/healthz` (e.g. [the health endpoint](https://cloud.squidex.io/healthz)): An endpoint to check if Squidex can serve HTTP requests and has not consumed too much memory. This is a recommended health check for liveness, startup and readiness probes.
* `/cluster-healthz`(e.g. [the cluster health endpoint](https://cloud.squidex.io/cluster-healthz)): An endpoint to check the status of the cluster and if a node can connect to the cluster. It is not recommended to use this endpoint for liveness, startup and readiness probes, because the clustering system has its own health system.
* `/background-healthz` (e.g. [the background-process health endpoint](https://cloud.squidex.io/background-healthz)): An endpoint to check the status of background processes. It is not recommended to use this endpoint for liveness, startup and readiness probes, because a restart of a node would not help in most cases, but it is useful for monitoring.
* `/readiness` (e.g. [the readiness endpoint](https://cloud.squidex.io/readiness)): Special endpoint for readiness and startup probes. Usually it is not needed to use this endpoint.

## Database and storage

Squidex stores three kinds of data, each configured independently:

* **`store`** - the read/content store (apps, schemas, content items, asset metadata).
* **`eventStore`** - the event log. Squidex is event-sourced, so every change is written here first.
* **`assetStore`** - the binary asset files (images, documents, ...).

### Database (`store` and `eventStore`)

By default Squidex uses **MongoDB**. Since **v7.18** it also runs on relational databases, and **v7.21**
added more MongoDB-compatible options.

| Setting              | Values                                            |
| -------------------- | ------------------------------------------------- |
| `STORE__TYPE`        | `MongoDb` (default) or `Sql`                      |
| `EVENTSTORE__TYPE`   | `MongoDb` (default) or `Sql`                      |

:::warning

Set **both** `STORE__TYPE` and `EVENTSTORE__TYPE` - and their connection settings - to the same
database. Leaving one unset (so it falls back to MongoDB while the other points elsewhere) is the most
common cause of a failed start.

:::

**MongoDB and MongoDB-compatible databases**

```
STORE__TYPE=MongoDb
STORE__MONGODB__CONFIGURATION=mongodb://localhost
STORE__MONGODB__DATABASE=Squidex
STORE__MONGODB__CONTENTDATABASE=SquidexContent
EVENTSTORE__TYPE=MongoDb
EVENTSTORE__MONGODB__CONFIGURATION=mongodb://localhost
EVENTSTORE__MONGODB__DATABASE=Squidex
```

To run against a MongoDB-compatible service, set the *derivate* so Squidex avoids unsupported
operations. Allowed values are `MongoDB` (default), `FerretDb`, `DocumentDb` (AWS) and `CosmosDb`
(Azure):

```
STORE__MONGODB__DERIVATE=FerretDb
EVENTSTORE__MONGODB__DERIVATE=FerretDb
```

**Relational databases (Postgres, MySQL, SQL Server)**

Set the type to `Sql` and choose the provider. The `eventStore` reuses the `store:sql` connection, so
you only configure it once:

```
STORE__TYPE=Sql
STORE__SQL__PROVIDER=Postgres
STORE__SQL__CONNECTIONSTRING=Host=localhost;Database=squidex;Username=postgres;Password=secret
STORE__SQL__RUNMIGRATION=true
EVENTSTORE__TYPE=Sql
```

The supported providers are `Postgres`, `MySql` and `SqlServer`.

:::info MySQL

For MySQL also set `STORE__SQL__VERSION` to your server version (for example `9.2.0-mysql`) and make
sure the server allows the operations Squidex needs:

* start the server with `--log-bin-trust-function-creators=1`,
* start it with `--local-infile=1` (needed for bulk inserts),
* add `AllowLoadLocalInfile=true` to the connection string.

:::

### Asset storage (`assetStore`)

Asset files are stored separately from the database. Set `ASSETSTORE__TYPE` to one of `Folder`
(default, a local folder), `MongoDb` (GridFS), `AzureBlob`, `AmazonS3`, `GoogleCloud` or `FTP`. For
example, to use an S3-compatible bucket:

```
ASSETSTORE__TYPE=AmazonS3
ASSETSTORE__AMAZONS3__BUCKET=my-bucket
ASSETSTORE__AMAZONS3__REGIONNAME=eu-central-1
ASSETSTORE__AMAZONS3__ACCESSKEY=...
ASSETSTORE__AMAZONS3__SECRETKEY=...
```

Read the comments in `appsettings.json` for the full set of options for each provider.

Resizing images is CPU intensive. On busy installations you can offload it to a separate service, see
[Deploying the Image Resizer Service](configuration/deploying-the-image-resizer-service.md).

## Securing a Production Installation

The defaults are tuned for a quick local start, not for a public deployment. Before you expose Squidex
to the internet, review the following.

### Set the Correct Base URL and Enforce HTTPS

Squidex uses the base URL to build links and redirects, so it must match your real public address —
especially behind a reverse proxy or load balancer that hides the original host.

* `URLS__BASEURL` — your public URL, for example `https://cms.example.com`.
* `URLS__ENFORCEHTTPS=true` — permanently redirect HTTP to HTTPS.
* `URLS__BASEPATH` — set this if Squidex runs under a sub-path of your domain (reverse-proxy sub-folder).

Terminate TLS at a reverse proxy (nginx, Traefik, a cloud load balancer) in front of Squidex and only
expose that proxy to the internet.

### Lock Down the Admin User

* Set `IDENTITY__ADMINEMAIL` and `IDENTITY__ADMINPASSWORD` to create the initial administrator. The
  password must contain a lowercase and uppercase letter, a number and a special character.
* After the first start, set `IDENTITY__ADMINRECREATE=false` so the admin is not recreated from the
  environment on every restart, and remove the password from the environment where practical.

### Choose How Users Sign In

By default anyone can create an account with email and password. To require your own identity provider
instead, configure an [external identity provider](external-identity-providers/README.md) and set
`IDENTITY__ALLOWPASSWORDAUTH=false` to disable local accounts, leaving only the configured SSO options.

### Keep Secrets and Logs Clean

* Supply the client IDs, secrets and database credentials through environment variables or a secrets
  manager — never commit them. Rotate them if they may have leaked.
* Set `IDENTITY__SHOWPII=false` in production so personally identifiable information is not written to
  the logs. (It may be turned on temporarily when [diagnosing a login issue](troubleshooting-and-support/README.md#search-in-logs).)

### Back Up Your Data

Have a tested backup in place before going live — see [Backups](../../02-documentation/concepts/backups.md#choosing-a-backup-strategy).

## Troubleshooting

Please check the logs to see detailed error messages.

### Login screen shows 'Operation failed' message.

Typically, the login fails because the `URLS__BASEURL` setting has an invalid value. Ensure that the public domain used by your users is configured here. Squidex might run behind several other servers such as Cloudflare, load balancers and reverse proxies and does not know the original domain. Therefore, you must configure the URL.

### I see the login screen but I cannot login.

Ensure that you have configured a strong password if you use `IDENTITY__ADMINPASSWORD`.

You will see the following entry in your logs:

```javascript
{
  "logLevel": "Error",
  "action": "createAdmin",
  "status": "failed",
  "exception": {
    ...
    "message": "Cannot create user:...",
    ...
  }
}`
```

The password requirements are:

1. Passwords must be at least 6 characters.
2. Passwords must have at least one non alphanumeric character.
3. Passwords must have at least one digit ('0'-'9').
4. Passwords must have at least one lowercase ('a'-'z').

If yoy have forgotten your admin password you can use the following environment variable to update the admin account with the password from the configuration whenever a Squidex instance is started:

`IDENTITY__ADMINRECREATE=true`

---
description: >-
  The Squidex CLI (Command Line Interface) Tool Helps Automate Administration
  Processes
---

# Automation Tools (CLI)

The Squidex CLI (Command Line Interface) is a terminal application available for Windows, Linux and macOS (OS X).

The CLI has two main advantages:

1. It is easy to automate things in your build and release processes, for example, you can trigger nightly updates and schema migrations from one App to another or export content.
2. It is easier to integrate complex features, such as export to CSV because it takes more time to write a good user interface than the export routine itself.

## Installation

If you have the [.NET 10 SDK](https://dotnet.microsoft.com/download), install the CLI from [NuGet](https://www.nuget.org/packages/Squidex.CLI):

```bash
dotnet tool install --global Squidex.CLI
```

Otherwise download the binaries for your system from [the CLI releases on GitHub](https://github.com/Squidex/squidex-samples/releases?q=cli), extract them and add the folder to your `PATH`.

## How to Use the CLI?

Hopefully, the CLI itself is good enough for you and you can use the integrated help to navigate through all the features.

The general structure of each command is as follows:

```
sq [FEATURE] [COMMAND] [ARGS] [OPTIONAL_PARAMETERS]
```

Depending on your use cases you will need a client with the **Developer** or **Owner** role.

:::info

The screenshots on this page show the CLI on Windows, but the commands are the same for Linux and macOS.

:::

## How to Manage Configurations

A configuration contains all information to connect the CLI to a specific App in your Squidex installation and contains the _App Name_, _Client ID_, _Client Secret_ (and optionally the _URL_ to your installation if you do not use the Squidex Cloud).

The CLI can manage multiple configurations, so you don't have to define the App, client and secret for each command. Configurations are stored in the folder `.sqcli` in your user folder. The client secrets are stored as plain text. Set the environment variable `SQCLI_FOLDER` to an existing folder to use another place, for example on a build server.

The `config` feature of the utility is used to manage configurations.

### STEP 1: Add a Configuration

```
sq config add [APP_NAME] [CLIENT_ID] [CLIENT_SECRET] --use
```

The `--use` flag also selects the App for the following commands. Add `--url https://your.squidex-deployment` if you do not use Squidex Cloud.

![Adding an app configuration](/images/squidex/adding-an-app-configuration.png)

### STEP 2: Show all Configurations

```
sq config list
```

![List all added configurations](/images/squidex/list-all-added-configurations.png)

To view the configurations as a table use `-t` or `--table`.

```
sq config list -t
sq config list --table
```

![List all added configurations in a table](/images/squidex/list-all-added-configurations-in-a-table.png)

### STEP 3: Switch to Another Config

When working with multiple Apps, the `config use` command can be used to switch between Apps. It is used to select an App (configuration) from a list of configurations.

```
sq config use [APP_NAME]
```

## Use Cases

The following section describes the most common use cases and how to execute them with the CLI.

### Synchronize all App Settings

:::info

You need a client with the **Owner** role for this use case.

:::

A common use case of the CLI is that you can synchronize your Squidex app settings using the `sync` command.

The syntax for it is:

```
sq sync [COMMAND] [OPTIONS] [ARGS]
```

The `sync` command can be used to export or import your App settings to a set of JSON files. This command is able to synchronize the following settings:

* Schemas
* Contents
* Assets and asset folders
* Languages
* Contributors
* Clients
* Roles
* Rules
* Workflows

#### Use Case - Create Sample Configuration files

The `sync` command can be used to create a new folder with sample files that can then be imported to the App.

The following command does the same (replace `<folder>` with a folder name of your choice):

```bash
sq sync new <folder>
```

The CLI creates a set of sample configuration files that begin with \_\_ (see screenshot below). The files starting with a double underscore are ignored during the synchronization. Therefore, you have to rename or copy the samples files in order to sync them.

The screenshot below shows a typical folder structure with sample configuration files:

![Use Case - Create Sample Configuration files](/images/squidex/use-case-create-sample-configuration-files.png)

The CLI also generates JSON schema files that are referenced by the configuration files and provide basic intelligence features in editors such as [Visual Studio Code](https://code.visualstudio.com). You will see error messages when you do not follow the JSON schema. Do also look out for additional errors that might occur when synchronizing your configuration.

#### Use Case - Start With a Template

The [templates](https://github.com/Squidex/templates) for the [starters](../../01-getting-started/quick-start-guides/README.md) can be imported directly from GitHub. Use a new, empty App:

```bash
sq sync in "https://github.com/Squidex/templates.git/?folder=sample-quiet-hours"
```

#### Use Case - Import (Synchronize Configuration From Folder to App)

To synchronize a configuration (created through the CLI) with your App, use the following command replacing `<folder>` with the folder name where the configuration is:

```bash
sq sync in <folder>
```

:::info

When synchronizing your configuration, it is very important that the client used by the CLI configuration to establish the connection to your App is the same in the App.JSON file. If you don't do this, the client will be deleted during the synchronization stage and also, consecutive commands will fail.

:::

The `sync in` command also provides flags to control the synchronization process. You can view a list of supported flags/options by running the following command:

```bash
sq sync in --help
```

| Flag | Description |
| --- | --- |
| `app` | The name of the app. If not provided then the selected app gets used. |
| `targets` | This flag can be used to only import certain parts of your app. You can use multiple parameters. E.g. 'sync in -t contents -t schemas'. Use `sync targets` to view all targets. |
| `language` | The content language to synchronize. |
| `content-action` | Defines how to handle content. Allowed values: **Upsert, UpsertPatch, Create, Update, Patch**. |
| `delete` | Use this flag to also delete entities, but not contents and assets. |
| `delete-contents` | Use this flag to also delete contents that are not in the folder. Only use it with full exports. |
| `delete-assets` | Use this flag to also delete assets and empty asset folders that are not in the folder. Only use it with full exports. |
| `patch-content` | Make content updates as patch. |
| `recreate` | Use this flag to also recreate entities. |
| `skip-assets` | Use this flag to sync asset folders but not assets. |
| `update-current-client` | Also update the client that is used during the sync process. |

#### Use Case - Export (Synchronize Configuration from App to Folder)

The `sync` command also lets you export your App configuration to a folder. If you do not want to start from scratch, you can also export. Use the following command replacing `<folder>` with an actual folder name.

```bash
sq sync out <folder>
```

:::info

Make note of the following when synchronizing out or exporting.

1. A client with the Owner role can export all configurations.
2. A client with the Developer role will not be able to export clients (in Step 3) and will throw a `403 Forbidden` error message. This will complete export of the rest of the configurations.
3. A client with the Editor role will completely fail exporting with the `403 Forbidden` message.

:::

For example, in the following screenshot we are exporting the configuration of an App called _blog-with-squidex_ to our local machine where CLI is installed. The client has the Owner role.

```
sq sync out blog-with-squidex
```

![Synchronize out / Export configuration from app to folder](/images/squidex/synchronize-out-export-configuration-from-app-to-folder.png)

The `sync out` command also provide flags to control the synchronization process.

```
sq sync out --help
```

| Flag | Description |
| --- | --- |
| `app` | The name of the app. If not provided then the selected app gets used. |
| `targets` | This flag can be used to only export certain parts of your app. You can use multiple parameters. E.g. 'sync out -t contents -t schemas'. Use '`sync targets`' to view all targets. |
| `max-age` | Only export contents and assets that have been created or modified within the time span. |
| `contributors` | Also export contributors. They are invited when the folder is imported. |
| `describe` | Create a README.md file. |

#### Restrictions

The synchronization feature has a few restrictions:

1. **Contributors are not exported by default**. We use the email address of the users to add new contributors to your App, which is PII (Personally Identifiable Information). Use the `contributors` flag to export them as well.
2. **Nothing is deleted by default.** Use the `delete`, `delete-contents` and `delete-assets` flags to remove everything that is not part of the folder.

### Synchronizing Schemas

:::info

You need a client with either **Developer** or **Owner** role for this use case.

:::

The CLI provides a mechanism to synchronize schemas using a JSON file. The `schemas` command helps you to achieve this. The syntax for this is:

```
sq schemas [command] [options]
```

STEP 1: Use the `config` command to select the source App and then save the schema to a JSON file.

```bash
sq config use app1
sq schemas get schema1 > schema.json
```

STEP 2: Use the `config` command again to switch to the destination App and sync the schema from the saved file.

```bash
sq config use app2
sq schemas sync schema.json
```

Or you can also sync it to another schema name.

```bash
sq schemas sync schema.json --schema <schema-name>
```

### Start a Backup

You can also create a backup using the CLI. This is achieved by using the `backup` command.

:::info

You need a client with the **Owner** role for this use case.

:::

```bash
sq backup create backup.zip
```

### Export Content to CSV

```bash
sq contents export <schema-name> --fields=id,version
```

You have to define the fields you want to export. The general syntax is:

```bash
(<CSV_COLUMN>=)?<JSON_PATH>
```

The CSV column is optional and can be skipped. If no column name is specified, the path string will be used.

To get a good understanding of paths, it is helpful to have a look to the API documentation of your schemas, e.g.

[the Testimonials API reference](https://cloud.squidex.io/api/content/squidex-website/docs#operation/GetTestimonialsContent)

Some sample paths

* `id`
* `version`
* `data.personName.iv`
* `data.personName` (`iv` is added by default for non-localized fields)
* `personName=data.personName` (Column name for non-localized field).

More examples (not from the example operation above):

* `data.text.en` (Localized field)
* `data.hobbies.iv.0.name`(For array of objects)
* `data.hobbies.iv`(To serialize the whole array to a string)
* `data.json.iv.property` (For a nested object)
* `data.json.iv` (To serialize the whole object to a string)

If the extract value is a JSON array of an object, it will be serialized to a string.

### Export Content to JSON

```bash
sq contents export <schema-name> --format=JSON
```

Take a look at the help section of the `contents export` command for a list of all options.

```
sq contents export --help
```

### Import Content from CSV

```bash
sq contents import <schema-name> File.csv --fields=text
```

You have to define the fields you want to import. The general syntax is:

```bash
<JSON_PATH>(=<CSV_COLUM>)?
```

The CSV column is optional and can be skipped. If no column name is specified, the path string will be used.

To get a good understanding of the paths, it is helpful to have a look to the API documentation of your schemas, e.g.

[the Testimonials API reference](https://cloud.squidex.io/api/content/squidex-website/docs#operation/GetTestimonialsContent)

Some sample paths:

* `personName.iv=personName`
* `personName` (`iv` is added by default for non-localized fields)

More examples (not from the example operation above):

* `text.en=text` (Localized field)
* `hobbies.iv.0.name=firstHobby`(For array of objects)
* `hobbies.iv=hobbies`(To serialize the whole array to a string)
* `json.iv.property=jsonProperty` (For a nested object)
* `json.iv=json` (To serialize the whole object to a string)

If the extract value is a JSON array of an object it will be serialized to a string.

### Import Content from JSON

```bash
sq contents import <schema-name> File.json --format=JSON
```

Take a look at the help section of the `contents import` command for a list of all options.

```
sq contents import --help
```

### Use Case: Generate Test Data

Sometimes, it is useful to generate test data for a field, e.g. if you need several hundred of items to test a user interface.

This can be done with the CLI as well:

```bash
sq contents generate <schema-name> --count 100
```

Before you generate the data you can also test it by dumping the data to a file first:

```bash
sq contents generate <schema-name> --count 100 --file test-data.json
```

The CLI does not support all field types, it has the following restrictions:

* No support for references.
* No support for assets.
* No support for string fields with a pattern validator.

It is also unable to support custom validations via scripts or custom extensions.

## How to Use Help Feature Within the CLI

The CLI utility has an inbuilt help feature which can be accessed by using the `--help` parameter.

For example `--help` at the utility level will show all features the CLI supports.

`sq --help`

![Help Example 1](/images/squidex/help-example-1.png)

Similarly a `--help` parameter after a feature gives information about all the commands the feature supports. For example:

`sq config --help`

![Help Example 2](/images/squidex/help-example-2.png)


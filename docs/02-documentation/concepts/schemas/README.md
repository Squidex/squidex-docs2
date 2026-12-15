---
description: Schemas Define the Structure of Your Content.
---

# Schemas

:::tip New to the examples?

These examples use the **FoodCrunch** sample project — see [Introduction and Use Case](../../introduction-and-use-case.md) for the schemas and data they refer to.

:::

## Introduction

Schemas define the structure of your content. Creating one or more schemas to organize your content is usually the first step after creating an App.

There can be more than 1 schema in an App.

:::tip

This page describes every field *type*. For guidance on how to structure content that relates to
other content — references vs. components vs. arrays, one-to-many and many-to-many, singletons and
hierarchies — see [Modelling Relationships](modelling-relationships.md). To hide, disable or require
fields depending on the values of other fields, see [Field Rules](field-rules.md).

:::

To create a schema click **+** (1) button under Schemas, give it a **Name** (2) and select the **Type** (3). Click **Create** (4).

![Creating a schema](/images/squidex/creating-a-schema.png)

A schema consists of multiple fields of various data types. Each field in a schema is identified by the following important properties:

| State            | Immutable | Description                                                                                                                                                                                                        |
| ---------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Name**         | No        | The name of the field in the API. It cannot be changed anymore, but you can add a optional label that is used in UI.                                                                                               |
| **Type**         | No        | The data type of this field.                                                                                                                                                                                       |
| **Editor**       | Yes       | Most fields have an editor, which depends on the type of the field. The editor can be changed, but it will not change the value. If you change a field editor from HTML to Markdown you will probably face issues. |
| **Partitioning** | No        | Defines whether the field content is localizable and managed in multiple languages or not.                                                                                                                         |
| **Validation**   | Yes       | A set of validation properties, which depend on the type of the field. For example they define the maximum length of a string or the maximum number of assets you can reference.                                   |

To create a field, click **+ Add Field** (1) and select the **Field Type** (2), give it a **Name** (3) and optionally select if it is a **Localizable** field. Click **Create and close** (4) when done.

:::info

To add multiple fields simultaneously, click **Create and add field** or to immediately edit additional properties on the field click **Create and edit field**.

:::

![Creating a field](/images/squidex/creating-a-field.png)

There are additional properties that can be set in the field after it is created.

![An example of a schema with fields of different data types](/images/squidex/an-example-of-a-schema-with-fields-of-different-data-types.png)

The screenshot above shows the final schema of the `startups` database for _FoodCrunch_.

Furthermore, a schema has a published change. Only published schemas can have content. To publish a schema, click **Published**.


## Field States

A field has multiple states:

1. **Enabled:** This is is the default state.
2. **Disabled**: The field cannot be manipulated in the Management UI. Do not use it together with the required validator, because by doing so, will not be able to update invalid content items.
3. **Hidden**: The field will not be returned by the API and is only visible in the Management UI.
4. **Locked**: The field cannot be updated or deleted anymore.

To change the state, click on the elipsis (three dots) next to the field and select the right option.

![Changing the state of a field](/images/squidex/changing-the-state-of-a-field.png)

## Field Types

Field types define how a field is structured in the API and in the processing pipeline. You can define the editor for each field, so a string field can either be a HTML, text, markdown or a list of allowed values with a dropdown editor.

:::info

If a field is not required it can also be `null` or **omitted**. A field is also `null` when it has been added or marked as required, after content items have already been added to the schema.

:::

### String

![String](/images/squidex/string.png)

A string is the most used field type and can be used for any type of text, such as product names, descriptions and additional information. It is also the most flexible field and the usage depends very much on the editor you are using:

1. **HTML**: With a WYSIWYG editor.
2. **Markdown**: With a Markdown editor.
3. **Simple Text**: With an input control for texts in one line.
4. **Multiline Text**: With a TextArea control.
5. **Selection of Predefined Values**: With a dropdown control or radio boxes.
6. **Rich Text**: A WYSIWYG editor that stores the formatted content as HTML inside the string. For new schemas, consider the dedicated [Rich Text](#rich-text) field type below instead, which stores structured JSON and can render HTML, Markdown or plain text on demand.

#### API Representation

```javascript
"title": {
    "iv": "Sustainable eating by FoodCo"
},
// OR
"title": {
    "iv": null
}
```

### Rich Text

A rich-text field stores formatted text - headings, lists, links, embedded images and even
references to other content items - as a structured **JSON document** rather than as an HTML string.
Because the value is structured, the API can render it to different output formats on demand, so you
are not locked into HTML.

Use it for article bodies, product descriptions and any long-form content where editors need
formatting. It is the structured successor to the String field's *Rich Text* and *HTML* editors.

![The Rich Text editor, with a formatting toolbar for headings, text styles, lists, links, embedded images and content](/images/schemas/rich-text-editor.png)

The toolbar offers headings, text styles (bold, italic, underline), block and inline code,
block quotes, horizontal rules, ordered and unordered lists, links, and buttons to embed assets
and references to other content items.

#### API Representation

The stored value is a node tree. The top node is a `doc`, whose `content` is a list of block nodes
(paragraphs, headings, lists, ...), each with its own inline `content` and optional `marks` (bold,
italic, links, ...):

```javascript
"body": {
    "iv": {
        "type": "doc",
        "content": [
            {
                "type": "paragraph",
                "content": [
                    { "type": "text", "text": "Sustainable eating by " },
                    { "type": "text", "marks": [{ "type": "bold" }], "text": "FoodCo" }
                ]
            }
        ]
    }
},
// OR
"body": {
    "iv": null
}
```

In addition to text, the document can embed **assets** and **references** to other content items
(restrict the allowed schemas with the field's *Schemas* validation), and a `plainHtml` node to embed
raw HTML directly.

#### Rendering over GraphQL

Over the [GraphQL API](../../developer-guides/api-overview/README.md#content-graphql-api) a rich-text field exposes the raw JSON plus
ready-to-use formats, so you can let Squidex do the conversion instead of parsing the tree yourself:

```graphql
{
  queryStartupsContents {
    flatData {
      body {
        value            # the raw JSON document
        html             # rendered as HTML
        markdown         # rendered as Markdown
        text             # plain text, no formatting
      }
    }
  }
}
```

### Number

![Number](/images/squidex/number.png)

A number can either be a point number or an integer. Typical examples of when to use numbers are quantities, IDs and prices.

#### API Representation

```javascript
"fundingInMn": {
    "iv": 234
}
// OR
"fundingInMn": {
    "iv": null
}
```

### Boolean

![Boolean](/images/squidex/boolean.png)

Booleans have only 2 states: True or false, yes or no, 1 or 0.

#### API Representation

```javascript
"givenUp": {
    "iv": false
}
// OR
"givenUp": {
    "iv": true
}
// OR
"givenUp": {
    "iv": null
}
```

### DateTime

![DateTime](/images/squidex/datetime.png)

Date and time in the ISO8601 standard. The format is: `YYYY-MM-DDTHH:mm:ssZ`.

#### API Representation

```javascript
"foundingDate": {
    "iv": "2021-01-10T00:00:00Z"
},
// OR
"foundingDate": {
    "iv": null
}
```

### Assets

![Assets](/images/squidex/assets-3.png)

Asset fields are used to maintain a list of asset IDs. You can also restrict the number of assets with a minimum and maximum limit, for example, when you want to have a single avatar or preview image for a content. You can use the IDs to load the asset. Read more [here](./). When you delete an asset, a clean-up process will remove the asset id from your content. This process is executed in the background to improve performance and it can take several minutes to complete. Therefore, it is highly recommended to handle cases where a piece of content has an ID added to a deleted asset.

#### API Representation

```javascript
"image": {
    "iv": [
        "287a2948-8992-4e65-990f-3ee486c9a4b5"
    ]
},
// OR
"image": {
    "iv": null
}
```

### References

![References](/images/squidex/references.png)

References fields are used to model relationships to other content items. For example, you could have a schema for products and a schema for product categories. A product has a field with references to the categories it belongs to. Both products and categories can be created, updated and managed independently. Please think about the direction of the reference very carefully. For example, a typical product may only be in very few categories, but a product category could have thousand of products. Therefore, it is not recommended to reference the products from the categories. When you delete content, a clean-up process will remove the referenced ID from all content. This process is executed in the background to improve performance and it can take several minutes to complete. This is why it's highly recommended to handle cases where a piece of content has a reference to a deleted content.

#### API Representation

```javascript
"startup": {
    "iv": [
        "3a20690a-c40b-44bc-832e-0a6e3e708d93"
    ]
},
// OR
"startup": {
    "iv": null
}
```

### Array

![Array](/images/squidex/array.png)

Some content items only exist as child content for another content item. For example, a product could consist of variations such as different sizes and prices. These content items can be represented with array fields, where each item in the field has a specified structure, this is called a **Nested Schema**.

#### API Representation

```javascript
"founders": {
    "iv": [{
        "name": "John Doe",
        "position": "CEO"
    }, {
        "name": "Jane Doe",
        "position": "CMO"
    }]
},
// OR
"founders": {
    "iv": null
}
```

### Component

![Component](/images/squidex/component.png)

A component is a content item (defined by another schema) that is embedded into the current content.

#### API Representation

```javascript
"component1": {
    "iv": {
        "schemaId": "3e6b3c9f-6de7-44a2-bdd0-4cc6ec255480",
        "title": "My Title",
        "text": "My Text"
    }
},
// OR
"component2": {
    "iv": null
}
```

### Components

![Components](/images/squidex/components.png)

The components field is used to embed multiple content items (defined by other schemas) into the current item. The order is defined when creating or updating the content item and can be changed in the UI.

#### API Representation

```javascript
"components1": {
    "iv": [{
            "schemaId": "3e6b3c9f-6de7-44a2-bdd0-4cc6ec255480",
            "title": "My Title",
            "text": "My Text"
        }, {
            "schemaId": "410a07f2-a89e-4d77-9a43-46fff835ff8c",
            "image": "http://url/to/image",
            "alt": "My Image"
        }
    ]
},
// OR
"components2": {
    "iv": []
},
// OR
"components3": {
    "iv": null
}
```

### Geolocation

![Geolocation](/images/squidex/geolocation.png)

The geolocation field represents a sequence of latitude and longitude and is designed to be used in combination with maps. It does not store additional data about the location, such as names, addresses or other information. You have to add additional fields for this purpose.

#### API Representation

```javascript
"location": {
    "iv": {
        "longitude": 32.0237703,
        "latitude": -92.0390231
    }
},
// OR
"location": {
    "iv": null
}
```

### Tags

![Tags](/images/squidex/tags.png)

Tags are lists of strings that are use in the combination tag editor in the Management UI. They are especially useful if you enrich your content with external systems. At the moment, the tag editor does not support advanced tag management, such as global lists of tags, renaming and merging of tags.

#### API Representation

```javascript
"tags": {
    "iv": [
        "sustainability",
        "food",
        "healthy"
    ]
},
// OR
"tags": {
    "iv": null
}
```

### Json

![Json](/images/squidex/json.png)

A json field is for developers. Whenever you have some structured or unstructured content, that you can't cover with the built-in field types or editors, you should use the json field. You should either write a [custom editor](../../developer-guides/editors.md) when the content editors can edit the field or disable the field when the content for this field comes from an external source. Editing the json manually is delicate and can easily dismantle your processes.

#### API Representation

```javascript
"metadata": {
    "iv": {
        "createBy": "auto-importer"
    }
},
// OR
"location": {
    "iv": null
}
```

### User Info

A User Info field holds an **API key** and a **role**. It lets a content item act as an API
identity: a client can call the API *as that content item*, with exactly the permissions of the
assigned role. This is useful when each content item represents an external system, device or
customer that needs scoped access to the API.

The field editor has two inputs: the API key (with a **Generate** button to create a random one) and
a dropdown to pick one of the App's [roles](../permissions.md). Choose a restrictive role so the identity
only has the permissions it needs.

To authenticate with the generated key, send one of the following headers. The first part of the
value is always the App name:

```
Authorization: ApiKey <app-name>:<api-key>
```

```
ApiKey: <app-name>:<api-key>
```

:::info

Set a **Default Role** in the field's validation settings to have Squidex generate a User Info with a
random API key automatically whenever a content item is created.

:::

#### API Representation

```javascript
"apiUser": {
    "iv": {
        "apiKey": "a5f0...c91",
        "role": "Reader"
    }
},
// OR
"apiUser": {
    "iv": null
}
```

### UI


Separator for editing UI.

## Search Fields

By default, searching content in the Management UI uses the **full-text index** across all data of
the schema. This is fast and powerful, but it only matches whole words or word stems, so a partial
term may return no results.

To catch those partial matches you can define up to **four** additional *search fields*. These use a
simple **contains** match: a content item is returned whenever the entered text appears anywhere
inside one of those fields. This makes them ideal for fields such as SKUs, slugs or codes where
editors often search for a fragment.

Configure them when editing the schema, in the **Search Fields** setting. If you need more than four
extra fields, combine several fields into one with a schema [script](../../developer-guides/scripting/README.md).

## Indexes

Squidex maintains the indexes it needs for its own queries, but for large schemas you may want to add
**custom indexes** to speed up the specific filters and sort orders your application uses most.

Open the schema and select the **Indexes** tab. Click **Add Index**, then add one or more fields and
choose a sort order (**Ascending** or **Descending**) for each. The order of the fields matters and
should match the order used in your queries.

:::info

Creating or removing an index runs as a background job and can take a while, depending on the number
of existing content items. The Indexes page updates automatically while the job runs.

:::

Indexes can also be managed through the API:

* `GET /api/apps/{app}/schemas/{schema}/indexes` — list the indexes.
* `POST /api/apps/{app}/schemas/{schema}/indexes` — create an index from a list of `fields`, each with a `name` and an `order`.
* `DELETE /api/apps/{app}/schemas/{schema}/indexes/{name}` — remove an index.

## Deleting a Schema

Deleting a schema from the Management UI performs a *soft delete*: the schema and its content are
removed from the App but can still be recovered from the backup/restore tooling.

Through the API you can also delete a schema **permanently**, which irreversibly removes the schema
together with all of its content:

`DELETE /api/apps/{app}/schemas/{schema}?permanent=true`

:::warning

Permanent deletion cannot be undone. Use it only when you are certain the content is no longer needed.

:::

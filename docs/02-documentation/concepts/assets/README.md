---
description: Learn About Assets in Squidex and How to Use Them
---

# Assets

:::tip New to the examples?

These examples use the **FoodCrunch** sample project — see [Introduction and Use Case](../../introduction-and-use-case.md) for the schemas and data they refer to.

:::

An asset in Squidex is a static content such as a file, a document, an image, a video or any other media file. These assets may be used along with the data in the Content area.

An example for our _FoodCrunch_ user case could be the **Logo** for the startups.

Assets can be uploaded to the root or in folders. For example, assets of type images could be uploaded to a folder called _images_.

To create a folder click![Assets](/images/squidex/assets.png)icon (2), enter a **Folder Name** (3) e.g. _images_ and click **Create** (4).

![Creating a folder in the assets view](/images/squidex/assets-2.png)

## Asset Properties

An asset has properties and some of these properties can be modified once you've uploaded the asset.

Properties such as **Name**, **Slug**, **Tags** and **Metadata** can be added and/or modified. Assets can also be protected from anonymous download by checking the **Protected** box. This makes the asset private, a token must be used to download it directly.

:::info

All assets uploaded are public by default.

:::

![Asset Properties](/images/squidex/asset-properties.png)

## Delivering and Resizing Images

Each asset has a stable URL that you can use directly in an `<img>` tag or link:

```
https://cloud.squidex.io/api/assets/{app}/{idOrSlug}
```

For images you do **not** need to store multiple sizes. Squidex resizes and converts on the fly from
query-string parameters (`width`, `height`, `mode`, `quality`, `focusX`/`focusY`, and `auto` for
automatic `webp`/`avif`), and caches each result permanently so later requests are fast. The full
parameter list, the resize modes and the focus-point behaviour are documented in the
[Assets API](../../developer-guides/api-overview/assets-api.md).

## Protected Assets

Marking an asset **Protected** makes it private: it is no longer served to anonymous requests. To
download a protected asset, send an access token with the request, exactly like any other API call:

```
Authorization: Bearer <token>
```

The token's [role](../permissions.md) must allow reading assets. Use protected assets for files that
should not be shared by URL, such as paid downloads or internal documents.

## Metadata

When you upload a file, Squidex automatically extracts metadata — for images the pixel width and
height, and depending on the file type information such as the format or EXIF data. This metadata is
used for features like the focus point and is returned by the API, so your application can, for
example, read an image's dimensions without downloading it. You can also add your own metadata fields.

## Self-Hosted Image Resizing

On Squidex Cloud, image resizing works out of the box. On a self-hosted installation the resizing is
handled by a separate **image resizer** service; if you want on-the-fly resizing you need to deploy
it. See [Deploying the Image Resizer Service](../../../01-getting-started/installation/configuration/deploying-the-image-resizer-service.md).

## Using the API

Assets can be uploaded, queried, annotated and deleted through the API, including a bulk endpoint for
large operations. See [Querying Assets](querying-assets.md) for the query syntax and the
[Assets API](../../developer-guides/api-overview/assets-api.md) for delivery and resizing.

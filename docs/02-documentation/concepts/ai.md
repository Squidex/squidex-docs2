---
description: Use OpenAI to generate content, images and schemas from inside Squidex.
---

# AI Features

Squidex integrates with [OpenAI](https://openai.com) to help editors and developers create content
faster. Once configured, an **AI assistant** is available in the Management UI for generating text and
images, and administrators can scaffold whole schemas from a description.

:::info

The AI features call the OpenAI API with your own API key, so usage is billed by OpenAI. They are
optional and disabled until you configure a key.

:::

## Configuration

The AI features are configured under the `chatbot` section. The only required value is your OpenAI API
key; the model is optional and defaults to a current OpenAI chat model.

| Setting                 | Description                                                              |
| ----------------------- | ----------------------------------------------------------------------- |
| `CHATBOT__OPENAI__APIKEY` | Your OpenAI API key. Setting it enables the AI features.               |
| `CHATBOT__OPENAI__MODEL`  | The chat model to use, for example `gpt-4o-mini`.                      |

```
CHATBOT__OPENAI__APIKEY=sk-...
CHATBOT__OPENAI__MODEL=gpt-4o-mini
```

See [Configuration](../../01-getting-started/installation/configuration.md) for how settings map to
environment variables and `appsettings.json`.

## What you can do

### Chat assistant

The assistant is a chat dialog: you describe what you need in natural language and it answers, keeping
the **conversation history** so you can refine the result over several messages ("make it shorter",
"add a call to action"). It is the entry point for the text and image generation below.

### Generate text and articles

Ask the assistant to write content - a product description, a blog article, an SEO summary - and paste
the result into your fields. When you ask for a longer article, the assistant can add **image
placeholders** in the form `<IMG>{description}</IMG>`, where `{description}` describes the image to
generate for that spot, so an article and its illustrations can be produced together.

### Generate images (DALL·E)

The assistant can generate images from a text prompt using OpenAI's **DALL·E** model. The generated
image can be stored as an [asset](assets/README.md) and used like any other asset in your content.

### Generate schemas

Administrators can describe a schema in plain language ("a blog post with a title, body, cover image
and tags") and let the AI generate the matching [schema](schemas/README.md) with appropriate fields and
types, which you can then review and adjust. This is a quick way to bootstrap a new app.

## Availability

| Feature                         | Available since |
| ------------------------------- | --------------- |
| Article generation with images  | 7.14            |
| AI chat dialog + history        | 7.19            |
| AI schema generation            | 7.21            |

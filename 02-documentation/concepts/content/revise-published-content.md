---
description: Preview a revision under the same content ID while readers continue to see the published version.
---

# Revise published content without taking it offline

An event bulletin tells visitors to use the east gate. The editor has been asked to change it to the west gate, but the organizer needs to approve the change first. In Squidex, the bulletin can keep its public URL and published text throughout the review. Create a draft version of the published item before changing the title.

## Prepare the revision

In a test app using the default workflow, open a published schema with a text field. For this example the schema is `bulletins` and the field is an invariant string named `title`. Create a bulletin titled `East gate` and select **Save and Publish**. Keep its content ID so you can look up the same item throughout the review.

On the published item, choose **New Draft**. Change the title to `West gate` and save the edit. Squidex now has a published version and a draft version under the original ID. Starting a second content item would give it a new ID and leave you with two bulletins to manage.

The same sequence is available through the Content API. Send `POST /api/content/{app}/bulletins/{id}/draft` with no body to open the revision. Then send `PUT /api/content/{app}/bulletins/{id}` with the complete data for this one-field schema. Opening the revision first is what keeps this edit off the live bulletin.

```json
{"title":{"iv":"West gate"}}
```

## Check exactly what each reader sees

With an app client that can read unpublished content, make the following request to the Content API. Substitute the app name and the bulletin's ID. Use the same credentials for both reads.

```http
GET /api/content/{app}/bulletins/{id}
Authorization: Bearer {access_token}
```

Read `data.title.iv` in the response. It still contains `East gate`. Repeat the request with the additional header below. This time `data.title.iv` contains `West gate`.

```http
X-Unpublished: 1
```

The preview response can have both `status: "Published"` and `newStatus: "Draft"`. The first describes the publication that is still live. The second describes the pending revision. A preview that checks only `status` will therefore give the editor the wrong impression about which title has gone live. To connect this read to a preview button on your site, see [Preview Content](../../developer-guides/preview.md).

## Discard or publish the revision

If the organizer rejects the suggested gate, discard the **draft version**. When using the REST API, send `DELETE /api/content/{app}/bulletins/{id}/draft`. The `/draft` suffix matters because the URL ending at the ID addresses the whole bulletin. After discarding, both reads return `East gate` and the original ID still works.

If the organizer approves a different entrance, create another draft on the same item, save `North gate`, then publish that revision. With the default workflow, the corresponding REST action is `PUT /api/content/{app}/bulletins/{id}/status` with the JSON body `{"status":"Published"}`. Both reads now return `North gate`.

| Action on the same bulletin | Normal read | Read with `X-Unpublished: 1` |
| --- | --- | --- |
| Publish the original | East gate | East gate |
| Save a draft revision | East gate | West gate |
| Discard that revision | East gate | East gate |
| Save a second revision | East gate | North gate |
| Publish the second revision | North gate | North gate |

If you preview a list, the header also includes items that have **never** been published. Adding a separate `Never published` bulletin to this example produces one result in the normal list and two in the preview list. Look up the original ID when checking a single revision so that another editor's new draft cannot be mistaken for it.

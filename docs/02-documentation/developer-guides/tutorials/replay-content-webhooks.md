---
description: Inspect a Squidex content rule, identify the revision it sent, and replay older or repeated webhook jobs without reverting downstream content.
---

# Replay a content webhook without restoring an older revision

A content editor changes a title twice. Your receiver accepts the second update while the first webhook job is waiting for a retry. Both jobs can eventually succeed in Squidex, yet the other system can end up showing the first title. The same problem shows up after deletion if an older update arrives and recreates the row.

This guide follows one item from a Squidex rule to its receiving database. You will inspect the revision that Squidex attached to an event, distinguish a repeated job from a later edit, and check what happens if you re-enqueue an old delivery. The example maintains a private copy of content fields for an editorial tool. A public website also needs a publication and visibility policy. [Maintainer’s explanation of rule retries](https://support.squidex.io/t/questons-in-regards-to-rules-and-retries/2511)

## Start with one schema and one rule

Use a test app with a content schema and a receiver you control. A single text field such as `title` makes the revisions easy to distinguish. If you already have a content webhook, inspect its configuration before changing anything. For a new test rule in Squidex 7.24, open **Rules**, choose **New Rule**, then use **Add Trigger** to select **Content changed**. Under **Schemas**, turn off **Trigger on all content events** and add the one schema you want to test. Leave **When** empty so that creation, edits and deletion can all be observed.

Under **then**, add a **Webhook** step. Use **POST** and your test receiver’s URL. Leave **Payload (Optional)** empty. That last setting matters because a custom payload template changes what arrives at your endpoint. Save the rule. In your test app, create one item and change its title twice, saving between edits. Use ordinary test content that you can also delete. [Squidex Rules](../../concepts/rules.md)

## Identify the revision that Squidex sent

Open the rule’s **Simulator**, select **Simulate**, then expand a matching result. Compare the database event with **Event is enriched with additional data**. Next expand the **Webhook** step and open **Attempt #1 → Output**. In the request dump, find the line containing three dashes after the headers. Copy the JSON body that follows it. Keep any real request headers private. That body includes the outer envelope. Copying just the enriched event would leave out the envelope the receiver expects. The simulator prepares the request without making the network call. To check that the actual receiver got a delivery, use the rule’s **Logs** and the receiver’s own record of the POST. A matching simulation on its own establishes neither delivery nor a committed database write.

In the default Webhook request, the outer `type` can include the schema name. Inside `payload`, `type` identifies the content operation, `id` identifies the content item, and `version` is the revision of that item. Compare two saves of the same item. The content ID stays the same, so using it as a once-only message ID would discard the second edit. The event or job ID shown elsewhere in the admin UI is not a substitute for a field in the posted JSON. Likewise, the request arrival time tells you which job reached your server last. It cannot tell you which revision should be displayed. [Default event formatting](https://github.com/Squidex/squidex/blob/7.24.0/backend/src/Squidex.Domain.Apps.Core.Operations/HandleRules/RuleEventFormatter.cs)

Carry the app ID, schema ID and content ID through to storage. Squidex named IDs can appear in the wire body as `id,name`. Use the ID portion for the key so that a name change cannot give the same item a second row. The example keeps the full `data` object so that localized field values survive replay. It stores only those fields. An editorial tool that needs workflow status should persist `payload.status` in the same version-checked write. If your Webhook action uses a custom template, first check that it preserves these identifiers, the content operation, its trustworthy revision and the complete field data. A template that sends only an English title cannot populate this projection.

## Run the receiving step locally

Save the following as `projection.py`. It uses Python 3 and SQLite 3.24 or newer. It reads saved Webhook bodies, one JSON object per line. In a listening service, call the same update after authenticating the request against the original request bytes. Return success after the database commit. If your service instead acknowledges a durable queue write, the queue consumer must perform the same revision check. [Squidex webhook request headers](../../concepts/rules.md#webhooks)

```python
"""Project full Squidex content snapshots into SQLite. Input: one JSON envelope per line."""
import json
import sqlite3
import sys


def open_projection(path):
    db = sqlite3.connect(path)
    db.execute("""CREATE TABLE IF NOT EXISTS content (
        app_id TEXT NOT NULL, schema_id TEXT NOT NULL, content_id TEXT NOT NULL,
        version INTEGER NOT NULL, data_json TEXT,
        PRIMARY KEY (app_id, schema_id, content_id))""")
    return db


def named_id(value):
    if isinstance(value, str):
        value, comma, name = value.partition(",")
        if not comma or not name:
            raise ValueError("expected named ID formatted as id,name")
    elif isinstance(value, dict):
        value = value.get("id")
    if not isinstance(value, str) or not value.strip():
        raise ValueError("missing named ID")
    return value


def apply(db, envelope):
    event = envelope["payload"]
    kind = event["type"]
    if kind == "ReferenceUpdated":
        return "ignored reference"
    if kind not in {"Created", "Updated", "Published", "Unpublished", "StatusChanged", "Deleted"}:
        raise ValueError("unsupported content event")
    content_id = event.get("id")
    if not isinstance(content_id, str) or not content_id.strip():
        raise ValueError("missing content ID")
    key = (named_id(event["appId"]), named_id(event["schemaId"]), content_id)
    version = event.get("version")
    if type(version) is not int or not 0 <= version <= 2**63 - 1:
        raise ValueError("unusable content version; reconcile with source")

    if version == 0:
        status = event.get("status")
        if kind != "Created" or not isinstance(status, str) or not status.strip() or not event.get("data"):
            raise ValueError("ambiguous version zero; reconcile with source")

    data = None  # SQL NULL is a tombstone, distinct from an empty JSON object.
    if kind != "Deleted":
        if not isinstance(event.get("data"), dict):
            raise ValueError("expected a full content data object")
        data = json.dumps(event["data"], sort_keys=True, separators=(",", ":"), allow_nan=False)

    with db:
        change = db.execute("""INSERT INTO content VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(app_id, schema_id, content_id) DO UPDATE SET
                version = excluded.version, data_json = excluded.data_json
            WHERE excluded.version > content.version""", (*key, version, data))
        if change.rowcount:
            return "applied"
        current, saved = db.execute("""SELECT version, data_json FROM content
            WHERE app_id = ? AND schema_id = ? AND content_id = ?""", key).fetchone()
        if version < current:
            return "stale"
        if saved != data:
            raise ValueError("conflicting snapshot at the same version")
        return "duplicate"


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("usage: python3 projection.py DATABASE < events.ndjson")
    database = open_projection(sys.argv[1])
    try:
        for line_number, line in enumerate(sys.stdin, 1):
            if line.strip():
                try:
                    print(apply(database, json.loads(line)))
                except (KeyError, TypeError, ValueError) as error:
                    sys.exit(f"line {line_number}: {error}")
    finally:
        database.close()
```

The database accepts a greater revision even when intermediate numbers are missing. This works here because each retained payload supplies a complete snapshot of the fields. A counter that must record *every* publication needs a separate event history. The example also skips `ReferenceUpdated`. A change to a referenced item does not establish a new revision of the item keyed here. For a deletion, the example keeps the key and the last version with a null data value. Removing the entire row would also remove the evidence needed to reject a delayed update.

## Replay an update and a deletion

Save these five synthetic deliveries as `events.ndjson`. They model a successful edit, a repeated delivery of that edit, an older creation, a deletion and an update that was waiting when the deletion arrived. The short IDs below keep the example readable.

```jsonl
{"type":"NoteUpdated","payload":{"appId":"a1,lab","schemaId":"s1,notes","id":"n7","type":"Updated","version":3,"data":{"title":{"en":"Reed survey"}}},"timestamp":"2026-01-03T10:00:00Z"}
{"type":"NoteUpdated","payload":{"appId":"a1,lab","schemaId":"s1,notes","id":"n7","type":"Updated","version":3,"data":{"title":{"en":"Reed survey"}}},"timestamp":"2026-01-03T10:00:00Z"}
{"type":"NoteCreated","payload":{"appId":"a1,lab","schemaId":"s1,notes","id":"n7","type":"Created","version":1,"data":{"title":{"en":"Draft survey"}}},"timestamp":"2026-01-01T10:00:00Z"}
{"type":"NoteDeleted","payload":{"appId":"a1,lab","schemaId":"s1,notes","id":"n7","type":"Deleted","version":5},"timestamp":"2026-01-05T10:00:00Z"}
{"type":"NoteUpdated","payload":{"appId":"a1,lab","schemaId":"s1,notes","id":"n7","type":"Updated","version":4,"data":{"title":{"en":"Final survey"}}},"timestamp":"2026-01-04T10:00:00Z"}
```

In an empty directory, place both files side by side and run the commands below.

```sh
python3 projection.py replay.db < events.ndjson
python3 -c "import sqlite3; print(sqlite3.connect('replay.db').execute('SELECT version, data_json FROM content').fetchone())"
```

The first run prints the following results.

```text
applied
duplicate
stale
applied
stale
(5, None)
```

The third delivery leaves the newer title in place. The fifth cannot restore the deleted content. The stored row still has version 5 and null data. The same-version check also detects an unexpected change in field data. If two different field snapshots for the same key claim the same revision, set the delivery aside and compare both bodies with the content in Squidex before choosing a value.

## Decide which Squidex job to retry

To examine an actual failed delivery, open **Logs** on the rule and expand the entry for the affected item. Check the recorded step and error, then compare the content identity and revision with the receiving row. If the database already has a later revision, a successful retry should leave that row unchanged. After correcting the original delivery problem, look for a job with a failed attempt and a pending retry. If **Enqueue** is available, use it on that individual job. A completed job or one that has exhausted its retries may have no further attempt to run. To exercise the receiver with those bodies, use the saved inputs in the local replay instead. Use **Refresh** in the log, inspect the new attempt, and verify the stored revision at the receiver. An enqueue confirmation means Squidex accepted the request to run the job again. Only the receiver can confirm its database commit. [How Squidex displays flow history](https://www.squidex.io/post/squidex-update-2025-q2)

An absent revision deserves investigation. Zero can be a real initial creation revision. This example accepts it only for a creation with a populated data object and status. If a custom template removed the version, or an update offers zero without a trustworthy snapshot, inspect the rule and reconcile the item before processing that delivery. Assigning the current time as a replacement revision would make an old job look new. Keep the original job available until you can account for the item’s revision and the resulting stored data.

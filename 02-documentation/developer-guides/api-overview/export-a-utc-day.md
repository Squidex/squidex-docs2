# Export content for one UTC day

A nightly job that exports yesterday's events should include midnight at the start of the day and leave the next midnight for tomorrow's export. This guide uses a published schema named `events` with an invariant DateTime field named `publishedAt`.

## Check both sides of midnight

The following OData filter requests September 29.

```text
data/publishedAt/iv ge 2026-09-29T00:00:00Z and data/publishedAt/iv lt 2026-09-30T00:00:00Z
```

On Squidex 7.24.0 with MongoDB 7.0.24, this filter returned four of seven published test records. The count looked right, but two records traded places at the boundary.

| `publishedAt` (UTC) | Returned by the filter | Belongs in the export |
| --- | --- | --- |
| Sep 28, 23:59:59.999 | No | No |
| Sep 29, 00:00:00 | Yes | Yes |
| Sep 29, 00:00:00.001 | No | Yes |
| Sep 29, 12:00:00 | Yes | Yes |
| Sep 29, 23:59:59.999 | Yes | Yes |
| Sep 30, 00:00:00 | No | No |
| Sep 30, 00:00:00.001 | Yes | No |

## Fetch a margin and compare timestamps

If your installation shows this behavior, widen the server query by one second at each end. Then parse each returned timestamp and keep the exact UTC interval in your exporter. The server still limits the query to roughly one day. The example below returned all four September 29 records, including the one a millisecond after midnight.

```python
import json
from datetime import datetime, time, timedelta, timezone
from urllib.parse import urlencode
from urllib.request import Request, urlopen


def contents_on_day(endpoint, token, day, page_size=100):
    start = datetime.combine(day, time.min, tzinfo=timezone.utc)
    end = start + timedelta(days=1)
    margin = timedelta(seconds=1)
    lower = (start - margin).strftime("%Y-%m-%dT%H:%M:%SZ")
    upper = (end + margin).strftime("%Y-%m-%dT%H:%M:%SZ")
    field = "data/publishedAt/iv"
    predicate = f"{field} ge {lower} and {field} lt {upper}"
    offset = 0

    while True:
        query = urlencode({
            "$filter": predicate, "$orderby": "id asc",
            "$skip": offset, "$top": page_size,
        })
        request = Request(f"{endpoint}?{query}", headers={"Authorization": f"Bearer {token}"})
        with urlopen(request, timeout=30) as response:
            items = json.load(response)["items"]
        if not items:
            return
        for item in items:
            value = item["data"]["publishedAt"]["iv"]
            timestamp = datetime.fromisoformat(value.replace("Z", "+00:00"))
            if start <= timestamp < end:
                yield item
        offset += len(items)
```

Set `endpoint` to the schema's content endpoint, such as `https://cloud.squidex.io/api/content/my-app/events`. Set `token` to an access token with read permission for the schema. [Get an access token](authentication.md).

```python
yesterday = datetime.now(timezone.utc).date() - timedelta(days=1)
for item in contents_on_day(endpoint, token, yesterday):
    print(item["id"])
```

When testing, pass a page size of two and compare the returned IDs with the expected records. Keep the source stable during an offset-paginated export so records cannot move between pages. [Content API queries](api.md).

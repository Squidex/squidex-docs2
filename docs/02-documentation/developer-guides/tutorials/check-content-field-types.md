---
title: Check the Squidex fields your client reads before a release
---

A blog index builds a link from the slug of each post and sorts posts by publication date. If an editor renames the slug field, the collection request can still return HTTP 200 while the index builds broken links. If the publication date becomes plain text, existing dates may look fine until someone enters a value the client cannot parse.

You can catch both changes before deployment by checking two fields in the OpenAPI document that Squidex generates for your app. The example uses the public Squidex website app, Python 3.9 or later, and no third-party packages. It reads only the API description.

## Inspect the fields the index uses

Download the public specification into your working directory. Run this as one command.

```shell
python -c "from pathlib import Path; from urllib.request import urlopen; url = 'https://cloud.squidex.io/api/content/squidex-website/swagger/v1/swagger.json'; data = urlopen(url, timeout=30).read(); Path('openapi.json').write_bytes(data)"
```

Open `openapi.json` and follow the HTTP 200 response for `GET /api/content/squidex-website/blog/`. The response points to a list model. Its `items` array points to the model for one post, whose `data` property points to `BlogDataDto`. Following these references lets you find the right component for your own app even when its schema has a different name.

In `BlogDataDto`, look at the properties named `slug` and `publishedDate`. Each field is an object. Squidex uses keys such as `iv` for an invariant value or a language code for a localized value. The field's `additionalProperties` describes the value under those keys. Both values here are strings. Only the date declares the `date-time` format.

## Check the contract

Save this as `check_fields.py` in the same directory.

```python
import json
import sys
from pathlib import Path


def check_fields(document):
    component = "BlogDataDto"
    expected = {"slug": ("string", None), "publishedDate": ("string", "date-time")}
    schemas = document["components"]["schemas"]
    if component not in schemas:
        return [f"Missing schema: {component}"]

    fields = schemas[component]["properties"]
    errors = []
    for name, (value_type, value_format) in expected.items():
        if name not in fields:
            errors.append(f"Missing field: {name}")
            continue
        field = fields[name]
        values = field.get("additionalProperties")
        if field.get("type") != "object" or not isinstance(values, dict):
            errors.append(f"{name}: expected a partitioned field")
            continue
        if values.get("type") != value_type:
            errors.append(f"{name}: expected value type {value_type}")
        if value_format and values.get("format") != value_format:
            errors.append(f"{name}: expected value format {value_format}")
    return errors


if __name__ == "__main__":
    document = json.loads(Path(sys.argv[1]).read_bytes())
    errors = check_fields(document)
    if errors:
        print("\n".join(errors), file=sys.stderr)
        sys.exit(1)
    print("Blog index fields match.")
```

Run `python check_fields.py openapi.json`. With the two field definitions shown above, it prints `Blog index fields match.` and exits with status 0.

## Rehearse a breaking change

Create a second file that simulates removing the date format. This changes a local copy and needs no Squidex write permissions.

```shell
python -c "import json; from pathlib import Path; doc = json.loads(Path('openapi.json').read_bytes()); date = doc['components']['schemas']['BlogDataDto']['properties']['publishedDate']; del date['additionalProperties']['format']; Path('changed.json').write_text(json.dumps(doc), encoding='utf-8')"
```

Run `python check_fields.py changed.json`. It should report `publishedDate: expected value format date-time` and exit with status 1. An unrelated field added to the schema leaves the check passing, so editors can extend post content without having to change the index.

For a release check, substitute the specification URL for your staging app, set the component and field names your client actually uses, and run the download and check as consecutive CI steps. Configure the job to stop if either fails so an unsuccessful download cannot leave a previous release's specification looking current.

This test answers whether the schema still declares the expected field shapes. A published post can still contain an empty slug, and a localized field can lack a translation. Test representative content separately when your client depends on those values. [Squidex Content API guide](https://docs.squidex.io/02-documentation/developer-guides/api-overview)

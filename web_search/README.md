# web_search

Searches through the internal `web` service (`GET {WEB_URL}/search`) and answers with the results, each with a title,
a link and a snippet (cut to 300 characters); 1 to 10 results, 6 by default.

**Input:** `{ "query": "capital of Lesotho", "limit": 6 }`

Optional `local` (boolean) searches the local index of crawled sites instead of the web (e.g. joburg.org.za: city
news, media statements, notices, careers). With it, `site`, `type` (several separated by commas) and `since`
(`YYYY-MM-DD`) narrow the search. Without `local` they are not sent.

**Result:**

```json
{ "results": [{ "title": "...", "url": "https://...", "snippet": "..." }] }
```

With `local`, each result also carries `text` (capped at 1500 characters), `date`, `type` and `site`.

**Environment:**

| name | |
| --- | --- |
| `WEB_URL` | Base URL of the search service, required. me sets it to its relay, `http://127.0.0.1:48402/tools/web`. |

**Net:** `127.0.0.1:48402` (the me relay only).

In dm's `tools.json`:

```json
{
  "web_search": {
    "js": "https://openwork.africa/skill/web_search/index.js",
    "sha256": "<from https://openwork.africa/skill/index.json>",
    "env": { "WEB_URL": "http://127.0.0.1:48402/tools/web" }
  }
}
```

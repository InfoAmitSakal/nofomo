# NoFOMO agent access

Open **Agent Access** at the bottom of the library sidebar. Create a named key and copy it once. Keep it in your agent's secret store, never in source code or shared messages. Keys expire after 90 days and can be revoked immediately. Keys authorize saving only; they cannot list, modify, or delete links.

## Save a link

`POST https://qkdybuejzrnisoaifupz.supabase.co/functions/v1/save-link`

Headers:
- `Authorization: Bearer <your personal access key>`
- `Content-Type: application/json`

```json
{
  "url": "https://example.com/article",
  "title": "Example article",
  "description": "Optional notes",
  "category": "Design",
  "tags": ["Typography"]
}
```

Only `url` is required. The default title is the website hostname and the default category is `Uncategorized`. Tags become subcategories. Limits: URL 2,048 characters, title 300, description 5,000, category 100, up to 20 tags of 100 characters each, body 16 KiB. Unknown fields (including user_id) are rejected. Public HTTP/HTTPS domains only; IP addresses and credential-bearing URLs are rejected. No webpage is fetched and no AI model is called.

Responses: 201 for a new link; 200 with `duplicate: true` for an identical normalized URL already in your library (existing content is unchanged); 400 for invalid data; 401 for missing, invalid, expired, or revoked keys; 429 after 60 requests per key per minute; 503 when the service is unavailable. Creation and duplicate responses contain `{ "link": { ... }, "duplicate": false }`.

Agent integrations should retry 429 after one minute and retry 503 with backoff. Normal Supabase hosting/usage charges and the external agent's own charges still apply; this feature makes no paid AI model calls. Implementation in Lovable uses normal development credits.
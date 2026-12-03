import { adminClient, json, preflight, readBody } from '../_shared/agent-http.ts';
import { hashToken, saveLinkSchema } from '../_shared/agent-validation.ts';

Deno.serve(async req => {
  const early = preflight(req);
  if (early) return early;
  const token = req.headers.get('authorization')?.match(/^Bearer (nf_[a-f0-9]{64})$/)?.[1];
  if (!token) return json({ error: 'A valid personal access key is required' }, 401);
  let body;
  try { body = await readBody(req); } catch { return json({ error: 'Invalid JSON or oversized body' }, 400); }
  const parsed = saveLinkSchema.safeParse(body);
  if (!parsed.success) return json({ error: 'Invalid link data', details: parsed.error.flatten().fieldErrors }, 400);
  const input = parsed.data;
  try {
    const { data, error } = await adminClient().rpc('save_agent_link', {
      _token_hash: await hashToken(token), _url: new URL(input.url).href,
      _title: input.title || new URL(input.url).hostname, _description: input.description || null,
      _category: input.category || 'Uncategorized', _tags: [...new Set(input.tags)],
    });
    if (error) return json({ error: 'Unable to save this link' }, 400);
    if (data.error === 'invalid_key') return json({ error: 'Key is invalid, expired, or revoked' }, 401);
    if (data.error === 'rate_limited') return json({ error: 'Too many requests; try again in one minute' }, 429);
    return json(data, data.duplicate ? 200 : 201);
  } catch { return json({ error: 'Link saving is temporarily unavailable' }, 503); }
});
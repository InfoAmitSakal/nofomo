import { adminClient, json, preflight, readBody } from '../_shared/agent-http.ts';
import { hashToken, keyActionSchema } from '../_shared/agent-validation.ts';

Deno.serve(async req => {
  const early = preflight(req);
  if (early) return early;
  try {
    const token = req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
    if (!token) return json({ error: 'Sign in to manage keys' }, 401);
    const admin = adminClient();
    const { data: { user }, error } = await admin.auth.getUser(token);
    if (error || !user) return json({ error: 'Sign in to manage keys' }, 401);
    let body;
    try { body = await readBody(req); } catch { return json({ error: 'Invalid JSON or oversized body' }, 400); }
    const parsed = keyActionSchema.safeParse(body);
    if (!parsed.success) return json({ error: 'Invalid key action' }, 400);
    const action = parsed.data;
    if (action.action === 'list') {
      const { data, error } = await admin.from('agent_api_keys').select('id,name,created_at,expires_at,revoked_at,last_used_at').eq('user_id', user.id).order('created_at', { ascending: false });
      if (error) throw error;
      return json({ keys: data });
    }
    if (action.action === 'revoke') {
      const { data, error } = await admin.from('agent_api_keys').update({ revoked_at: new Date().toISOString() }).eq('id', action.id).eq('user_id', user.id).is('revoked_at', null).select('id').maybeSingle();
      if (error) throw error;
      if (!data) return json({ error: 'Active key not found' }, 404);
      return json({ revoked: true });
    }
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    const key = 'nf_' + Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    const { data, error: insertError } = await admin.from('agent_api_keys').insert({ user_id: user.id, name: action.name, token_hash: await hashToken(key) }).select('id,name,created_at,expires_at,revoked_at,last_used_at').single();
    if (insertError) throw insertError;
    return json({ key, metadata: data }, 201);
  } catch { return json({ error: 'Unable to manage keys right now' }, 503); }
});
import { assertEquals, assertRejects } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { json, preflight, readBody } from '../_shared/agent-http.ts';

Deno.test('save endpoint only accepts POST and OPTIONS', () => {
  assertEquals(preflight(new Request('https://example.com', { method: 'GET' }))?.status, 405);
  assertEquals(preflight(new Request('https://example.com', { method: 'POST' })), null);
  assertEquals(preflight(new Request('https://example.com', { method: 'OPTIONS' }))?.status, 200);
});
Deno.test('key responses prohibit caching', () => {
  assertEquals(json({ ok: true }).headers.get('Cache-Control'), 'no-store');
});
Deno.test('request body limit is 16 KiB including streamed requests', async () => {
  const accepted = await readBody(new Request('https://example.com', { method: 'POST', body: JSON.stringify({ url: 'https://example.com' }) }));
  assertEquals(accepted.url, 'https://example.com');
  await assertRejects(() => readBody(new Request('https://example.com', { method: 'POST', body: 'a'.repeat(16385) })));
});
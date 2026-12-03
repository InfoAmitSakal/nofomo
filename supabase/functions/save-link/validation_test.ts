import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { saveLinkSchema, keyActionSchema } from '../_shared/agent-validation.ts';

Deno.test('agents may submit a URL without metadata', () => {
  const result = saveLinkSchema.parse({ url: 'https://example.com' });
  assertEquals(result.tags, []);
});
Deno.test('agents cannot choose the owner of a link', () => {
  assertEquals(saveLinkSchema.safeParse({ url: 'https://example.com', user_id: 'other-user' }).success, false);
});
Deno.test('only public HTTP and HTTPS domain URLs are accepted', () => {
  for (const url of ['file:///tmp/a', 'http://localhost', 'https://127.0.0.1', 'https://10.0.0.1', 'https://[::1]', 'https://user:password@example.com', 'https://host.internal']) {
    assertEquals(saveLinkSchema.safeParse({ url }).success, false);
  }
  assertEquals(saveLinkSchema.safeParse({ url: 'https://example.com/article' }).success, true);
});
Deno.test('key creation requires a nonempty name and rejects caller ownership', () => {
  assertEquals(keyActionSchema.safeParse({ action: 'create', name: ' ' }).success, false);
  assertEquals(keyActionSchema.safeParse({ action: 'create', name: 'Agent', user_id: 'other' }).success, false);
  assertEquals(keyActionSchema.safeParse({ action: 'create', name: 'Agent' }).success, true);
});
Deno.test('tags are limited to twenty', () => {
  assertEquals(saveLinkSchema.safeParse({ url: 'https://example.com', tags: Array(20).fill('Design') }).success, true);
  assertEquals(saveLinkSchema.safeParse({ url: 'https://example.com', tags: Array(21).fill('Design') }).success, false);
});
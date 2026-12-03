import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const config = JSON.parse(read('vercel.json'));

test('deployment example preserves the existing Supabase project', () => {
  const env = read('.env.example');
  assert.match(env, /^VITE_SUPABASE_URL=https:\/\/qkdybuejzrnisoaifupz.supabase.co$/m);
  assert.match(env, /^VITE_SUPABASE_PROJECT_ID=qkdybuejzrnisoaifupz$/m);
  assert.match(env, /^VITE_SUPABASE_PUBLISHABLE_KEY=/m);
  assert.doesNotMatch(env, /SERVICE_ROLE|LOVABLE_API_KEY/);
});

test('SPA fallback handles internal routes but never asset requests', () => {
  const fallback = config.rewrites.find((rule) => rule.destination === '/index.html');
  assert.ok(fallback);
  const pattern = new RegExp(`^${fallback.source}$`);
  for (const path of ['/', '/auth', '/categories', '/unknown/nested']) {
    assert.equal(pattern.test(path), true, path);
  }
  for (const path of ['/assets/index-abc.js', '/assets/index-abc.css', '/favicon.svg', '/favicon.png', '/manifest.webmanifest', '/robots.txt', '/placeholder.svg', '/__l5e/assets-v1/id/icon.png']) {
    assert.equal(pattern.test(path), false, path);
  }
});

test('CDN proxy preserves the current public artwork host before the SPA fallback', () => {
  assert.deepEqual(config.rewrites[0], {
    source: '/__l5e/assets-v1/:path*',
    destination: 'https://nofomohub.lovable.app/__l5e/assets-v1/:path*',
  });
});

test('auth redirects keep confirmation and recovery on the requesting origin', () => {
  const auth = read('src/contexts/AuthContext.tsx');
  assert.ok(auth.includes('`${window.location.origin}/`'));
  assert.ok(auth.includes('redirectTo: `${window.location.origin}/auth`'));
});
import { z } from 'npm:zod@3.23.8';

export const saveLinkSchema = z.object({
  url: z.string().trim().max(2048).url().refine((value) => {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password &&
      !host.includes(':') && !host.startsWith('[') && host.includes('.') &&
      !/^\d+(\.\d+){3}$/.test(host) && !/(^|\.)(localhost|local|internal)$/.test(host);
  }, 'Use a public http or https website URL'),
  title: z.string().trim().min(1).max(300).optional(),
  description: z.string().trim().max(5000).optional(),
  category: z.string().trim().min(1).max(100).optional(),
  tags: z.array(z.string().trim().min(1).max(100)).max(20).default([]),
}).strict();

export const keyActionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('list') }).strict(),
  z.object({ action: z.literal('create'), name: z.string().trim().min(1).max(80) }).strict(),
  z.object({ action: z.literal('revoke'), id: z.string().uuid() }).strict(),
]);

export async function hashToken(token: string) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}
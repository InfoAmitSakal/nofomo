# Architecture rules
- Agent credentials are generated server-side, returned once, and stored only as SHA-256 hashes; this prevents recovery from stored records.
- Agent keys authorize link creation only through an atomic service-role RPC that derives ownership from the key; clients cannot choose an owner.
- Key management validates Supabase user sessions in the Edge Function; UI visibility is not an authorization boundary.
- Render app branding through BrandLogo using CDN asset pointers and a contrasting dark-surface variant; keep the favicon as a local public SVG and phone-install icons referenced by the manifest.
- Read frontend Supabase settings from VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY; build-time variables keep frontend hosting independent of the existing backend.
- Keep Vercel's Lovable-asset proxy before its SPA fallback; CDN pointers need their asset-serving path while client routes need index.html.
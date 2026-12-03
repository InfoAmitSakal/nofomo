# Frontend export verification — 2026-12-03

## Confirmed

- Frontend Supabase configuration now reads the existing public settings from build-time environment variables. Existing local `.env` values are unchanged.
- Four deployment tests passed: the original project identifier/URL, client-route fallback with asset exclusions, artwork proxy order/destination, and current-origin confirmation/recovery callbacks.
- Clean `npm ci` passed in an isolated temporary directory, installing 435 packages after repairing the existing lockfile; dependency ranges and application features were unchanged.
- Lovable's automatic build reports `build OK` after the changes. An isolated clean production build was **not run**: this environment permits the platform-managed build only. Confirm `npm run build` in Vercel before switching traffic; an automatic build report is not a Vercel deployment test.
- Playwright opened and refreshed `/auth`, `/categories`, an unknown route, and `/` on desktop (1143×877) and mobile (390×844). The signed-out home redirected to `/auth`; recovery and sign-up forms opened. No JavaScript page errors or horizontal overflow were observed. Screenshots confirmed the current logo and form layout.
- The existing `get_public_link_previews` RPC returned two preview rows through the configured Supabase client without error. Client session lookup completed without error; this does **not** verify a successful login.
- All six pointed artwork files returned HTTP 200 with their expected image types from the published Lovable host. The proxy's upstream works; the Vercel proxy itself still requires testing on Vercel.
- Existing deployed `save-link` and `agent-keys` functions rejected explicitly invalid credentials with HTTP 401. No user session was implicitly used and no record was created. Functions were not redeployed.
- No schema, access policies, data, authentication configuration, storage, or Edge Functions were changed. Current Lovable publishing/domain settings were not changed.

## Requires follow-up

- This user-managed Supabase project cannot provide a test sign-in session here. Actual sign-in, private link loading/saving/editing/deleting, Excel import persistence, key creation/revocation, and password-reset email completion remain unverified. No credentials are requested.
- No Vercel URL is available yet. GitHub connection status, Vercel routing/proxy behavior, Vercel production build, new-origin auth callbacks and phone installation must be checked after deployment using the README checklist.
- `.gitignore` is platform-managed and refused edits. The existing tracked `.env` contains public settings only. The README explains optional export housekeeping in your own checkout; do not put private credentials in any tracked environment file.
- Branding remains dependent on the current Lovable asset host through the scoped Vercel proxy. Keep the Lovable deployment and assets available; migrate the CDN media separately before retiring it.
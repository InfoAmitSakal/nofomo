# NoFOMO — GitHub and Vercel deployment

React 18 + Vite 5 + TypeScript. Move **frontend hosting only**. Keep https://nofomohub.lovable.app live while testing. Do not create a Supabase project, run migrations, reset data, or redeploy functions.

## 1. Export to GitHub

In Lovable open **Project settings → Git → GitHub** to see the connection and synced branch. The assistant cannot inspect Git sync status. If connected, keep the connection and confirm these changes reach that branch.

If not connected, a workspace owner/admin opens **Workspace settings → Git → GitHub → Add connection → Add account**, then installs/authorizes Lovable in GitHub. A project/workspace owner/admin opens **Project settings → Git → GitHub → Connect** beside that account. Lovable creates a new private repository; Git sync cannot attach to an existing repository. Do not disconnect an existing connection.

Source, public files, six CDN asset pointers, lockfiles, and build configuration are included. Use `package-lock.json` with npm; existing Bun lockfiles are retained. Dependencies and generated output are not source. The platform manages `.gitignore`; the assistant could not change it. Before exporting, add `.env`, `.env.*`, `!.env.example`, `.vercel`, and `*.tsbuildinfo` to the ignore rules if permitted. If `.env` is already tracked, remove it from tracking in your own checkout (`git rm --cached .env`) without deleting the local file. The current tracked `.env` contains only public Supabase settings, not server credentials; Vercel should still receive them through its environment settings. Never commit private keys.

## 2. Deploy in Vercel

1. **Add New → Project**, connect GitHub, import the repository, and select the branch Lovable syncs.
2. Framework: **Vite**. Root: repository root. Node.js: **22.x**. Install: `npm ci`. Build: `npm run build`. Output: `dist`. These commands and routing are in `vercel.json`.
3. Set these variables for Production and Preview **before building**:

| Name | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://qkdybuejzrnisoaifupz.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Existing project's publishable or legacy anon key from Supabase → Project Settings → API |
| `VITE_SUPABASE_PROJECT_ID` | `qkdybuejzrnisoaifupz` (connection metadata; browser client uses the first two variables) |

Never expose a service-role key, agent access key, or `LOVABLE_API_KEY` through frontend variables. Vite embeds variables at build time; redeploy after changing them. Locally copy `.env.example` to `.env.local`, fill in the public key, and use `npm ci` then `npm run dev` or `npm run build`. Run deployment checks with `npm run test:deployment`.

## 3. Allow the new URL in the same Supabase project

In **Authentication → URL Configuration**, keep Site URL `https://nofomohub.lovable.app` during testing. Add `https://YOUR-DEPLOYMENT.vercel.app/**` under Redirect URLs without removing the existing Lovable and preview URLs. Add each preview URL you test explicitly, not a wildcard allowing all of `*.vercel.app`. Add a custom domain when available.

Confirmation redirects to the requesting origin `/`; password reset redirects to the requesting origin `/auth`. A disallowed redirect can fall back to Site URL. Test fresh emails from Vercel after allowing its URL. Only after confirming the move should you optionally change Site URL to the new canonical domain. Keep old redirect entries while Lovable is in use. Existing users keep accounts/passwords but must sign in on the new domain: browser sessions are origin-specific. Existing reset emails retain their original destinations. Google sign-in is intentionally absent.

## Preserved backend and hosting dependencies

- Database, accounts, authentication, RPCs, and Edge Function requests remain on project `qkdybuejzrnisoaifupz`. Agent keys and `save-link` URL are unchanged. Server secrets stay in Supabase; do not deploy `supabase/` or copy its private credentials to Vercel.
- **Logos and phone icons are Lovable CDN assets**, represented by the six `.asset.json` files. Vercel proxies `/__l5e/assets-v1/` to the current public Lovable site before falling back to the app for internal routes. This preserves the current artwork without changing pointers. Keep the Lovable site and its assets available. This is not a self-contained copy of those media files: retiring Lovable later requires migrating the six assets and updating their references first.
- Manifest start URL/scope are `/` and standalone mode is preserved. There is no offline service worker. Install a new shortcut from Vercel to use its origin and check icons on the published site.
- Thumbnail/metadata providers (Microlink, demo LinkPreview/ScreenshotOne, Google favicons and image fallbacks) are external services, not Lovable-hosted backend features. Their existing quotas, CORS and demo-key restrictions still apply.
- Excel parses in the browser and saves to the same Supabase database. No Supabase Storage upload flow is currently present. No visual styling, Hebrew text, direction settings, mobile behavior, or existing feature UI is changed.

## Verify before switching traffic

- Confirm Vercel production build passes; open and refresh `/`, `/auth`, `/categories`, and an unknown path.
- Check logos, favicon, manifest and phone icons; test desktop/mobile and light/dark themes.
- Sign in with an existing account; load links, add/edit/delete a test link, refresh and confirm results.
- Import a small Excel workbook and confirm saved records after refresh. Test metadata previews, sorting, search, categories, and draft preservation.
- Request a fresh reset email from Vercel, open it once, change password and sign in again. Test sign-up confirmation with an authorized test account if needed.
- Create an agent key, save a test link through the unchanged endpoint, verify it in the library, revoke the key and confirm it stops working.

See `docs/deployment-verification.md` for checks actually performed. Authenticated checks require your session and new deployment URL. Keep Lovable live until you confirm Vercel works.

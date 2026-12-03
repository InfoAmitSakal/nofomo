# Agent access
- [x] Add private key records and atomic ingestion.
- [x] Add key management and agent save actions.
- [x] Add access-key dialog and integration documentation.
- [x] Test validation, unauthorized access, deployed responses, and safe metadata permissions (8 tests passed).
- [ ] Verify signed-in key creation, saving a link, and revocation through the UI — blocked because user-managed Supabase does not provide a test sign-in session.

# Brand artwork
- [x] Replace displayed logos with the uploaded wordmark.
- [x] Replace browser and phone-install icons with the uploaded monogram.
- [x] Verify login branding on desktop/mobile, header component in both themes, and icon URLs. Full signed-in library testing remains unavailable with user-managed Supabase.

# Frontend hosting export
- [x] Add Vercel routing and portable Supabase configuration without backend changes.
- [x] Document GitHub export, Vercel deployment, assets, and authentication URL setup.
- [x] Verify clean install, automatic build OK, four deployment tests, public backend calls, and desktop/mobile routes; isolated production build is not permitted here and must be checked in Vercel.
- [ ] Verify authenticated saving/importing and recovery on Vercel — requires the user's session and new deployment URL.

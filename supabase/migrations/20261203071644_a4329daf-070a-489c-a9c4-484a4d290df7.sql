DROP POLICY IF EXISTS "Authenticated users can view all links" ON public.links;

CREATE INDEX IF NOT EXISTS links_user_id_idx ON public.links (user_id);

CREATE POLICY "Users can view their own links"
ON public.links
FOR SELECT
TO authenticated
USING ((select auth.uid()) = user_id);
CREATE OR REPLACE FUNCTION public.get_public_link_previews(_limit integer DEFAULT 60)
RETURNS TABLE (url text, title text, image_url text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT url, title, image_url
  FROM public.links
  WHERE image_url IS NOT NULL AND image_url <> ''
  ORDER BY created_at DESC
  LIMIT GREATEST(1, LEAST(_limit, 120));
$$;

GRANT EXECUTE ON FUNCTION public.get_public_link_previews(integer) TO anon, authenticated;
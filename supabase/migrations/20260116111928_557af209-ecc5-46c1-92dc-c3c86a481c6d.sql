-- Fix Issue 1: PUBLIC_DATA_EXPOSURE - Hide user_id from public access
-- Create a public view that excludes user_id
CREATE VIEW public.links_public WITH (security_invoker=on) AS
SELECT 
  id, 
  url, 
  title, 
  description, 
  image_url, 
  main_category, 
  display_order, 
  created_at
FROM public.links;

-- Grant SELECT on the view to public/anon
GRANT SELECT ON public.links_public TO anon;
GRANT SELECT ON public.links_public TO authenticated;

-- Update the links table SELECT policy to only allow authenticated users to see all fields (including user_id)
-- This ensures that unauthenticated users must use the view which excludes user_id
DROP POLICY IF EXISTS "Anyone can view all links" ON public.links;

-- Create a policy that allows authenticated users to view all links (they need user_id for ownership checks)
CREATE POLICY "Authenticated users can view all links"
ON public.links
FOR SELECT
TO authenticated
USING (true);

-- Create a restrictive policy for anon users - they should use the view instead
CREATE POLICY "Anonymous users cannot access links table directly"
ON public.links
FOR SELECT
TO anon
USING (false);

-- Fix Issue 2: INPUT_VALIDATION - Enhance URL validation trigger
CREATE OR REPLACE FUNCTION public.validate_url_scheme()
RETURNS TRIGGER AS $$
BEGIN
  -- Check that URL starts with http:// or https://
  IF NEW.url !~ '^https?://' THEN
    RAISE EXCEPTION 'URL must start with http:// or https://';
  END IF;
  
  -- Block dangerous URL schemes that could be encoded
  IF NEW.url ~* '(javascript:|data:|file:|vbscript:|blob:)' THEN
    RAISE EXCEPTION 'URL contains forbidden scheme';
  END IF;
  
  -- Validate basic URL structure - must have a valid domain pattern
  IF NEW.url !~ '^https?://[a-zA-Z0-9][a-zA-Z0-9\-\.]*[a-zA-Z0-9]' THEN
    RAISE EXCEPTION 'Invalid URL format - must have valid domain';
  END IF;
  
  -- Enforce URL length limit (2048 is a common max URL length)
  IF length(NEW.url) > 2048 THEN
    RAISE EXCEPTION 'URL exceeds maximum length of 2048 characters';
  END IF;
  
  -- Block potential SSRF attacks to private IP ranges
  IF NEW.url ~* '^https?://(localhost|127\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.|0\.0\.0\.0|::1|\[::1\])' THEN
    RAISE EXCEPTION 'URL cannot point to private/local addresses';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Ensure the trigger exists on the links table for both INSERT and UPDATE
DROP TRIGGER IF EXISTS validate_url_on_insert ON public.links;
DROP TRIGGER IF EXISTS validate_url_on_update ON public.links;

CREATE TRIGGER validate_url_on_insert
  BEFORE INSERT ON public.links
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_url_scheme();

CREATE TRIGGER validate_url_on_update
  BEFORE UPDATE OF url ON public.links
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_url_scheme();
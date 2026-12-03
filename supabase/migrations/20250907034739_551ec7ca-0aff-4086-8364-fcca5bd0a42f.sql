-- Temporarily modify RLS policies to allow viewing all links regardless of authentication
-- This will help debug the data visibility issue

-- Drop the existing restrictive SELECT policy
DROP POLICY IF EXISTS "Users can view all links" ON public.links;

-- Create a new policy that allows anyone to view all links (including unauthenticated users)
CREATE POLICY "Anyone can view all links" 
ON public.links 
FOR SELECT 
USING (true);

-- Also update the subcategories policy to allow viewing all subcategories
DROP POLICY IF EXISTS "Users can view all link subcategories" ON public.link_subcategories;

CREATE POLICY "Anyone can view all link subcategories" 
ON public.link_subcategories 
FOR SELECT 
USING (true);

-- For INSERT/UPDATE/DELETE operations, still require authentication and ownership
-- But make INSERT policy more permissive to allow adding new links
DROP POLICY IF EXISTS "Users can insert their own links" ON public.links;

CREATE POLICY "Authenticated users can insert links" 
ON public.links 
FOR INSERT 
WITH CHECK (
  CASE 
    WHEN auth.uid() IS NOT NULL THEN auth.uid() = user_id
    ELSE false
  END
);

-- Update subcategories INSERT policy similarly
DROP POLICY IF EXISTS "Users can insert subcategories for their own links" ON public.link_subcategories;

CREATE POLICY "Authenticated users can insert subcategories" 
ON public.link_subcategories 
FOR INSERT 
WITH CHECK (
  CASE 
    WHEN auth.uid() IS NOT NULL THEN 
      EXISTS (
        SELECT 1 FROM links 
        WHERE links.id = link_subcategories.link_id 
        AND links.user_id = auth.uid()
      )
    ELSE false
  END
);
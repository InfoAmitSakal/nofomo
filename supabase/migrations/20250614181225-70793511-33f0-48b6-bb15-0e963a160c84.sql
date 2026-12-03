
-- Update the links table to match the exact schema requirements
ALTER TABLE public.links 
  DROP COLUMN IF EXISTS tags,
  DROP COLUMN IF EXISTS is_public,
  DROP COLUMN IF EXISTS user_id,
  DROP COLUMN IF EXISTS updated_at;

-- Ensure all required columns exist with correct types
ALTER TABLE public.links 
  ALTER COLUMN main_category SET NOT NULL,
  ALTER COLUMN display_order SET DEFAULT 0;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_links_main_category ON public.links(main_category);
CREATE INDEX IF NOT EXISTS idx_links_sub_category ON public.links(sub_category);
CREATE INDEX IF NOT EXISTS idx_links_created_at ON public.links(created_at);
CREATE INDEX IF NOT EXISTS idx_links_display_order ON public.links(display_order);

-- Disable RLS since everything should be public
ALTER TABLE public.links DISABLE ROW LEVEL SECURITY;

-- Drop any existing RLS policies
DROP POLICY IF EXISTS "Users can view their own notes" ON public.links;
DROP POLICY IF EXISTS "Users can create their own notes" ON public.links;
DROP POLICY IF EXISTS "Users can update their own notes" ON public.links;
DROP POLICY IF EXISTS "Users can delete their own notes" ON public.links;

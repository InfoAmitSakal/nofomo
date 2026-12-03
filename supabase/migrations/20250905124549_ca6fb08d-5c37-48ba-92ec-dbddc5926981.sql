-- Add user_id column to links table for user ownership
ALTER TABLE public.links ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update existing links to have a default user (if any exist)
-- This is temporary - in production you'd handle this more carefully
UPDATE public.links SET user_id = (SELECT id FROM auth.users LIMIT 1) WHERE user_id IS NULL;

-- Make user_id required for new links
ALTER TABLE public.links ALTER COLUMN user_id SET NOT NULL;

-- Enable Row Level Security on both tables
ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.link_subcategories ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for links table
CREATE POLICY "Users can view all links" ON public.links
FOR SELECT USING (true);

CREATE POLICY "Users can insert their own links" ON public.links
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own links" ON public.links
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own links" ON public.links
FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for link_subcategories table
CREATE POLICY "Users can view all link subcategories" ON public.link_subcategories
FOR SELECT USING (true);

CREATE POLICY "Users can insert subcategories for their own links" ON public.link_subcategories
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.links 
    WHERE id = link_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Users can update subcategories for their own links" ON public.link_subcategories
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.links 
    WHERE id = link_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete subcategories for their own links" ON public.link_subcategories
FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM public.links 
    WHERE id = link_id AND user_id = auth.uid()
  )
);

-- Create function to validate URL schemes
CREATE OR REPLACE FUNCTION validate_url_scheme()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.url !~ '^https?://' THEN
    RAISE EXCEPTION 'URL must start with http:// or https://';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to validate URLs on insert and update
CREATE TRIGGER validate_links_url_scheme
  BEFORE INSERT OR UPDATE ON public.links
  FOR EACH ROW EXECUTE FUNCTION validate_url_scheme();
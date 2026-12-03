
-- Add a new table to store multiple subcategories per link
CREATE TABLE public.link_subcategories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  link_id UUID NOT NULL REFERENCES public.links(id) ON DELETE CASCADE,
  subcategory TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(link_id, subcategory)
);

-- Create an index for better query performance
CREATE INDEX idx_link_subcategories_link_id ON public.link_subcategories(link_id);
CREATE INDEX idx_link_subcategories_subcategory ON public.link_subcategories(subcategory);

-- Migrate existing subcategories from the links table to the new table
INSERT INTO public.link_subcategories (link_id, subcategory)
SELECT id, sub_category 
FROM public.links 
WHERE sub_category IS NOT NULL AND sub_category != '';

-- Remove the old sub_category column from links table
ALTER TABLE public.links DROP COLUMN sub_category;

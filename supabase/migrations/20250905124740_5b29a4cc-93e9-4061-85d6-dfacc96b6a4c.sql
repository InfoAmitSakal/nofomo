-- Fix function security by setting search_path
CREATE OR REPLACE FUNCTION validate_url_scheme()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.url !~ '^https?://' THEN
    RAISE EXCEPTION 'URL must start with http:// or https://';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
CREATE TABLE public.agent_api_keys (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, name text NOT NULL,
 token_hash text NOT NULL UNIQUE, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL DEFAULT now() + interval '90 days', revoked_at timestamptz, last_used_at timestamptz,
 window_started_at timestamptz NOT NULL DEFAULT now(), window_count integer NOT NULL DEFAULT 0
);
GRANT SELECT (id,user_id,name,created_at,updated_at,expires_at,revoked_at,last_used_at) ON public.agent_api_keys TO authenticated;
GRANT ALL ON public.agent_api_keys TO service_role;
ALTER TABLE public.agent_api_keys ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners can view key metadata" ON public.agent_api_keys FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE INDEX agent_api_keys_user_id_idx ON public.agent_api_keys(user_id);
CREATE FUNCTION public.agent_key_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
CREATE TRIGGER agent_key_update BEFORE UPDATE ON public.agent_api_keys FOR EACH ROW EXECUTE FUNCTION public.agent_key_updated_at();
CREATE FUNCTION public.save_agent_link(_token_hash text, _url text, _title text, _description text, _category text, _tags text[]) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE k public.agent_api_keys; saved public.links; tag text;
BEGIN
 SELECT * INTO k FROM public.agent_api_keys WHERE token_hash = _token_hash FOR UPDATE;
 IF NOT FOUND OR k.revoked_at IS NOT NULL OR k.expires_at <= now() OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=k.user_id) THEN RETURN jsonb_build_object('error','invalid_key'); END IF;
 IF k.window_started_at <= now() - interval '1 minute' THEN k.window_count := 0; k.window_started_at := now(); END IF;
 IF k.window_count >= 60 THEN RETURN jsonb_build_object('error','rate_limited'); END IF;
 UPDATE public.agent_api_keys SET window_count=k.window_count+1, window_started_at=k.window_started_at, last_used_at=now() WHERE id=k.id;
 PERFORM pg_advisory_xact_lock(hashtextextended(k.user_id::text, 0));
 SELECT * INTO saved FROM public.links WHERE user_id=k.user_id AND url=_url LIMIT 1;
 IF FOUND THEN RETURN jsonb_build_object('link',to_jsonb(saved),'duplicate',true); END IF;
 INSERT INTO public.links(user_id,url,title,description,main_category) VALUES(k.user_id,_url,_title,_description,_category) RETURNING * INTO saved;
 FOREACH tag IN ARRAY _tags LOOP INSERT INTO public.link_subcategories(link_id,subcategory) VALUES(saved.id,tag); END LOOP;
 RETURN jsonb_build_object('link',to_jsonb(saved),'duplicate',false);
END; $$;
REVOKE ALL ON FUNCTION public.save_agent_link(text,text,text,text,text,text[]) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.save_agent_link(text,text,text,text,text,text[]) TO service_role;
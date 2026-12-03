REVOKE ALL ON TABLE public.agent_api_keys FROM anon, authenticated;
GRANT SELECT (id,user_id,name,created_at,updated_at,expires_at,revoked_at,last_used_at) ON public.agent_api_keys TO authenticated;
GRANT ALL ON TABLE public.agent_api_keys TO service_role;
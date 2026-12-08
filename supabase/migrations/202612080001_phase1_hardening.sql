-- Phase 1 hardening:
-- 1. Remove the informational no-op SECURITY DEFINER placeholder function
--    that allowed probing auth.users email existence.
--    Admin roles must be granted via service-role script (scripts/setup-admin.js)
--    or Supabase Dashboard (app_metadata.role = 'admin').
-- 2. Provision the private 'wallpapers' storage bucket idempotently.

BEGIN;

REVOKE ALL ON FUNCTION public.set_admin_role(text) FROM PUBLIC;
DROP FUNCTION IF EXISTS public.set_admin_role(text);

INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'wallpapers',
  'wallpapers',
  false,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

COMMIT;

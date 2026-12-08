-- Phase 3: Allow creators to update metadata or delete their own non-deleted wallpapers
-- while preventing non-admin users from altering moderation status or review fields.

BEGIN;

GRANT UPDATE, DELETE ON TABLE public.wallpapers TO authenticated;

DROP POLICY IF EXISTS "Creators can update their own wallpapers" ON public.wallpapers;
CREATE POLICY "Creators can update their own wallpapers"
ON public.wallpapers
FOR UPDATE
TO authenticated
USING (
  creator_id = (SELECT auth.uid())
  AND deleted_at IS NULL
)
WITH CHECK (
  creator_id = (SELECT auth.uid())
  AND deleted_at IS NULL
);

DROP POLICY IF EXISTS "Creators can delete their own wallpapers" ON public.wallpapers;
CREATE POLICY "Creators can delete their own wallpapers"
ON public.wallpapers
FOR DELETE
TO authenticated
USING (
  creator_id = (SELECT auth.uid())
  AND deleted_at IS NULL
);

CREATE OR REPLACE FUNCTION public.guard_wallpaper_creator_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF (SELECT auth.jwt() -> 'app_metadata' ->> 'role') IS DISTINCT FROM 'admin'
     AND current_setting('role', true) IS DISTINCT FROM 'service_role'
  THEN
    -- Creators cannot alter moderation/ownership/engagement fields directly.
    NEW.creator_id := OLD.creator_id;
    NEW.image_path := OLD.image_path;
    NEW.status := OLD.status;
    NEW.deleted_at := OLD.deleted_at;
    NEW.deleted_by := OLD.deleted_by;
    NEW.deletion_reason := OLD.deletion_reason;
    NEW.reviewed_at := OLD.reviewed_at;
    NEW.reviewed_by := OLD.reviewed_by;
    NEW.rejection_reason := OLD.rejection_reason;
    NEW.downloads_count := OLD.downloads_count;
    NEW.views_count := OLD.views_count;
    NEW.likes_count := OLD.likes_count;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_wallpaper_creator_update ON public.wallpapers;
CREATE TRIGGER trg_guard_wallpaper_creator_update
BEFORE UPDATE ON public.wallpapers
FOR EACH ROW
EXECUTE FUNCTION public.guard_wallpaper_creator_update();

COMMIT;

-- Phase 2: Core Schema, Engagement, Moderation Reports, Notifications & RLS
-- Covers Wave 1 core marketplace & creator studio persistence.

BEGIN;

-- =========================================================
-- 1. PROFILES TABLE & TRIGGERS
-- =========================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE,
  display_name text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  avatar_path text,
  location text NOT NULL DEFAULT '',
  is_verified_creator boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT profiles_username_check
    CHECK (username IS NULL OR username ~ '^[a-z0-9][a-z0-9_-]{2,31}$'),
  CONSTRAINT profiles_display_name_check
    CHECK (char_length(display_name) <= 100),
  CONSTRAINT profiles_bio_check
    CHECK (char_length(bio) <= 500),
  CONSTRAINT profiles_location_check
    CHECK (char_length(location) <= 100)
);

REVOKE ALL ON TABLE public.profiles FROM anon;
REVOKE ALL ON TABLE public.profiles FROM authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON TABLE public.profiles TO anon, authenticated;
GRANT INSERT, UPDATE ON TABLE public.profiles TO authenticated;

DROP POLICY IF EXISTS "Profiles are publicly readable" ON public.profiles;
CREATE POLICY "Profiles are publicly readable"
ON public.profiles
FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (
  id = (SELECT auth.uid())
  AND is_verified_creator = false
);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (id = (SELECT auth.uid()))
WITH CHECK (id = (SELECT auth.uid()));

-- Prevent non-admin users from self-verifying or modifying timestamps manually.
CREATE OR REPLACE FUNCTION public.guard_profile_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF (SELECT auth.jwt() -> 'app_metadata' ->> 'role') IS DISTINCT FROM 'admin'
     AND current_setting('role', true) IS DISTINCT FROM 'service_role'
  THEN
    NEW.is_verified_creator := OLD.is_verified_creator;
  END IF;

  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile_update ON public.profiles;
CREATE TRIGGER trg_guard_profile_update
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.guard_profile_update();

-- Automatically provision a profile whenever a user signs up.
CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    NEW.id,
    left(
      coalesce(
        nullif(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
        nullif(trim(NEW.raw_user_meta_data ->> 'name'), ''),
        split_part(coalesce(NEW.email, ''), '@', 1),
        'Creator'
      ),
      100
    )
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_profile ON auth.users;
CREATE TRIGGER on_auth_user_created_profile
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user_profile();

-- Backfill profiles for any existing auth.users rows.
INSERT INTO public.profiles (id, display_name)
SELECT
  u.id,
  left(
    coalesce(
      nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(u.raw_user_meta_data ->> 'name'), ''),
      split_part(coalesce(u.email, ''), '@', 1),
      'Creator'
    ),
    100
  )
FROM auth.users AS u
ON CONFLICT (id) DO NOTHING;

-- Provision public avatars bucket and owner-scoped upload/update/delete policies.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  2097152,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Avatars are publicly readable" ON storage.objects;
CREATE POLICY "Avatars are publicly readable"
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Users manage their own avatar files" ON storage.objects;
CREATE POLICY "Users manage their own avatar files"
ON storage.objects
FOR ALL
TO authenticated
USING (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
)
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
);


-- =========================================================
-- 2. CATEGORIES & TAGS
-- =========================================================

CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT categories_slug_check CHECK (slug ~ '^[a-z0-9-]+$'),
  CONSTRAINT categories_name_check CHECK (char_length(name) BETWEEN 1 AND 60),
  CONSTRAINT categories_description_check CHECK (char_length(description) <= 400)
);

REVOKE ALL ON TABLE public.categories FROM anon;
REVOKE ALL ON TABLE public.categories FROM authenticated;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON TABLE public.categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.categories TO authenticated;

DROP POLICY IF EXISTS "Anyone can view categories" ON public.categories;
CREATE POLICY "Anyone can view categories"
ON public.categories
FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Admins manage categories" ON public.categories;
CREATE POLICY "Admins manage categories"
ON public.categories
FOR ALL
TO authenticated
USING ((SELECT auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
WITH CHECK ((SELECT auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

INSERT INTO public.categories (slug, name, description, sort_order, is_active)
VALUES
  ('wallpapers', 'Wallpapers', 'Discover wallpapers that make your Android home screen feel like yours.', 1, true),
  ('themes', 'Themes', 'Find a complete visual style for your Android device.', 2, true),
  ('icon-packs', 'Icon Packs', 'Give every app a consistent look with carefully curated icon packs.', 3, true),
  ('ringtones', 'Ringtones', 'Discover custom ringtones, notification chimes, and alert sounds.', 4, true),
  ('widgets', 'Widgets', 'Make your home screen useful, personal, and beautiful.', 5, true),
  ('live-wallpapers', 'Live Wallpapers', 'Explore smooth animated backgrounds crafted for modern Android screens.', 6, true),
  ('setups', 'Setups', 'Explore complete Android customization inspiration.', 7, true)
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT tags_slug_check CHECK (slug ~ '^[a-z0-9-]+$'),
  CONSTRAINT tags_name_check CHECK (char_length(name) BETWEEN 1 AND 40)
);

REVOKE ALL ON TABLE public.tags FROM anon;
REVOKE ALL ON TABLE public.tags FROM authenticated;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON TABLE public.tags TO anon, authenticated;
GRANT INSERT ON TABLE public.tags TO authenticated;

DROP POLICY IF EXISTS "Anyone can view tags" ON public.tags;
CREATE POLICY "Anyone can view tags"
ON public.tags
FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Authenticated users can create tags" ON public.tags;
CREATE POLICY "Authenticated users can create tags"
ON public.tags
FOR INSERT
TO authenticated
WITH CHECK (true);


-- =========================================================
-- 3. WALLPAPERS METADATA EXPANSION & CONTENT ITEMS
-- =========================================================

ALTER TABLE public.wallpapers
  ADD COLUMN IF NOT EXISTS category_slug text NOT NULL DEFAULT 'wallpapers' REFERENCES public.categories(slug),
  ADD COLUMN IF NOT EXISTS style text,
  ADD COLUMN IF NOT EXISTS resolution text,
  ADD COLUMN IF NOT EXISTS file_size bigint,
  ADD COLUMN IF NOT EXISTS mime_type text,
  ADD COLUMN IF NOT EXISTS is_free boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS price_inr integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS downloads_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS views_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS likes_count integer NOT NULL DEFAULT 0;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'wallpapers_style_check') THEN
    ALTER TABLE public.wallpapers
      ADD CONSTRAINT wallpapers_style_check
      CHECK (style IS NULL OR style IN ('Minimal', 'Nature', 'AMOLED', 'Dark'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'wallpapers_resolution_check') THEN
    ALTER TABLE public.wallpapers
      ADD CONSTRAINT wallpapers_resolution_check
      CHECK (resolution IS NULL OR char_length(resolution) <= 40);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'wallpapers_file_size_check') THEN
    ALTER TABLE public.wallpapers
      ADD CONSTRAINT wallpapers_file_size_check
      CHECK (file_size IS NULL OR file_size > 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'wallpapers_mime_type_check') THEN
    ALTER TABLE public.wallpapers
      ADD CONSTRAINT wallpapers_mime_type_check
      CHECK (mime_type IS NULL OR mime_type IN ('image/jpeg', 'image/png', 'image/webp'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'wallpapers_price_inr_check') THEN
    ALTER TABLE public.wallpapers
      ADD CONSTRAINT wallpapers_price_inr_check
      CHECK (price_inr >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'wallpapers_counts_check') THEN
    ALTER TABLE public.wallpapers
      ADD CONSTRAINT wallpapers_counts_check
      CHECK (downloads_count >= 0 AND views_count >= 0 AND likes_count >= 0);
  END IF;
END $$;

-- Generalized table for multi-category content (themes, icon packs, ringtones, widgets, setups).
CREATE TABLE IF NOT EXISTS public.content_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_slug text NOT NULL REFERENCES public.categories(slug),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  style text,
  resolution text,
  file_path text NOT NULL UNIQUE,
  preview_path text,
  file_size bigint,
  is_free boolean NOT NULL DEFAULT true,
  price_inr integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending',
  deleted_at timestamptz,
  deleted_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES auth.users(id),
  rejection_reason text,
  downloads_count integer NOT NULL DEFAULT 0,
  views_count integer NOT NULL DEFAULT 0,
  likes_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT content_items_title_check CHECK (char_length(title) BETWEEN 1 AND 100),
  CONSTRAINT content_items_description_check CHECK (char_length(description) <= 1000),
  CONSTRAINT content_items_status_check CHECK (status IN ('pending', 'published', 'rejected')),
  CONSTRAINT content_items_style_check CHECK (style IS NULL OR style IN ('Minimal', 'Nature', 'AMOLED', 'Dark')),
  CONSTRAINT content_items_price_check CHECK (price_inr >= 0),
  CONSTRAINT content_items_counts_check CHECK (downloads_count >= 0 AND views_count >= 0 AND likes_count >= 0)
);

REVOKE ALL ON TABLE public.content_items FROM anon;
REVOKE ALL ON TABLE public.content_items FROM authenticated;
ALTER TABLE public.content_items ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON TABLE public.content_items TO anon, authenticated;
GRANT INSERT ON TABLE public.content_items TO authenticated;

DROP POLICY IF EXISTS "Public can view published content items" ON public.content_items;
CREATE POLICY "Public can view published content items"
ON public.content_items
FOR SELECT
TO anon, authenticated
USING (status = 'published' AND deleted_at IS NULL);

DROP POLICY IF EXISTS "Creators can view own content items" ON public.content_items;
CREATE POLICY "Creators can view own content items"
ON public.content_items
FOR SELECT
TO authenticated
USING (creator_id = (SELECT auth.uid()) AND deleted_at IS NULL);

DROP POLICY IF EXISTS "Admins can view all content items" ON public.content_items;
CREATE POLICY "Admins can view all content items"
ON public.content_items
FOR SELECT
TO authenticated
USING ((SELECT auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Creators can insert own content items" ON public.content_items;
CREATE POLICY "Creators can insert own content items"
ON public.content_items
FOR INSERT
TO authenticated
WITH CHECK (creator_id = (SELECT auth.uid()) AND status = 'pending');

CREATE TABLE IF NOT EXISTS public.content_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallpaper_id uuid REFERENCES public.wallpapers(id) ON DELETE CASCADE,
  content_id uuid REFERENCES public.content_items(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT content_tags_target_check CHECK ((wallpaper_id IS NOT NULL) <> (content_id IS NOT NULL))
);

CREATE UNIQUE INDEX IF NOT EXISTS content_tags_wallpaper_unique
  ON public.content_tags (wallpaper_id, tag_id)
  WHERE wallpaper_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS content_tags_item_unique
  ON public.content_tags (content_id, tag_id)
  WHERE content_id IS NOT NULL;

REVOKE ALL ON TABLE public.content_tags FROM anon;
REVOKE ALL ON TABLE public.content_tags FROM authenticated;
ALTER TABLE public.content_tags ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON TABLE public.content_tags TO anon, authenticated;
GRANT INSERT, DELETE ON TABLE public.content_tags TO authenticated;

DROP POLICY IF EXISTS "Anyone can view content tags" ON public.content_tags;
CREATE POLICY "Anyone can view content tags"
ON public.content_tags
FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Creators manage tags on own items" ON public.content_tags;
CREATE POLICY "Creators manage tags on own items"
ON public.content_tags
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.wallpapers w
    WHERE w.id = content_tags.wallpaper_id AND w.creator_id = (SELECT auth.uid())
  )
  OR EXISTS (
    SELECT 1 FROM public.content_items c
    WHERE c.id = content_tags.content_id AND c.creator_id = (SELECT auth.uid())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.wallpapers w
    WHERE w.id = content_tags.wallpaper_id AND w.creator_id = (SELECT auth.uid())
  )
  OR EXISTS (
    SELECT 1 FROM public.content_items c
    WHERE c.id = content_tags.content_id AND c.creator_id = (SELECT auth.uid())
  )
);


-- =========================================================
-- 4. FAVORITES & COLLECTIONS
-- =========================================================

CREATE TABLE IF NOT EXISTS public.favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  wallpaper_id uuid REFERENCES public.wallpapers(id) ON DELETE CASCADE,
  content_id uuid REFERENCES public.content_items(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT favorites_target_check CHECK ((wallpaper_id IS NOT NULL) <> (content_id IS NOT NULL))
);

CREATE UNIQUE INDEX IF NOT EXISTS favorites_user_wallpaper_unique
  ON public.favorites (user_id, wallpaper_id)
  WHERE wallpaper_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS favorites_user_content_unique
  ON public.favorites (user_id, content_id)
  WHERE content_id IS NOT NULL;

REVOKE ALL ON TABLE public.favorites FROM anon;
REVOKE ALL ON TABLE public.favorites FROM authenticated;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, DELETE ON TABLE public.favorites TO authenticated;

DROP POLICY IF EXISTS "Users manage own favorites" ON public.favorites;
CREATE POLICY "Users manage own favorites"
ON public.favorites
FOR ALL
TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

-- Keep likes_count synchronized when favorites are added or removed.
CREATE OR REPLACE FUNCTION public.sync_likes_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_wallpaper_id uuid;
  v_content_id uuid;
  v_delta integer;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_wallpaper_id := NEW.wallpaper_id;
    v_content_id := NEW.content_id;
    v_delta := 1;
  ELSE
    v_wallpaper_id := OLD.wallpaper_id;
    v_content_id := OLD.content_id;
    v_delta := -1;
  END IF;

  IF v_wallpaper_id IS NOT NULL THEN
    UPDATE public.wallpapers
    SET likes_count = GREATEST(likes_count + v_delta, 0)
    WHERE id = v_wallpaper_id;
  ELSIF v_content_id IS NOT NULL THEN
    UPDATE public.content_items
    SET likes_count = GREATEST(likes_count + v_delta, 0)
    WHERE id = v_content_id;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_favorites_sync_likes ON public.favorites;
CREATE TRIGGER trg_favorites_sync_likes
AFTER INSERT OR DELETE ON public.favorites
FOR EACH ROW
EXECUTE FUNCTION public.sync_likes_count();

CREATE TABLE IF NOT EXISTS public.collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  is_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT collections_title_check CHECK (char_length(title) BETWEEN 1 AND 80),
  CONSTRAINT collections_description_check CHECK (char_length(description) <= 400)
);

REVOKE ALL ON TABLE public.collections FROM anon;
REVOKE ALL ON TABLE public.collections FROM authenticated;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON TABLE public.collections TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.collections TO authenticated;

DROP POLICY IF EXISTS "Public collections are readable" ON public.collections;
CREATE POLICY "Public collections are readable"
ON public.collections
FOR SELECT
TO anon, authenticated
USING (is_public = true OR owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Owners manage own collections" ON public.collections;
CREATE POLICY "Owners manage own collections"
ON public.collections
FOR ALL
TO authenticated
USING (owner_id = (SELECT auth.uid()))
WITH CHECK (owner_id = (SELECT auth.uid()));

CREATE TABLE IF NOT EXISTS public.collection_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  wallpaper_id uuid REFERENCES public.wallpapers(id) ON DELETE CASCADE,
  content_id uuid REFERENCES public.content_items(id) ON DELETE CASCADE,
  added_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT collection_items_target_check CHECK ((wallpaper_id IS NOT NULL) <> (content_id IS NOT NULL))
);

CREATE UNIQUE INDEX IF NOT EXISTS collection_items_wallpaper_unique
  ON public.collection_items (collection_id, wallpaper_id)
  WHERE wallpaper_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS collection_items_content_unique
  ON public.collection_items (collection_id, content_id)
  WHERE content_id IS NOT NULL;

REVOKE ALL ON TABLE public.collection_items FROM anon;
REVOKE ALL ON TABLE public.collection_items FROM authenticated;
ALTER TABLE public.collection_items ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON TABLE public.collection_items TO anon, authenticated;
GRANT INSERT, DELETE ON TABLE public.collection_items TO authenticated;

DROP POLICY IF EXISTS "Readable collection items" ON public.collection_items;
CREATE POLICY "Readable collection items"
ON public.collection_items
FOR SELECT
TO anon, authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.collections c
    WHERE c.id = collection_items.collection_id
      AND (c.is_public = true OR c.owner_id = (SELECT auth.uid()))
  )
);

DROP POLICY IF EXISTS "Owners manage own collection items" ON public.collection_items;
CREATE POLICY "Owners manage own collection items"
ON public.collection_items
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.collections c
    WHERE c.id = collection_items.collection_id
      AND c.owner_id = (SELECT auth.uid())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.collections c
    WHERE c.id = collection_items.collection_id
      AND c.owner_id = (SELECT auth.uid())
  )
);


-- =========================================================
-- 5. DOWNLOAD HISTORY, VIEW EVENTS & INCREMENT RPCS
-- =========================================================

CREATE TABLE IF NOT EXISTS public.download_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  wallpaper_id uuid REFERENCES public.wallpapers(id) ON DELETE CASCADE,
  content_id uuid REFERENCES public.content_items(id) ON DELETE CASCADE,
  fingerprint_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT download_history_target_check CHECK ((wallpaper_id IS NOT NULL) <> (content_id IS NOT NULL))
);

REVOKE ALL ON TABLE public.download_history FROM anon;
REVOKE ALL ON TABLE public.download_history FROM authenticated;
ALTER TABLE public.download_history ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON TABLE public.download_history TO authenticated;

DROP POLICY IF EXISTS "Users view own download history" ON public.download_history;
CREATE POLICY "Users view own download history"
ON public.download_history
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Admins view all download history" ON public.download_history;
CREATE POLICY "Admins view all download history"
ON public.download_history
FOR SELECT
TO authenticated
USING ((SELECT auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE TABLE IF NOT EXISTS public.view_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  wallpaper_id uuid REFERENCES public.wallpapers(id) ON DELETE CASCADE,
  content_id uuid REFERENCES public.content_items(id) ON DELETE CASCADE,
  fingerprint_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT view_events_target_check CHECK ((wallpaper_id IS NOT NULL) <> (content_id IS NOT NULL))
);

REVOKE ALL ON TABLE public.view_events FROM anon;
REVOKE ALL ON TABLE public.view_events FROM authenticated;
ALTER TABLE public.view_events ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON TABLE public.view_events TO authenticated;

DROP POLICY IF EXISTS "Admins view view events" ON public.view_events;
CREATE POLICY "Admins view view events"
ON public.view_events
FOR SELECT
TO authenticated
USING ((SELECT auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE OR REPLACE FUNCTION public.record_wallpaper_view(
  p_wallpaper_id uuid,
  p_fingerprint text DEFAULT NULL
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_fp text := nullif(left(trim(coalesce(p_fingerprint, '')), 128), '');
  v_views integer;
  v_recent boolean := false;
BEGIN
  SELECT views_count INTO v_views
  FROM public.wallpapers
  WHERE id = p_wallpaper_id
    AND status = 'published'
    AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RETURN 0;
  END IF;

  IF v_user_id IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.view_events
      WHERE wallpaper_id = p_wallpaper_id
        AND user_id = v_user_id
        AND created_at > now() - interval '1 hour'
    ) INTO v_recent;
  ELSIF v_fp IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.view_events
      WHERE wallpaper_id = p_wallpaper_id
        AND fingerprint_hash = v_fp
        AND created_at > now() - interval '1 hour'
    ) INTO v_recent;
  END IF;

  IF v_recent THEN
    RETURN v_views;
  END IF;

  INSERT INTO public.view_events (user_id, wallpaper_id, fingerprint_hash)
  VALUES (v_user_id, p_wallpaper_id, v_fp);

  UPDATE public.wallpapers
  SET views_count = views_count + 1
  WHERE id = p_wallpaper_id
  RETURNING views_count INTO v_views;

  RETURN coalesce(v_views, 0);
END;
$$;

REVOKE ALL ON FUNCTION public.record_wallpaper_view(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_wallpaper_view(uuid, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.record_wallpaper_download(
  p_wallpaper_id uuid,
  p_fingerprint text DEFAULT NULL
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_fp text := nullif(left(trim(coalesce(p_fingerprint, '')), 128), '');
  v_downloads integer;
  v_recent boolean := false;
BEGIN
  SELECT downloads_count INTO v_downloads
  FROM public.wallpapers
  WHERE id = p_wallpaper_id
    AND status = 'published'
    AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RETURN 0;
  END IF;

  IF v_user_id IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.download_history
      WHERE wallpaper_id = p_wallpaper_id
        AND user_id = v_user_id
        AND created_at > now() - interval '1 minute'
    ) INTO v_recent;
  ELSIF v_fp IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.download_history
      WHERE wallpaper_id = p_wallpaper_id
        AND fingerprint_hash = v_fp
        AND created_at > now() - interval '1 minute'
    ) INTO v_recent;
  END IF;

  IF v_recent THEN
    RETURN v_downloads;
  END IF;

  INSERT INTO public.download_history (user_id, wallpaper_id, fingerprint_hash)
  VALUES (v_user_id, p_wallpaper_id, v_fp);

  UPDATE public.wallpapers
  SET downloads_count = downloads_count + 1
  WHERE id = p_wallpaper_id
  RETURNING downloads_count INTO v_downloads;

  RETURN coalesce(v_downloads, 0);
END;
$$;

REVOKE ALL ON FUNCTION public.record_wallpaper_download(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_wallpaper_download(uuid, text) TO anon, authenticated;


-- =========================================================
-- 6. REPORTS & NOTIFICATIONS
-- =========================================================

CREATE TABLE IF NOT EXISTS public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  wallpaper_id uuid REFERENCES public.wallpapers(id) ON DELETE CASCADE,
  content_id uuid REFERENCES public.content_items(id) ON DELETE CASCADE,
  reason text NOT NULL,
  details text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'open',
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT reports_target_check CHECK ((wallpaper_id IS NOT NULL) <> (content_id IS NOT NULL)),
  CONSTRAINT reports_reason_check CHECK (char_length(reason) BETWEEN 1 AND 200),
  CONSTRAINT reports_details_check CHECK (char_length(details) <= 1000),
  CONSTRAINT reports_status_check CHECK (status IN ('open', 'reviewing', 'resolved', 'dismissed'))
);

REVOKE ALL ON TABLE public.reports FROM anon;
REVOKE ALL ON TABLE public.reports FROM authenticated;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON TABLE public.reports TO authenticated;

DROP POLICY IF EXISTS "Users submit and view own reports" ON public.reports;
CREATE POLICY "Users submit and view own reports"
ON public.reports
FOR SELECT
TO authenticated
USING (
  reporter_id = (SELECT auth.uid())
  OR (SELECT auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);

DROP POLICY IF EXISTS "Authenticated users can submit reports" ON public.reports;
CREATE POLICY "Authenticated users can submit reports"
ON public.reports
FOR INSERT
TO authenticated
WITH CHECK (
  reporter_id = (SELECT auth.uid())
  AND status = 'open'
);

DROP POLICY IF EXISTS "Admins manage reports" ON public.reports;
CREATE POLICY "Admins manage reports"
ON public.reports
FOR UPDATE
TO authenticated
USING ((SELECT auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
WITH CHECK ((SELECT auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  href text,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT notifications_type_check CHECK (char_length(type) BETWEEN 1 AND 60),
  CONSTRAINT notifications_title_check CHECK (char_length(title) BETWEEN 1 AND 160),
  CONSTRAINT notifications_body_check CHECK (char_length(body) <= 500)
);

REVOKE ALL ON TABLE public.notifications FROM anon;
REVOKE ALL ON TABLE public.notifications FROM authenticated;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON TABLE public.notifications TO authenticated;

DROP POLICY IF EXISTS "Users read own notifications" ON public.notifications;
CREATE POLICY "Users read own notifications"
ON public.notifications
FOR SELECT
TO authenticated
USING (
  user_id = (SELECT auth.uid())
  OR (SELECT auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);

DROP POLICY IF EXISTS "Users mark own notifications read" ON public.notifications;
CREATE POLICY "Users mark own notifications read"
ON public.notifications
FOR UPDATE
TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Admins insert notifications" ON public.notifications;
CREATE POLICY "Admins insert notifications"
ON public.notifications
FOR INSERT
TO authenticated
WITH CHECK ((SELECT auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');


-- =========================================================
-- 7. PERFORMANCE INDEXES
-- =========================================================

CREATE INDEX IF NOT EXISTS idx_wallpapers_public_feed
  ON public.wallpapers (created_at DESC, id DESC)
  WHERE status = 'published' AND deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_wallpapers_creator_feed
  ON public.wallpapers (creator_id, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_wallpapers_status_deleted
  ON public.wallpapers (status, deleted_at, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_favorites_user_created
  ON public.favorites (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_download_history_user_created
  ON public.download_history (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_view_events_wallpaper_fp
  ON public.view_events (wallpaper_id, fingerprint_hash, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
  ON public.notifications (user_id, is_read, created_at DESC);

COMMIT;

-- Vignify local development seed file.
-- Intentionally idempotent so `supabase db reset` completes cleanly
-- without hardcoding credentials or sample user records.

DO $$
BEGIN
  -- Ensure the private wallpapers and public avatars buckets exist after reset.
  INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
  )
  VALUES
    (
      'wallpapers',
      'wallpapers',
      false,
      10485760,
      ARRAY['image/jpeg', 'image/png', 'image/webp']
    ),
    (
      'avatars',
      'avatars',
      true,
      2097152,
      ARRAY['image/jpeg', 'image/png', 'image/webp']
    )
  ON CONFLICT (id) DO NOTHING;

  -- Ensure core marketplace categories exist.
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
END $$;

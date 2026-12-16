# Vignify Mobile APK — Phase Execution Log

Tracks screen implementation, architecture boundaries, verification evidence, backend dependencies, and device-testing gates for the 18-phase (`MOB-001` – `MOB-142`) mobile tracker.

## Phase 01 — Splash & Onboarding (`MOB-001` – `MOB-006`)

| ID | Screen | Implementation File | Key Capabilities & Dependencies | Status |
|---|---|---|---|---|
| `MOB-001` | Splash Screen | `apps/mobile/src/features/mobile/modules/onboarding/SplashScreen.tsx` | Brand pulse, app version check (`@capacitor/app`), cold-start deep link check, 4.5s timeout session recovery, offline/retry/guest fallback | Under Review (awaiting live device E2E) |
| `MOB-002` | Welcome Screen | `apps/mobile/src/features/mobile/modules/onboarding/WelcomeScreen.tsx` | Marketplace value overview, Guest vs Account disclosures, Browse as Guest, Sign In, Create Account, Replay Tour | Under Review (awaiting live device E2E) |
| `MOB-003` | Onboarding – Discover Customizations | `apps/mobile/src/features/mobile/modules/onboarding/OnboardingFlow.tsx` | Search/category filtering (`onboardingCatalog.ts`), refresh skeleton, empty-filter reset, offline retry state | Under Review |
| `MOB-004` | Onboarding – Personalize Your Device | `apps/mobile/src/features/mobile/modules/onboarding/OnboardingFlow.tsx` | Live Dark/Light/Glass theme toggle (`MobileThemeProvider.tsx`), aesthetic presets with live preview & persistent storage | Under Review |
| `MOB-005` | Onboarding – Create with AI | `apps/mobile/src/features/mobile/modules/onboarding/OnboardingFlow.tsx` | Prompt builder (`8..240` chars), category starters, persistent draft (`mobileStorage.ts`), duplicate-submit guard, cancel/offline retry, free-tier quota disclaimer | Under Review |
| `MOB-006` | Get Started / Continue | `apps/mobile/src/features/mobile/modules/onboarding/OnboardingFlow.tsx` | Setup summary card, saved draft check, onboarding version persistence (`saveOnboardingVersion`), routing to Welcome (`MOB-002`) or Guest Explore | Under Review |

## Phase 02 — Authentication (`MOB-007` – `MOB-012`)

| ID | Screen | Implementation File | Key Capabilities & Dependencies | Status |
|---|---|---|---|---|
| `MOB-007` | Login | `apps/mobile/src/features/mobile/modules/auth/MobileAuth.tsx` | Email/password validation, show/hide toggle, Remember Session, offline detection, rate-limit cooldown, safe error masking, protected-action resume | Under Review |
| `MOB-008` | Signup | `apps/mobile/src/features/mobile/modules/auth/MobileAuth.tsx` | Display name, email, 4-level password strength policy, terms consent, `signUp` with `vignify://auth/verify`, handoff to `MOB-011` | Under Review |
| `MOB-009` | Forgot Password | `apps/mobile/src/features/mobile/modules/auth/MobilePasswordRecovery.tsx` | Strict email validation, `resetPasswordForEmail` (`vignify://reset-password`), non-enumerating generic confirmation, 60s resend cooldown | Under Review |
| `MOB-010` | Reset Password | `apps/mobile/src/features/mobile/modules/auth/MobilePasswordRecovery.tsx` | Recovery deep-link/session check, invalid/expired fallback card, live password policy checklist, `updateUser` -> `MOB-012` | Under Review |
| `MOB-011` | Email Verification | `apps/mobile/src/features/mobile/modules/auth/EmailVerificationScreen.tsx` | Masked email badge, session verification re-check (`getSession`/`refreshSession`), 60s resend cooldown (`auth.resend`), Guest escape | Under Review |
| `MOB-012` | Password Reset Success | `apps/mobile/src/features/mobile/modules/auth/PasswordResetSuccessScreen.tsx` | Confirmation screen with Continue to Sign In and optional global session revocation (`signOut({ scope: "global" })`) | Under Review |

## Phase 03 — Main Navigation & Discovery (`MOB-013` – `MOB-020`)

| ID | Screen | Implementation File | Key Capabilities & Dependencies | Status |
|---|---|---|---|---|
| `MOB-013` | Home – Featured | `apps/mobile/src/features/mobile/modules/discovery/HomeFeaturedScreen.tsx` | Featured collection carousel, quick category shortcuts, Pick of the Day spotlight, Trending Now (`MOB-018`) & Latest Drops (`MOB-019`) sections, pull-to-refresh, offline cache banner, local uploaded preview | Under Review |
| `MOB-014` | Explore | `apps/mobile/src/features/mobile/modules/discovery/ExploreScreen.tsx` | Guest-accessible discovery hub, search trigger (`MOB-015`), 8 category chips, pricing filter, carousel, Featured/Trending/Latest sort, Grid/Row toggle, API pagination (`mobileDiscoveryService.ts`), pull-to-refresh, skeletons, offline/error retry | Under Review |
| `MOB-015` | Universal Search | `apps/mobile/src/features/mobile/modules/discovery/UniversalSearchScreen.tsx` | Cross-category search bar (`type="search"`), category scope pills, instant matches, persisted Recent Searches (`discoveryStorage.ts`) with single/clear-all actions, Suggested Keywords, submit to `MOB-016` | Under Review |
| `MOB-016` | Search Results | `apps/mobile/src/features/mobile/modules/discovery/SearchResultsScreen.tsx` | Paged server/cache search across `wallpapers` + `content_items`, category & pricing filters, Relevant/Most Popular/Latest sorting, Grid/Row toggle, zero-results reset state, pull-to-refresh, retry on timeout/failure | Under Review |
| `MOB-017` | Categories | `apps/mobile/src/features/mobile/modules/discovery/CategoriesScreen.tsx` | 2-column grid across all 8 customization categories (live DB count + baseline count), direct Trending/Latest quick entry, tap-through into filtered `Explore`, pull-to-refresh, loading skeletons, offline banner | Under Review |
| `MOB-018` | Trending | `apps/mobile/src/features/mobile/modules/discovery/DiscoveryFeedScreen.tsx` (`mode="trending"`) | Downloads & likes ranked feed (`sortDiscoveryItems`), category & pricing filters, Grid/Row toggle, `IntersectionObserver` + `Load More` pagination, pull-to-refresh, skeletons, empty/offline/error retry | Under Review |
| `MOB-019` | Latest | `apps/mobile/src/features/mobile/modules/discovery/DiscoveryFeedScreen.tsx` (`mode="latest"`) | Chronological newest-first feed (`created_at` desc), category & pricing filters, Grid/Row toggle, `IntersectionObserver` + `Load More` pagination, pull-to-refresh, skeletons, empty/offline/error retry | Under Review |
| `MOB-020` | Notifications | `apps/mobile/src/features/mobile/modules/discovery/NotificationsScreen.tsx` | Notification center screen linked from header bell with live unread badge, `All \| Releases \| Likes \| System` filter tabs, mark read & mark-all-read (`notifications` Supabase sync + local persistence), deep-link navigation, pull-to-refresh, empty/offline states | Under Review |

## Phase 04 — Wallpapers (`MOB-021` – `MOB-026`)

| ID | Screen | Implementation File | Key Capabilities & Dependencies | Status |
|---|---|---|---|---|
| `MOB-021` | Wallpapers Listing | `apps/mobile/src/features/mobile/modules/wallpapers/WallpapersListingScreen.tsx` | Responsive grid/row toggle, Wallpaper of the Day carousel, style pills, Filter Sheet modal (`Resolution`, `Orientation`, `Pricing`, `Sort`), pagination, pull-to-refresh, skeletons, empty & error states (`mobileWallpaperService.ts`) | Under Review |
| `MOB-022` | Wallpaper Categories | `apps/mobile/src/features/mobile/modules/wallpapers/WallpaperCategoriesScreen.tsx` | 2-column Wallpaper Style cards (`Nature`, `AMOLED`, `Minimal`, `Dark`, `Space`, `Abstract`), baseline counts, live filtered preview strip, handoff to `MOB-021`, pull-to-refresh | Under Review |
| `MOB-023` | Wallpaper Details | `apps/mobile/src/features/mobile/modules/wallpapers/WallpaperDetailScreen.tsx` | Fetches live detail by ID (`wallpapers`, `profiles`, `content_tags`, `download_history`), full-res preview -> `MOB-024`, creator attribution, INR pricing, ownership check (`evaluateWallpaperEntitlement`), Phase 16 purchase handoff sheet, Share, Report modal (`reports`), Related strip, links to `MOB-025`/`MOB-026` | Under Review |
| `MOB-024` | Fullscreen Wallpaper Preview | `apps/mobile/src/features/mobile/modules/wallpapers/FullscreenWallpaperPreviewScreen.tsx` | Edge-to-edge full-screen backdrop, double-tap & button zoom (`1x`–`3x`) + pointer pan, toggleable HUD & Lock/Home screen clock/dock overlay simulation, Save, `MOB-025` & `MOB-026` triggers | Under Review |
| `MOB-025` | Wallpaper Download | `apps/mobile/src/features/mobile/modules/wallpapers/WallpaperDownloadScreen.tsx` | Entitlement & storage permission rationale check (`MediaStore` scoped `Pictures/Vignify`), staged download progress & retry recovery (`VignifyWallpaperPlugin.java`), bundled `/images/...` offline asset download support, Download History merged with Supabase `download_history` (`record_wallpaper_download`) | Under Review |
| `MOB-026` | Apply Wallpaper Instructions | `apps/mobile/src/features/mobile/modules/wallpapers/ApplyWallpaperScreen.tsx` | Home / Lock / Both screen target selector, direct `WallpaperManager` apply, `FileProvider` system Wallpaper Chooser fallback (`openWallpaperChooser`), and OEM-specific guides (Pixel/Stock, MIUI/HyperOS, Samsung One UI) | Under Review |

## Phase 05 — Themes (`MOB-027` – `MOB-032`)

| ID | Screen | Implementation File | Key Capabilities & Dependencies | Status |
|---|---|---|---|---|
| `MOB-027` | Themes Listing | `apps/mobile/src/features/mobile/modules/themes/ThemesListingScreen.tsx` | Themes of the Day horizontal strip, `ThemeCatalogCard` with live 4-color palette swatches & Active indicator, platform style pills, Filter Sheet (`Android Version`, `Device Brand`, `Pricing`, `Sort`), pagination, pull-to-refresh (`mobileThemeCatalogService.ts`) | Under Review |
| `MOB-028` | Theme Categories | `apps/mobile/src/features/mobile/modules/themes/ThemeCategoriesScreen.tsx` | 2-column theme categories (`MIUI / HyperOS`, `Android / AOSP`, `Minimal`, `Glass & Frost`, `AMOLED Dark`, `Anime & Cyberpunk`) with palette swatches, live category previews, and listing handoff | Under Review |
| `MOB-029` | Theme Details | `apps/mobile/src/features/mobile/modules/themes/ThemeDetailScreen.tsx` | Fetches live theme detail (`content_items`, `profiles`, `download_history`), multi-screen preview -> `MOB-030`, palette tokens, version/SHA-256/size, Included Asset Manifest, Launcher compatibility, one-tap live shell Try/Revert (`applyTheme`), Save (`favorites` `content_id`), Report (`reports`), Related strip, links to `MOB-031`/`MOB-032` | Under Review |
| `MOB-030` | Theme Preview | `apps/mobile/src/features/mobile/modules/themes/ThemePreviewScreen.tsx` | Multi-screen gallery + interactive Android mockup tabs (`Home`, `Lock`, `Controls`, `Icons`) rendered in real palette colors, clipboard hex copy, and live Vignify shell theme toggle | Under Review |
| `MOB-031` | Theme Download | `apps/mobile/src/features/mobile/modules/themes/ThemeDownloadScreen.tsx` | Entitlement & Android OS compatibility check, `verifyManifestIntegrity` & WebCrypto `SHA-256` verification, `.vignify-theme.json` export & Download History merged with Supabase `download_history` | Under Review |
| `MOB-032` | Apply Theme Instructions | `apps/mobile/src/features/mobile/modules/themes/ApplyThemeScreen.tsx` | Instant live Vignify shell apply/remove (`VignitiThemeV1`), package export shortcut, and selectable OEM guides (Vignify Shell, MIUI/HyperOS, Nova/Lawnchair, Samsung Good Lock Theme Park) | Under Review |

## Phase 06 — Icons (`MOB-033` – `MOB-038`)

| ID | Screen | Implementation File | Key Capabilities & Dependencies | Status |
|---|---|---|---|---|
| `MOB-033` | Icons Listing | `apps/mobile/src/features/mobile/modules/icons/IconsListingScreen.tsx` | `IconPackCatalogCard` with live 3x3 sample SVG grid (`IconSampleGlyphs`), style tabs (`All`, `Neon`, `Minimal`, `Glass`, `3D`, `Dark`), Filter Sheet (`Shape`, `Launcher`, `Pricing`, `Sort`), pagination, pull-to-refresh (`mobileIconService.ts`) | Under Review |
| `MOB-034` | Icons of the Day | `apps/mobile/src/features/mobile/modules/icons/IconsOfTheDayScreen.tsx` | Spotlight #1 daily drop hero card with sample icon preview grid, style filters, ranked today list, pull-to-refresh, and tap-through to `MOB-035` | Under Review |
| `MOB-035` | Icon Pack Details | `apps/mobile/src/features/mobile/modules/icons/IconPackDetailScreen.tsx` | Fetches `content_items` (`category_slug='icon-packs'`), total icon count & version & SHA-256 checksum, launcher compatibility, Pack Manifest list, missing-icon request queue (`iconStorage.ts`), Save (`favorites` `content_id`), Report (`reports`), Similar Packs strip | Under Review |
| `MOB-036` | Icon Pack Preview | `apps/mobile/src/features/mobile/modules/icons/IconPackPreviewScreen.tsx` | Interactive 12-app sample grid (`Phone..Files`), searchable icon check + live unthemed adaptive fallback mask simulation, shape override (`Squircle \| Circle \| Rounded \| Teardrop`), AMOLED/Light backdrop toggle | Under Review |
| `MOB-037` | Icon Pack Download | `apps/mobile/src/features/mobile/modules/icons/IconPackDownloadScreen.tsx` | Entitlement & target launcher compatibility check, WebCrypto SHA-256 verification, `.vignify-iconpack.json` manifest export, Download History merged with Supabase `download_history` | Under Review |
| `MOB-038` | Apply Icons Instructions | `apps/mobile/src/features/mobile/modules/icons/ApplyIconsScreen.tsx` | Selectable launcher setup wizard (`Nova`, `Lawnchair 14`, `Smart Launcher 6`, `Niagara`, `One UI Theme Park`, `HyperOS / MIUI`) with adaptive masking steps | Under Review |

## Phase 07 — Ringtones (`MOB-039` – `MOB-044`)

| ID | Screen | Implementation File | Key Capabilities & Dependencies | Status |
|---|---|---|---|---|
| `MOB-039` | Ringtones Listing | `apps/mobile/src/features/mobile/modules/ringtones/RingtonesListingScreen.tsx` | `RingtoneCatalogCard` with live waveform bars & inline play/pause via singleton `ringtoneAudioController`, category tabs (`All`, `BGM`, `Music`, `Cinematic`, `Notification`, `Nature`, `Anime`, `Funny`), Filter Sheet (`Duration`, `Mood`, `Pricing`, `Sort`), pagination, pull-to-refresh (`mobileRingtoneService.ts`) | Under Review |
| `MOB-040` | Ringtone Categories | `apps/mobile/src/features/mobile/modules/ringtones/RingtoneCategoriesScreen.tsx` | 2-column ringtone category grid (`BGM & Electronic`, `Melodic & LoFi`, `Cinematic & Epic`, `Notifications & Alerts`, `Nature & Ambient`, `Anime & Synth`) with live track previews & listing handoff | Under Review |
| `MOB-041` | Ringtone Details | `apps/mobile/src/features/mobile/modules/ringtones/RingtoneDetailScreen.tsx` | Fetches `content_items` (`category_slug='ringtones'`), playable preview trigger, duration/format/bitrate/sample-rate metadata, Save (`favorites` `content_id`), Report (`reports`), Related Tracks strip, links to `MOB-042`/`MOB-043`/`MOB-044` | Under Review |
| `MOB-042` | Audio Player | `apps/mobile/src/features/mobile/modules/ringtones/AudioPlayerScreen.tsx` | Fullscreen-style seekable audio player synchronized with `ringtoneAudioController`, interactive waveform bar scrub, +/-5s seek, loop toggle, audio-focus/interruption cleanup, and direct Save/Export/Set actions | Under Review |
| `MOB-043` | Ringtone Download | `apps/mobile/src/features/mobile/modules/ringtones/RingtoneDownloadScreen.tsx` | Entitlement check (`evaluateRingtoneEntitlement`), playable WAV PCM export (`buildSynthesizedWavBytes` fallback or live `audioUrl`), Download History merged with Supabase `download_history`, and direct `Set as Ringtone` launch | Under Review |
| `MOB-044` | Set Ringtone Instructions | `apps/mobile/src/features/mobile/modules/ringtones/SetRingtoneScreen.tsx` | Target tone mode selector (`Ringtone`, `Notification`, `Alarm`), Android `WRITE_SETTINGS` rationale card, export shortcut, and selectable OEM step-by-step guides (`Stock Android / Pixel`, `Xiaomi HyperOS / MIUI`, `Samsung One UI`) | Under Review |

## Phase 08 — Widgets (`MOB-045` – `MOB-050`)

| ID | Screen | Implementation File | Key Capabilities & Dependencies | Status |
|---|---|---|---|---|
| `MOB-045` | Widgets Listing | `apps/mobile/src/features/mobile/modules/widgets/WidgetsListingScreen.tsx` | `WidgetCatalogCard` with live interactive `WidgetLivePreviewCanvas` renders, `Widgets of the Day` spotlight bar, category pills (`All`, `Clock..Fitness`), Saved Configurations quick filter, Filter Sheet (`Size`, `Style`, `Pricing`, `Sort`), pagination, pull-to-refresh (`mobileWidgetService.ts`) | Under Review |
| `MOB-046` | Widget Categories | `apps/mobile/src/features/mobile/modules/widgets/WidgetCategoriesScreen.tsx` | 2-column category grid (`Clock`, `Weather`, `Calendar`, `Music`, `System`, `Battery`, `Minimal`, `Custom`) with pack counts, live previews, and listing handoff | Under Review |
| `MOB-047` | Widget Details | `apps/mobile/src/features/mobile/modules/widgets/WidgetDetailScreen.tsx` | Fetches `content_items` (`category_slug='widgets'`) + saved `widgetStorage.ts` user configuration, live preview canvas, size/host-mode summary, Save (`favorites` `content_id`), Report (`reports`), Similar Widgets strip, links to `MOB-048`/`MOB-049`/`MOB-050` | Under Review |
| `MOB-048` | Widget Preview | `apps/mobile/src/features/mobile/modules/widgets/WidgetPreviewScreen.tsx` | Android home-screen wallpaper mockup canvas (`Aurora`, `AMOLED`, `Crimson`, `Daylight`), interactive size variant switcher (`2x2..4x4`), and launcher grid density (`4x5`/`5x6`) tester | Under Review |
| `MOB-049` | Widget Customization | `apps/mobile/src/features/mobile/modules/widgets/WidgetCustomizationScreen.tsx` | Live property configurator (`customLabel` <= 32 chars validated, grid size, 8-color accent palette, 12h/24h format, °C/°F units, opacity & corner radius sliders), draft preservation on failure, and native `VignifyWallpaperPlugin.syncWidgetConfig` sync | Under Review |
| `MOB-050` | Add Widget Instructions | `apps/mobile/src/features/mobile/modules/widgets/AddWidgetScreen.tsx` | Native Android `AppWidgetProvider` (`VignifyWidgetProvider.java`) + `AppWidgetManager.requestPinAppWidget` host pinning bridge, launcher compatibility/entitlement checks, `.vignify-widget.json` export, and selectable OEM/KWGT guides | Under Review |

## Known Limitations / Pending Verification Gates
- Domain validation, startup routing, deep-link parsing, cooldown calculation, AI prompt boundaries, discovery sorting/filtering/pagination merge, recent search normalization, notification unread/read persistence, cache freshness, wallpaper resolution/orientation/entitlement/report rules, theme compatibility/manifest integrity rules, icon pack filtering/missing-icon validation, ringtone duration/entitlement/filter/WAV synthesis rules, and widget customization/entitlement/compatibility/export rules are covered by automated unit tests (`node --test src/**/*.test.ts`).
- Live Android emulator / physical device instrumentation tests (`vignify://` cold-start & warm-start intent delivery, Supabase live email confirmation/recovery roundtrips, hardware back button stack unwinding across `MOB-013`–`MOB-050`, `WallpaperManager.setBitmap` & `MediaStore` `Pictures/Vignify` write tests across API 24–36, MIUI/OneUI chooser intent fallback, audio focus / `AudioManager` interruption & `WRITE_SETTINGS` hardware tests, `AppWidgetManager.requestPinAppWidget` launcher pin & `VignifyWidgetProvider` resize/clock tests, dark/light/glass + live custom theme persistence across 320px–440px screens) remain to be run before promoting rows to `Completed`.

import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  BadgeCheck,
  Camera,
  ChevronRight,
  Coins,
  Edit3,
  FolderHeart,
  HelpCircle,
  Layers,
  LogOut,
  MapPin,
  MessageSquare,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
  Users,
} from "lucide-react";
import { maskEmailAddress } from "../../core/domain/authValidation";
import type { UserProfileRecord } from "../../core/domain/profileSettingsModels";
import { fetchMyProfileRecord } from "../../core/services/mobileProfileSettingsService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type MyProfileScreenProps = {
  session: Session | null;
  savedCount: number;
  uploadsCount: number;
  liveFeedCount: number;
  onEditProfile: (profile: UserProfileRecord | null) => void;
  onChangeAvatar: (profile: UserProfileRecord | null) => void;
  onOpenAccountSettings: () => void;
  onOpenAiStudio: () => void;
  onOpenCreatorDashboard: () => void;
  onOpenCollections: () => void;
  onOpenCreators: () => void;
  onOpenWallet?: () => void;
  onOpenCommunity?: () => void;
  onOpenHelpCenter?: () => void;
  onOpenThemeDemo: () => void;
  onReplayOnboarding: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
};

export function MyProfileScreen({
  session,
  savedCount,
  uploadsCount,
  liveFeedCount,
  onEditProfile,
  onChangeAvatar,
  onOpenAccountSettings,
  onOpenAiStudio,
  onOpenCreatorDashboard,
  onOpenCollections,
  onOpenCreators,
  onOpenWallet,
  onOpenCommunity,
  onOpenHelpCenter,
  onOpenThemeDemo,
  onReplayOnboarding,
  onSignIn,
  onSignOut,
}: MyProfileScreenProps) {
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showFullEmail, setShowFullEmail] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "warning" | "error";
    message: string;
  } | null>(null);

  const loadProfile = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const res = await fetchMyProfileRecord(session);
      setProfile(res.profile);
      if (res.errorMessage) {
        setBanner({
          tone: res.networkStatus === "offline" ? "warning" : "error",
          message: res.errorMessage,
        });
      } else {
        setBanner(null);
      }

      setLoading(false);
      setRefreshing(false);
    },
    [session],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProfile(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadProfile]);

  const fallbackName =
    (session?.user?.user_metadata?.full_name as string | undefined) ||
    session?.user?.email?.split("@")[0] ||
    "Vignify Guest";

  const rawEmail = profile?.email || session?.user?.email || "";
  const displayedEmail = rawEmail
    ? showFullEmail
      ? rawEmail
      : maskEmailAddress(rawEmail)
    : "Guest Mode · Sign in to sync across devices";

  return (
    <section className="mobile-content" aria-label="My Profile">
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">My Profile</h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Identity, customization studio & account controls
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadProfile(true)}
              aria-label="Refresh profile"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <RefreshCw
                size={16}
                className={refreshing ? "vm-spin" : undefined}
              />
            </button>
            <button
              type="button"
              onClick={onOpenAccountSettings}
              aria-label="Open Account Settings"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <Settings size={17} />
            </button>
          </div>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {loading && !profile && session ? (
          <MobileStatusView
            kind="loading"
            title="Loading Profile"
            description="Fetching avatar, username, and creator verification..."
          />
        ) : (
          <div
            className="mobile-card flex flex-col gap-3 p-4"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={() => onChangeAvatar(profile)}
                aria-label="Change avatar"
                className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border"
                style={{ borderColor: "var(--mobile-border)" }}
              >
                <img
                  src={profile?.avatarUrl || "/images/vignify/profile-bg.jpg"}
                  alt={profile?.displayName || fallbackName}
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-1 right-1 grid h-6 w-6 place-items-center rounded-full bg-black/75 text-white">
                  <Camera size={12} />
                </span>
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h2 className="truncate text-base font-extrabold">
                    {profile?.displayName || fallbackName}
                  </h2>
                  {profile?.isVerifiedCreator && (
                    <BadgeCheck
                      size={16}
                      className="shrink-0 text-violet-400"
                    />
                  )}
                </div>

                {profile?.username && (
                  <div className="text-xs font-semibold text-violet-400">
                    @{profile.username}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => rawEmail && setShowFullEmail((p) => !p)}
                  className="mt-0.5 truncate text-left text-xs"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  {displayedEmail}
                </button>
              </div>
            </div>

            {profile?.bio && (
              <p
                className="text-xs leading-relaxed"
                style={{ color: "var(--mobile-muted)" }}
              >
                {profile.bio}
              </p>
            )}

            <div
              className="flex flex-wrap items-center gap-3 text-[11px]"
              style={{ color: "var(--mobile-muted)" }}
            >
              {profile?.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin size={12} />
                  {profile.location}
                </span>
              )}
              {session && (
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <ShieldCheck size={12} />
                  {profile?.emailVerified ? "Verified Email" : "Active Session"}
                </span>
              )}
            </div>

            {session ? (
              <div className="flex gap-2 pt-1">
                <MobileButton
                  variant="secondary"
                  className="flex-1"
                  onClick={() => onEditProfile(profile)}
                >
                  <Edit3 size={14} />
                  <span>Edit Profile</span>
                </MobileButton>
                <MobileButton
                  variant="secondary"
                  onClick={() => onChangeAvatar(profile)}
                >
                  <Camera size={14} />
                  <span>Avatar</span>
                </MobileButton>
              </div>
            ) : (
              <MobileButton variant="primary" fullWidth onClick={onSignIn}>
                <UserRound size={15} />
                <span>Sign In / Create Account</span>
              </MobileButton>
            )}
          </div>
        )}

        <div
          className="mobile-card grid grid-cols-3 gap-2 p-3 text-center"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div>
            <div className="text-base font-extrabold">{savedCount}</div>
            <div className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
              Saved
            </div>
          </div>
          <div>
            <div className="text-base font-extrabold">{uploadsCount}</div>
            <div className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
              Uploads
            </div>
          </div>
          <div>
            <div className="text-base font-extrabold">{liveFeedCount}</div>
            <div className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
              Live Feed
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {[
            {
              label: "AI Creation Studio",
              sub: "Generate wallpapers, themes, icons, widgets & more",
              Icon: Sparkles,
              action: onOpenAiStudio,
            },
            ...(onOpenWallet
              ? [
                  {
                    label: "AI Credit Wallet & Billing",
                    sub: "Buy priority credits, payment methods & GST orders",
                    Icon: Coins,
                    action: onOpenWallet,
                  },
                ]
              : []),
            {
              label: "Creator Dashboard",
              sub: "Uploads, analytics, payout beneficiary & ledger",
              Icon: Upload,
              action: onOpenCreatorDashboard,
            },
            {
              label: "My Collections",
              sub: "Uploads, purchases, downloads, liked & folders",
              Icon: FolderHeart,
              action: onOpenCollections,
            },
            {
              label: "Discover Creators",
              sub: "Browse verified community artists & followed feeds",
              Icon: Users,
              action: onOpenCreators,
            },
            ...(onOpenCommunity
              ? [
                  {
                    label: "Community & Showcases",
                    sub: "Setup showcases, guides, comments & feedback",
                    Icon: MessageSquare,
                    action: onOpenCommunity,
                  },
                ]
              : []),
            ...(onOpenHelpCenter
              ? [
                  {
                    label: "Help Center & Support",
                    sub: "FAQs, support tickets & safety reports",
                    Icon: HelpCircle,
                    action: onOpenHelpCenter,
                  },
                ]
              : []),
            {
              label: "Account & Privacy Settings",
              sub: "Appearance, notifications, security, sessions & deletion",
              Icon: Settings,
              action: onOpenAccountSettings,
            },
            {
              label: "Theme Studio Preview",
              sub: "Test interactive dark/light/glass styles",
              Icon: Layers,
              action: onOpenThemeDemo,
            },
          ].map(({ label, sub, Icon, action }) => (
            <button
              key={label}
              type="button"
              onClick={action}
              className="mobile-card flex items-center justify-between gap-3 p-3.5 text-left"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-500/15 text-violet-300">
                  <Icon size={17} />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold">{label}</div>
                  <div
                    className="truncate text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {sub}
                  </div>
                </div>
              </div>
              <ChevronRight size={17} className="shrink-0 opacity-60" />
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <MobileButton
            variant="secondary"
            className="flex-1"
            onClick={onReplayOnboarding}
          >
            <Sparkles size={15} />
            <span>Replay Intro Tour</span>
          </MobileButton>
          {session && (
            <MobileButton variant="danger" onClick={onSignOut}>
              <LogOut size={15} />
              <span>Sign Out</span>
            </MobileButton>
          )}
        </div>
      </div>
    </section>
  );
}

import {
  ArrowLeft,
  ArrowUpCircle,
  Bell,
  ChevronRight,
  Coins,
  CreditCard,
  FolderDown,
  HardDrive,
  HelpCircle,
  KeyRound,
  Lock,
  LogOut,
  MessageSquarePlus,
  Palette,
  Shield,
  ShieldCheck,
  Smartphone,
  Trash2,
  UserRound,
} from "lucide-react";
import { maskEmailAddress } from "../../core/domain/authValidation";
import { MobileButton } from "../../shared/ui/MobileButton";

type AccountSettingsScreenProps = {
  email?: string | null;
  emailVerified: boolean;
  isAuthenticated: boolean;
  installedVersion?: string;
  onBack: () => void;
  onOpenAppearance: () => void;
  onOpenNotifications: () => void;
  onOpenPrivacy: () => void;
  onOpenSecurity: () => void;
  onOpenChangePassword: () => void;
  onOpenConnectedDevices: () => void;
  onOpenPaymentMethods?: () => void;
  onOpenWallet?: () => void;
  onOpenHelpCenter?: () => void;
  onOpenFeedback?: () => void;
  onOpenDownloadsManager?: () => void;
  onOpenOfflineContent?: () => void;
  onOpenPermissions?: () => void;
  onOpenAppUpdate?: () => void;
  onOpenDeleteAccount: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
};

export function AccountSettingsScreen({
  email = null,
  emailVerified,
  isAuthenticated,
  installedVersion = "1.0.0",
  onBack,
  onOpenAppearance,
  onOpenNotifications,
  onOpenPrivacy,
  onOpenSecurity,
  onOpenChangePassword,
  onOpenConnectedDevices,
  onOpenPaymentMethods,
  onOpenWallet,
  onOpenHelpCenter,
  onOpenFeedback,
  onOpenDownloadsManager,
  onOpenOfflineContent,
  onOpenPermissions,
  onOpenAppUpdate,
  onOpenDeleteAccount,
  onSignIn,
  onSignOut,
}: AccountSettingsScreenProps) {
  return (
    <section className="mobile-content" aria-label="Account Settings">
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <ArrowLeft size={19} />
          </button>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              Account Settings
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Preferences, security, devices & data controls
            </p>
          </div>
        </div>

        <div
          className="mobile-card flex items-center justify-between gap-3 p-4 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="min-w-0">
            <div style={{ color: "var(--mobile-muted)" }}>Account Identity</div>
            <div className="mt-0.5 truncate text-sm font-bold">
              {email ? maskEmailAddress(email) : "Guest Browsing Session"}
            </div>
            <div className="mt-0.5 text-[11px] text-emerald-300">
              {isAuthenticated
                ? emailVerified
                  ? "Email verified"
                  : "Signed in"
                : "Sign in to sync settings across devices"}
            </div>
          </div>

          {!isAuthenticated && (
            <MobileButton variant="primary" onClick={onSignIn}>
              <UserRound size={14} />
              <span>Sign In</span>
            </MobileButton>
          )}
        </div>

        <div className="flex flex-col gap-2">
          {[
            {
              label: "Appearance Settings",
              sub: "Theme mode, font scaling, contrast & motion",
              Icon: Palette,
              action: onOpenAppearance,
            },
            {
              label: "Notification Settings",
              sub: "Creator drops, moderation updates & quiet hours",
              Icon: Bell,
              action: onOpenNotifications,
            },
            {
              label: "Privacy Settings",
              sub: "Profile visibility, activity disclosure & cache purge",
              Icon: Lock,
              action: onOpenPrivacy,
            },
            {
              label: "Security Settings",
              sub: "App lock prompt, alerts & global session controls",
              Icon: Shield,
              action: onOpenSecurity,
            },
            {
              label: "Change Password",
              sub: "Update credentials with strength checks",
              Icon: KeyRound,
              action: onOpenChangePassword,
            },
            {
              label: "Connected Devices",
              sub: "View active session and sign out all devices",
              Icon: Smartphone,
              action: onOpenConnectedDevices,
            },
            ...(onOpenPaymentMethods
              ? [
                  {
                    label: "Payment Methods",
                    sub: "Manage Play Billing, UPI, masked cards & NetBanking",
                    Icon: CreditCard,
                    action: onOpenPaymentMethods,
                  },
                ]
              : []),
            ...(onOpenWallet
              ? [
                  {
                    label: "AI Credit Wallet & Orders",
                    sub: "Credits balance, GST receipts & transaction ledger",
                    Icon: Coins,
                    action: onOpenWallet,
                  },
                ]
              : []),
            ...(onOpenHelpCenter
              ? [
                  {
                    label: "Help Center, FAQs & Support",
                    sub: "Search guides, ticket tracking & safety reports",
                    Icon: HelpCircle,
                    action: onOpenHelpCenter,
                  },
                ]
              : []),
            ...(onOpenFeedback
              ? [
                  {
                    label: "Share Product Feedback",
                    sub: "Vote on roadmap features or suggest improvements",
                    Icon: MessageSquarePlus,
                    action: onOpenFeedback,
                  },
                ]
              : []),
            ...(onOpenDownloadsManager
              ? [
                  {
                    label: "Downloads Manager",
                    sub: "Queue status, paused transfers & storage cleanup",
                    Icon: FolderDown,
                    action: onOpenDownloadsManager,
                  },
                ]
              : []),
            ...(onOpenOfflineContent
              ? [
                  {
                    label: "Offline Content & Cache",
                    sub: "Manage cached Explore catalog & saved media",
                    Icon: HardDrive,
                    action: onOpenOfflineContent,
                  },
                ]
              : []),
            ...(onOpenPermissions
              ? [
                  {
                    label: "Permissions & Scoped Access",
                    sub: "Android manifest disclosures & sound/network panels",
                    Icon: ShieldCheck,
                    action: onOpenPermissions,
                  },
                ]
              : []),
            ...(onOpenAppUpdate
              ? [
                  {
                    label: "App Updates & Diagnostics",
                    sub: "Installed version check, release notes & maintenance",
                    Icon: ArrowUpCircle,
                    action: onOpenAppUpdate,
                  },
                ]
              : []),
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

        <button
          type="button"
          onClick={onOpenDeleteAccount}
          className="mobile-card flex items-center justify-between gap-3 p-3.5 text-left"
          style={{
            borderColor: "rgba(244, 63, 94, 0.4)",
            background: "rgba(244, 63, 94, 0.08)",
          }}
        >
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-500/20 text-rose-300">
              <Trash2 size={17} />
            </div>
            <div>
              <div className="text-sm font-bold text-rose-200">
                Delete Account
              </div>
              <div className="text-[11px] text-rose-200/75">
                Export data or permanently remove profile
              </div>
            </div>
          </div>
          <ChevronRight size={17} className="shrink-0 text-rose-300" />
        </button>

        {isAuthenticated && (
          <MobileButton variant="secondary" fullWidth onClick={onSignOut}>
            <LogOut size={15} />
            <span>Sign Out of This Device</span>
          </MobileButton>
        )}

        <p
          className="pt-1 text-center text-[11px]"
          style={{ color: "var(--mobile-muted)" }}
        >
          Vignify Mobile v{installedVersion}
        </p>
      </div>
    </section>
  );
}

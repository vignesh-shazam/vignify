"use client";

import {
  Bookmark,
  Compass,
  House,
  Sparkles,
  UserRound,
} from "lucide-react";

export type MobileTab =
  | "home"
  | "explore"
  | "saved"
  | "profile"
  | "search"
  | "search_results"
  | "categories"
  | "trending"
  | "latest"
  | "notifications"
  | "wallpapers"
  | "wallpaper_categories"
  | "wallpaper_detail"
  | "wallpaper_fullscreen"
  | "wallpaper_download"
  | "wallpaper_apply"
  | "themes"
  | "theme_categories"
  | "theme_detail"
  | "theme_preview"
  | "theme_download"
  | "theme_apply"
  | "icons"
  | "icons_of_the_day"
  | "icon_detail"
  | "icon_preview"
  | "icon_download"
  | "icon_apply"
  | "ringtones"
  | "ringtone_categories"
  | "ringtone_detail"
  | "ringtone_player"
  | "ringtone_download"
  | "ringtone_set"
  | "widgets"
  | "widget_categories"
  | "widget_detail"
  | "widget_preview"
  | "widget_customize"
  | "widget_add"
  | "live_wallpapers"
  | "live_wallpaper_categories"
  | "live_wallpaper_detail"
  | "live_wallpaper_preview"
  | "live_wallpaper_download"
  | "live_wallpaper_apply"
  | "controls"
  | "control_categories"
  | "control_detail"
  | "control_preview"
  | "control_customize"
  | "control_apply"
  | "collections_hub"
  | "owned_items"
  | "my_uploads"
  | "my_purchases"
  | "downloaded_items"
  | "liked_items"
  | "saved_collections"
  | "creators"
  | "creator_profile"
  | "creator_uploads"
  | "creator_following"
  | "creator_followers"
  | "creator_reviews"
  | "become_creator"
  | "creator_dashboard"
  | "creator_upload_wizard"
  | "creator_upload_detail"
  | "creator_upload_preview"
  | "creator_content_manager"
  | "creator_performance"
  | "creator_earnings"
  | "creator_payout_account"
  | "creator_withdrawal"
  | "creator_transactions"
  | "ai_studio"
  | "ai_select_type"
  | "ai_wallpaper_gen"
  | "ai_theme_gen"
  | "ai_icon_gen"
  | "ai_widget_gen"
  | "ai_controls_gen"
  | "ai_ringtone_gen"
  | "ai_live_wallpaper_gen"
  | "ai_prompt_builder"
  | "ai_advanced_settings"
  | "ai_cost_preview"
  | "ai_progress"
  | "ai_results"
  | "ai_preview"
  | "ai_regenerate"
  | "ai_edit_studio"
  | "ai_save_collections"
  | "ai_publish_marketplace"
  | "ai_history"
  | "ai_credits_usage"
  | "edit_profile"
  | "change_avatar"
  | "account_settings"
  | "appearance_settings"
  | "notification_settings"
  | "privacy_settings"
  | "security_settings"
  | "change_password"
  | "connected_devices"
  | "delete_account"
  | "payment_methods"
  | "purchase_confirmation"
  | "payment_success"
  | "payment_failed"
  | "order_history"
  | "ai_credit_wallet"
  | "credit_transaction_history"
  | "community_feed"
  | "community_post_detail"
  | "community_create_post"
  | "community_comments"
  | "help_center"
  | "help_faqs"
  | "contact_support"
  | "report_content"
  | "community_feedback"
  | "system_downloads_manager"
  | "system_download_history"
  | "system_offline_content"
  | "system_connection_error"
  | "system_empty_states"
  | "system_maintenance"
  | "system_app_update"
  | "system_permissions"
  | "demo";

type MobileBottomNavProps = {
  activeTab: MobileTab;
  onTabChange: (tab: MobileTab) => void;
};

const leftTabs = [
  { id: "home", label: "Home", Icon: House },
  { id: "explore", label: "Explore", Icon: Compass },
] as const;

const rightTabs = [
  { id: "saved", label: "Collections", Icon: Bookmark },
  { id: "profile", label: "Profile", Icon: UserRound },
] as const;

const AI_STUDIO_SUB_TABS: readonly MobileTab[] = [
  "ai_studio",
  "ai_select_type",
  "ai_wallpaper_gen",
  "ai_theme_gen",
  "ai_icon_gen",
  "ai_widget_gen",
  "ai_controls_gen",
  "ai_ringtone_gen",
  "ai_live_wallpaper_gen",
  "ai_prompt_builder",
  "ai_advanced_settings",
  "ai_cost_preview",
  "ai_progress",
  "ai_results",
  "ai_preview",
  "ai_regenerate",
  "ai_edit_studio",
  "ai_save_collections",
  "ai_publish_marketplace",
  "ai_history",
  "ai_credits_usage",
];

const EXPLORE_SUB_TABS: readonly MobileTab[] = [
  "explore",
  "search",
  "search_results",
  "categories",
  "trending",
  "latest",
  "wallpapers",
  "wallpaper_categories",
  "wallpaper_detail",
  "wallpaper_fullscreen",
  "wallpaper_download",
  "wallpaper_apply",
  "themes",
  "theme_categories",
  "theme_detail",
  "theme_preview",
  "theme_download",
  "theme_apply",
  "icons",
  "icons_of_the_day",
  "icon_detail",
  "icon_preview",
  "icon_download",
  "icon_apply",
  "ringtones",
  "ringtone_categories",
  "ringtone_detail",
  "ringtone_player",
  "ringtone_download",
  "ringtone_set",
  "widgets",
  "widget_categories",
  "widget_detail",
  "widget_preview",
  "widget_customize",
  "widget_add",
  "live_wallpapers",
  "live_wallpaper_categories",
  "live_wallpaper_detail",
  "live_wallpaper_preview",
  "live_wallpaper_download",
  "live_wallpaper_apply",
  "controls",
  "control_categories",
  "control_detail",
  "control_preview",
  "control_customize",
  "control_apply",
  "creators",
  "creator_profile",
  "creator_uploads",
  "creator_following",
  "creator_followers",
  "creator_reviews",
  "community_feed",
  "community_post_detail",
  "community_create_post",
  "community_comments",
];

const SAVED_SUB_TABS: readonly MobileTab[] = [
  "saved",
  "collections_hub",
  "owned_items",
  "my_uploads",
  "my_purchases",
  "downloaded_items",
  "liked_items",
  "saved_collections",
  "system_downloads_manager",
  "system_download_history",
  "system_offline_content",
];

const PROFILE_SUB_TABS: readonly MobileTab[] = [
  "profile",
  "become_creator",
  "creator_dashboard",
  "creator_upload_wizard",
  "creator_upload_detail",
  "creator_upload_preview",
  "creator_content_manager",
  "creator_performance",
  "creator_earnings",
  "creator_payout_account",
  "creator_withdrawal",
  "creator_transactions",
  "edit_profile",
  "change_avatar",
  "account_settings",
  "appearance_settings",
  "notification_settings",
  "privacy_settings",
  "security_settings",
  "change_password",
  "connected_devices",
  "delete_account",
  "payment_methods",
  "purchase_confirmation",
  "payment_success",
  "payment_failed",
  "order_history",
  "ai_credit_wallet",
  "credit_transaction_history",
  "help_center",
  "help_faqs",
  "contact_support",
  "report_content",
  "community_feedback",
  "system_connection_error",
  "system_empty_states",
  "system_maintenance",
  "system_app_update",
  "system_permissions",
];

export default function MobileBottomNav({
  activeTab,
  onTabChange,
}: MobileBottomNavProps) {
  const aiActive = AI_STUDIO_SUB_TABS.includes(activeTab);

  function renderNavButton(tab: {
    id: "home" | "explore" | "saved" | "profile";
    label: string;
    Icon: typeof House;
  }) {
    const { id, label, Icon } = tab;
    const active =
      id === "explore"
        ? EXPLORE_SUB_TABS.includes(activeTab)
        : id === "saved"
          ? SAVED_SUB_TABS.includes(activeTab)
          : id === "profile"
            ? PROFILE_SUB_TABS.includes(activeTab)
            : activeTab === id;

    return (
      <button
        key={id}
        type="button"
        className={`mobile-nav-item${active ? " is-active" : ""}`}
        aria-current={active ? "page" : undefined}
        aria-label={label}
        onClick={() => onTabChange(id)}
      >
        <Icon size={20} strokeWidth={active ? 2.4 : 1.85} />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {leftTabs.map(renderNavButton)}

      <button
        type="button"
        className={`mobile-nav-ai-orb${aiActive ? " is-active" : ""}`}
        aria-current={aiActive ? "page" : undefined}
        aria-label="Open AI Studio"
        onClick={() => onTabChange("ai_studio")}
      >
        <Sparkles size={22} strokeWidth={2.2} />
      </button>

      {rightTabs.map(renderNavButton)}
    </nav>
  );
}
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  Check,
  CheckCircle2,
  Layers,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
  X,
} from "lucide-react";

import UploadContentFlow, {
  type UploadedContent,
} from "@/features/mobile/components/UploadContentFlow";
import MobileBottomNav, {
  type MobileTab,
} from "@/features/mobile/components/MobileBottomNav";
import type { MobileWallpaper } from "@/features/mobile/components/MobileWallpaperCard";
import {
  BASELINE_SYSTEM_NOTIFICATIONS,
  CURATED_DISCOVERY_ITEMS,
  applyNotificationReadState,
  computeUnreadNotificationCount,
  mergePaginatedDiscoveryItems,
  normalizeCategorySlug,
  type DiscoveryCategorySlug,
  type DiscoveryItem,
  type MobileNotificationItem,
} from "@/features/mobile/core/domain/discoveryModels";
import {
  addRecentSearch,
  getReadNotificationIds,
} from "@/features/mobile/core/services/discoveryStorage";
import {
  fetchMobileNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type DiscoveryNetworkStatus,
} from "@/features/mobile/core/services/mobileDiscoveryService";
import { HomeFeaturedScreen } from "@/features/mobile/modules/discovery/HomeFeaturedScreen";
import { ExploreScreen } from "@/features/mobile/modules/discovery/ExploreScreen";
import { UniversalSearchScreen } from "@/features/mobile/modules/discovery/UniversalSearchScreen";
import { SearchResultsScreen } from "@/features/mobile/modules/discovery/SearchResultsScreen";
import { CategoriesScreen } from "@/features/mobile/modules/discovery/CategoriesScreen";
import { DiscoveryFeedScreen } from "@/features/mobile/modules/discovery/DiscoveryFeedScreen";
import { NotificationsScreen } from "@/features/mobile/modules/discovery/NotificationsScreen";
import {
  computeAspectRatioLabel,
  inferOrientationFromResolution,
  type WallpaperDetailRecord,
} from "@/features/mobile/core/domain/wallpaperModels";
import { isLocallyDownloadedWallpaper } from "@/features/mobile/core/services/wallpaperStorage";
import { WallpapersListingScreen } from "@/features/mobile/modules/wallpapers/WallpapersListingScreen";
import { WallpaperCategoriesScreen } from "@/features/mobile/modules/wallpapers/WallpaperCategoriesScreen";
import { WallpaperDetailScreen } from "@/features/mobile/modules/wallpapers/WallpaperDetailScreen";
import { FullscreenWallpaperPreviewScreen } from "@/features/mobile/modules/wallpapers/FullscreenWallpaperPreviewScreen";
import { WallpaperDownloadScreen } from "@/features/mobile/modules/wallpapers/WallpaperDownloadScreen";
import { ApplyWallpaperScreen } from "@/features/mobile/modules/wallpapers/ApplyWallpaperScreen";
import {
  CURATED_THEME_CATALOG,
  type ThemeDetailRecord,
} from "@/features/mobile/core/domain/themeModels";
import { ThemesListingScreen } from "@/features/mobile/modules/themes/ThemesListingScreen";
import { ThemeCategoriesScreen } from "@/features/mobile/modules/themes/ThemeCategoriesScreen";
import { ThemeDetailScreen } from "@/features/mobile/modules/themes/ThemeDetailScreen";
import { ThemePreviewScreen } from "@/features/mobile/modules/themes/ThemePreviewScreen";
import { ThemeDownloadScreen } from "@/features/mobile/modules/themes/ThemeDownloadScreen";
import { ApplyThemeScreen } from "@/features/mobile/modules/themes/ApplyThemeScreen";
import {
  CURATED_ICON_PACKS,
  type IconPackDetailRecord,
} from "@/features/mobile/core/domain/iconPackModels";
import { IconsListingScreen } from "@/features/mobile/modules/icons/IconsListingScreen";
import { IconsOfTheDayScreen } from "@/features/mobile/modules/icons/IconsOfTheDayScreen";
import { IconPackDetailScreen } from "@/features/mobile/modules/icons/IconPackDetailScreen";
import { IconPackPreviewScreen } from "@/features/mobile/modules/icons/IconPackPreviewScreen";
import { IconPackDownloadScreen } from "@/features/mobile/modules/icons/IconPackDownloadScreen";
import { ApplyIconsScreen } from "@/features/mobile/modules/icons/ApplyIconsScreen";
import {
  CURATED_RINGTONES,
  type RingtoneDetailRecord,
} from "@/features/mobile/core/domain/ringtoneModels";
import { ringtoneAudioController } from "@/features/mobile/core/services/ringtoneAudioController";
import { RingtonesListingScreen } from "@/features/mobile/modules/ringtones/RingtonesListingScreen";
import { RingtoneCategoriesScreen } from "@/features/mobile/modules/ringtones/RingtoneCategoriesScreen";
import { RingtoneDetailScreen } from "@/features/mobile/modules/ringtones/RingtoneDetailScreen";
import { AudioPlayerScreen } from "@/features/mobile/modules/ringtones/AudioPlayerScreen";
import { RingtoneDownloadScreen } from "@/features/mobile/modules/ringtones/RingtoneDownloadScreen";
import { SetRingtoneScreen } from "@/features/mobile/modules/ringtones/SetRingtoneScreen";
import {
  createDefaultWidgetConfig,
  type WidgetCustomizationConfig,
  type WidgetDetailRecord,
} from "@/features/mobile/core/domain/widgetModels";
import { discoveryItemToWidgetRecord } from "@/features/mobile/core/services/mobileWidgetService";
import { getSavedWidgetConfigById } from "@/features/mobile/core/services/widgetStorage";
import { WidgetsListingScreen } from "@/features/mobile/modules/widgets/WidgetsListingScreen";
import { WidgetCategoriesScreen } from "@/features/mobile/modules/widgets/WidgetCategoriesScreen";
import { WidgetDetailScreen } from "@/features/mobile/modules/widgets/WidgetDetailScreen";
import { WidgetPreviewScreen } from "@/features/mobile/modules/widgets/WidgetPreviewScreen";
import { WidgetCustomizationScreen } from "@/features/mobile/modules/widgets/WidgetCustomizationScreen";
import { AddWidgetScreen } from "@/features/mobile/modules/widgets/AddWidgetScreen";
import type { LiveWallpaperDetailRecord } from "@/features/mobile/core/domain/liveWallpaperModels";
import { discoveryItemToLiveWallpaperRecord } from "@/features/mobile/core/services/mobileLiveWallpaperService";
import { LiveWallpapersListingScreen } from "@/features/mobile/modules/live-wallpapers/LiveWallpapersListingScreen";
import { LiveWallpaperCategoriesScreen } from "@/features/mobile/modules/live-wallpapers/LiveWallpaperCategoriesScreen";
import { LiveWallpaperDetailScreen } from "@/features/mobile/modules/live-wallpapers/LiveWallpaperDetailScreen";
import { LiveWallpaperPreviewScreen } from "@/features/mobile/modules/live-wallpapers/LiveWallpaperPreviewScreen";
import { LiveWallpaperDownloadScreen } from "@/features/mobile/modules/live-wallpapers/LiveWallpaperDownloadScreen";
import { ApplyLiveWallpaperScreen } from "@/features/mobile/modules/live-wallpapers/ApplyLiveWallpaperScreen";
import {
  createDefaultControlConfig,
  type ControlPackConfig,
  type ControlPackDetailRecord,
} from "@/features/mobile/core/domain/controlsModels";
import { discoveryItemToControlRecord } from "@/features/mobile/core/services/mobileControlsService";
import { getSavedControlConfigById } from "@/features/mobile/core/services/controlsStorage";
import { ControlsListingScreen } from "@/features/mobile/modules/controls/ControlsListingScreen";
import { ControlCategoriesScreen } from "@/features/mobile/modules/controls/ControlCategoriesScreen";
import { ControlPackDetailScreen } from "@/features/mobile/modules/controls/ControlPackDetailScreen";
import { ControlCenterPreviewScreen } from "@/features/mobile/modules/controls/ControlCenterPreviewScreen";
import { ControlCustomizationScreen } from "@/features/mobile/modules/controls/ControlCustomizationScreen";
import { ApplyControlsScreen } from "@/features/mobile/modules/controls/ApplyControlsScreen";
import type { UnifiedOwnedAsset } from "@/features/mobile/core/domain/collectionsModels";
import { MyCollectionsHubScreen } from "@/features/mobile/modules/collections/MyCollectionsHubScreen";
import { AllOwnedItemsScreen } from "@/features/mobile/modules/collections/AllOwnedItemsScreen";
import { MyUploadsScreen } from "@/features/mobile/modules/collections/MyUploadsScreen";
import { MyPurchasesScreen } from "@/features/mobile/modules/collections/MyPurchasesScreen";
import { DownloadedItemsScreen } from "@/features/mobile/modules/collections/DownloadedItemsScreen";
import { LikedItemsScreen } from "@/features/mobile/modules/collections/LikedItemsScreen";
import { SavedCollectionsScreen } from "@/features/mobile/modules/collections/SavedCollectionsScreen";
import {
  CURATED_CREATORS,
  type CreatorProfileRecord,
  type CreatorUploadAsset,
} from "@/features/mobile/core/domain/creatorModels";
import { clearCreatorLocalData } from "@/features/mobile/core/services/creatorStorage";
import { DiscoverCreatorsScreen } from "@/features/mobile/modules/creators/DiscoverCreatorsScreen";
import { CreatorProfileScreen } from "@/features/mobile/modules/creators/CreatorProfileScreen";
import { CreatorUploadsScreen } from "@/features/mobile/modules/creators/CreatorUploadsScreen";
import { FollowingCreatorsScreen } from "@/features/mobile/modules/creators/FollowingCreatorsScreen";
import { CreatorFollowersScreen } from "@/features/mobile/modules/creators/CreatorFollowersScreen";
import { CreatorReviewsScreen } from "@/features/mobile/modules/creators/CreatorReviewsScreen";
import type { CreatorSubmissionRecord } from "@/features/mobile/core/domain/creatorDashboardModels";
import { clearCreatorDashboardStorage } from "@/features/mobile/core/services/creatorDashboardStorage";
import { BecomeCreatorScreen } from "@/features/mobile/modules/creator-dashboard/BecomeCreatorScreen";
import { CreatorDashboardScreen } from "@/features/mobile/modules/creator-dashboard/CreatorDashboardScreen";
import { CreatorUploadWizardScreen } from "@/features/mobile/modules/creator-dashboard/CreatorUploadWizardScreen";
import { CreatorUploadDetailScreen } from "@/features/mobile/modules/creator-dashboard/CreatorUploadDetailScreen";
import { CreatorUploadPreviewScreen } from "@/features/mobile/modules/creator-dashboard/CreatorUploadPreviewScreen";
import { CreatorContentManagerScreen } from "@/features/mobile/modules/creator-dashboard/CreatorContentManagerScreen";
import { ContentPerformanceScreen } from "@/features/mobile/modules/creator-dashboard/ContentPerformanceScreen";
import { CreatorEarningsScreen } from "@/features/mobile/modules/creator-dashboard/CreatorEarningsScreen";
import { CreatorPayoutAccountScreen } from "@/features/mobile/modules/creator-dashboard/CreatorPayoutAccountScreen";
import { WithdrawalRequestScreen } from "@/features/mobile/modules/creator-dashboard/WithdrawalRequestScreen";
import { CreatorTransactionHistoryScreen } from "@/features/mobile/modules/creator-dashboard/CreatorTransactionHistoryScreen";
import {
  getAiTypeDescriptor,
  type AiCreationTypeId,
  type AiDraftRequest,
  type AiGeneratedVariant,
  type AiGenerationJob,
} from "@/features/mobile/core/domain/aiStudioModels";
import {
  clearAiStudioStorage,
  getSavedAiJobs,
} from "@/features/mobile/core/services/aiStudioStorage";
import { AiStudioDashboardScreen } from "@/features/mobile/modules/ai-studio/AiStudioDashboardScreen";
import { SelectAiCreationTypeScreen } from "@/features/mobile/modules/ai-studio/SelectAiCreationTypeScreen";
import { AiWallpaperGeneratorScreen } from "@/features/mobile/modules/ai-studio/AiWallpaperGeneratorScreen";
import { AiThemeGeneratorScreen } from "@/features/mobile/modules/ai-studio/AiThemeGeneratorScreen";
import { AiIconPackGeneratorScreen } from "@/features/mobile/modules/ai-studio/AiIconPackGeneratorScreen";
import { AiWidgetGeneratorScreen } from "@/features/mobile/modules/ai-studio/AiWidgetGeneratorScreen";
import { AiControlsGeneratorScreen } from "@/features/mobile/modules/ai-studio/AiControlsGeneratorScreen";
import { AiRingtoneGeneratorScreen } from "@/features/mobile/modules/ai-studio/AiRingtoneGeneratorScreen";
import { AiLiveWallpaperGeneratorScreen } from "@/features/mobile/modules/ai-studio/AiLiveWallpaperGeneratorScreen";
import { AiPromptBuilderScreen } from "@/features/mobile/modules/ai-studio/AiPromptBuilderScreen";
import { AiAdvancedSettingsScreen } from "@/features/mobile/modules/ai-studio/AiAdvancedSettingsScreen";
import { AiGenerationCostPreviewScreen } from "@/features/mobile/modules/ai-studio/AiGenerationCostPreviewScreen";
import { AiGenerationProgressScreen } from "@/features/mobile/modules/ai-studio/AiGenerationProgressScreen";
import { AiGenerationResultsScreen } from "@/features/mobile/modules/ai-studio/AiGenerationResultsScreen";
import { AiPreviewScreen } from "@/features/mobile/modules/ai-studio/AiPreviewScreen";
import { AiRegenerateScreen } from "@/features/mobile/modules/ai-studio/AiRegenerateScreen";
import { AiEditStudioScreen } from "@/features/mobile/modules/ai-studio/AiEditStudioScreen";
import { AiSaveToCollectionsScreen } from "@/features/mobile/modules/ai-studio/AiSaveToCollectionsScreen";
import { AiPublishToMarketplaceScreen } from "@/features/mobile/modules/ai-studio/AiPublishToMarketplaceScreen";
import { AiGenerationHistoryScreen } from "@/features/mobile/modules/ai-studio/AiGenerationHistoryScreen";
import { AiCreditsUsageScreen } from "@/features/mobile/modules/ai-studio/AiCreditsUsageScreen";
import type { UserProfileRecord } from "@/features/mobile/core/domain/profileSettingsModels";
import {
  applyAppearanceAttributesToDocument,
  clearProfileSettingsStorage,
  getSavedAppearancePreferences,
} from "@/features/mobile/core/services/profileSettingsStorage";
import { MyProfileScreen } from "@/features/mobile/modules/profile-settings/MyProfileScreen";
import { EditProfileScreen } from "@/features/mobile/modules/profile-settings/EditProfileScreen";
import { ChangeAvatarScreen } from "@/features/mobile/modules/profile-settings/ChangeAvatarScreen";
import { AccountSettingsScreen } from "@/features/mobile/modules/profile-settings/AccountSettingsScreen";
import { AppearanceSettingsScreen } from "@/features/mobile/modules/profile-settings/AppearanceSettingsScreen";
import { NotificationSettingsScreen } from "@/features/mobile/modules/profile-settings/NotificationSettingsScreen";
import { PrivacySettingsScreen } from "@/features/mobile/modules/profile-settings/PrivacySettingsScreen";
import { SecuritySettingsScreen } from "@/features/mobile/modules/profile-settings/SecuritySettingsScreen";
import { ChangePasswordScreen } from "@/features/mobile/modules/profile-settings/ChangePasswordScreen";
import { ConnectedDevicesScreen } from "@/features/mobile/modules/profile-settings/ConnectedDevicesScreen";
import { DeleteAccountScreen } from "@/features/mobile/modules/profile-settings/DeleteAccountScreen";
import {
  clearLocalPurchaseTransactions,
  hasPaidLocalPurchase,
} from "@/features/mobile/core/services/collectionsStorage";
import type {
  AiCreditPackDefinition,
  AssetCheckoutTarget,
  CheckoutTargetDescriptor,
  PaymentOrderRecord,
  SavedPaymentMethodRecord,
} from "@/features/mobile/core/domain/paymentsCreditsModels";
import { clearPaymentsCreditsStorage } from "@/features/mobile/core/services/paymentsCreditsStorage";
import { getDefaultPaymentMethod } from "@/features/mobile/core/services/mobilePaymentsCreditsService";
import { PaymentMethodsScreen } from "@/features/mobile/modules/payments-credits/PaymentMethodsScreen";
import { PurchaseConfirmationScreen } from "@/features/mobile/modules/payments-credits/PurchaseConfirmationScreen";
import { PaymentSuccessScreen } from "@/features/mobile/modules/payments-credits/PaymentSuccessScreen";
import { PaymentFailedScreen } from "@/features/mobile/modules/payments-credits/PaymentFailedScreen";
import { OrderHistoryScreen } from "@/features/mobile/modules/payments-credits/OrderHistoryScreen";
import { AiCreditWalletScreen } from "@/features/mobile/modules/payments-credits/AiCreditWalletScreen";
import { CreditTransactionHistoryScreen } from "@/features/mobile/modules/payments-credits/CreditTransactionHistoryScreen";
import type {
  CommunityPostRecord,
  HelpFaqCategory,
  ReportTargetType,
} from "@/features/mobile/core/domain/communitySupportModels";
import { clearCommunitySupportStorage } from "@/features/mobile/core/services/communitySupportStorage";
import { CommunityFeedScreen } from "@/features/mobile/modules/community-support/CommunityFeedScreen";
import { CommunityPostDetailScreen } from "@/features/mobile/modules/community-support/CommunityPostDetailScreen";
import { CreatePostScreen } from "@/features/mobile/modules/community-support/CreatePostScreen";
import { CommentsScreen } from "@/features/mobile/modules/community-support/CommentsScreen";
import { HelpCenterScreen } from "@/features/mobile/modules/community-support/HelpCenterScreen";
import { FaqsScreen } from "@/features/mobile/modules/community-support/FaqsScreen";
import { ContactSupportScreen } from "@/features/mobile/modules/community-support/ContactSupportScreen";
import { ReportContentScreen } from "@/features/mobile/modules/community-support/ReportContentScreen";
import { FeedbackScreen } from "@/features/mobile/modules/community-support/FeedbackScreen";
import { clearSystemUtilityStorage } from "@/features/mobile/core/services/systemUtilityStorage";
import { DownloadsManagerScreen } from "@/features/mobile/modules/system-utility/DownloadsManagerScreen";
import { SystemDownloadHistoryScreen } from "@/features/mobile/modules/system-utility/SystemDownloadHistoryScreen";
import { OfflineContentScreen } from "@/features/mobile/modules/system-utility/OfflineContentScreen";
import { InternetConnectionErrorScreen } from "@/features/mobile/modules/system-utility/InternetConnectionErrorScreen";
import { SystemEmptyStatesScreen } from "@/features/mobile/modules/system-utility/SystemEmptyStatesScreen";
import { MaintenanceScreen } from "@/features/mobile/modules/system-utility/MaintenanceScreen";
import { AppUpdateScreen } from "@/features/mobile/modules/system-utility/AppUpdateScreen";
import { PermissionRequestsScreen } from "@/features/mobile/modules/system-utility/PermissionRequestsScreen";
import VignifyLogo from "@/features/mobile/components/VignifyLogo";
import {
  clearOnboardingVersion,
  getPendingVerifyEmail,
  saveOnboardingVersion,
  setGuestModeSaved,
  setPendingVerifyEmail,
} from "@/features/mobile/core/services/mobileStorage";
import { getInstalledAppVersion } from "@/features/mobile/core/services/appVersionService";
import {
  applyAuthDeepLink,
  signOutSafely,
} from "@/features/mobile/core/services/mobileAuthService";
import {
  resolvePostSplashRoute,
  type MobileAuthView,
  type MobileEntryStage,
  type ProtectedMobileAction,
} from "@/features/mobile/core/domain/startupRouting";
import { useMobileTheme, type MobileTheme } from "@/features/mobile/components/MobileThemeProvider";
import SplashScreen, {
  type SplashResolutionPayload,
} from "@/features/mobile/modules/onboarding/SplashScreen";
import WelcomeScreen from "@/features/mobile/modules/onboarding/WelcomeScreen";
import OnboardingFlow from "@/features/mobile/modules/onboarding/OnboardingFlow";
import MobileAuth from "@/features/mobile/modules/auth/MobileAuth";
import EmailVerificationScreen from "@/features/mobile/modules/auth/EmailVerificationScreen";
import MobilePasswordRecovery from "@/features/mobile/modules/auth/MobilePasswordRecovery";
import PasswordResetSuccessScreen from "@/features/mobile/modules/auth/PasswordResetSuccessScreen";
import { GlassyThemeDemo } from "@/features/mobile/screens/GlassyThemeDemo";
import { createMobileSupabaseClient } from "@/lib/supabase";
import {
  fetchMobileWallpapers,
  fetchUserFavoriteIds,
  recordWallpaperView,
  toggleFavoriteWallpaper,
  type LiveWallpaper,
} from "@/lib/wallpapers";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { parseTheme, type VignitiThemeV1 } from "@/features/mobile/themes/types";
import { applyTheme, removeCustomTheme, restoreCustomTheme, getSavedCustomThemeId } from "@/features/mobile/themes/engine";
import ThemeCard from "@/features/mobile/themes/ThemeCard";
import "@/features/mobile/themes/ThemeCard.css";

const themes: {
  id: MobileTheme;
  label: string;
  Icon: typeof Moon;
}[] = [
  { id: "dark", label: "Dark theme", Icon: Moon },
  { id: "light", label: "Light theme", Icon: Sun },
  { id: "glass", label: "Glass theme", Icon: Layers },
];

export default function MobileApp() {
  const { theme, setTheme } = useMobileTheme();
  const [entryStage, setEntryStage] = useState<MobileEntryStage>("splash");
  const [authView, setAuthView] = useState<MobileAuthView>("login");
  const [guestMode, setGuestMode] = useState(false);
  const [installedVersion, setInstalledVersion] = useState("1.0.0");
  const [pendingAction, setPendingAction] =
    useState<ProtectedMobileAction>(null);
  const [pendingVerifyEmail, setPendingVerifyEmailState] = useState(() =>
    getPendingVerifyEmail(),
  );
  const [authStatusBanner, setAuthStatusBanner] = useState<string | null>(null);
  const [recoveryLinkError, setRecoveryLinkError] = useState<string | null>(
    null,
  );
  const [welcomeBanner, setWelcomeBanner] = useState<string | null>(null);

  const mainRef = useRef<HTMLElement>(null);

  const [uploadFlowOpen, setUploadFlowOpen] = useState(false);
  const [lastUploadedContent, setLastUploadedContent] =
    useState<UploadedContent | null>(null);
  const [library, setLibrary] = useState<UploadedContent[]>(() => {
    // Restore library from localStorage on mount
    try {
      const saved = window.localStorage.getItem("vigniti-library");
      return saved ? (JSON.parse(saved) as UploadedContent[]) : [];
    } catch {
      return [];
    }
  });

  // Parsed theme objects keyed by upload id
  const [parsedThemes, setParsedThemes] = useState<
    Record<string, VignitiThemeV1 | null>
  >(() => {
    const initial: Record<string, VignitiThemeV1 | null> = {};
    library.forEach((item) => {
      if (item.category === "Theme") {
        initial[item.id] = null;
      }
    });
    return initial;
  });
  const [activeCustomThemeId, setActiveCustomThemeId] = useState<string | null>(
    () => getSavedCustomThemeId()
  );

  const [session, setSession] = useState<Session | null>(null);
  const [authConfigurationError, setAuthConfigurationError] = useState("");

  const [activeTab, setActiveTab] = useState<MobileTab>("home");
  const [selectedWallpaperId, setSelectedWallpaperId] = useState<string | null>(
    null,
  );
  const [selectedWallpaperItem, setSelectedWallpaperItem] =
    useState<DiscoveryItem | null>(null);
  const [activeWallpaperDetail, setActiveWallpaperDetail] =
    useState<WallpaperDetailRecord | null>(null);
  const [wallpaperStyleFilter, setWallpaperStyleFilter] =
    useState<string>("All");
  const [downloadScreenTab, setDownloadScreenTab] = useState<
    "current" | "history"
  >("current");
  const [selectedThemeId, setSelectedThemeId] = useState<string | null>(null);
  const [selectedThemeRecord, setSelectedThemeRecord] =
    useState<ThemeDetailRecord | null>(null);
  const [themePlatformFilter, setThemePlatformFilter] =
    useState<string>("All");
  const [themeDownloadTab, setThemeDownloadTab] = useState<
    "current" | "history"
  >("current");
  const [selectedIconPackId, setSelectedIconPackId] = useState<string | null>(
    null,
  );
  const [selectedIconPackRecord, setSelectedIconPackRecord] =
    useState<IconPackDetailRecord | null>(null);
  const [iconStyleFilter, setIconStyleFilter] = useState<string>("All");
  const [iconDownloadTab, setIconDownloadTab] = useState<
    "current" | "history"
  >("current");
  const [selectedRingtoneId, setSelectedRingtoneId] = useState<string | null>(
    null,
  );
  const [selectedRingtoneRecord, setSelectedRingtoneRecord] =
    useState<RingtoneDetailRecord | null>(null);
  const [ringtoneCategoryFilter, setRingtoneCategoryFilter] =
    useState<string>("All");
  const [ringtoneDownloadTab, setRingtoneDownloadTab] = useState<
    "current" | "history"
  >("current");
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);
  const [selectedWidgetRecord, setSelectedWidgetRecord] =
    useState<WidgetDetailRecord | null>(null);
  const [selectedWidgetConfig, setSelectedWidgetConfig] =
    useState<WidgetCustomizationConfig | null>(null);
  const [widgetCategoryFilter, setWidgetCategoryFilter] =
    useState<string>("All");
  const [selectedLiveWallpaperId, setSelectedLiveWallpaperId] = useState<
    string | null
  >(null);
  const [selectedLiveWallpaperRecord, setSelectedLiveWallpaperRecord] =
    useState<LiveWallpaperDetailRecord | null>(null);
  const [liveWallpaperCategoryFilter, setLiveWallpaperCategoryFilter] =
    useState<string>("All");
  const [liveWallpaperDownloadTab, setLiveWallpaperDownloadTab] = useState<
    "current" | "history"
  >("current");
  const [selectedControlPackId, setSelectedControlPackId] = useState<
    string | null
  >(null);
  const [selectedControlPackRecord, setSelectedControlPackRecord] =
    useState<ControlPackDetailRecord | null>(null);
  const [selectedControlPackConfig, setSelectedControlPackConfig] =
    useState<ControlPackConfig | null>(null);
  const [controlCategoryFilter, setControlCategoryFilter] =
    useState<string>("All");
  const [selectedCreatorRecord, setSelectedCreatorRecord] =
    useState<CreatorProfileRecord | null>(null);
  const [selectedDashboardSubmission, setSelectedDashboardSubmission] =
    useState<CreatorSubmissionRecord | null>(null);
  const [aiDraftRequest, setAiDraftRequest] =
    useState<AiDraftRequest | null>(null);
  const [activeAiJob, setActiveAiJob] = useState<AiGenerationJob | null>(null);
  const [activeAiVariant, setActiveAiVariant] =
    useState<AiGeneratedVariant | null>(null);
  const [loadedUserProfile, setLoadedUserProfile] =
    useState<UserProfileRecord | null>(null);
  const [checkoutTarget, setCheckoutTarget] =
    useState<CheckoutTargetDescriptor | null>(null);
  const [activePaymentOrder, setActivePaymentOrder] =
    useState<PaymentOrderRecord | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<SavedPaymentMethodRecord | null>(null);
  const [paymentMethodReturnCheckout, setPaymentMethodReturnCheckout] =
    useState(false);
  const [selectedCommunityPost, setSelectedCommunityPost] =
    useState<CommunityPostRecord | null>(null);
  const [faqInitialCategory, setFaqInitialCategory] =
    useState<HelpFaqCategory>("All");
  const [faqInitialQuery, setFaqInitialQuery] = useState("");
  const [supportPrefillOrderId, setSupportPrefillOrderId] = useState<
    string | null
  >(null);
  const [reportTarget, setReportTarget] = useState<{
    targetType: ReportTargetType;
    targetId: string;
    targetTitle: string;
  } | null>(null);

  useEffect(() => {
    applyAppearanceAttributesToDocument(getSavedAppearancePreferences());
  }, []);
  const [selectedCreatorHandle, setSelectedCreatorHandle] =
    useState<string>("@wildlooks");
  const [selectedCreatorUploads, setSelectedCreatorUploads] = useState<
    CreatorUploadAsset[]
  >([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [liveWallpapers, setLiveWallpapers] = useState<LiveWallpaper[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const cached = window.localStorage.getItem("vignify-saved-wallpapers");
      return cached ? (JSON.parse(cached) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [libraryFilter, setLibraryFilter] = useState<
    "All" | "Wallpaper" | "Theme" | "Icons" | "Ringtone"
  >("All");
  const [exploreCategory, setExploreCategory] =
    useState<DiscoveryCategorySlug>("all");
  const [exploreQuery, setExploreQuery] = useState("");
  const [searchCategory, setSearchCategory] =
    useState<DiscoveryCategorySlug>("all");
  const tabHistoryRef = useRef<MobileTab[]>([]);
  const activeTabRef = useRef<MobileTab>("home");
  const backActionRef = useRef<() => void>(() => {});
  const [menuOpen, setMenuOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<MobileNotificationItem[]>(
    () =>
      applyNotificationReadState(
        BASELINE_SYSTEM_NOTIFICATIONS.map((item) => ({
          ...item,
          isRead: false,
        })),
        getReadNotificationIds(),
      ),
  );
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsRefreshing, setNotificationsRefreshing] = useState(false);
  const [notificationsNetworkStatus, setNotificationsNetworkStatus] =
    useState<DiscoveryNetworkStatus>("ok");
  const [notificationsError, setNotificationsError] = useState<string | null>(
    null,
  );
  const [notificationsFromCache, setNotificationsFromCache] = useState(false);

  // Restore a custom theme from localStorage on mount, and parse any
  // theme JSON files already in the library.
  useEffect(() => {
    // Restore custom theme if one was applied last session
    if (mainRef.current) {
      const restored = restoreCustomTheme(mainRef.current);
      if (restored) {
        setActiveCustomThemeId(restored.id);
        setParsedThemes((prev) => ({ ...prev, [restored.id]: restored.theme }));
      }
    }
  }, []);

  // Listen for live auth changes and Capacitor deep links (recovery / verification).
  useEffect(() => {
    let cancelled = false;
    let supabase: SupabaseClient | null = null;
    let authSubscription:
      | ReturnType<
          SupabaseClient["auth"]["onAuthStateChange"]
        >["data"]["subscription"]
      | null = null;
    let appUrlListener: { remove: () => Promise<void> } | null = null;
    let backButtonListener: { remove: () => Promise<void> } | null = null;

    try {
      supabase = createMobileSupabaseClient();
      const { data: authListener } = supabase.auth.onAuthStateChange(
        (event, nextSession) => {
          if (cancelled) return;
          setSession(nextSession);

          if (event === "PASSWORD_RECOVERY") {
            setRecoveryLinkError(null);
            setEntryStage("auth");
            setAuthView("reset");
          } else if (event === "SIGNED_IN" && nextSession) {
            setGuestMode(false);
            setGuestModeSaved(false);
            setPendingVerifyEmail("");
            setPendingVerifyEmailState("");
            setEntryStage((curr) =>
              curr === "auth" || curr === "welcome" ? "app" : curr,
            );
          }
        },
      );
      authSubscription = authListener.subscription;
    } catch {
      // Missing Supabase env is surfaced via splash initialization.
    }

    async function bindDeepLinks() {
      try {
        const { App } = await import("@capacitor/app");
        appUrlListener = await App.addListener("appUrlOpen", async ({ url }) => {
          const applied = await applyAuthDeepLink(url);
          if (cancelled) return;

          if (applied.kind === "recovery") {
            setRecoveryLinkError(applied.errorMessage);
            setEntryStage("auth");
            setAuthView("reset");
          } else if (
            applied.kind === "signup_verify" ||
            applied.kind === "pkce_code"
          ) {
            if (applied.errorMessage) {
              setAuthStatusBanner(null);
              setWelcomeBanner(applied.errorMessage);
              setEntryStage("welcome");
            } else {
              const latest = supabase
                ? (await supabase.auth.getSession()).data.session
                : null;
              setSession(latest);
              setGuestMode(false);
              setGuestModeSaved(false);
              setPendingVerifyEmail("");
              setPendingVerifyEmailState("");
              if (latest) {
                setEntryStage("app");
              } else {
                setAuthStatusBanner(
                  "Email confirmed! Sign in with your credentials to continue.",
                );
                setEntryStage("auth");
                setAuthView("login");
              }
            }
          } else if (applied.kind === "error" && applied.errorMessage) {
            setRecoveryLinkError(applied.errorMessage);
            setEntryStage("auth");
            setAuthView("reset");
          }
        });

        backButtonListener = await App.addListener("backButton", () => {
          if (cancelled) return;
          backActionRef.current();
        });
      } catch {
        // Native app plugin unavailable on browser preview.
      }
    }

    void bindDeepLinks();

    return () => {
      cancelled = true;
      authSubscription?.unsubscribe();
      if (appUrlListener) {
        void appUrlListener.remove();
      }
      if (backButtonListener) {
        void backButtonListener.remove();
      }
    };
  }, []);

  const handleSplashResolved = useCallback(
    (payload: SplashResolutionPayload) => {
      setInstalledVersion(payload.installedVersion);
      setSession(payload.session);
      setGuestMode(payload.decision.guestMode);
      setAuthView(payload.decision.authView);
      setAuthConfigurationError(payload.authConfigError ?? "");
      setRecoveryLinkError(payload.deepLinkError);
      setEntryStage(payload.decision.stage);
    },
    [],
  );

  const handleOnboardingFinished = useCallback(
    async (destination: "welcome" | "guest") => {
      const version = installedVersion || (await getInstalledAppVersion());
      saveOnboardingVersion(version);

      if (destination === "guest") {
        setGuestMode(true);
        setGuestModeSaved(true);
        setEntryStage("app");
      } else {
        setGuestMode(false);
        setGuestModeSaved(false);
        setEntryStage("welcome");
      }
    },
    [installedVersion],
  );

  function enterGuestBrowse() {
    setGuestMode(true);
    setGuestModeSaved(true);
    setPendingAction(null);
    setWelcomeBanner(null);
    setEntryStage("app");
  }

  function promptSignIn(
    nextView: MobileAuthView = "login",
    action: ProtectedMobileAction = null,
  ) {
    setPendingAction(action);
    setAuthStatusBanner(null);
    setRecoveryLinkError(null);
    setAuthView(nextView);
    setEntryStage("auth");
  }

  function handleRequireCreatorAuth(message: string) {
    promptSignIn("login", null);
    setAuthStatusBanner(message);
  }

  function handleAuthenticated(nextSession: Session | null) {
    setSession(nextSession);
    setGuestMode(false);
    setGuestModeSaved(false);
    setAuthConfigurationError("");
    setAuthStatusBanner(null);
    setPendingVerifyEmail("");
    setPendingVerifyEmailState("");
    setEntryStage("app");

    if (pendingAction === "upload") {
      setUploadFlowOpen(true);
    } else if (pendingAction === "favorites") {
      setActiveTab("saved");
    } else if (pendingAction === "profile") {
      setActiveTab("profile");
    } else if (pendingAction === "creator_dashboard") {
      activeTabRef.current = "creator_dashboard";
      setActiveTab("creator_dashboard");
    } else if (pendingAction === "purchase") {
      openSubScreen("purchase_confirmation");
    }
    setPendingAction(null);
  }

  function chooseTheme(nextTheme: MobileTheme) {
    setTheme(nextTheme);
    setThemeMenuOpen(false);
  }

  const selectTab = useCallback((tab: MobileTab) => {
    setUploadFlowOpen(false);
    setLastUploadedContent(null); // always clear success screen when changing tab
    tabHistoryRef.current = [];
    activeTabRef.current = tab;
    setActiveTab(tab);
    setMenuOpen(false);
    setThemeMenuOpen(false);
  }, []);

  const openSubScreen = useCallback((nextTab: MobileTab) => {
    setUploadFlowOpen(false);
    setLastUploadedContent(null);
    setMenuOpen(false);
    setThemeMenuOpen(false);
    const currentTab = activeTabRef.current;
    if (currentTab !== nextTab) {
      tabHistoryRef.current = [...tabHistoryRef.current.slice(-8), currentTab];
    }
    activeTabRef.current = nextTab;
    setActiveTab(nextTab);
  }, []);

  const goBackScreen = useCallback(() => {
    setMenuOpen(false);
    setThemeMenuOpen(false);
    const history = tabHistoryRef.current;
    if (history.length > 0) {
      const nextHistory = history.slice(0, -1);
      const previousTab = history[history.length - 1];
      tabHistoryRef.current = nextHistory;
      activeTabRef.current = previousTab;
      setActiveTab(previousTab);
      return;
    }
    const fallbackTab: MobileTab =
      activeTabRef.current === "search_results" ? "search" : "home";
    activeTabRef.current = fallbackTab;
    setActiveTab(fallbackTab);
  }, []);

  function normalizeWallpaperForDetail(
    wallpaper: MobileWallpaper | DiscoveryItem,
  ): DiscoveryItem {
    if ("creatorHandle" in wallpaper && "categorySlug" in wallpaper) {
      return wallpaper;
    }
    const live = wallpaper as LiveWallpaper;
    return {
      id: wallpaper.id,
      title: wallpaper.title,
      category: wallpaper.category,
      categorySlug: normalizeCategorySlug(wallpaper.category),
      style: wallpaper.category,
      imageUrl: wallpaper.imageUrl,
      rating: wallpaper.rating,
      description: live.description,
      resolution: live.resolution,
      creatorHandle: "@vignifycreator",
      downloadsCount: live.downloadsCount ?? 0,
      viewsCount: live.viewsCount ?? 0,
      likesCount: live.likesCount ?? 0,
      isFree: true,
      priceInr: 0,
      createdAt: live.createdAt ?? "2026-12-01T00:00:00.000Z",
      isLive: Boolean(live.isLive),
    };
  }

  function toDetailRecordFallback(item: DiscoveryItem): WallpaperDetailRecord {
    return {
      ...item,
      fileSizeBytes: null,
      mimeType: "image/jpeg",
      aspectRatioLabel: computeAspectRatioLabel(item.resolution),
      orientation: inferOrientationFromResolution(item.resolution),
      tags: Array.from(
        new Set([
          item.style || "4K",
          item.isFree ? "Free" : "Premium",
          "Android",
        ]),
      ),
      licenseName: item.isFree
        ? "Standard Personal License"
        : "Premium Creator License",
      licenseSummary: item.isFree
        ? "Allowed for personal home and lock screens."
        : "Licensed for personal device use after unlock.",
      isOwned:
        isLocallyDownloadedWallpaper(item.id) || hasPaidLocalPurchase(item.id),
    };
  }

  function discoveryItemToThemeRecord(
    item: DiscoveryItem | ThemeDetailRecord,
  ): ThemeDetailRecord {
    if ("version" in item && "paletteColors" in item) {
      return item;
    }
    const curatedMatch = CURATED_THEME_CATALOG.find((t) => t.id === item.id);
    if (curatedMatch) return curatedMatch;
    return {
      ...item,
      version: "v1.0.0",
      minAndroidVersion: item.resolution || "Android 13+",
      supportedLaunchers: ["HyperOS", "Android / AOSP", "Nova Launcher"],
      supportedBrands: ["xiaomi", "samsung", "pixel", "oneplus"],
      paletteColors: ["#07081a", "#191c3d", "#9333ea", "#22d3ee"],
      packageSizeBytes: 16400000,
      sha256Digest: `sha256:${item.id.slice(0, 8)}...verified`,
      includedAssets: [
        {
          kind: "System Palette",
          label: "Theme Manifest",
          detail: "Creator style & accent tokens",
        },
        {
          kind: "Wallpaper Pack",
          label: "Companion Backdrop",
          detail: item.resolution || "4K High-Res",
        },
      ],
      screenshots: [{ id: "main", label: "Preview", imageUrl: item.imageUrl }],
      isOwned: hasPaidLocalPurchase(item.id),
      licenseName: item.isFree
        ? "Standard Personal Theme License"
        : "Premium Creator Theme License",
      licenseSummary: item.isFree
        ? "Allowed for personal Android customization."
        : "Unlock via Vignify Payments & Credits checkout.",
    };
  }

  function handleSelectTheme(themeItem: ThemeDetailRecord | DiscoveryItem) {
    const record = discoveryItemToThemeRecord(themeItem);
    setSelectedThemeId(record.id);
    setSelectedThemeRecord(record);
    setUploadFlowOpen(false);
    setLastUploadedContent(null);
    openSubScreen("theme_detail");
  }

  function discoveryItemToIconPackRecord(
    item: DiscoveryItem | IconPackDetailRecord,
  ): IconPackDetailRecord {
    if ("iconCount" in item && "supportedLaunchers" in item) {
      return item;
    }
    const curatedMatch = CURATED_ICON_PACKS.find((p) => p.id === item.id);
    if (curatedMatch) return curatedMatch;
    return {
      ...item,
      iconStyle: "Minimal",
      shape: "squircle",
      iconCount: 1850,
      version: "v1.0.0",
      packageSizeBytes: 19500000,
      sha256Digest: `sha256:${item.id.slice(0, 8)}...verified`,
      supportedLaunchers: ["Nova Launcher", "Lawnchair", "Smart Launcher"],
      adaptiveMaskingSupported: true,
      missingIconTurnaround: "Adaptive shape mask active",
      accentColors: ["#090b1d", "#22d3ee", "#8b5cf6", "#ec4899"],
      manifestSections: [
        {
          kind: "Glyphs",
          label: "1,850+ Vector Icons",
          detail: item.resolution || "XXHDPI",
        },
        {
          kind: "Masking",
          label: "Adaptive Shape Shader",
          detail: "Auto-wraps unthemed icons",
        },
      ],
      sampleApps: CURATED_ICON_PACKS[0].sampleApps,
      isOwned: hasPaidLocalPurchase(item.id),
      licenseName: item.isFree
        ? "Standard Personal Icon License"
        : "Premium Creator Icon License",
      licenseSummary: item.isFree
        ? "Free personal usage for Android launchers."
        : "Unlock via Vignify Payments & Credits checkout.",
    };
  }

  function handleSelectIconPack(
    packItem: IconPackDetailRecord | DiscoveryItem,
  ) {
    const record = discoveryItemToIconPackRecord(packItem);
    setSelectedIconPackId(record.id);
    setSelectedIconPackRecord(record);
    setUploadFlowOpen(false);
    setLastUploadedContent(null);
    openSubScreen("icon_detail");
  }

  function discoveryItemToRingtoneRecord(
    item: DiscoveryItem | RingtoneDetailRecord,
  ): RingtoneDetailRecord {
    if ("durationSeconds" in item && "synthPreset" in item) {
      return item;
    }
    const curatedMatch = CURATED_RINGTONES.find((r) => r.id === item.id);
    if (curatedMatch) return curatedMatch;
    return {
      ...item,
      ringtoneCategory: "BGM",
      mood: "Energetic",
      durationSeconds: 30,
      formatLabel: "WAV PCM",
      bitrateKbps: 320,
      sampleRateHz: 44100,
      fileSizeBytes: 1323044,
      synthPreset: CURATED_RINGTONES[0].synthPreset,
      waveformPeaks: CURATED_RINGTONES[0].waveformPeaks,
      isOwned: hasPaidLocalPurchase(item.id),
      licenseName: item.isFree
        ? "Standard Personal Ringtone License"
        : "Premium Creator Audio License",
      licenseSummary: item.isFree
        ? "Free personal usage for Android ringtones, notifications, and alarms."
        : "Unlock via Vignify Payments & Credits checkout.",
    };
  }

  function handleSelectRingtone(
    ringtoneItem: RingtoneDetailRecord | DiscoveryItem,
  ) {
    const record = discoveryItemToRingtoneRecord(ringtoneItem);
    setSelectedRingtoneId(record.id);
    setSelectedRingtoneRecord(record);
    setUploadFlowOpen(false);
    setLastUploadedContent(null);
    openSubScreen("ringtone_detail");
  }

  function handleSelectWidget(widgetItem: WidgetDetailRecord | DiscoveryItem) {
    const record = discoveryItemToWidgetRecord(widgetItem);
    const savedCfg =
      getSavedWidgetConfigById(record.id) ?? createDefaultWidgetConfig(record);
    setSelectedWidgetId(record.id);
    setSelectedWidgetRecord(record);
    setSelectedWidgetConfig(savedCfg);
    setUploadFlowOpen(false);
    setLastUploadedContent(null);
    openSubScreen("widget_detail");
  }

  function handleSelectLiveWallpaper(
    liveItem: LiveWallpaperDetailRecord | DiscoveryItem,
  ) {
    const record = discoveryItemToLiveWallpaperRecord(liveItem);
    setSelectedLiveWallpaperId(record.id);
    setSelectedLiveWallpaperRecord(record);
    setUploadFlowOpen(false);
    setLastUploadedContent(null);
    openSubScreen("live_wallpaper_detail");
  }

  function handleSelectControlPack(
    controlItem: ControlPackDetailRecord | DiscoveryItem,
  ) {
    const record = discoveryItemToControlRecord(controlItem);
    const savedCfg =
      getSavedControlConfigById(record.id) ?? createDefaultControlConfig(record);
    setSelectedControlPackId(record.id);
    setSelectedControlPackRecord(record);
    setSelectedControlPackConfig(savedCfg);
    setUploadFlowOpen(false);
    setLastUploadedContent(null);
    openSubScreen("control_detail");
  }

  function handleSelectWallpaper(wallpaper: MobileWallpaper | DiscoveryItem) {
    const normalized = normalizeWallpaperForDetail(wallpaper);
    if (
      normalized.categorySlug === "themes" ||
      normalized.category.toLowerCase() === "themes"
    ) {
      handleSelectTheme(normalized);
      return;
    }
    if (
      normalized.categorySlug === "icon-packs" ||
      normalized.category.toLowerCase() === "icons"
    ) {
      handleSelectIconPack(normalized);
      return;
    }
    if (
      normalized.categorySlug === "ringtones" ||
      normalized.category.toLowerCase() === "ringtones"
    ) {
      handleSelectRingtone(normalized);
      return;
    }
    if (
      normalized.categorySlug === "widgets" ||
      normalized.category.toLowerCase() === "widgets"
    ) {
      handleSelectWidget(normalized);
      return;
    }
    if (
      normalized.categorySlug === "live-wallpapers" ||
      normalized.category.toLowerCase() === "live wallpapers"
    ) {
      handleSelectLiveWallpaper(normalized);
      return;
    }
    if (
      normalized.categorySlug === "controls" ||
      normalized.category.toLowerCase() === "controls"
    ) {
      handleSelectControlPack(normalized);
      return;
    }
    setSelectedWallpaperId(normalized.id);
    setSelectedWallpaperItem(normalized);
    setActiveWallpaperDetail(toDetailRecordFallback(normalized));
    setUploadFlowOpen(false);
    setLastUploadedContent(null);
    openSubScreen("wallpaper_detail");
    void recordWallpaperView(wallpaper.id);
  }

  function handleSelectOwnedAsset(asset: UnifiedOwnedAsset) {
    if (asset.discoveryItem) {
      handleSelectWallpaper(asset.discoveryItem);
      return;
    }
    const categorySlug =
      asset.categorySlug === "themes" ||
      asset.categorySlug === "icon-packs" ||
      asset.categorySlug === "ringtones" ||
      asset.categorySlug === "widgets" ||
      asset.categorySlug === "live-wallpapers" ||
      asset.categorySlug === "controls"
        ? asset.categorySlug
        : "wallpapers";
    handleSelectWallpaper({
      id: asset.id,
      title: asset.title,
      category: asset.assetType,
      categorySlug,
      imageUrl: asset.imageUrl,
      creatorHandle: asset.creatorHandle || "@vignifycreator",
      downloadsCount: asset.downloadsCount,
      viewsCount: 0,
      likesCount: asset.likesCount,
      isFree: asset.priceInr <= 0,
      priceInr: asset.priceInr,
      createdAt: asset.createdAt,
      isLive: false,
    });
  }

  function handleOpenCreatorProfile(
    creatorOrHandle: CreatorProfileRecord | string,
  ) {
    if (typeof creatorOrHandle === "string") {
      setSelectedCreatorRecord(null);
      setSelectedCreatorHandle(creatorOrHandle);
    } else {
      setSelectedCreatorRecord(creatorOrHandle);
      setSelectedCreatorHandle(creatorOrHandle.slug || creatorOrHandle.handle);
    }
    setSelectedCreatorUploads([]);
    openSubScreen("creator_profile");
  }

  function handleSelectCreatorUploadAsset(asset: CreatorUploadAsset) {
    if (asset.discoveryItem) {
      handleSelectWallpaper(asset.discoveryItem);
      return;
    }
    const categorySlug =
      asset.categorySlug === "themes" ||
      asset.categorySlug === "icon-packs" ||
      asset.categorySlug === "ringtones" ||
      asset.categorySlug === "widgets" ||
      asset.categorySlug === "live-wallpapers" ||
      asset.categorySlug === "controls"
        ? asset.categorySlug
        : "wallpapers";
    handleSelectWallpaper({
      id: asset.id,
      title: asset.title,
      category: asset.assetType,
      categorySlug,
      imageUrl: asset.imageUrl,
      creatorHandle: selectedCreatorRecord?.handle || selectedCreatorHandle,
      downloadsCount: asset.downloadsCount,
      viewsCount: 0,
      likesCount: asset.likesCount,
      isFree: asset.isFree,
      priceInr: asset.priceInr,
      createdAt: asset.createdAt,
      isLive: false,
    });
  }

  function openAiGeneratorForType(typeId: AiCreationTypeId) {
    const tabMap: Record<AiCreationTypeId, MobileTab> = {
      wallpaper: "ai_wallpaper_gen",
      theme: "ai_theme_gen",
      icon_pack: "ai_icon_gen",
      widget: "ai_widget_gen",
      controls: "ai_controls_gen",
      ringtone: "ai_ringtone_gen",
      live_wallpaper: "ai_live_wallpaper_gen",
    };
    openSubScreen(tabMap[typeId]);
  }

  function startAssetCheckout(asset: Omit<AssetCheckoutTarget, "kind">) {
    setCheckoutTarget({
      kind: "asset",
      ...asset,
      basePriceInr: Math.max(19, Math.round(asset.basePriceInr || 49)),
    });
    setActivePaymentOrder(null);
    setSelectedPaymentMethod(getDefaultPaymentMethod());
    setPaymentMethodReturnCheckout(false);
    openSubScreen("purchase_confirmation");
  }

  function startCreditPackCheckout(pack: AiCreditPackDefinition) {
    setCheckoutTarget({
      kind: "ai_credits",
      packId: pack.id,
      title: pack.title,
      imageUrl: "/images/vignify/bg-hero.jpg",
      creditsToGrant: pack.totalCredits,
      basePriceInr: pack.basePriceInr,
    });
    setActivePaymentOrder(null);
    setSelectedPaymentMethod(getDefaultPaymentMethod());
    setPaymentMethodReturnCheckout(false);
    openSubScreen("purchase_confirmation");
  }

  function handlePaymentOrderResolved(order: PaymentOrderRecord) {
    setActivePaymentOrder(order);
    if (order.status === "paid" && order.target.kind === "asset") {
      const unlockedId = order.target.assetId;
      setActiveWallpaperDetail((prev) =>
        prev?.id === unlockedId ? { ...prev, isOwned: true } : prev,
      );
      setSelectedThemeRecord((prev) =>
        prev?.id === unlockedId ? { ...prev, isOwned: true } : prev,
      );
      setSelectedIconPackRecord((prev) =>
        prev?.id === unlockedId ? { ...prev, isOwned: true } : prev,
      );
      setSelectedRingtoneRecord((prev) =>
        prev?.id === unlockedId ? { ...prev, isOwned: true } : prev,
      );
      setSelectedWidgetRecord((prev) =>
        prev?.id === unlockedId ? { ...prev, isOwned: true } : prev,
      );
      setSelectedLiveWallpaperRecord((prev) =>
        prev?.id === unlockedId ? { ...prev, isOwned: true } : prev,
      );
      setSelectedControlPackRecord((prev) =>
        prev?.id === unlockedId ? { ...prev, isOwned: true } : prev,
      );
    }
    if (order.status === "paid") {
      openSubScreen("payment_success");
      return;
    }
    if (order.status === "failed" || order.status === "canceled") {
      openSubScreen("payment_failed");
      return;
    }
    openSubScreen("order_history");
  }

  function handleOpenUnlockedOrderAsset(order: PaymentOrderRecord) {
    if (order.target.kind !== "asset") {
      openSubScreen("ai_credit_wallet");
      return;
    }
    const target = order.target;
    handleSelectWallpaper({
      id: target.assetId,
      title: target.title,
      category: target.assetType,
      categorySlug: normalizeCategorySlug(target.categorySlug),
      imageUrl: target.imageUrl,
      creatorHandle: target.creatorHandle || "@vignifycreator",
      downloadsCount: 0,
      viewsCount: 0,
      likesCount: 0,
      isFree: false,
      priceInr: target.basePriceInr,
      createdAt: order.verifiedAt ?? order.updatedAt,
      isLive: target.assetType === "Live Wallpaper",
    });
  }

  // Load live published wallpapers from Supabase whenever the user enters the app (authenticated or guest)
  useEffect(() => {
    if (entryStage !== "app") return;
    let cancelled = false;

    async function loadWallpapers() {
      const result = await fetchMobileWallpapers(40);
      if (!cancelled && result.items.length > 0) {
        setLiveWallpapers(result.items);
      }
    }

    void loadWallpapers();
    return () => {
      cancelled = true;
    };
  }, [entryStage]);

  // Sync saved/favorite wallpaper IDs from Supabase for the signed-in user
  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) return;
    let cancelled = false;

    async function loadFavorites(activeUserId: string) {
      const remoteIds = await fetchUserFavoriteIds(activeUserId);
      if (!cancelled && remoteIds.length > 0) {
        setSavedIds((prev) => {
          const merged = Array.from(new Set([...remoteIds, ...prev]));
          try {
            window.localStorage.setItem(
              "vignify-saved-wallpapers",
              JSON.stringify(merged),
            );
          } catch {
            /* ignore */
          }
          return merged;
        });
      }
    }

    void loadFavorites(userId);
    return () => {
      cancelled = true;
    };
  }, [session?.user?.id]);

  function handleToggleSave(
    wallpaperId: string,
    targetKind: "wallpaper" | "content" = "wallpaper",
  ) {
    if (!session) {
      promptSignIn("login", "favorites");
      return;
    }
    const currentlySaved = savedIds.includes(wallpaperId);
    const nextSaved = !currentlySaved;
    const updated = nextSaved
      ? [...savedIds, wallpaperId]
      : savedIds.filter((id) => id !== wallpaperId);

    setSavedIds(updated);
    try {
      window.localStorage.setItem(
        "vignify-saved-wallpapers",
        JSON.stringify(updated),
      );
    } catch {
      /* ignore */
    }

    if (session?.user?.id) {
      void toggleFavoriteWallpaper(
        session.user.id,
        wallpaperId,
        nextSaved,
        targetKind,
      );
    }
  }

  // Load notifications for unread badge & notification center
  const refreshNotifications = useCallback(
    async (isPullRefresh = false) => {
      if (isPullRefresh) {
        setNotificationsRefreshing(true);
      } else {
        setNotificationsLoading(true);
      }
      const res = await fetchMobileNotifications(session?.user?.id);
      setNotifications(res.items);
      setNotificationsNetworkStatus(res.networkStatus);
      setNotificationsError(res.errorMessage);
      setNotificationsFromCache(res.fromCache);
      setNotificationsLoading(false);
      setNotificationsRefreshing(false);
    },
    [session?.user?.id],
  );

  useEffect(() => {
    if (entryStage !== "app") return;
    const timer = window.setTimeout(() => {
      void refreshNotifications(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [entryStage, refreshNotifications]);

  const unreadNotificationsCount = useMemo(
    () => computeUnreadNotificationCount(notifications),
    [notifications],
  );

  const knownDiscoveryItems = useMemo(() => {
    const mappedLive: DiscoveryItem[] = liveWallpapers.map((item) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      categorySlug: normalizeCategorySlug(item.category),
      imageUrl: item.imageUrl,
      rating: item.rating,
      description: item.description,
      resolution: item.resolution,
      creatorHandle: "@vignifycreator",
      downloadsCount: item.downloadsCount ?? 0,
      viewsCount: item.viewsCount ?? 0,
      likesCount: item.likesCount ?? 0,
      isFree: true,
      priceInr: 0,
      createdAt: item.createdAt ?? "2026-12-01T00:00:00.000Z",
      isLive: Boolean(item.isLive),
    }));
    return mergePaginatedDiscoveryItems(mappedLive, CURATED_DISCOVERY_ITEMS);
  }, [liveWallpapers]);

  function handleMarkNotificationRead(item: MobileNotificationItem) {
    setNotifications((prev) =>
      prev.map((entry) =>
        entry.id === item.id ? { ...entry, isRead: true } : entry,
      ),
    );
    void markNotificationRead(item, session?.user?.id);
  }

  function handleMarkAllNotificationsRead() {
    setNotifications((prev) =>
      prev.map((entry) => ({ ...entry, isRead: true })),
    );
    void markAllNotificationsRead(notifications, session?.user?.id);
  }

  function handleNavigateNotificationTarget(item: MobileNotificationItem) {
    const target = item.target;
    if (!target) {
      selectTab("explore");
      return;
    }
    if (target.categorySlug) {
      setExploreCategory(target.categorySlug);
      setSearchCategory(target.categorySlug);
    }
    if (target.query !== undefined) {
      setExploreQuery(target.query);
      setSearchQuery(target.query);
    }
    if (target.screen === "saved") {
      selectTab("saved");
      return;
    }
    if (target.screen === "explore") {
      selectTab("explore");
      return;
    }
    openSubScreen(target.screen);
  }

  useEffect(() => {
    activeTabRef.current = activeTab;
    backActionRef.current = () => {
      if (uploadFlowOpen || lastUploadedContent) {
        setUploadFlowOpen(false);
        setLastUploadedContent(null);
        return;
      }
      if (menuOpen || themeMenuOpen) {
        setMenuOpen(false);
        setThemeMenuOpen(false);
        return;
      }
      if (activeTab !== "home") {
        goBackScreen();
      }
    };
  }, [
    activeTab,
    goBackScreen,
    lastUploadedContent,
    menuOpen,
    themeMenuOpen,
    uploadFlowOpen,
  ]);

  function handleOpenExplore(
    category: DiscoveryCategorySlug = "all",
    query = "",
  ) {
    if (category === "wallpapers" && !query.trim()) {
      setWallpaperStyleFilter("All");
      openSubScreen("wallpapers");
      return;
    }
    if (category === "themes" && !query.trim()) {
      setThemePlatformFilter("All");
      openSubScreen("themes");
      return;
    }
    if (category === "icon-packs" && !query.trim()) {
      setIconStyleFilter("All");
      openSubScreen("icons");
      return;
    }
    if (category === "ringtones" && !query.trim()) {
      setRingtoneCategoryFilter("All");
      openSubScreen("ringtones");
      return;
    }
    if (category === "widgets" && !query.trim()) {
      setWidgetCategoryFilter("All");
      openSubScreen("widgets");
      return;
    }
    if (category === "live-wallpapers" && !query.trim()) {
      setLiveWallpaperCategoryFilter("All");
      openSubScreen("live_wallpapers");
      return;
    }
    if (category === "controls" && !query.trim()) {
      setControlCategoryFilter("All");
      openSubScreen("controls");
      return;
    }
    if (category === "collections" && !query.trim()) {
      openSubScreen("collections_hub");
      return;
    }
    setExploreCategory(category);
    setExploreQuery(query);
    selectTab("explore");
  }

  function handleOpenControlsListing(categoryName = "All") {
    setControlCategoryFilter(categoryName);
    openSubScreen("controls");
  }

  function handleOpenLiveWallpapersListing(categoryName = "All") {
    setLiveWallpaperCategoryFilter(categoryName);
    openSubScreen("live_wallpapers");
  }

  function handleOpenWidgetsListing(categoryName = "All") {
    setWidgetCategoryFilter(categoryName);
    openSubScreen("widgets");
  }

  function handleOpenRingtonesListing(categoryName = "All") {
    setRingtoneCategoryFilter(categoryName);
    openSubScreen("ringtones");
  }

  function handleOpenIconsListing(styleName = "All") {
    setIconStyleFilter(styleName);
    openSubScreen("icons");
  }

  function handleOpenThemesListing(platform = "All") {
    setThemePlatformFilter(platform);
    openSubScreen("themes");
  }

  function handleApplyLiveTheme(themeId: string, parsedTheme: VignitiThemeV1) {
    if (!mainRef.current) return;
    applyTheme(parsedTheme, themeId, mainRef.current);
    setActiveCustomThemeId(themeId);
    setParsedThemes((prev) => ({ ...prev, [themeId]: parsedTheme }));
  }

  function handleOpenWallpapersListing(styleName = "All") {
    setWallpaperStyleFilter(styleName);
    openSubScreen("wallpapers");
  }

  function handleOpenUniversalSearch() {
    openSubScreen("search");
  }

  function handleSubmitSearch(
    nextQuery: string,
    nextCategory: DiscoveryCategorySlug,
  ) {
    const clean = nextQuery.trim();
    if (clean) {
      addRecentSearch(clean);
    }
    setSearchQuery(clean);
    setSearchCategory(nextCategory);
    openSubScreen("search_results");
  }

  function handleOpenUpload() {
    if (!session) {
      promptSignIn("login", "upload");
      return;
    }
    setLastUploadedContent(null);
    setUploadFlowOpen(true);
    setMenuOpen(false);
    setThemeMenuOpen(false);
  }

  function handleUploadBack() {
    setUploadFlowOpen(false);
  }

  function handleUploadSubmitted(content: UploadedContent) {
    setLastUploadedContent(content);
    setLibrary((prev) => {
      const updated = [content, ...prev];
      // Persist to localStorage — strip blob URLs (they die on refresh)
      try {
        const toSave = updated.map((item) => ({
          ...item,
          // blob: URLs are session-only — clear them before saving
          previewUrl: item.previewUrl.startsWith("blob:") ? "" : item.previewUrl,
        }));
        window.localStorage.setItem("vigniti-library", JSON.stringify(toSave));
      } catch {
        // Storage full or unavailable — keep in-memory only
      }
      return updated;
    });

    // If a Theme JSON was uploaded, try to parse it immediately
    if (content.category === "Theme" && content.fileName.endsWith(".json")) {
      // The file content isn't available post-submit — we mark for parse attempt
      // when the user views the library. Mark as null for now.
      setParsedThemes((prev) => ({ ...prev, [content.id]: null }));
    }

    setUploadFlowOpen(false);
  }

  function handleApplyTheme(
    item: UploadedContent,
    parsedTheme: VignitiThemeV1,
  ) {
    if (!mainRef.current) return;
    applyTheme(parsedTheme, item.id, mainRef.current);
    setActiveCustomThemeId(item.id);
    setParsedThemes((prev) => ({ ...prev, [item.id]: parsedTheme }));
  }

  function handleRemoveTheme() {
    if (!mainRef.current) return;
    removeCustomTheme(mainRef.current, theme);
    setActiveCustomThemeId(null);
  }

  function resetToSignedOutWelcome(bannerMsg: string) {
    setSession(null);
    setGuestMode(false);
    setGuestModeSaved(false);
    setPendingAction(null);
    setSelectedWallpaperId(null);
    setSelectedWallpaperItem(null);
    setActiveWallpaperDetail(null);
    setSelectedThemeId(null);
    setSelectedThemeRecord(null);
    setSelectedIconPackId(null);
    setSelectedIconPackRecord(null);
    ringtoneAudioController.stop();
    setSelectedRingtoneId(null);
    setSelectedRingtoneRecord(null);
    setSelectedWidgetId(null);
    setSelectedWidgetRecord(null);
    setSelectedWidgetConfig(null);
    setSelectedLiveWallpaperId(null);
    setSelectedLiveWallpaperRecord(null);
    setSelectedControlPackId(null);
    setSelectedControlPackRecord(null);
    setSelectedControlPackConfig(null);
    setSelectedCreatorRecord(null);
    setSelectedCreatorHandle("@wildlooks");
    setSelectedCreatorUploads([]);
    setSelectedDashboardSubmission(null);
    setAiDraftRequest(null);
    setActiveAiJob(null);
    setActiveAiVariant(null);
    setLoadedUserProfile(null);
    setCheckoutTarget(null);
    setActivePaymentOrder(null);
    setSelectedPaymentMethod(null);
    setPaymentMethodReturnCheckout(false);
    setSelectedCommunityPost(null);
    setFaqInitialCategory("All");
    setFaqInitialQuery("");
    setSupportPrefillOrderId(null);
    setReportTarget(null);
    clearCreatorLocalData();
    clearCreatorDashboardStorage();
    clearAiStudioStorage();
    clearProfileSettingsStorage();
    clearPaymentsCreditsStorage();
    clearLocalPurchaseTransactions();
    clearCommunitySupportStorage();
    clearSystemUtilityStorage();
    setUploadFlowOpen(false);
    setLastUploadedContent(null);
    setLibrary([]);
    try {
      window.localStorage.removeItem("vigniti-library");
    } catch {
      /* ignore */
    }
    setActiveTab("home");
    setWelcomeBanner(bannerMsg);
    setEntryStage("welcome");
  }

  async function handleSignOut() {
    const res = await signOutSafely("local");
    if (!res.ok) {
      console.error("Unable to sign out:", res.error);
      return;
    }
    resetToSignedOutWelcome("You have signed out cleanly.");
  }

  function handleReplayOnboarding() {
    clearOnboardingVersion();
    setMenuOpen(false);
    setEntryStage("onboarding");
  }

  const CurrentThemeIcon =
    themes.find((item) => item.id === theme)?.Icon ?? Moon;

  // Stage 1: Splash (MOB-001)
  if (entryStage === "splash") {
    return <SplashScreen onResolved={handleSplashResolved} />;
  }

  // Stage 2: Onboarding Tour (MOB-003 .. MOB-006)
  if (entryStage === "onboarding") {
    return (
      <OnboardingFlow
        onFinishToWelcome={() => void handleOnboardingFinished("welcome")}
        onFinishAsGuest={() => void handleOnboardingFinished("guest")}
      />
    );
  }

  // Stage 3: Welcome Screen (MOB-002)
  if (entryStage === "welcome") {
    return (
      <WelcomeScreen
        bannerMessage={welcomeBanner}
        onBrowseAsGuest={enterGuestBrowse}
        onSignIn={() => promptSignIn("login", null)}
        onCreateAccount={() => promptSignIn("signup", null)}
        onReplayTour={handleReplayOnboarding}
      />
    );
  }

  // Stage 4: Phase 02 Authentication, Verification & Recovery (MOB-007 .. MOB-012)
  if (entryStage === "auth") {
    if (authView === "verify_email") {
      return (
        <EmailVerificationScreen
          email={pendingVerifyEmail}
          onVerified={handleAuthenticated}
          onChangeEmail={() => setAuthView("signup")}
          onBackToLogin={() => setAuthView("login")}
          onBrowseAsGuest={enterGuestBrowse}
        />
      );
    }

    if (authView === "reset_success") {
      return (
        <PasswordResetSuccessScreen
          onContinueToSignIn={() => {
            setAuthStatusBanner("Password updated. Sign in with your new credentials.");
            setAuthView("login");
          }}
        />
      );
    }

    if (authView === "forgot" || authView === "reset") {
      return (
        <MobilePasswordRecovery
          screen={authView}
          recoveryLinkError={recoveryLinkError}
          onBackToLogin={() => {
            setRecoveryLinkError(null);
            setAuthView("login");
          }}
          onSwitchToForgot={() => {
            setRecoveryLinkError(null);
            setAuthView("forgot");
          }}
          onResetSuccess={() => {
            setRecoveryLinkError(null);
            setAuthView("reset_success");
          }}
        />
      );
    }

    return (
      <MobileAuth
        initialMode={authView === "signup" ? "signup" : "login"}
        redirectAction={pendingAction}
        configError={authConfigurationError || null}
        statusBanner={authStatusBanner}
        onBackToWelcome={() => {
          setPendingAction(null);
          setEntryStage("welcome");
        }}
        onBrowseAsGuest={enterGuestBrowse}
        onForgotPassword={() => setAuthView("forgot")}
        onRequireEmailVerification={(verifyEmail) => {
          setPendingVerifyEmail(verifyEmail);
          setPendingVerifyEmailState(verifyEmail);
          setAuthView("verify_email");
        }}
        onAuthenticated={handleAuthenticated}
        onModeChange={(nextMode) => setAuthView(nextMode)}
      />
    );
  }

  const nextDecision = resolvePostSplashRoute({
    shouldShowOnboarding: false,
    hasSession: Boolean(session),
    isGuestMode: guestMode,
  });
  if (nextDecision.stage !== "app") {
    return (
      <WelcomeScreen
        bannerMessage={welcomeBanner}
        onBrowseAsGuest={enterGuestBrowse}
        onSignIn={() => promptSignIn("login", null)}
        onCreateAccount={() => promptSignIn("signup", null)}
        onReplayTour={handleReplayOnboarding}
      />
    );
  }

  // Stage 5: Main application.
  return (
    <main className="mobile-app" data-mobile-theme={theme} ref={mainRef}>
      <header className="mobile-header">
        <button
          type="button"
          className="mobile-icon-button mobile-menu-button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => {
            setMenuOpen((open) => !open);
            setThemeMenuOpen(false);
          }}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <a
          className="mobile-brand"
          href="/mobile"
          aria-label="Vignify home"
          onClick={(event) => {
            event.preventDefault();
            selectTab("home");
          }}
        >
          <span className="mobile-brand-mark" aria-hidden="true">
            <VignifyLogo size={30} ariaLabel="Vignify logo" />
          </span>
          <span className="mobile-brand-name">Vignify</span>
        </a>

        <div className="mobile-theme-actions">
          <button
            type="button"
            className="mobile-icon-button"
            aria-label="Open universal search"
            onClick={() => openSubScreen("search")}
          >
            <Search size={18} />
          </button>

          <button
            type="button"
            className="mobile-theme-button"
            aria-label="Choose appearance theme"
            aria-haspopup="menu"
            aria-expanded={themeMenuOpen}
            title="Choose theme"
            onClick={() => {
              setThemeMenuOpen((open) => !open);
              setMenuOpen(false);
            }}
          >
            <CurrentThemeIcon size={18} />
          </button>

          <button
            type="button"
            className="mobile-icon-button mobile-notification-button relative"
            aria-label={
              unreadNotificationsCount > 0
                ? `Notifications (${unreadNotificationsCount} unread)`
                : "Notifications"
            }
            aria-current={activeTab === "notifications" ? "page" : undefined}
            onClick={() => {
              if (activeTab === "notifications") {
                goBackScreen();
              } else {
                openSubScreen("notifications");
              }
            }}
          >
            <Bell size={19} />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 grid min-h-[18px] min-w-[18px] place-items-center rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#ec4899] px-1 text-[10px] font-extrabold text-white shadow">
                {unreadNotificationsCount > 9
                  ? "9+"
                  : unreadNotificationsCount}
              </span>
            )}
          </button>
        </div>

        {themeMenuOpen && (
          <div
            className="mobile-theme-menu"
            role="menu"
            aria-label="Choose theme"
          >
            {themes.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                role="menuitemradio"
                aria-checked={theme === id}
                className="mobile-theme-option"
                onClick={() => chooseTheme(id)}
              >
                <Icon size={16} />
                <span>{label}</span>
                {theme === id && <Check size={15} />}
              </button>
            ))}
          </div>
        )}
      </header>

      {menuOpen && (
        <nav className="mobile-quick-menu" aria-label="Quick menu">
          <button type="button" onClick={() => selectTab("home")}>
            Home
          </button>
          <button type="button" onClick={() => selectTab("explore")}>
            Explore
          </button>
          <button type="button" onClick={() => handleOpenWallpapersListing("All")}>
            Wallpapers
          </button>
          <button type="button" onClick={() => handleOpenThemesListing("All")}>
            Themes
          </button>
          <button type="button" onClick={() => handleOpenIconsListing("All")}>
            Icons
          </button>
          <button type="button" onClick={() => handleOpenRingtonesListing("All")}>
            Ringtones
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("ringtone_categories")}
          >
            Ringtone Categories
          </button>
          <button
            type="button"
            onClick={() => {
              setRingtoneDownloadTab("history");
              setSelectedRingtoneRecord(null);
              openSubScreen("ringtone_download");
            }}
          >
            Audio Downloads
          </button>
          <button type="button" onClick={() => handleOpenWidgetsListing("All")}>
            Widgets
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("widget_categories")}
          >
            Widget Categories
          </button>
          <button
            type="button"
            onClick={() => handleOpenLiveWallpapersListing("All")}
          >
            Live Wallpapers
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("live_wallpaper_categories")}
          >
            Live Categories
          </button>
          <button
            type="button"
            onClick={() => {
              setLiveWallpaperDownloadTab("history");
              setSelectedLiveWallpaperRecord(null);
              openSubScreen("live_wallpaper_download");
            }}
          >
            Live Downloads
          </button>
          <button
            type="button"
            onClick={() => handleOpenControlsListing("All")}
          >
            Controls
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("control_categories")}
          >
            Control Categories
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("collections_hub")}
          >
            My Collections
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("my_uploads")}
          >
            My Uploads
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("my_purchases")}
          >
            My Purchases
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("downloaded_items")}
          >
            Downloaded Items
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("liked_items")}
          >
            Liked Items
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("saved_collections")}
          >
            Saved Collections
          </button>
          <button type="button" onClick={() => openSubScreen("creators")}>
            Creators
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("creator_following")}
          >
            Following Creators
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("creator_uploads")}
          >
            Creator Uploads
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("become_creator")}
          >
            Become a Creator
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("creator_dashboard")}
          >
            Creator Dashboard
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("creator_earnings")}
          >
            Creator Earnings
          </button>
          <button type="button" onClick={() => openSubScreen("ai_studio")}>
            AI Creation Studio
          </button>
          <button type="button" onClick={() => openSubScreen("ai_history")}>
            AI Generation History
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("ai_credits_usage")}
          >
            AI Credits & Usage
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("ai_credit_wallet")}
          >
            AI Credit Wallet
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("order_history")}
          >
            Order History
          </button>
          <button
            type="button"
            onClick={() => {
              setPaymentMethodReturnCheckout(false);
              openSubScreen("payment_methods");
            }}
          >
            Payment Methods
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("account_settings")}
          >
            Account Settings
          </button>
          <button type="button" onClick={() => openSubScreen("icons_of_the_day")}>
            Icons of the Day
          </button>
          <button type="button" onClick={() => openSubScreen("theme_categories")}>
            Theme Categories
          </button>
          <button type="button" onClick={() => openSubScreen("wallpaper_categories")}>
            Wallpaper Styles
          </button>
          <button
            type="button"
            onClick={() => {
              setDownloadScreenTab("history");
              setActiveWallpaperDetail(null);
              openSubScreen("wallpaper_download");
            }}
          >
            Download History
          </button>
          <button type="button" onClick={() => openSubScreen("categories")}>
            All Categories
          </button>
          <button type="button" onClick={() => openSubScreen("trending")}>
            Trending
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("community_feed")}
          >
            Community Feed
          </button>
          <button type="button" onClick={() => openSubScreen("help_center")}>
            Help Center &amp; FAQs
          </button>
          <button
            type="button"
            onClick={() => {
              setSupportPrefillOrderId(null);
              openSubScreen("contact_support");
            }}
          >
            Contact Support
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("community_feedback")}
          >
            Feedback Board
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("system_downloads_manager")}
          >
            Downloads Manager
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("system_download_history")}
          >
            System Download History
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("system_offline_content")}
          >
            Offline Content
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("system_connection_error")}
          >
            Connection Recovery
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("system_empty_states")}
          >
            Empty States
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("system_maintenance")}
          >
            Maintenance Status
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("system_app_update")}
          >
            App Updates
          </button>
          <button
            type="button"
            onClick={() => openSubScreen("system_permissions")}
          >
            Permissions
          </button>
          <button type="button" onClick={() => openSubScreen("latest")}>
            Latest
          </button>
          <button type="button" onClick={() => openSubScreen("notifications")}>
            Notifications
            {unreadNotificationsCount > 0
              ? ` (${unreadNotificationsCount})`
              : ""}
          </button>
          <button type="button" onClick={() => selectTab("saved")}>
            Library
          </button>
          <button type="button" onClick={() => selectTab("profile")}>
            Profile
          </button>
          <button type="button" onClick={() => openSubScreen("demo")}>
            Theme Preview
          </button>
          <button type="button" onClick={handleOpenUpload}>
            Upload content
          </button>
          <button type="button" onClick={handleReplayOnboarding}>
            Replay tour
          </button>
          {!session && (
            <button type="button" onClick={() => promptSignIn("login")}>
              Sign in / Create account
            </button>
          )}
        </nav>
      )}

      {!session && guestMode && (
        <div
          className="mx-4 mb-2 flex items-center justify-between gap-2 rounded-2xl border border-purple-400/25 bg-purple-500/10 px-3 py-2 text-xs"
          role="status"
        >
          <span className="truncate opacity-85">
            Browsing as Guest · Sign in to upload & earn
          </span>
          <button
            type="button"
            onClick={() => promptSignIn("login")}
            className="min-h-[34px] shrink-0 rounded-xl bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] px-3 text-[11px] font-bold text-white"
          >
            Sign In
          </button>
        </div>
      )}

      {activeTab !== "search" &&
        activeTab !== "search_results" &&
        activeTab !== "notifications" &&
        activeTab !== "categories" &&
        activeTab !== "trending" &&
        activeTab !== "latest" &&
        activeTab !== "explore" &&
        activeTab !== "wallpapers" &&
        activeTab !== "wallpaper_categories" &&
        activeTab !== "wallpaper_detail" &&
        activeTab !== "wallpaper_fullscreen" &&
        activeTab !== "wallpaper_download" &&
        activeTab !== "wallpaper_apply" &&
        activeTab !== "themes" &&
        activeTab !== "theme_categories" &&
        activeTab !== "theme_detail" &&
        activeTab !== "theme_preview" &&
        activeTab !== "theme_download" &&
        activeTab !== "theme_apply" &&
        activeTab !== "icons" &&
        activeTab !== "icons_of_the_day" &&
        activeTab !== "icon_detail" &&
        activeTab !== "icon_preview" &&
        activeTab !== "icon_download" &&
        activeTab !== "icon_apply" &&
        activeTab !== "ringtones" &&
        activeTab !== "ringtone_categories" &&
        activeTab !== "ringtone_detail" &&
        activeTab !== "ringtone_player" &&
        activeTab !== "ringtone_download" &&
        activeTab !== "ringtone_set" &&
        activeTab !== "widgets" &&
        activeTab !== "widget_categories" &&
        activeTab !== "widget_detail" &&
        activeTab !== "widget_preview" &&
        activeTab !== "widget_customize" &&
        activeTab !== "widget_add" &&
        activeTab !== "live_wallpapers" &&
        activeTab !== "live_wallpaper_categories" &&
        activeTab !== "live_wallpaper_detail" &&
        activeTab !== "live_wallpaper_preview" &&
        activeTab !== "live_wallpaper_download" &&
        activeTab !== "live_wallpaper_apply" &&
        activeTab !== "controls" &&
        activeTab !== "control_categories" &&
        activeTab !== "control_detail" &&
        activeTab !== "control_preview" &&
        activeTab !== "control_customize" &&
        activeTab !== "control_apply" &&
        activeTab !== "collections_hub" &&
        activeTab !== "owned_items" &&
        activeTab !== "my_uploads" &&
        activeTab !== "my_purchases" &&
        activeTab !== "downloaded_items" &&
        activeTab !== "liked_items" &&
        activeTab !== "saved_collections" &&
        activeTab !== "creators" &&
        activeTab !== "creator_profile" &&
        activeTab !== "creator_uploads" &&
        activeTab !== "creator_following" &&
        activeTab !== "creator_followers" &&
        activeTab !== "creator_reviews" &&
        activeTab !== "become_creator" &&
        activeTab !== "creator_dashboard" &&
        activeTab !== "creator_upload_wizard" &&
        activeTab !== "creator_upload_detail" &&
        activeTab !== "creator_upload_preview" &&
        activeTab !== "creator_content_manager" &&
        activeTab !== "creator_performance" &&
        activeTab !== "creator_earnings" &&
        activeTab !== "creator_payout_account" &&
        activeTab !== "creator_withdrawal" &&
        activeTab !== "creator_transactions" &&
        activeTab !== "profile" &&
        activeTab !== "edit_profile" &&
        activeTab !== "change_avatar" &&
        activeTab !== "account_settings" &&
        activeTab !== "appearance_settings" &&
        activeTab !== "notification_settings" &&
        activeTab !== "privacy_settings" &&
        activeTab !== "security_settings" &&
        activeTab !== "change_password" &&
        activeTab !== "connected_devices" &&
        activeTab !== "delete_account" &&
        activeTab !== "payment_methods" &&
        activeTab !== "purchase_confirmation" &&
        activeTab !== "payment_success" &&
        activeTab !== "payment_failed" &&
        activeTab !== "order_history" &&
        activeTab !== "ai_credit_wallet" &&
        activeTab !== "credit_transaction_history" &&
        activeTab !== "community_feed" &&
        activeTab !== "community_post_detail" &&
        activeTab !== "community_create_post" &&
        activeTab !== "community_comments" &&
        activeTab !== "help_center" &&
        activeTab !== "help_faqs" &&
        activeTab !== "contact_support" &&
        activeTab !== "report_content" &&
        activeTab !== "community_feedback" &&
        !activeTab.startsWith("system_") &&
        !activeTab.startsWith("ai_") && (
          <form
            className="mobile-search-bar"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              handleSubmitSearch(searchQuery, "all");
            }}
          >
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => {
                if (!searchQuery.trim()) {
                  handleOpenUniversalSearch();
                }
              }}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search wallpapers, themes..."
              aria-label="Search wallpapers and themes"
            />
          </form>
        )}

      {!uploadFlowOpen &&
        !lastUploadedContent &&
        activeTab !== "wallpaper_detail" &&
        activeTab !== "wallpaper_fullscreen" &&
        activeTab !== "wallpaper_download" &&
        activeTab !== "wallpaper_apply" &&
        activeTab !== "theme_detail" &&
        activeTab !== "theme_preview" &&
        activeTab !== "theme_download" &&
        activeTab !== "theme_apply" &&
        activeTab !== "icon_detail" &&
        activeTab !== "icon_preview" &&
        activeTab !== "icon_download" &&
        activeTab !== "icon_apply" &&
        activeTab !== "ringtone_detail" &&
        activeTab !== "ringtone_player" &&
        activeTab !== "ringtone_download" &&
        activeTab !== "ringtone_set" &&
        activeTab !== "widget_detail" &&
        activeTab !== "widget_preview" &&
        activeTab !== "widget_customize" &&
        activeTab !== "widget_add" &&
        activeTab !== "live_wallpaper_detail" &&
        activeTab !== "live_wallpaper_preview" &&
        activeTab !== "live_wallpaper_download" &&
        activeTab !== "live_wallpaper_apply" &&
        activeTab !== "control_detail" &&
        activeTab !== "control_preview" &&
        activeTab !== "control_customize" &&
        activeTab !== "control_apply" &&
        activeTab !== "owned_items" &&
        activeTab !== "my_purchases" &&
        activeTab !== "downloaded_items" &&
        activeTab !== "liked_items" &&
        activeTab !== "saved_collections" &&
        activeTab !== "creators" &&
        activeTab !== "creator_profile" &&
        activeTab !== "creator_uploads" &&
        activeTab !== "creator_following" &&
        activeTab !== "creator_followers" &&
        activeTab !== "creator_reviews" &&
        activeTab !== "become_creator" &&
        activeTab !== "creator_dashboard" &&
        activeTab !== "creator_upload_wizard" &&
        activeTab !== "creator_upload_detail" &&
        activeTab !== "creator_upload_preview" &&
        activeTab !== "creator_content_manager" &&
        activeTab !== "creator_performance" &&
        activeTab !== "creator_earnings" &&
        activeTab !== "creator_payout_account" &&
        activeTab !== "creator_withdrawal" &&
        activeTab !== "creator_transactions" &&
        activeTab !== "profile" &&
        activeTab !== "edit_profile" &&
        activeTab !== "change_avatar" &&
        activeTab !== "account_settings" &&
        activeTab !== "appearance_settings" &&
        activeTab !== "notification_settings" &&
        activeTab !== "privacy_settings" &&
        activeTab !== "security_settings" &&
        activeTab !== "change_password" &&
        activeTab !== "connected_devices" &&
        activeTab !== "delete_account" &&
        activeTab !== "payment_methods" &&
        activeTab !== "purchase_confirmation" &&
        activeTab !== "payment_success" &&
        activeTab !== "payment_failed" &&
        activeTab !== "order_history" &&
        activeTab !== "ai_credit_wallet" &&
        activeTab !== "credit_transaction_history" &&
        activeTab !== "community_feed" &&
        activeTab !== "community_post_detail" &&
        activeTab !== "community_create_post" &&
        activeTab !== "community_comments" &&
        activeTab !== "help_center" &&
        activeTab !== "help_faqs" &&
        activeTab !== "contact_support" &&
        activeTab !== "report_content" &&
        activeTab !== "community_feedback" &&
        !activeTab.startsWith("system_") &&
        !activeTab.startsWith("ai_") && (
          <button
            type="button"
            className="mobile-upload-content-cta"
            onClick={handleOpenUpload}
            aria-label="Upload content"
          >
            <Plus size={20} strokeWidth={2.5} aria-hidden="true" />
            <span>Upload content</span>
          </button>
        )}
      {uploadFlowOpen ? (
        <UploadContentFlow
          onBack={handleUploadBack}
          onSubmitted={handleUploadSubmitted}
        />
      ) : lastUploadedContent ? (
        <section className="mobile-content mobile-upload-success">
          <div className="uc-success-icon" aria-hidden="true">
            <CheckCircle2 size={52} />
          </div>
          <h1 className="uc-success-title">Upload Successful!</h1>
          <p className="uc-success-body">
            <strong>{lastUploadedContent.title}</strong> has been uploaded and added to your library.
          </p>
          <button
            type="button"
            className="uc-success-primary"
            onClick={() => {
              setLastUploadedContent(null);
              setActiveTab("saved");
            }}
          >
            View in Library
          </button>
          <button
            type="button"
            className="uc-success-secondary"
            onClick={() => {
              setLastUploadedContent(null);
              handleOpenUpload();
            }}
          >
            Upload Another
          </button>
        </section>
      ) : activeTab === "home" ? (
        <HomeFeaturedScreen
          savedIds={savedIds}
          uploadedItems={library}
          onOpenExplore={handleOpenExplore}
          onOpenUniversalSearch={handleOpenUniversalSearch}
          onOpenCategories={() => openSubScreen("categories")}
          onOpenTrending={() => openSubScreen("trending")}
          onOpenLatest={() => openSubScreen("latest")}
          onSelectWallpaper={handleSelectWallpaper}
          onToggleSave={handleToggleSave}
          onUploadContent={handleOpenUpload}
        />
      ) : activeTab === "demo" ? (
        <GlassyThemeDemo />
      ) : activeTab === "saved" ? (
        <section className="mobile-content mobile-library vm-screen-enter" key="saved">
          <div className="mobile-library-header">
            <div className="flex items-center justify-between gap-2">
              <h1>My Collections</h1>
              <button
                type="button"
                onClick={() => openSubScreen("collections_hub")}
                className="rounded-full bg-gradient-to-r from-[#7c3aed] to-[#d946ef] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-[0_6px_16px_rgba(168,85,247,0.42)]"
              >
                Collections Hub
              </button>
            </div>
            <div className="vm-cosmic-card mt-2 grid grid-cols-3 gap-2 rounded-2xl p-2.5 text-center">
              <div>
                <div className="text-sm font-extrabold">{library.length}</div>
                <div className="text-[10.5px]" style={{ color: "var(--mobile-muted)" }}>
                  Uploads
                </div>
              </div>
              <div>
                <div className="text-sm font-extrabold">{savedIds.length}</div>
                <div className="text-[10.5px]" style={{ color: "var(--mobile-muted)" }}>
                  Saved
                </div>
              </div>
              <div>
                <div className="text-sm font-extrabold text-[#c084fc]">
                  {library.length + savedIds.length}
                </div>
                <div className="text-[10.5px]" style={{ color: "var(--mobile-muted)" }}>
                  Total
                </div>
              </div>
            </div>
            <div className="mobile-library-tabs">
              {(
                [
                  { label: "All", value: "All" },
                  { label: "Wallpapers", value: "Wallpaper" },
                  { label: "Themes", value: "Theme" },
                  { label: "Icons", value: "Icons" },
                  { label: "Ringtones", value: "Ringtone" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  className={`mobile-library-tab${libraryFilter === tab.value ? " active" : ""}`}
                  onClick={() => setLibraryFilter(tab.value)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {library.filter(
            (item) => libraryFilter === "All" || item.category === libraryFilter,
          ).length === 0 ? (
            <div className="mobile-library-empty">
              <p>
                {libraryFilter === "All"
                  ? "No uploads yet."
                  : `No ${libraryFilter.toLowerCase()} uploads yet.`}
              </p>
              <button type="button" className="mobile-library-upload-btn" onClick={handleOpenUpload}>
                + Upload content
              </button>
            </div>
          ) : (
            <>
              {/* Theme items */}
              {(libraryFilter === "All" || libraryFilter === "Theme") &&
                library.filter((i) => i.category === "Theme").length > 0 && (
                <div className="mobile-library-section">
                  <p className="mobile-library-section-title">Themes</p>
                  <div className="mobile-library-themes-grid">
                    {library.filter((i) => i.category === "Theme").map((item) => (
                      <div key={item.id}>
                        {/* JSON file loader input — hidden, triggered by ThemeCard */}
                        <label className="vt-theme-json-loader" aria-label={`Load theme file for ${item.title}`}>
                          <input
                            type="file"
                            accept=".json,application/json"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const reader = new FileReader();
                              reader.onload = (ev) => {
                                try {
                                  const parsed = parseTheme(JSON.parse(ev.target?.result as string));
                                  setParsedThemes((prev) => ({ ...prev, [item.id]: parsed }));
                                } catch {
                                  setParsedThemes((prev) => ({ ...prev, [item.id]: null }));
                                }
                              };
                              reader.readAsText(f);
                              e.currentTarget.value = "";
                            }}
                          />
                          {parsedThemes[item.id] === undefined && (
                            <span className="vt-theme-load-btn">📂 Load theme JSON</span>
                          )}
                        </label>
                        <ThemeCard
                          item={item}
                          theme={parsedThemes[item.id] ?? null}
                          isActive={activeCustomThemeId === item.id}
                          onApply={handleApplyTheme}
                          onRemove={handleRemoveTheme}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Non-theme items — wallpapers, icons, ringtones */}
              {library.filter(
                (i) =>
                  i.category !== "Theme" &&
                  (libraryFilter === "All" || i.category === libraryFilter),
              ).length > 0 && (
                <div className="mobile-library-section">
                  <p className="mobile-library-section-title">Uploads</p>
                  <div className="mobile-library-grid">
                    {library
                      .filter(
                        (i) =>
                          i.category !== "Theme" &&
                          (libraryFilter === "All" ||
                            i.category === libraryFilter),
                      )
                      .map((item) => (
                      <div key={item.id} className="mobile-library-card">
                        {item.previewUrl ? (
                          <img src={item.previewUrl} alt={item.title} className="mobile-library-card-img" />
                        ) : (
                          <div className="mobile-library-card-placeholder">
                            <span>{item.category[0]}</span>
                          </div>
                        )}
                        <div className="mobile-library-card-info">
                          <p className="mobile-library-card-title">{item.title}</p>
                          <p className="mobile-library-card-cat">{item.category}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      ) : activeTab === "explore" ? (
        <ExploreScreen
          category={exploreCategory}
          queryFilter={exploreQuery}
          savedIds={savedIds}
          onCategoryChange={(nextCat) => setExploreCategory(nextCat)}
          onClearQueryFilter={() => setExploreQuery("")}
          onOpenUniversalSearch={handleOpenUniversalSearch}
          onOpenCategories={() => openSubScreen("categories")}
          onToggleSave={handleToggleSave}
          onSelect={handleSelectWallpaper}
        />
      ) : activeTab === "search" ? (
        <UniversalSearchScreen
          initialQuery={searchQuery}
          initialCategory={searchCategory}
          knownItems={knownDiscoveryItems}
          onBack={goBackScreen}
          onSubmitSearch={handleSubmitSearch}
          onSelectItem={handleSelectWallpaper}
        />
      ) : activeTab === "search_results" ? (
        <SearchResultsScreen
          query={searchQuery}
          category={searchCategory}
          savedIds={savedIds}
          onBackToSearch={() => openSubScreen("search")}
          onEditSearch={() => openSubScreen("search")}
          onCategoryChange={(nextCat) => setSearchCategory(nextCat)}
          onResetSearch={() => {
            setSearchQuery("");
            setSearchCategory("all");
          }}
          onToggleSave={handleToggleSave}
          onSelect={handleSelectWallpaper}
        />
      ) : activeTab === "wallpapers" ? (
        <WallpapersListingScreen
          initialStyle={wallpaperStyleFilter}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenCategories={() => openSubScreen("wallpaper_categories")}
          onOpenSearch={handleOpenUniversalSearch}
          onOpenDownloadHistory={() => {
            setDownloadScreenTab("history");
            setActiveWallpaperDetail(null);
            openSubScreen("wallpaper_download");
          }}
          onToggleSave={handleToggleSave}
          onSelectWallpaper={handleSelectWallpaper}
        />
      ) : activeTab === "wallpaper_categories" ? (
        <WallpaperCategoriesScreen
          savedIds={savedIds}
          onBack={goBackScreen}
          onSelectStyleForListing={(styleName) =>
            handleOpenWallpapersListing(styleName)
          }
          onSelectWallpaper={handleSelectWallpaper}
          onToggleSave={handleToggleSave}
        />
      ) : activeTab === "wallpaper_detail" && selectedWallpaperId ? (
        <WallpaperDetailScreen
          wallpaperId={selectedWallpaperId}
          initialItem={selectedWallpaperItem}
          currentUserId={session?.user?.id ?? null}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenFullscreen={(detail) => {
            setActiveWallpaperDetail(detail);
            openSubScreen("wallpaper_fullscreen");
          }}
          onOpenDownload={(detail) => {
            setActiveWallpaperDetail(detail);
            setDownloadScreenTab("current");
            openSubScreen("wallpaper_download");
          }}
          onOpenApply={(detail) => {
            setActiveWallpaperDetail(detail);
            openSubScreen("wallpaper_apply");
          }}
          onToggleSave={handleToggleSave}
          onSelectRelated={(item) => handleSelectWallpaper(item)}
          onSearchTag={(tag) => handleSubmitSearch(tag, "wallpapers")}
          onRequireSignIn={() => promptSignIn("login")}
          onStartCheckout={(detail) =>
            startAssetCheckout({
              assetId: detail.id,
              assetType: "Wallpaper",
              categorySlug: "wallpapers",
              title: detail.title,
              imageUrl: detail.imageUrl,
              creatorHandle: detail.creatorHandle,
              basePriceInr: detail.priceInr,
            })
          }
        />
      ) : activeTab === "wallpaper_fullscreen" && activeWallpaperDetail ? (
        <FullscreenWallpaperPreviewScreen
          wallpaper={activeWallpaperDetail}
          isSaved={savedIds.includes(activeWallpaperDetail.id)}
          onBack={goBackScreen}
          onToggleSave={handleToggleSave}
          onOpenDownload={(detail) => {
            setActiveWallpaperDetail(detail);
            setDownloadScreenTab("current");
            openSubScreen("wallpaper_download");
          }}
          onOpenApply={(detail) => {
            setActiveWallpaperDetail(detail);
            openSubScreen("wallpaper_apply");
          }}
        />
      ) : activeTab === "wallpaper_download" ? (
        <WallpaperDownloadScreen
          wallpaper={activeWallpaperDetail}
          initialTab={downloadScreenTab}
          currentUserId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onOpenApply={(detail) => {
            setActiveWallpaperDetail(detail);
            openSubScreen("wallpaper_apply");
          }}
          onSelectHistoryWallpaper={(entry) =>
            handleSelectWallpaper({
              id: entry.wallpaperId,
              title: entry.title,
              category: entry.category,
              imageUrl: entry.imageUrl,
            })
          }
          onStartCheckout={(detail) =>
            startAssetCheckout({
              assetId: detail.id,
              assetType: "Wallpaper",
              categorySlug: "wallpapers",
              title: detail.title,
              imageUrl: detail.imageUrl,
              creatorHandle: detail.creatorHandle,
              basePriceInr: detail.priceInr,
            })
          }
        />
      ) : activeTab === "wallpaper_apply" && activeWallpaperDetail ? (
        <ApplyWallpaperScreen
          wallpaper={activeWallpaperDetail}
          currentUserId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onOpenDownload={(detail) => {
            setActiveWallpaperDetail(detail);
            setDownloadScreenTab("current");
            openSubScreen("wallpaper_download");
          }}
        />
      ) : activeTab === "themes" ? (
        <ThemesListingScreen
          initialPlatform={themePlatformFilter}
          activeCustomThemeId={activeCustomThemeId}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenCategories={() => openSubScreen("theme_categories")}
          onOpenSearch={handleOpenUniversalSearch}
          onOpenDownloadHistory={() => {
            setThemeDownloadTab("history");
            setSelectedThemeRecord(null);
            openSubScreen("theme_download");
          }}
          onToggleSave={(themeItem) => handleToggleSave(themeItem.id, "content")}
          onSelectTheme={handleSelectTheme}
        />
      ) : activeTab === "theme_categories" ? (
        <ThemeCategoriesScreen
          activeCustomThemeId={activeCustomThemeId}
          savedIds={savedIds}
          onBack={goBackScreen}
          onSelectPlatformForListing={(platform) =>
            handleOpenThemesListing(platform)
          }
          onSelectTheme={handleSelectTheme}
          onToggleSave={(themeItem) => handleToggleSave(themeItem.id, "content")}
        />
      ) : activeTab === "theme_detail" && selectedThemeId ? (
        <ThemeDetailScreen
          themeId={selectedThemeId}
          initialTheme={selectedThemeRecord}
          currentUserId={session?.user?.id ?? null}
          activeCustomThemeId={activeCustomThemeId}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenPreviewGallery={(detail) => {
            setSelectedThemeRecord(detail);
            openSubScreen("theme_preview");
          }}
          onOpenDownload={(detail) => {
            setSelectedThemeRecord(detail);
            setThemeDownloadTab("current");
            openSubScreen("theme_download");
          }}
          onOpenApplyInstructions={(detail) => {
            setSelectedThemeRecord(detail);
            openSubScreen("theme_apply");
          }}
          onApplyLiveTheme={handleApplyLiveTheme}
          onRemoveLiveTheme={handleRemoveTheme}
          onToggleSave={(themeItem) => handleToggleSave(themeItem.id, "content")}
          onSelectRelated={(themeItem) => handleSelectTheme(themeItem)}
          onRequireSignIn={() => promptSignIn("login")}
          onStartCheckout={(detail) =>
            startAssetCheckout({
              assetId: detail.id,
              assetType: "Theme",
              categorySlug: "themes",
              title: detail.title,
              imageUrl: detail.imageUrl,
              creatorHandle: detail.creatorHandle,
              basePriceInr: detail.priceInr,
            })
          }
        />
      ) : activeTab === "theme_preview" && selectedThemeRecord ? (
        <ThemePreviewScreen
          theme={selectedThemeRecord}
          isAppliedLive={activeCustomThemeId === selectedThemeRecord.id}
          onBack={goBackScreen}
          onApplyLiveTheme={handleApplyLiveTheme}
          onRemoveLiveTheme={handleRemoveTheme}
          onOpenDownload={(detail) => {
            setSelectedThemeRecord(detail);
            setThemeDownloadTab("current");
            openSubScreen("theme_download");
          }}
          onOpenApplyInstructions={(detail) => {
            setSelectedThemeRecord(detail);
            openSubScreen("theme_apply");
          }}
        />
      ) : activeTab === "theme_download" ? (
        <ThemeDownloadScreen
          theme={selectedThemeRecord}
          initialTab={themeDownloadTab}
          currentUserId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onOpenApply={(detail) => {
            setSelectedThemeRecord(detail);
            openSubScreen("theme_apply");
          }}
          onSelectHistoryTheme={(entry) =>
            handleSelectTheme({
              id: entry.themeId,
              title: entry.title,
              category: "Themes",
              categorySlug: "themes",
              style: entry.platformStyle,
              imageUrl: entry.imageUrl,
              creatorHandle: "@vignifycreator",
              downloadsCount: 0,
              viewsCount: 0,
              likesCount: 0,
              isFree: entry.isFree,
              priceInr: entry.priceInr,
              createdAt: entry.downloadedAt,
              isLive: false,
            })
          }
          onStartCheckout={(detail) =>
            startAssetCheckout({
              assetId: detail.id,
              assetType: "Theme",
              categorySlug: "themes",
              title: detail.title,
              imageUrl: detail.imageUrl,
              creatorHandle: detail.creatorHandle,
              basePriceInr: detail.priceInr,
            })
          }
        />
      ) : activeTab === "theme_apply" && selectedThemeRecord ? (
        <ApplyThemeScreen
          theme={selectedThemeRecord}
          currentUserId={session?.user?.id ?? null}
          isAppliedLive={activeCustomThemeId === selectedThemeRecord.id}
          onBack={goBackScreen}
          onApplyLiveTheme={handleApplyLiveTheme}
          onRemoveLiveTheme={handleRemoveTheme}
          onOpenDownload={(detail) => {
            setSelectedThemeRecord(detail);
            setThemeDownloadTab("current");
            openSubScreen("theme_download");
          }}
        />
      ) : activeTab === "icons" ? (
        <IconsListingScreen
          initialStyle={iconStyleFilter}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenIconsOfTheDay={() => openSubScreen("icons_of_the_day")}
          onOpenSearch={handleOpenUniversalSearch}
          onOpenDownloadHistory={() => {
            setIconDownloadTab("history");
            setSelectedIconPackRecord(null);
            openSubScreen("icon_download");
          }}
          onToggleSave={(pack) => handleToggleSave(pack.id, "content")}
          onSelectPack={handleSelectIconPack}
        />
      ) : activeTab === "icons_of_the_day" ? (
        <IconsOfTheDayScreen
          savedIds={savedIds}
          onBack={goBackScreen}
          onSelectPack={handleSelectIconPack}
          onSelectStyle={(style) => handleOpenIconsListing(style)}
          onToggleSave={(pack) => handleToggleSave(pack.id, "content")}
        />
      ) : activeTab === "icon_detail" && selectedIconPackId ? (
        <IconPackDetailScreen
          packId={selectedIconPackId}
          initialPack={selectedIconPackRecord}
          currentUserId={session?.user?.id ?? null}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenPreview={(detail) => {
            setSelectedIconPackRecord(detail);
            openSubScreen("icon_preview");
          }}
          onOpenDownload={(detail) => {
            setSelectedIconPackRecord(detail);
            setIconDownloadTab("current");
            openSubScreen("icon_download");
          }}
          onOpenApplyInstructions={(detail) => {
            setSelectedIconPackRecord(detail);
            openSubScreen("icon_apply");
          }}
          onToggleSave={(pack) => handleToggleSave(pack.id, "content")}
          onSelectRelated={(pack) => handleSelectIconPack(pack)}
          onRequireSignIn={() => promptSignIn("login")}
          onStartCheckout={(detail) =>
            startAssetCheckout({
              assetId: detail.id,
              assetType: "Icons",
              categorySlug: "icon-packs",
              title: detail.title,
              imageUrl: detail.imageUrl,
              creatorHandle: detail.creatorHandle,
              basePriceInr: detail.priceInr,
            })
          }
        />
      ) : activeTab === "icon_preview" && selectedIconPackRecord ? (
        <IconPackPreviewScreen
          pack={selectedIconPackRecord}
          onBack={goBackScreen}
          onOpenDownload={(detail) => {
            setSelectedIconPackRecord(detail);
            setIconDownloadTab("current");
            openSubScreen("icon_download");
          }}
          onOpenApplyInstructions={(detail) => {
            setSelectedIconPackRecord(detail);
            openSubScreen("icon_apply");
          }}
        />
      ) : activeTab === "icon_download" ? (
        <IconPackDownloadScreen
          pack={selectedIconPackRecord}
          initialTab={iconDownloadTab}
          currentUserId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onOpenApply={(detail) => {
            setSelectedIconPackRecord(detail);
            openSubScreen("icon_apply");
          }}
          onSelectHistoryPack={(entry) =>
            handleSelectIconPack({
              id: entry.packId,
              title: entry.title,
              category: "Icons",
              categorySlug: "icon-packs",
              style: entry.iconStyle,
              imageUrl: entry.imageUrl,
              creatorHandle: "@vignifycreator",
              downloadsCount: 0,
              viewsCount: 0,
              likesCount: 0,
              isFree: entry.isFree,
              priceInr: entry.priceInr,
              createdAt: entry.downloadedAt,
              isLive: false,
            })
          }
          onStartCheckout={(detail) =>
            startAssetCheckout({
              assetId: detail.id,
              assetType: "Icons",
              categorySlug: "icon-packs",
              title: detail.title,
              imageUrl: detail.imageUrl,
              creatorHandle: detail.creatorHandle,
              basePriceInr: detail.priceInr,
            })
          }
        />
      ) : activeTab === "icon_apply" && selectedIconPackRecord ? (
        <ApplyIconsScreen
          pack={selectedIconPackRecord}
          currentUserId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onOpenDownload={(detail) => {
            setSelectedIconPackRecord(detail);
            setIconDownloadTab("current");
            openSubScreen("icon_download");
          }}
        />
      ) : activeTab === "ringtones" ? (
        <RingtonesListingScreen
          initialCategory={ringtoneCategoryFilter}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenCategories={() => openSubScreen("ringtone_categories")}
          onOpenSearch={handleOpenUniversalSearch}
          onOpenDownloadHistory={() => {
            setRingtoneDownloadTab("history");
            setSelectedRingtoneRecord(null);
            openSubScreen("ringtone_download");
          }}
          onToggleSave={(ringtone) => handleToggleSave(ringtone.id, "content")}
          onSelectRingtone={handleSelectRingtone}
        />
      ) : activeTab === "ringtone_categories" ? (
        <RingtoneCategoriesScreen
          savedIds={savedIds}
          onBack={goBackScreen}
          onSelectCategoryForListing={(category) =>
            handleOpenRingtonesListing(category)
          }
          onSelectRingtone={handleSelectRingtone}
          onToggleSave={(ringtone) => handleToggleSave(ringtone.id, "content")}
        />
      ) : activeTab === "ringtone_detail" && selectedRingtoneId ? (
        <RingtoneDetailScreen
          ringtoneId={selectedRingtoneId}
          initialRingtone={selectedRingtoneRecord}
          currentUserId={session?.user?.id ?? null}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenPlayer={(detail) => {
            setSelectedRingtoneRecord(detail);
            openSubScreen("ringtone_player");
          }}
          onOpenDownload={(detail) => {
            setSelectedRingtoneRecord(detail);
            setRingtoneDownloadTab("current");
            openSubScreen("ringtone_download");
          }}
          onOpenSetInstructions={(detail) => {
            setSelectedRingtoneRecord(detail);
            openSubScreen("ringtone_set");
          }}
          onToggleSave={(ringtone) => handleToggleSave(ringtone.id, "content")}
          onSelectRelated={(ringtone) => handleSelectRingtone(ringtone)}
          onRequireSignIn={() => promptSignIn("login", "favorites")}
          onStartCheckout={(detail) =>
            startAssetCheckout({
              assetId: detail.id,
              assetType: "Ringtone",
              categorySlug: "ringtones",
              title: detail.title,
              imageUrl: detail.imageUrl,
              creatorHandle: detail.creatorHandle,
              basePriceInr: detail.priceInr,
            })
          }
        />
      ) : activeTab === "ringtone_player" && selectedRingtoneRecord ? (
        <AudioPlayerScreen
          ringtone={selectedRingtoneRecord}
          isSaved={savedIds.includes(selectedRingtoneRecord.id)}
          onBack={goBackScreen}
          onToggleSave={(ringtone) => handleToggleSave(ringtone.id, "content")}
          onOpenDownload={(detail) => {
            setSelectedRingtoneRecord(detail);
            setRingtoneDownloadTab("current");
            openSubScreen("ringtone_download");
          }}
          onOpenSetInstructions={(detail) => {
            setSelectedRingtoneRecord(detail);
            openSubScreen("ringtone_set");
          }}
        />
      ) : activeTab === "ringtone_download" ? (
        <RingtoneDownloadScreen
          ringtone={selectedRingtoneRecord}
          initialTab={ringtoneDownloadTab}
          currentUserId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onOpenSetInstructions={(detail) => {
            setSelectedRingtoneRecord(detail);
            openSubScreen("ringtone_set");
          }}
          onSelectHistoryRingtone={(entry) =>
            handleSelectRingtone({
              id: entry.ringtoneId,
              title: entry.title,
              category: "Ringtones",
              categorySlug: "ringtones",
              style: entry.ringtoneCategory,
              imageUrl: entry.imageUrl,
              creatorHandle: "@vignifycreator",
              downloadsCount: 0,
              viewsCount: 0,
              likesCount: 0,
              isFree: entry.isFree,
              priceInr: entry.priceInr,
              createdAt: entry.downloadedAt,
              isLive: false,
            })
          }
          onStartCheckout={(detail) =>
            startAssetCheckout({
              assetId: detail.id,
              assetType: "Ringtone",
              categorySlug: "ringtones",
              title: detail.title,
              imageUrl: detail.imageUrl,
              creatorHandle: detail.creatorHandle,
              basePriceInr: detail.priceInr,
            })
          }
        />
      ) : activeTab === "ringtone_set" && selectedRingtoneRecord ? (
        <SetRingtoneScreen
          ringtone={selectedRingtoneRecord}
          currentUserId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onOpenDownload={(detail) => {
            setSelectedRingtoneRecord(detail);
            setRingtoneDownloadTab("current");
            openSubScreen("ringtone_download");
          }}
        />
      ) : activeTab === "widgets" ? (
        <WidgetsListingScreen
          initialCategory={widgetCategoryFilter}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenCategories={() => openSubScreen("widget_categories")}
          onOpenSearch={handleOpenUniversalSearch}
          onToggleSave={(widget) => handleToggleSave(widget.id, "content")}
          onSelectWidget={handleSelectWidget}
        />
      ) : activeTab === "widget_categories" ? (
        <WidgetCategoriesScreen
          savedIds={savedIds}
          onBack={goBackScreen}
          onSelectCategoryForListing={(category) =>
            handleOpenWidgetsListing(category)
          }
          onSelectWidget={handleSelectWidget}
          onToggleSave={(widget) => handleToggleSave(widget.id, "content")}
        />
      ) : activeTab === "widget_detail" && selectedWidgetId ? (
        <WidgetDetailScreen
          widgetId={selectedWidgetId}
          initialWidget={selectedWidgetRecord}
          activeConfig={selectedWidgetConfig}
          currentUserId={session?.user?.id ?? null}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenPreview={(detail, cfg) => {
            setSelectedWidgetRecord(detail);
            setSelectedWidgetConfig(cfg);
            openSubScreen("widget_preview");
          }}
          onOpenCustomize={(detail, cfg) => {
            setSelectedWidgetRecord(detail);
            setSelectedWidgetConfig(cfg);
            openSubScreen("widget_customize");
          }}
          onOpenAddInstructions={(detail, cfg) => {
            setSelectedWidgetRecord(detail);
            setSelectedWidgetConfig(cfg);
            openSubScreen("widget_add");
          }}
          onToggleSave={(widget) => handleToggleSave(widget.id, "content")}
          onSelectRelated={(widget) => handleSelectWidget(widget)}
          onRequireSignIn={() => promptSignIn("login", "favorites")}
        />
      ) : activeTab === "widget_preview" && selectedWidgetRecord ? (
        <WidgetPreviewScreen
          widget={selectedWidgetRecord}
          config={selectedWidgetConfig}
          onBack={goBackScreen}
          onOpenCustomize={(detail, cfg) => {
            setSelectedWidgetRecord(detail);
            setSelectedWidgetConfig(cfg);
            openSubScreen("widget_customize");
          }}
          onOpenAddInstructions={(detail, cfg) => {
            setSelectedWidgetRecord(detail);
            setSelectedWidgetConfig(cfg);
            openSubScreen("widget_add");
          }}
        />
      ) : activeTab === "widget_customize" && selectedWidgetRecord ? (
        <WidgetCustomizationScreen
          widget={selectedWidgetRecord}
          initialConfig={selectedWidgetConfig}
          onBack={goBackScreen}
          onConfigSaved={(nextConfig) => setSelectedWidgetConfig(nextConfig)}
          onOpenAddInstructions={(detail, cfg) => {
            setSelectedWidgetRecord(detail);
            setSelectedWidgetConfig(cfg);
            openSubScreen("widget_add");
          }}
        />
      ) : activeTab === "widget_add" && selectedWidgetRecord ? (
        <AddWidgetScreen
          widget={selectedWidgetRecord}
          config={selectedWidgetConfig}
          currentUserId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onOpenCustomize={(detail, cfg) => {
            setSelectedWidgetRecord(detail);
            setSelectedWidgetConfig(cfg);
            openSubScreen("widget_customize");
          }}
          onStartCheckout={(detail) =>
            startAssetCheckout({
              assetId: detail.id,
              assetType: "Widget",
              categorySlug: "widgets",
              title: detail.title,
              imageUrl: detail.imageUrl,
              creatorHandle: detail.creatorHandle,
              basePriceInr: detail.priceInr,
            })
          }
        />
      ) : activeTab === "live_wallpapers" ? (
        <LiveWallpapersListingScreen
          initialCategory={liveWallpaperCategoryFilter}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenCategories={() => openSubScreen("live_wallpaper_categories")}
          onOpenSearch={handleOpenUniversalSearch}
          onOpenDownloadHistory={() => {
            setLiveWallpaperDownloadTab("history");
            setSelectedLiveWallpaperRecord(null);
            openSubScreen("live_wallpaper_download");
          }}
          onToggleSave={(wp) => handleToggleSave(wp.id, "content")}
          onSelectWallpaper={handleSelectLiveWallpaper}
        />
      ) : activeTab === "live_wallpaper_categories" ? (
        <LiveWallpaperCategoriesScreen
          savedIds={savedIds}
          onBack={goBackScreen}
          onSelectCategoryForListing={(category) =>
            handleOpenLiveWallpapersListing(category)
          }
          onSelectWallpaper={handleSelectLiveWallpaper}
          onToggleSave={(wp) => handleToggleSave(wp.id, "content")}
        />
      ) : activeTab === "live_wallpaper_detail" && selectedLiveWallpaperId ? (
        <LiveWallpaperDetailScreen
          wallpaperId={selectedLiveWallpaperId}
          initialWallpaper={selectedLiveWallpaperRecord}
          currentUserId={session?.user?.id ?? null}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenPreview={(detail) => {
            setSelectedLiveWallpaperRecord(detail);
            openSubScreen("live_wallpaper_preview");
          }}
          onOpenDownload={(detail) => {
            setSelectedLiveWallpaperRecord(detail);
            setLiveWallpaperDownloadTab("current");
            openSubScreen("live_wallpaper_download");
          }}
          onOpenApply={(detail) => {
            setSelectedLiveWallpaperRecord(detail);
            openSubScreen("live_wallpaper_apply");
          }}
          onToggleSave={(wp) => handleToggleSave(wp.id, "content")}
          onSelectRelated={(wp) => handleSelectLiveWallpaper(wp)}
          onRequireSignIn={() => promptSignIn("login", "favorites")}
        />
      ) : activeTab === "live_wallpaper_preview" && selectedLiveWallpaperRecord ? (
        <LiveWallpaperPreviewScreen
          wallpaper={selectedLiveWallpaperRecord}
          onBack={goBackScreen}
          onOpenDownload={(detail) => {
            setSelectedLiveWallpaperRecord(detail);
            setLiveWallpaperDownloadTab("current");
            openSubScreen("live_wallpaper_download");
          }}
          onOpenApply={(detail) => {
            setSelectedLiveWallpaperRecord(detail);
            openSubScreen("live_wallpaper_apply");
          }}
        />
      ) : activeTab === "live_wallpaper_download" ? (
        <LiveWallpaperDownloadScreen
          wallpaper={selectedLiveWallpaperRecord}
          initialTab={liveWallpaperDownloadTab}
          currentUserId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onOpenApply={(detail) => {
            setSelectedLiveWallpaperRecord(detail);
            openSubScreen("live_wallpaper_apply");
          }}
          onSelectHistoryWallpaper={(entry) =>
            handleSelectLiveWallpaper({
              id: entry.wallpaperId,
              title: entry.title,
              category: "Live Wallpapers",
              categorySlug: "live-wallpapers",
              style: entry.qualityMode,
              imageUrl: entry.imageUrl,
              resolution: entry.resolutionLabel,
              creatorHandle: "@vignifycreator",
              downloadsCount: 0,
              viewsCount: 0,
              likesCount: 0,
              isFree: entry.isFree,
              priceInr: entry.priceInr,
              createdAt: entry.downloadedAt,
              isLive: false,
            })
          }
          onStartCheckout={(detail) =>
            startAssetCheckout({
              assetId: detail.id,
              assetType: "Live Wallpaper",
              categorySlug: "live-wallpapers",
              title: detail.title,
              imageUrl: detail.imageUrl,
              creatorHandle: detail.creatorHandle,
              basePriceInr: detail.priceInr,
            })
          }
        />
      ) : activeTab === "live_wallpaper_apply" && selectedLiveWallpaperRecord ? (
        <ApplyLiveWallpaperScreen
          wallpaper={selectedLiveWallpaperRecord}
          currentUserId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onOpenDownload={(detail) => {
            setSelectedLiveWallpaperRecord(detail);
            setLiveWallpaperDownloadTab("current");
            openSubScreen("live_wallpaper_download");
          }}
          onStartCheckout={(detail) =>
            startAssetCheckout({
              assetId: detail.id,
              assetType: "Live Wallpaper",
              categorySlug: "live-wallpapers",
              title: detail.title,
              imageUrl: detail.imageUrl,
              creatorHandle: detail.creatorHandle,
              basePriceInr: detail.priceInr,
            })
          }
        />
      ) : activeTab === "controls" ? (
        <ControlsListingScreen
          initialCategory={controlCategoryFilter}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenCategories={() => openSubScreen("control_categories")}
          onOpenSearch={handleOpenUniversalSearch}
          onToggleSave={(pack) => handleToggleSave(pack.id, "content")}
          onSelectPack={handleSelectControlPack}
        />
      ) : activeTab === "control_categories" ? (
        <ControlCategoriesScreen
          savedIds={savedIds}
          onBack={goBackScreen}
          onSelectCategoryForListing={(category) =>
            handleOpenControlsListing(category)
          }
          onSelectPack={handleSelectControlPack}
          onToggleSave={(pack) => handleToggleSave(pack.id, "content")}
        />
      ) : activeTab === "control_detail" && selectedControlPackId ? (
        <ControlPackDetailScreen
          packId={selectedControlPackId}
          initialPack={selectedControlPackRecord}
          activeConfig={selectedControlPackConfig}
          currentUserId={session?.user?.id ?? null}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenPreview={(pack, cfg) => {
            setSelectedControlPackRecord(pack);
            setSelectedControlPackConfig(cfg);
            openSubScreen("control_preview");
          }}
          onOpenCustomize={(pack, cfg) => {
            setSelectedControlPackRecord(pack);
            setSelectedControlPackConfig(cfg);
            openSubScreen("control_customize");
          }}
          onOpenApply={(pack, cfg) => {
            setSelectedControlPackRecord(pack);
            setSelectedControlPackConfig(cfg);
            openSubScreen("control_apply");
          }}
          onToggleSave={(pack) => handleToggleSave(pack.id, "content")}
          onSelectRelated={(pack) => handleSelectControlPack(pack)}
          onRequireSignIn={() => promptSignIn("login", "favorites")}
        />
      ) : activeTab === "control_preview" && selectedControlPackRecord ? (
        <ControlCenterPreviewScreen
          pack={selectedControlPackRecord}
          config={selectedControlPackConfig}
          onBack={goBackScreen}
          onOpenCustomize={(pack, cfg) => {
            setSelectedControlPackRecord(pack);
            setSelectedControlPackConfig(cfg);
            openSubScreen("control_customize");
          }}
          onOpenApply={(pack, cfg) => {
            setSelectedControlPackRecord(pack);
            setSelectedControlPackConfig(cfg);
            openSubScreen("control_apply");
          }}
        />
      ) : activeTab === "control_customize" && selectedControlPackRecord ? (
        <ControlCustomizationScreen
          pack={selectedControlPackRecord}
          initialConfig={selectedControlPackConfig}
          onBack={goBackScreen}
          onConfigSaved={(nextConfig) => setSelectedControlPackConfig(nextConfig)}
          onOpenApply={(pack, cfg) => {
            setSelectedControlPackRecord(pack);
            setSelectedControlPackConfig(cfg);
            openSubScreen("control_apply");
          }}
        />
      ) : activeTab === "control_apply" && selectedControlPackRecord ? (
        <ApplyControlsScreen
          pack={selectedControlPackRecord}
          config={selectedControlPackConfig}
          currentUserId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onOpenCustomize={(pack, cfg) => {
            setSelectedControlPackRecord(pack);
            setSelectedControlPackConfig(cfg);
            openSubScreen("control_customize");
          }}
          onStartCheckout={(pack) =>
            startAssetCheckout({
              assetId: pack.id,
              assetType: "Controls",
              categorySlug: "controls",
              title: pack.title,
              imageUrl: pack.imageUrl,
              creatorHandle: pack.creatorHandle,
              basePriceInr: pack.priceInr,
            })
          }
        />
      ) : activeTab === "collections_hub" ? (
        <MyCollectionsHubScreen
          userId={session?.user?.id ?? null}
          savedIds={savedIds}
          localUploads={library}
          onBack={goBackScreen}
          onOpenAllOwned={() => openSubScreen("owned_items")}
          onOpenMyUploads={() => openSubScreen("my_uploads")}
          onOpenMyPurchases={() => openSubScreen("my_purchases")}
          onOpenDownloadedItems={() => openSubScreen("downloaded_items")}
          onOpenLikedItems={() => openSubScreen("liked_items")}
          onOpenSavedCollections={() => openSubScreen("saved_collections")}
          onSelectOwnedAsset={handleSelectOwnedAsset}
        />
      ) : activeTab === "owned_items" ? (
        <AllOwnedItemsScreen
          userId={session?.user?.id ?? null}
          localUploads={library}
          onBack={goBackScreen}
          onSelectOwnedAsset={handleSelectOwnedAsset}
        />
      ) : activeTab === "my_uploads" ? (
        <MyUploadsScreen
          userId={session?.user?.id ?? null}
          localUploads={library}
          onBack={goBackScreen}
          onLaunchUploadWizard={handleOpenUpload}
          onSelectUploadedAsset={handleSelectOwnedAsset}
        />
      ) : activeTab === "my_purchases" ? (
        <MyPurchasesScreen
          userId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onBrowseStore={() => handleOpenExplore("all")}
          onSelectPurchasedAsset={handleSelectOwnedAsset}
          onOpenOrderHistory={() => openSubScreen("order_history")}
          onOpenCreditWallet={() => openSubScreen("ai_credit_wallet")}
        />
      ) : activeTab === "downloaded_items" ? (
        <DownloadedItemsScreen
          userId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onBrowseExplore={() => handleOpenExplore("all")}
          onSelectDownloadedAsset={handleSelectOwnedAsset}
          onOpenDownloadsManager={() =>
            openSubScreen("system_downloads_manager")
          }
          onOpenOfflineContent={() => openSubScreen("system_offline_content")}
        />
      ) : activeTab === "liked_items" ? (
        <LikedItemsScreen
          userId={session?.user?.id ?? null}
          savedIds={savedIds}
          onBack={goBackScreen}
          onBrowseExplore={() => handleOpenExplore("all")}
          onSelectLikedAsset={handleSelectOwnedAsset}
          onUnlikeAsset={(asset) =>
            handleToggleSave(
              asset.id,
              asset.assetType === "Wallpaper" ? "wallpaper" : "content",
            )
          }
        />
      ) : activeTab === "saved_collections" ? (
        <SavedCollectionsScreen
          userId={session?.user?.id ?? null}
          onBack={goBackScreen}
        />
      ) : activeTab === "creators" ? (
        <DiscoverCreatorsScreen
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireAuth={handleRequireCreatorAuth}
          onSelectCreator={handleOpenCreatorProfile}
          onOpenFollowing={() => openSubScreen("creator_following")}
        />
      ) : activeTab === "creator_profile" ? (
        <CreatorProfileScreen
          creatorIdOrHandle={selectedCreatorHandle}
          initialCreator={selectedCreatorRecord}
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireAuth={handleRequireCreatorAuth}
          onSelectUploadAsset={handleSelectCreatorUploadAsset}
          onSelectCreator={handleOpenCreatorProfile}
          onOpenUploads={(creatorRecord, creatorUploads) => {
            setSelectedCreatorRecord(creatorRecord);
            setSelectedCreatorHandle(creatorRecord.slug || creatorRecord.handle);
            setSelectedCreatorUploads(creatorUploads);
            openSubScreen("creator_uploads");
          }}
          onOpenFollowers={(creatorRecord) => {
            setSelectedCreatorRecord(creatorRecord);
            setSelectedCreatorHandle(creatorRecord.slug || creatorRecord.handle);
            openSubScreen("creator_followers");
          }}
          onOpenFollowing={() => openSubScreen("creator_following")}
          onOpenReviews={(creatorRecord) => {
            setSelectedCreatorRecord(creatorRecord);
            setSelectedCreatorHandle(creatorRecord.slug || creatorRecord.handle);
            openSubScreen("creator_reviews");
          }}
        />
      ) : activeTab === "creator_uploads" ? (
        <CreatorUploadsScreen
          creator={selectedCreatorRecord}
          initialUploads={selectedCreatorUploads}
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireAuth={handleRequireCreatorAuth}
          onLaunchUploadWizard={handleOpenUpload}
          onSelectUploadAsset={handleSelectCreatorUploadAsset}
        />
      ) : activeTab === "creator_following" ? (
        <FollowingCreatorsScreen
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onOpenDiscover={() => openSubScreen("creators")}
          onSelectCreator={handleOpenCreatorProfile}
          onRequireAuth={handleRequireCreatorAuth}
        />
      ) : activeTab === "creator_followers" ? (
        <CreatorFollowersScreen
          creator={selectedCreatorRecord ?? CURATED_CREATORS[0]}
          viewerHandle={
            session?.user?.email
              ? `@${session.user.email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "")}`
              : "@vignify_user"
          }
          onBack={goBackScreen}
          onOpenDiscover={() => openSubScreen("creators")}
        />
      ) : activeTab === "creator_reviews" ? (
        <CreatorReviewsScreen
          creator={selectedCreatorRecord ?? CURATED_CREATORS[0]}
          isAuthenticated={Boolean(session)}
          viewerHandle={
            session?.user?.email
              ? `@${session.user.email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "")}`
              : "@vignify_user"
          }
          viewerName={
            (session?.user?.user_metadata?.full_name as string | undefined) ||
            session?.user?.email?.split("@")[0] ||
            "Vignify Member"
          }
          onBack={goBackScreen}
          onRequireAuth={handleRequireCreatorAuth}
        />
      ) : activeTab === "become_creator" ? (
        <BecomeCreatorScreen
          userId={session?.user?.id ?? null}
          defaultDisplayName={
            (session?.user?.user_metadata?.full_name as string | undefined) ||
            session?.user?.email?.split("@")[0] ||
            ""
          }
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireAuth={handleRequireCreatorAuth}
          onOpenDashboard={() => openSubScreen("creator_dashboard")}
        />
      ) : activeTab === "creator_dashboard" ? (
        <CreatorDashboardScreen
          userId={session?.user?.id ?? null}
          isAuthenticated={Boolean(session)}
          localUploads={library}
          onBack={goBackScreen}
          onRequireAuth={handleRequireCreatorAuth}
          onOpenOnboarding={() => openSubScreen("become_creator")}
          onOpenUploadWizard={() => openSubScreen("creator_upload_wizard")}
          onOpenContentManager={() => openSubScreen("creator_content_manager")}
          onOpenPerformance={() => openSubScreen("creator_performance")}
          onOpenEarnings={() => openSubScreen("creator_earnings")}
          onOpenPayoutAccount={() => openSubScreen("creator_payout_account")}
          onOpenWithdrawal={() => openSubScreen("creator_withdrawal")}
          onOpenTransactions={() => openSubScreen("creator_transactions")}
          onSelectSubmission={(record) => {
            setSelectedDashboardSubmission(record);
            openSubScreen("creator_upload_detail");
          }}
        />
      ) : activeTab === "creator_upload_wizard" ? (
        <CreatorUploadWizardScreen
          userId={session?.user?.id ?? null}
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireAuth={handleRequireCreatorAuth}
          onOpenSubmissionDetails={(record) => {
            setSelectedDashboardSubmission(record);
            openSubScreen("creator_upload_detail");
          }}
          onOpenSubmissionPreview={(record) => {
            setSelectedDashboardSubmission(record);
            openSubScreen("creator_upload_preview");
          }}
        />
      ) : activeTab === "creator_upload_detail" ? (
        <CreatorUploadDetailScreen
          submissionId={selectedDashboardSubmission?.id ?? ""}
          initialRecord={selectedDashboardSubmission}
          userId={session?.user?.id ?? null}
          localUploads={library}
          onBack={goBackScreen}
          onOpenPreview={(record) => {
            setSelectedDashboardSubmission(record);
            openSubScreen("creator_upload_preview");
          }}
          onOpenPerformance={() => openSubScreen("creator_performance")}
          onDeleted={() => {
            setSelectedDashboardSubmission(null);
            openSubScreen("creator_content_manager");
          }}
        />
      ) : activeTab === "creator_upload_preview" ? (
        <CreatorUploadPreviewScreen
          submissionId={selectedDashboardSubmission?.id ?? ""}
          initialRecord={selectedDashboardSubmission}
          userId={session?.user?.id ?? null}
          localUploads={library}
          onBack={goBackScreen}
          onEditDetails={(record) => {
            setSelectedDashboardSubmission(record);
            openSubScreen("creator_upload_detail");
          }}
        />
      ) : activeTab === "creator_content_manager" ? (
        <CreatorContentManagerScreen
          userId={session?.user?.id ?? null}
          localUploads={library}
          onBack={goBackScreen}
          onOpenUploadWizard={() => openSubScreen("creator_upload_wizard")}
          onSelectSubmission={(record) => {
            setSelectedDashboardSubmission(record);
            openSubScreen("creator_upload_detail");
          }}
        />
      ) : activeTab === "creator_performance" ? (
        <ContentPerformanceScreen
          userId={session?.user?.id ?? null}
          localUploads={library}
          onBack={goBackScreen}
          onOpenUploadWizard={() => openSubScreen("creator_upload_wizard")}
          onSelectSubmission={(record) => {
            setSelectedDashboardSubmission(record);
            openSubScreen("creator_upload_detail");
          }}
        />
      ) : activeTab === "creator_earnings" ? (
        <CreatorEarningsScreen
          userId={session?.user?.id ?? null}
          localUploads={library}
          onBack={goBackScreen}
          onOpenPayoutAccount={() => openSubScreen("creator_payout_account")}
          onOpenWithdrawal={() => openSubScreen("creator_withdrawal")}
          onOpenTransactions={() => openSubScreen("creator_transactions")}
        />
      ) : activeTab === "creator_payout_account" ? (
        <CreatorPayoutAccountScreen
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireAuth={handleRequireCreatorAuth}
        />
      ) : activeTab === "creator_withdrawal" ? (
        <WithdrawalRequestScreen
          userId={session?.user?.id ?? null}
          isAuthenticated={Boolean(session)}
          localUploads={library}
          onBack={goBackScreen}
          onRequireAuth={handleRequireCreatorAuth}
          onOpenPayoutAccount={() => openSubScreen("creator_payout_account")}
          onOpenTransactions={() => openSubScreen("creator_transactions")}
        />
      ) : activeTab === "creator_transactions" ? (
        <CreatorTransactionHistoryScreen
          userId={session?.user?.id ?? null}
          localUploads={library}
          onBack={goBackScreen}
        />
      ) : activeTab === "ai_studio" ? (
        <AiStudioDashboardScreen
          onBack={goBackScreen}
          onSelectCreationTypeHub={() => openSubScreen("ai_select_type")}
          onSelectTypeGenerator={(typeId) => {
            openAiGeneratorForType(typeId);
          }}
          onOpenPromptBuilder={() => openSubScreen("ai_prompt_builder")}
          onOpenAdvancedSettings={() => openSubScreen("ai_advanced_settings")}
          onOpenHistory={() => openSubScreen("ai_history")}
          onOpenCreditsUsage={() => openSubScreen("ai_credits_usage")}
          onOpenJob={(job) => {
            setActiveAiJob(job);
            setActiveAiVariant(job.variants[0] ?? null);
            openSubScreen(job.status === "completed" ? "ai_results" : "ai_progress");
          }}
        />
      ) : activeTab === "ai_select_type" ? (
        <SelectAiCreationTypeScreen
          onBack={goBackScreen}
          onSelectType={(typeId) => {
            openAiGeneratorForType(typeId);
          }}
          onOpenPromptBuilder={() => openSubScreen("ai_prompt_builder")}
        />
      ) : activeTab === "ai_wallpaper_gen" ? (
        <AiWallpaperGeneratorScreen
          externalPromptDraft={aiDraftRequest}
          onBack={goBackScreen}
          onOpenPromptBuilder={(draft) => {
            setAiDraftRequest(draft);
            openSubScreen("ai_prompt_builder");
          }}
          onOpenAdvancedSettings={() => openSubScreen("ai_advanced_settings")}
          onReviewCostAndGenerate={(draft) => {
            setAiDraftRequest(draft);
            openSubScreen("ai_cost_preview");
          }}
        />
      ) : activeTab === "ai_theme_gen" ? (
        <AiThemeGeneratorScreen
          externalPromptDraft={aiDraftRequest}
          onBack={goBackScreen}
          onOpenPromptBuilder={(draft) => {
            setAiDraftRequest(draft);
            openSubScreen("ai_prompt_builder");
          }}
          onOpenAdvancedSettings={() => openSubScreen("ai_advanced_settings")}
          onReviewCostAndGenerate={(draft) => {
            setAiDraftRequest(draft);
            openSubScreen("ai_cost_preview");
          }}
        />
      ) : activeTab === "ai_icon_gen" ? (
        <AiIconPackGeneratorScreen
          externalPromptDraft={aiDraftRequest}
          onBack={goBackScreen}
          onOpenPromptBuilder={(draft) => {
            setAiDraftRequest(draft);
            openSubScreen("ai_prompt_builder");
          }}
          onOpenAdvancedSettings={() => openSubScreen("ai_advanced_settings")}
          onReviewCostAndGenerate={(draft) => {
            setAiDraftRequest(draft);
            openSubScreen("ai_cost_preview");
          }}
        />
      ) : activeTab === "ai_widget_gen" ? (
        <AiWidgetGeneratorScreen
          externalPromptDraft={aiDraftRequest}
          onBack={goBackScreen}
          onOpenPromptBuilder={(draft) => {
            setAiDraftRequest(draft);
            openSubScreen("ai_prompt_builder");
          }}
          onOpenAdvancedSettings={() => openSubScreen("ai_advanced_settings")}
          onReviewCostAndGenerate={(draft) => {
            setAiDraftRequest(draft);
            openSubScreen("ai_cost_preview");
          }}
        />
      ) : activeTab === "ai_controls_gen" ? (
        <AiControlsGeneratorScreen
          externalPromptDraft={aiDraftRequest}
          onBack={goBackScreen}
          onOpenPromptBuilder={(draft) => {
            setAiDraftRequest(draft);
            openSubScreen("ai_prompt_builder");
          }}
          onOpenAdvancedSettings={() => openSubScreen("ai_advanced_settings")}
          onReviewCostAndGenerate={(draft) => {
            setAiDraftRequest(draft);
            openSubScreen("ai_cost_preview");
          }}
        />
      ) : activeTab === "ai_ringtone_gen" ? (
        <AiRingtoneGeneratorScreen
          externalPromptDraft={aiDraftRequest}
          onBack={goBackScreen}
          onOpenPromptBuilder={(draft) => {
            setAiDraftRequest(draft);
            openSubScreen("ai_prompt_builder");
          }}
          onOpenAdvancedSettings={() => openSubScreen("ai_advanced_settings")}
          onReviewCostAndGenerate={(draft) => {
            setAiDraftRequest(draft);
            openSubScreen("ai_cost_preview");
          }}
        />
      ) : activeTab === "ai_live_wallpaper_gen" ? (
        <AiLiveWallpaperGeneratorScreen
          externalPromptDraft={aiDraftRequest}
          onBack={goBackScreen}
          onOpenPromptBuilder={(draft) => {
            setAiDraftRequest(draft);
            openSubScreen("ai_prompt_builder");
          }}
          onOpenAdvancedSettings={() => openSubScreen("ai_advanced_settings")}
          onReviewCostAndGenerate={(draft) => {
            setAiDraftRequest(draft);
            openSubScreen("ai_cost_preview");
          }}
        />
      ) : activeTab === "ai_prompt_builder" ? (
        <AiPromptBuilderScreen
          initialDraft={aiDraftRequest}
          onBack={goBackScreen}
          onApplyPromptDraft={(draft) => {
            setAiDraftRequest(draft);
            openAiGeneratorForType(draft.creationType);
          }}
        />
      ) : activeTab === "ai_advanced_settings" ? (
        <AiAdvancedSettingsScreen onBack={goBackScreen} />
      ) : activeTab === "ai_cost_preview" ? (
        <AiGenerationCostPreviewScreen
          draft={
            aiDraftRequest ?? {
              creationType: "wallpaper",
              prompt: "Neon cyber horizon 4K AMOLED artwork",
              negativePrompt: "",
              aspectRatio: getAiTypeDescriptor("wallpaper").defaultAspectRatio,
              stylePreset: getAiTypeDescriptor("wallpaper").defaultStyle,
              typeSpecificOption: getAiTypeDescriptor("wallpaper").defaultOption,
              variationCount: 4,
            }
          }
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireAuth={handleRequireCreatorAuth}
          onOpenCreditsUsage={() => openSubScreen("ai_credits_usage")}
          onOpenSettings={() => openSubScreen("ai_advanced_settings")}
          onJobQueued={(job) => {
            setActiveAiJob(job);
            setActiveAiVariant(job.variants[0] ?? null);
            openSubScreen("ai_progress");
          }}
        />
      ) : activeTab === "ai_progress" ? (
        <AiGenerationProgressScreen
          jobId={activeAiJob?.id ?? getSavedAiJobs()[0]?.id ?? ""}
          initialJob={activeAiJob}
          onBack={goBackScreen}
          onJobUpdated={(job) => {
            setActiveAiJob(job);
            if (job.variants[0]) setActiveAiVariant(job.variants[0]);
          }}
          onOpenResults={(job) => {
            setActiveAiJob(job);
            setActiveAiVariant(job.variants[0] ?? null);
            openSubScreen("ai_results");
          }}
        />
      ) : activeTab === "ai_results" && (activeAiJob ?? getSavedAiJobs()[0]) ? (
        <AiGenerationResultsScreen
          job={(activeAiJob ?? getSavedAiJobs()[0])!}
          onBack={goBackScreen}
          onOpenPreview={(job, variant) => {
            setActiveAiJob(job);
            setActiveAiVariant(variant);
            openSubScreen("ai_preview");
          }}
          onOpenRefine={(job) => {
            setActiveAiJob(job);
            openSubScreen("ai_regenerate");
          }}
          onOpenEditStudio={(job, variant) => {
            setActiveAiJob(job);
            setActiveAiVariant(variant);
            openSubScreen("ai_edit_studio");
          }}
          onOpenSaveCollections={(job, variant) => {
            setActiveAiJob(job);
            setActiveAiVariant(variant);
            openSubScreen("ai_save_collections");
          }}
          onOpenPublishMarketplace={(job, variant) => {
            setActiveAiJob(job);
            setActiveAiVariant(variant);
            openSubScreen("ai_publish_marketplace");
          }}
        />
      ) : activeTab === "ai_preview" && (activeAiJob ?? getSavedAiJobs()[0]) ? (
        <AiPreviewScreen
          job={(activeAiJob ?? getSavedAiJobs()[0])!}
          variant={
            activeAiVariant ??
            (activeAiJob ?? getSavedAiJobs()[0])!.variants[0]
          }
          onBack={goBackScreen}
          onOpenEditStudio={(job, variant) => {
            setActiveAiJob(job);
            setActiveAiVariant(variant);
            openSubScreen("ai_edit_studio");
          }}
          onOpenRefine={(job) => {
            setActiveAiJob(job);
            openSubScreen("ai_regenerate");
          }}
          onOpenSaveCollections={(job, variant) => {
            setActiveAiJob(job);
            setActiveAiVariant(variant);
            openSubScreen("ai_save_collections");
          }}
          onOpenPublishMarketplace={(job, variant) => {
            setActiveAiJob(job);
            setActiveAiVariant(variant);
            openSubScreen("ai_publish_marketplace");
          }}
        />
      ) : activeTab === "ai_regenerate" && (activeAiJob ?? getSavedAiJobs()[0]) ? (
        <AiRegenerateScreen
          parentJob={(activeAiJob ?? getSavedAiJobs()[0])!}
          onBack={goBackScreen}
          onReviewRefinedCost={(draft) => {
            setAiDraftRequest(draft);
            openSubScreen("ai_cost_preview");
          }}
        />
      ) : activeTab === "ai_edit_studio" && (activeAiJob ?? getSavedAiJobs()[0]) ? (
        <AiEditStudioScreen
          job={(activeAiJob ?? getSavedAiJobs()[0])!}
          variant={
            activeAiVariant ??
            (activeAiJob ?? getSavedAiJobs()[0])!.variants[0]
          }
          onBack={goBackScreen}
          onJobUpdated={(job) => {
            setActiveAiJob(job);
            const selected =
              job.variants.find((v) => v.id === job.selectedVariantId) ??
              job.variants[0];
            if (selected) setActiveAiVariant(selected);
          }}
          onOpenSaveCollections={(job, variant) => {
            setActiveAiJob(job);
            setActiveAiVariant(variant);
            openSubScreen("ai_save_collections");
          }}
          onOpenPublishMarketplace={(job, variant) => {
            setActiveAiJob(job);
            setActiveAiVariant(variant);
            openSubScreen("ai_publish_marketplace");
          }}
        />
      ) : activeTab === "ai_save_collections" && (activeAiJob ?? getSavedAiJobs()[0]) ? (
        <AiSaveToCollectionsScreen
          job={(activeAiJob ?? getSavedAiJobs()[0])!}
          variant={
            activeAiVariant ??
            (activeAiJob ?? getSavedAiJobs()[0])!.variants[0]
          }
          userId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onSaveToLibrary={(content) => {
            setLibrary((prev) => {
              const updated = [content, ...prev.filter((i) => i.id !== content.id)];
              try {
                window.localStorage.setItem(
                  "vigniti-library",
                  JSON.stringify(updated),
                );
              } catch {
                /* ignore */
              }
              return updated;
            });
          }}
          onOpenSavedCollections={() => openSubScreen("saved_collections")}
        />
      ) : activeTab === "ai_publish_marketplace" && (activeAiJob ?? getSavedAiJobs()[0]) ? (
        <AiPublishToMarketplaceScreen
          job={(activeAiJob ?? getSavedAiJobs()[0])!}
          variant={
            activeAiVariant ??
            (activeAiJob ?? getSavedAiJobs()[0])!.variants[0]
          }
          userId={session?.user?.id ?? null}
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireAuth={handleRequireCreatorAuth}
          onPublishedToDashboard={() => openSubScreen("creator_content_manager")}
        />
      ) : activeTab === "ai_history" ? (
        <AiGenerationHistoryScreen
          onBack={goBackScreen}
          onStartNewCreation={() => openSubScreen("ai_select_type")}
          onOpenJob={(job) => {
            setActiveAiJob(job);
            setActiveAiVariant(job.variants[0] ?? null);
            openSubScreen(job.status === "completed" ? "ai_results" : "ai_progress");
          }}
          onReusePrompt={(draft) => {
            setAiDraftRequest(draft);
            openAiGeneratorForType(draft.creationType);
          }}
        />
      ) : activeTab === "ai_credits_usage" ? (
        <AiCreditsUsageScreen
          onBack={goBackScreen}
          onOpenSettings={() => openSubScreen("ai_advanced_settings")}
          onOpenWallet={() => openSubScreen("ai_credit_wallet")}
          onOpenCreditLedger={() =>
            openSubScreen("credit_transaction_history")
          }
        />
      ) : activeTab.startsWith("ai_") ? (
        <AiStudioDashboardScreen
          onBack={goBackScreen}
          onSelectCreationTypeHub={() => openSubScreen("ai_select_type")}
          onSelectTypeGenerator={openAiGeneratorForType}
          onOpenPromptBuilder={() => openSubScreen("ai_prompt_builder")}
          onOpenAdvancedSettings={() => openSubScreen("ai_advanced_settings")}
          onOpenHistory={() => openSubScreen("ai_history")}
          onOpenCreditsUsage={() => openSubScreen("ai_credits_usage")}
          onOpenJob={(job) => {
            setActiveAiJob(job);
            setActiveAiVariant(job.variants[0] ?? null);
            openSubScreen(
              job.status === "completed" ? "ai_results" : "ai_progress",
            );
          }}
        />
      ) : activeTab === "categories" ? (
        <CategoriesScreen
          onBack={goBackScreen}
          onSelectCategory={(slug) => handleOpenExplore(slug)}
          onOpenTrending={() => openSubScreen("trending")}
          onOpenLatest={() => openSubScreen("latest")}
        />
      ) : activeTab === "trending" ? (
        <DiscoveryFeedScreen
          mode="trending"
          initialCategory={exploreCategory}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenSearch={handleOpenUniversalSearch}
          onToggleSave={handleToggleSave}
          onSelect={handleSelectWallpaper}
        />
      ) : activeTab === "latest" ? (
        <DiscoveryFeedScreen
          mode="latest"
          initialCategory={exploreCategory}
          savedIds={savedIds}
          onBack={goBackScreen}
          onOpenSearch={handleOpenUniversalSearch}
          onToggleSave={handleToggleSave}
          onSelect={handleSelectWallpaper}
        />
      ) : activeTab === "notifications" ? (
        <NotificationsScreen
          notifications={notifications}
          loading={notificationsLoading}
          refreshing={notificationsRefreshing}
          networkStatus={notificationsNetworkStatus}
          errorMessage={notificationsError}
          fromCache={notificationsFromCache}
          onBack={goBackScreen}
          onRefresh={() => refreshNotifications(true)}
          onMarkRead={handleMarkNotificationRead}
          onMarkAllRead={handleMarkAllNotificationsRead}
          onNavigateTarget={handleNavigateNotificationTarget}
        />
      ) : activeTab === "payment_methods" ? (
        <PaymentMethodsScreen
          returnToCheckout={paymentMethodReturnCheckout}
          onBack={goBackScreen}
          onMethodSelected={(method) => {
            setSelectedPaymentMethod(method);
            setPaymentMethodReturnCheckout(false);
            openSubScreen("purchase_confirmation");
          }}
          onOpenOrderHistory={() => openSubScreen("order_history")}
          onOpenWallet={() => openSubScreen("ai_credit_wallet")}
        />
      ) : activeTab === "purchase_confirmation" ? (
        <PurchaseConfirmationScreen
          target={checkoutTarget}
          existingOrder={activePaymentOrder}
          selectedMethod={selectedPaymentMethod}
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireSignIn={() => promptSignIn("login", "purchase")}
          onChangePaymentMethod={() => {
            setPaymentMethodReturnCheckout(true);
            openSubScreen("payment_methods");
          }}
          onOpenWallet={() => openSubScreen("ai_credit_wallet")}
          onOpenOrderHistory={() => openSubScreen("order_history")}
          onOrderResolved={handlePaymentOrderResolved}
        />
      ) : activeTab === "payment_success" ? (
        <PaymentSuccessScreen
          order={activePaymentOrder}
          onOpenUnlockedAsset={handleOpenUnlockedOrderAsset}
          onOpenWallet={() => openSubScreen("ai_credit_wallet")}
          onOpenAiStudio={() => openSubScreen("ai_studio")}
          onOpenOrderHistory={() => openSubScreen("order_history")}
          onBackToCheckout={() => openSubScreen("purchase_confirmation")}
        />
      ) : activeTab === "payment_failed" ? (
        <PaymentFailedScreen
          order={activePaymentOrder}
          onBack={goBackScreen}
          onRetryOrder={(order) => {
            setCheckoutTarget(order.target);
            setActivePaymentOrder(order);
            openSubScreen("purchase_confirmation");
          }}
          onSwitchPaymentMethod={() => {
            setPaymentMethodReturnCheckout(true);
            openSubScreen("payment_methods");
          }}
          onOpenOrderHistory={() => openSubScreen("order_history")}
          onContactSupport={(orderId) => {
            setSupportPrefillOrderId(orderId || null);
            openSubScreen("contact_support");
          }}
        />
      ) : activeTab === "order_history" ? (
        <OrderHistoryScreen
          onBack={goBackScreen}
          onRetryOrder={(order) => {
            setCheckoutTarget(order.target);
            setActivePaymentOrder(order);
            openSubScreen("purchase_confirmation");
          }}
          onOpenReceiptSuccess={(order) => {
            setActivePaymentOrder(order);
            openSubScreen("payment_success");
          }}
          onOpenWallet={() => openSubScreen("ai_credit_wallet")}
          onOpenCreditLedger={() =>
            openSubScreen("credit_transaction_history")
          }
        />
      ) : activeTab === "ai_credit_wallet" ? (
        <AiCreditWalletScreen
          onBack={goBackScreen}
          onSelectCreditPackForCheckout={startCreditPackCheckout}
          onOpenPaymentMethods={() => {
            setPaymentMethodReturnCheckout(false);
            openSubScreen("payment_methods");
          }}
          onOpenCreditLedger={() =>
            openSubScreen("credit_transaction_history")
          }
          onOpenOrderHistory={() => openSubScreen("order_history")}
          onOpenAiStudio={() => openSubScreen("ai_studio")}
        />
      ) : activeTab === "credit_transaction_history" ? (
        <CreditTransactionHistoryScreen
          onBack={goBackScreen}
          onOpenWallet={() => openSubScreen("ai_credit_wallet")}
          onOpenOrderHistory={() => openSubScreen("order_history")}
        />
      ) : activeTab === "community_feed" ? (
        <CommunityFeedScreen
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onSelectPost={(post) => {
            setSelectedCommunityPost(post);
            openSubScreen("community_post_detail");
          }}
          onOpenComments={(post) => {
            setSelectedCommunityPost(post);
            openSubScreen("community_comments");
          }}
          onCreatePost={() => openSubScreen("community_create_post")}
          onOpenCreatorProfile={(handle) => handleOpenCreatorProfile(handle)}
          onOpenHelpCenter={() => openSubScreen("help_center")}
          onOpenFeedback={() => openSubScreen("community_feedback")}
          onRequireSignIn={() => promptSignIn("login")}
        />
      ) : activeTab === "community_post_detail" && selectedCommunityPost ? (
        <CommunityPostDetailScreen
          postId={selectedCommunityPost.id}
          initialPost={selectedCommunityPost}
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onOpenComments={(post) => {
            setSelectedCommunityPost(post);
            openSubScreen("community_comments");
          }}
          onReportPost={(post) => {
            setReportTarget({
              targetType: "post",
              targetId: post.id,
              targetTitle: post.title,
            });
            openSubScreen("report_content");
          }}
          onOpenCreatorProfile={(handle) => handleOpenCreatorProfile(handle)}
          onSelectRelatedPost={(post) => setSelectedCommunityPost(post)}
          onRequireSignIn={() => promptSignIn("login")}
        />
      ) : activeTab === "community_create_post" ? (
        <CreatePostScreen
          userId={session?.user?.id ?? null}
          authorHandle={
            loadedUserProfile?.username
              ? `@${loadedUserProfile.username}`
              : session?.user?.email?.split("@")[0]
                ? `@${session.user.email.split("@")[0]}`
                : undefined
          }
          authorName={
            loadedUserProfile?.displayName ||
            (session?.user?.user_metadata?.full_name as string | undefined) ||
            "Vignify Member"
          }
          authorAvatarUrl={loadedUserProfile?.avatarUrl || undefined}
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireSignIn={() => promptSignIn("login")}
          onPublished={(post) => {
            setSelectedCommunityPost(post);
            openSubScreen("community_post_detail");
          }}
        />
      ) : activeTab === "community_comments" && selectedCommunityPost ? (
        <CommentsScreen
          post={selectedCommunityPost}
          userId={session?.user?.id ?? null}
          authorHandle={
            loadedUserProfile?.username
              ? `@${loadedUserProfile.username}`
              : session?.user?.email?.split("@")[0]
                ? `@${session.user.email.split("@")[0]}`
                : undefined
          }
          authorName={
            loadedUserProfile?.displayName ||
            (session?.user?.user_metadata?.full_name as string | undefined) ||
            "Vignify Member"
          }
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireSignIn={() => promptSignIn("login")}
          onReportComment={(comment) => {
            setReportTarget({
              targetType: "comment",
              targetId: comment.id,
              targetTitle: `Comment by ${comment.authorHandle}`,
            });
            openSubScreen("report_content");
          }}
          onCommentsUpdated={(updatedPost) =>
            setSelectedCommunityPost(updatedPost)
          }
        />
      ) : activeTab === "help_center" ? (
        <HelpCenterScreen
          onBack={goBackScreen}
          onOpenFaqs={(cat, q) => {
            setFaqInitialCategory(cat ?? "All");
            setFaqInitialQuery(q ?? "");
            openSubScreen("help_faqs");
          }}
          onOpenContactSupport={() => {
            setSupportPrefillOrderId(null);
            openSubScreen("contact_support");
          }}
          onOpenReportContent={() => {
            setReportTarget(null);
            openSubScreen("report_content");
          }}
          onOpenFeedback={() => openSubScreen("community_feedback")}
          onOpenOrderHistory={() => openSubScreen("order_history")}
          onOpenAccountSettings={() => openSubScreen("account_settings")}
        />
      ) : activeTab === "help_faqs" ? (
        <FaqsScreen
          initialCategory={faqInitialCategory}
          initialQuery={faqInitialQuery}
          onBack={goBackScreen}
          onOpenContactSupport={() => {
            setSupportPrefillOrderId(null);
            openSubScreen("contact_support");
          }}
        />
      ) : activeTab === "contact_support" ? (
        <ContactSupportScreen
          userId={session?.user?.id ?? null}
          defaultEmail={session?.user?.email ?? ""}
          prefilledOrderRef={supportPrefillOrderId}
          onBack={goBackScreen}
          onOpenFaqs={() => {
            setFaqInitialCategory("All");
            setFaqInitialQuery("");
            openSubScreen("help_faqs");
          }}
        />
      ) : activeTab === "report_content" ? (
        <ReportContentScreen
          targetType={reportTarget?.targetType ?? "post"}
          targetId={reportTarget?.targetId ?? ""}
          targetTitle={reportTarget?.targetTitle ?? ""}
          userId={session?.user?.id ?? null}
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireSignIn={() => promptSignIn("login")}
        />
      ) : activeTab === "community_feedback" ? (
        <FeedbackScreen
          userId={session?.user?.id ?? null}
          authorHandle={
            loadedUserProfile?.username
              ? `@${loadedUserProfile.username}`
              : session?.user?.email?.split("@")[0]
                ? `@${session.user.email.split("@")[0]}`
                : undefined
          }
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireSignIn={() => promptSignIn("login")}
        />
      ) : activeTab === "system_downloads_manager" ? (
        <DownloadsManagerScreen
          userId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onOpenDownloadHistory={() => openSubScreen("system_download_history")}
          onOpenOfflineContent={() => openSubScreen("system_offline_content")}
          onBrowseExplore={() => handleOpenExplore("all")}
        />
      ) : activeTab === "system_download_history" ? (
        <SystemDownloadHistoryScreen
          userId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onOpenDownloadsManager={() =>
            openSubScreen("system_downloads_manager")
          }
          onOpenPermissions={() => openSubScreen("system_permissions")}
          onSelectAsset={handleSelectOwnedAsset}
          onBrowseStore={() => handleOpenExplore("all")}
        />
      ) : activeTab === "system_offline_content" ? (
        <OfflineContentScreen
          userId={session?.user?.id ?? null}
          onBack={goBackScreen}
          onSelectDiscoveryItem={handleSelectWallpaper}
          onSelectDownloadedAsset={handleSelectOwnedAsset}
          onOpenDownloadsManager={() =>
            openSubScreen("system_downloads_manager")
          }
        />
      ) : activeTab === "system_connection_error" ? (
        <InternetConnectionErrorScreen
          onBack={goBackScreen}
          onConnectionRestored={() => handleOpenExplore("all")}
          onOpenOfflineContent={() => openSubScreen("system_offline_content")}
          onOpenDownloadsManager={() =>
            openSubScreen("system_downloads_manager")
          }
        />
      ) : activeTab === "system_empty_states" ? (
        <SystemEmptyStatesScreen
          onBack={goBackScreen}
          onBrowseExplore={() => handleOpenExplore("all")}
          onOpenDownloadsManager={() =>
            openSubScreen("system_downloads_manager")
          }
          onOpenOfflineContent={() => openSubScreen("system_offline_content")}
          onOpenCollections={() => openSubScreen("collections_hub")}
        />
      ) : activeTab === "system_maintenance" ? (
        <MaintenanceScreen
          onBack={goBackScreen}
          onOpenOfflineContent={() => openSubScreen("system_offline_content")}
          onOpenContactSupport={() => {
            setSupportPrefillOrderId(null);
            openSubScreen("contact_support");
          }}
        />
      ) : activeTab === "system_app_update" ? (
        <AppUpdateScreen onBack={goBackScreen} />
      ) : activeTab === "system_permissions" ? (
        <PermissionRequestsScreen
          onBack={goBackScreen}
          onOpenPrivacySettings={() => openSubScreen("privacy_settings")}
        />
      ) : activeTab === "edit_profile" ? (
        <EditProfileScreen
          userId={session?.user?.id ?? null}
          initialProfile={loadedUserProfile}
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireAuth={handleRequireCreatorAuth}
          onOpenAvatarPicker={() => openSubScreen("change_avatar")}
          onSaved={(updated) => {
            setLoadedUserProfile(updated);
            openSubScreen("profile");
          }}
        />
      ) : activeTab === "change_avatar" ? (
        <ChangeAvatarScreen
          userId={session?.user?.id ?? null}
          profile={loadedUserProfile}
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireAuth={handleRequireCreatorAuth}
          onAvatarUpdated={(avatarUrl, avatarPath) => {
            setLoadedUserProfile((prev) =>
              prev ? { ...prev, avatarUrl, avatarPath } : prev,
            );
          }}
        />
      ) : activeTab === "account_settings" ? (
        <AccountSettingsScreen
          email={session?.user?.email ?? null}
          emailVerified={Boolean(session?.user?.email_confirmed_at)}
          isAuthenticated={Boolean(session)}
          installedVersion={installedVersion}
          onBack={goBackScreen}
          onOpenAppearance={() => openSubScreen("appearance_settings")}
          onOpenNotifications={() => openSubScreen("notification_settings")}
          onOpenPrivacy={() => openSubScreen("privacy_settings")}
          onOpenSecurity={() => openSubScreen("security_settings")}
          onOpenChangePassword={() => openSubScreen("change_password")}
          onOpenConnectedDevices={() => openSubScreen("connected_devices")}
          onOpenPaymentMethods={() => {
            setPaymentMethodReturnCheckout(false);
            openSubScreen("payment_methods");
          }}
          onOpenWallet={() => openSubScreen("ai_credit_wallet")}
          onOpenHelpCenter={() => openSubScreen("help_center")}
          onOpenFeedback={() => openSubScreen("community_feedback")}
          onOpenDownloadsManager={() =>
            openSubScreen("system_downloads_manager")
          }
          onOpenOfflineContent={() => openSubScreen("system_offline_content")}
          onOpenPermissions={() => openSubScreen("system_permissions")}
          onOpenAppUpdate={() => openSubScreen("system_app_update")}
          onOpenDeleteAccount={() => openSubScreen("delete_account")}
          onSignIn={() => promptSignIn("login", "profile")}
          onSignOut={() => void handleSignOut()}
        />
      ) : activeTab === "appearance_settings" ? (
        <AppearanceSettingsScreen
          activeCustomThemeId={activeCustomThemeId}
          onRemoveCustomTheme={handleRemoveTheme}
          onBack={goBackScreen}
        />
      ) : activeTab === "notification_settings" ? (
        <NotificationSettingsScreen onBack={goBackScreen} />
      ) : activeTab === "privacy_settings" ? (
        <PrivacySettingsScreen onBack={goBackScreen} />
      ) : activeTab === "security_settings" ? (
        <SecuritySettingsScreen
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onOpenChangePassword={() => openSubScreen("change_password")}
          onOpenConnectedDevices={() => openSubScreen("connected_devices")}
          onOpenDeleteAccount={() => openSubScreen("delete_account")}
          onSignedOutAll={() =>
            resetToSignedOutWelcome("Signed out from all devices.")
          }
        />
      ) : activeTab === "change_password" ? (
        <ChangePasswordScreen
          isAuthenticated={Boolean(session)}
          onBack={goBackScreen}
          onRequireAuth={handleRequireCreatorAuth}
          onOpenConnectedDevices={() => openSubScreen("connected_devices")}
        />
      ) : activeTab === "connected_devices" ? (
        <ConnectedDevicesScreen
          session={session}
          onBack={goBackScreen}
          onSignedOutAll={() =>
            resetToSignedOutWelcome("Signed out across all active devices.")
          }
        />
      ) : activeTab === "delete_account" ? (
        <DeleteAccountScreen
          userId={session?.user?.id ?? null}
          email={session?.user?.email ?? null}
          profile={loadedUserProfile}
          isAuthenticated={Boolean(session)}
          savedCount={savedIds.length}
          uploadsCount={library.length}
          onBack={goBackScreen}
          onRequireAuth={handleRequireCreatorAuth}
          onAccountDeleted={(msg) => resetToSignedOutWelcome(msg)}
        />
      ) : (
        <MyProfileScreen
          session={session}
          savedCount={savedIds.length}
          uploadsCount={library.length}
          liveFeedCount={liveWallpapers.length}
          onEditProfile={(profileRecord) => {
            if (profileRecord) setLoadedUserProfile(profileRecord);
            openSubScreen("edit_profile");
          }}
          onChangeAvatar={(profileRecord) => {
            if (profileRecord) setLoadedUserProfile(profileRecord);
            openSubScreen("change_avatar");
          }}
          onOpenAccountSettings={() => openSubScreen("account_settings")}
          onOpenAiStudio={() => openSubScreen("ai_studio")}
          onOpenCreatorDashboard={() => openSubScreen("creator_dashboard")}
          onOpenCollections={() => openSubScreen("collections_hub")}
          onOpenCreators={() => openSubScreen("creators")}
          onOpenWallet={() => openSubScreen("ai_credit_wallet")}
          onOpenCommunity={() => openSubScreen("community_feed")}
          onOpenHelpCenter={() => openSubScreen("help_center")}
          onOpenThemeDemo={() => selectTab("demo")}
          onReplayOnboarding={handleReplayOnboarding}
          onSignIn={() => promptSignIn("login", "profile")}
          onSignOut={() => void handleSignOut()}
        />
      )}

      {!uploadFlowOpen &&
        !lastUploadedContent &&
        activeTab !== "wallpaper_fullscreen" && (
          <MobileBottomNav activeTab={activeTab} onTabChange={selectTab} />
        )}
    </main>
  );
}
export type CommunityPostCategory =
  | "All"
  | "Showcase"
  | "Tutorial"
  | "Tips & Q&A"
  | "Creator Update";

export type CommunityPostSort = "trending" | "latest" | "top";

export type CommunityModerationStatus = "published" | "flagged" | "removed";

export type CommunityPostRecord = {
  id: string;
  title: string;
  body: string;
  category: Exclude<CommunityPostCategory, "All">;
  authorId: string;
  authorHandle: string;
  authorName: string;
  authorAvatarUrl: string;
  verifiedCreator: boolean;
  imageUrl?: string;
  deviceTag: string;
  linkedAssetType: string;
  likesCount: number;
  commentsCount: number;
  bookmarksCount: number;
  moderationStatus: CommunityModerationStatus;
  isPinned: boolean;
  createdAt: string;
};

export type CommunityCommentRecord = {
  id: string;
  postId: string;
  parentId?: string;
  authorId: string;
  authorHandle: string;
  authorName: string;
  verifiedCreator: boolean;
  body: string;
  likesCount: number;
  moderationStatus: CommunityModerationStatus;
  createdAt: string;
};

export type CreatePostDraftInput = {
  title: string;
  category: Exclude<CommunityPostCategory, "All">;
  body: string;
  deviceTag: string;
  imageUrl: string;
  imageName: string;
};

export type HelpFaqCategory =
  | "All"
  | "Accounts & Login"
  | "Downloads & Apply"
  | "Payments & Credits"
  | "Creator & Uploads"
  | "Privacy & Safety";

export type HelpFaqItem = {
  id: string;
  category: Exclude<HelpFaqCategory, "All">;
  question: string;
  answer: string;
  tags: readonly string[];
  helpfulCount: number;
};

export type SupportTicketTopic =
  | "Account & Auth"
  | "Purchase / Order Issue"
  | "Bug / Crash Report"
  | "Creator Moderation"
  | "Privacy / Data Request";

export type SupportTicketStatus =
  | "submitted"
  | "sandbox_queued"
  | "in_review"
  | "resolved";

export type SupportTicketRecord = {
  ticketId: string;
  topic: SupportTicketTopic;
  subject: string;
  description: string;
  contactEmail: string;
  orderRefId?: string;
  status: SupportTicketStatus;
  verificationMode: "server_api" | "sandbox_local";
  createdAt: string;
  updatedAt: string;
};

export type ReportTargetType = "wallpaper" | "content" | "post" | "comment";

export type ContentSafetyReportInput = {
  targetType: ReportTargetType;
  targetId: string;
  targetTitle: string;
};

export type ContentSafetyReportRecord = {
  reportId: string;
  targetType: ReportTargetType;
  targetId: string;
  targetTitle: string;
  reason: string;
  details: string;
  hideLocally: boolean;
  status: "submitted" | "open";
  submittedAt: string;
};

export type FeedbackCategory =
  | "All"
  | "Feature Request"
  | "UI / Design"
  | "Bug Idea"
  | "Content Pack";

export type FeedbackStatus =
  | "Submitted"
  | "Under Review"
  | "Planned"
  | "Shipped";

export type FeedbackSortMode = "votes" | "newest";

export type FeedbackItemRecord = {
  id: string;
  category: Exclude<FeedbackCategory, "All">;
  title: string;
  details: string;
  rating: number;
  authorHandle: string;
  votesCount: number;
  status: FeedbackStatus;
  createdAt: string;
};

export const COMMUNITY_POST_CATEGORIES: readonly CommunityPostCategory[] = [
  "All",
  "Showcase",
  "Tutorial",
  "Tips & Q&A",
  "Creator Update",
];

export const HELP_FAQ_CATEGORIES: readonly HelpFaqCategory[] = [
  "All",
  "Accounts & Login",
  "Downloads & Apply",
  "Payments & Credits",
  "Creator & Uploads",
  "Privacy & Safety",
];

export const SUPPORT_TICKET_TOPICS: readonly SupportTicketTopic[] = [
  "Account & Auth",
  "Purchase / Order Issue",
  "Bug / Crash Report",
  "Creator Moderation",
  "Privacy / Data Request",
];

export const REPORT_CONTENT_REASONS = [
  "Copyright / IP infringement",
  "NSFW or explicit imagery",
  "Spam or misleading link",
  "Corrupted file or broken audio",
  "Harassment or abusive text",
  "Privacy violation / impersonation",
] as const;

export const FEEDBACK_CATEGORIES: readonly FeedbackCategory[] = [
  "All",
  "Feature Request",
  "UI / Design",
  "Bug Idea",
  "Content Pack",
];

export const MAX_COMMUNITY_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_COMMUNITY_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

const BLOCKED_SAFETY_KEYWORDS = [
  "nsfw",
  "nude",
  "explicit",
  "self-harm",
  "malware",
  "phishing",
  "scam",
] as const;

export const DEFAULT_CREATE_POST_DRAFT: CreatePostDraftInput = {
  title: "",
  category: "Showcase",
  body: "",
  deviceTag: "Android 15 · Pixel / HyperOS",
  imageUrl: "",
  imageName: "",
};

export const STARTER_COMMUNITY_POSTS: readonly CommunityPostRecord[] = [
  {
    id: "post-obsidian-glass-setup",
    title: "Obsidian Glass + Cyan Minimal Home Setup (Zero Clutter)",
    body: "Paired the Neon Horizon 4K AMOLED backdrop with Glass Pro Icons (86% opacity) and the Minimal Calendar 4x2 clock widget. Battery drain dropped noticeably on OLED at 120Hz.",
    category: "Showcase",
    authorId: "creator-naturearts",
    authorHandle: "@naturearts",
    authorName: "NatureArts Studio",
    authorAvatarUrl: "/images/vignify/wall-sunset.jpg",
    verifiedCreator: true,
    imageUrl: "/images/vignify/hero-controls.jpg",
    deviceTag: "Pixel 9 Pro · Android 15",
    linkedAssetType: "Theme + Icons + Widget",
    likesCount: 418,
    commentsCount: 2,
    bookmarksCount: 164,
    moderationStatus: "published",
    isPinned: true,
    createdAt: "2026-12-15T14:20:00.000Z",
  },
  {
    id: "post-hyperos-control-guide",
    title: "How to Match HyperOS Control Tiles With AMOLED Wallpapers",
    body: "Step-by-step guide: pick 2 high-contrast accent hex codes from any Vignify wallpaper card, apply them inside Controls Customizer tile active tint, and enable Reduced Transparency in Appearance Settings if legibility drops outdoors.",
    category: "Tutorial",
    authorId: "creator-pixelverse",
    authorHandle: "@pixelverse",
    authorName: "PixelVerse Labs",
    authorAvatarUrl: "/images/vignify/wall-neon.jpg",
    verifiedCreator: true,
    imageUrl: "/images/vignify/live-neon.jpg",
    deviceTag: "Xiaomi 14 · HyperOS 2",
    linkedAssetType: "Controls Guide",
    likesCount: 289,
    commentsCount: 2,
    bookmarksCount: 215,
    moderationStatus: "published",
    isPinned: false,
    createdAt: "2026-12-14T18:10:00.000Z",
  },
  {
    id: "post-battery-live-loops",
    title: "30 fps vs 60 fps Live Wallpapers: Daily Screen-On Tests",
    body: "Tested Vignify's 30 fps Battery Saver loop presets against 60 fps Smooth on One UI 7 over five days. 30 fps looks virtually identical on lockscreen fades while saving ~3.5% battery daily.",
    category: "Tips & Q&A",
    authorId: "creator-galaxy",
    authorHandle: "@galaxydream",
    authorName: "Galaxy Dreamscapes",
    authorAvatarUrl: "/images/vignify/hero-cosmos.jpg",
    verifiedCreator: true,
    imageUrl: "/images/vignify/wall-aurora.jpg",
    deviceTag: "Galaxy S24 Ultra · One UI 7",
    linkedAssetType: "Live Wallpaper",
    likesCount: 196,
    commentsCount: 1,
    bookmarksCount: 92,
    moderationStatus: "published",
    isPinned: false,
    createdAt: "2026-12-13T11:45:00.000Z",
  },
  {
    id: "post-ai-prompt-pack",
    title: "Creator Drop: Pastel Sakura & Night Skyline AI Seed Notes",
    body: "Sharing my locked seed (42819) and guidance 7.5 recipe from AI Creation Studio. Avoid cluttered bokeh terms in the negative prompt when generating icon-friendly gradient wallpapers.",
    category: "Creator Update",
    authorId: "creator-animeworld",
    authorHandle: "@animeworld",
    authorName: "Sakura Horizon",
    authorAvatarUrl: "/images/vignify/cherry-blossom.jpg",
    verifiedCreator: true,
    imageUrl: "/images/vignify/cherry-blossom.jpg",
    deviceTag: "Android 14 · Nova Launcher",
    linkedAssetType: "AI Studio Recipe",
    likesCount: 342,
    commentsCount: 1,
    bookmarksCount: 187,
    moderationStatus: "published",
    isPinned: false,
    createdAt: "2026-12-12T09:00:00.000Z",
  },
];

export const STARTER_COMMUNITY_COMMENTS: readonly CommunityCommentRecord[] = [
  {
    id: "cmt-101",
    postId: "post-obsidian-glass-setup",
    authorId: "usr-pixel",
    authorHandle: "@pixelverse",
    authorName: "PixelVerse Labs",
    verifiedCreator: true,
    body: "Clean spacing! Setting widget corner radius to 22px blends with Glass Pro squircles seamlessly.",
    likesCount: 29,
    moderationStatus: "published",
    createdAt: "2026-12-15T15:05:00.000Z",
  },
  {
    id: "cmt-102",
    postId: "post-obsidian-glass-setup",
    parentId: "cmt-101",
    authorId: "usr-nature",
    authorHandle: "@naturearts",
    authorName: "NatureArts Studio",
    verifiedCreator: true,
    body: "Thank you! Just uploaded the matching lock-screen clock tone too.",
    likesCount: 14,
    moderationStatus: "published",
    createdAt: "2026-12-15T15:32:00.000Z",
  },
  {
    id: "cmt-103",
    postId: "post-hyperos-control-guide",
    authorId: "usr-kiran",
    authorHandle: "@kiranmods",
    authorName: "Kiran Mods",
    verifiedCreator: false,
    body: "Tested on POCO F6 HyperOS — the 4-column grid preset exports cleanly.",
    likesCount: 18,
    moderationStatus: "published",
    createdAt: "2026-12-14T20:10:00.000Z",
  },
  {
    id: "cmt-104",
    postId: "post-hyperos-control-guide",
    authorId: "usr-arjun",
    authorHandle: "@arjunui",
    authorName: "Arjun UI",
    verifiedCreator: false,
    body: "Does this require root or ADB? Confirmed zero root needed inside Apply Controls.",
    likesCount: 11,
    moderationStatus: "published",
    createdAt: "2026-12-14T21:00:00.000Z",
  },
  {
    id: "cmt-105",
    postId: "post-battery-live-loops",
    authorId: "usr-sam",
    authorHandle: "@samdroid",
    authorName: "Sam Droid",
    verifiedCreator: false,
    body: "30 fps Battery Saver mode runs cool even during AOD transitions.",
    likesCount: 9,
    moderationStatus: "published",
    createdAt: "2026-12-13T14:25:00.000Z",
  },
  {
    id: "cmt-106",
    postId: "post-ai-prompt-pack",
    authorId: "usr-meera",
    authorHandle: "@meeradesigns",
    authorName: "Meera Designs",
    verifiedCreator: true,
    body: "Locked seed 42819 gave ultra-consistent gradient framing across 4:3 widgets too!",
    likesCount: 22,
    moderationStatus: "published",
    createdAt: "2026-12-12T12:15:00.000Z",
  },
];

export const HELP_FAQ_ITEMS: readonly HelpFaqItem[] = [
  {
    id: "faq-browse-no-account",
    category: "Accounts & Login",
    question: "Do I need an account to browse or download free wallpapers?",
    answer:
      "No. Guest Browsing lets you explore, preview, and download free catalog assets without signing in. Creating a verified account unlocks synced favorites, collections, AI priority credits, purchases, creator uploads, and community posts.",
    tags: ["guest", "account", "free", "login"],
    helpfulCount: 142,
  },
  {
    id: "faq-password-sessions",
    category: "Accounts & Login",
    question: "How do I reset my password or sign out from all devices?",
    answer:
      "Use Forgot Password on the Sign In screen to receive a recovery email, or open Profile -> Account Settings -> Change Password / Connected Devices to sign out globally across every active session.",
    tags: ["password", "security", "devices", "sign out"],
    helpfulCount: 98,
  },
  {
    id: "faq-apply-android-oem",
    category: "Downloads & Apply",
    question: "How do Themes, Icons, Widgets, Ringtones, and Live Wallpapers apply on Android?",
    answer:
      "Static and Live Wallpapers can be written to Pictures/Vignify and launched directly via Android's WallpaperManager or Live Wallpaper chooser. Icon packs, themes, widgets, and Quick Settings controls require selecting your launcher or OEM chooser (HyperOS, One UI, Nova, KWGT, or Stock Android) without root access.",
    tags: ["android", "wallpaper", "launcher", "hyperos", "oneui"],
    helpfulCount: 204,
  },
  {
    id: "faq-ringtone-permissions",
    category: "Downloads & Apply",
    question: "Why does setting a Ringtone ask for Modify System Settings?",
    answer:
      "Android requires WRITE_SETTINGS permission before third-party apps can update your default ringtone, alarm, or notification audio slot. You can still export any unlocked WAV audio cleanly into Music/Vignify and pick it in Android Sound Settings.",
    tags: ["ringtone", "audio", "permissions", "wav"],
    helpfulCount: 77,
  },
  {
    id: "faq-payments-idempotency",
    category: "Payments & Credits",
    question: "Why wasn't my item unlocked immediately if my UPI or card status says Pending?",
    answer:
      "Vignify never unlocks paid entitlements from a client redirect alone. Pending orders wait for verified settlement so you avoid double charges. Open Order History and tap Re-check Verification Status using the same preserved idempotency key.",
    tags: ["upi", "pending", "order", "gst", "idempotency"],
    helpfulCount: 163,
  },
  {
    id: "faq-ai-credits-refund",
    category: "Payments & Credits",
    question: "Do failed AI Studio jobs consume my purchased AI credits?",
    answer:
      "No. Daily free quota units reset at 00:00 UTC separately from purchased priority credits, and any failed or canceled AI generation job automatically credits back deducted units inside your Credit Transaction History.",
    tags: ["ai", "credits", "wallet", "refund", "quota"],
    helpfulCount: 119,
  },
  {
    id: "faq-creator-moderation",
    category: "Creator & Uploads",
    question: "How long does creator upload moderation take and why can an upload be rejected?",
    answer:
      "Newly submitted creator items enter Pending Review before going live on Explore. Uploads are checked for resolution quality, authentic metadata, and copyright/safety compliance. Rejected reasons appear directly on your upload card in Creator Dashboard.",
    tags: ["creator", "moderation", "upload", "rejected"],
    helpfulCount: 134,
  },
  {
    id: "faq-report-privacy",
    category: "Privacy & Safety",
    question: "How do I report infringing artwork or permanently delete my account?",
    answer:
      "Tap Report Content on any wallpaper, theme, community post, or comment to log a moderation ticket immediately. For privacy controls or irreversible account deletion, open Profile -> Account Settings -> Privacy Settings or Delete Account.",
    tags: ["report", "dmca", "privacy", "delete"],
    helpfulCount: 89,
  },
];

export const STARTER_FEEDBACK_ITEMS: readonly FeedbackItemRecord[] = [
  {
    id: "fb-amoled-auto-schedule",
    category: "Feature Request",
    title: "Auto-rotate favorite AMOLED wallpapers at sunset",
    details:
      "Let users pair 2–5 liked wallpapers with an automatic schedule when night mode turns on.",
    rating: 5,
    authorHandle: "@pixelverse",
    votesCount: 124,
    status: "Planned",
    createdAt: "2026-12-10T10:00:00.000Z",
  },
  {
    id: "fb-tablet-foldable-preview",
    category: "UI / Design",
    title: "Split dual-pane preview mode for Galaxy Fold & tablets",
    details:
      "Side-by-side preview stage for unfolded inner displays when checking 4x2 widget grids.",
    rating: 5,
    authorHandle: "@galaxydream",
    votesCount: 87,
    status: "Under Review",
    createdAt: "2026-12-12T15:30:00.000Z",
  },
  {
    id: "fb-monochrome-ink-icons",
    category: "Content Pack",
    title: "More e-ink / high-contrast monochrome icon packs",
    details:
      "Pure #FFFFFF and #050505 crisp vector icon sets designed for Minimalist Launcher setups.",
    rating: 4,
    authorHandle: "@minimalui",
    votesCount: 64,
    status: "Shipped",
    createdAt: "2026-12-08T08:45:00.000Z",
  },
  {
    id: "fb-audio-fade-trim",
    category: "Bug Idea",
    title: "Warn before exporting ringtones clipped past 30 seconds on Miui",
    details:
      "Some HyperOS/MIUI devices trim alarm tones above 30s unless exported to Ringtones folder.",
    rating: 4,
    authorHandle: "@kiranmods",
    votesCount: 51,
    status: "Submitted",
    createdAt: "2026-12-14T11:20:00.000Z",
  },
];

export function containsUnsafeSafetyKeyword(text: string): string | null {
  const lower = text.toLowerCase();
  for (const term of BLOCKED_SAFETY_KEYWORDS) {
    if (lower.includes(term)) return term;
  }
  return null;
}

export function validateCommunityPostDraft(input: CreatePostDraftInput):
  | { valid: true; normalized: CreatePostDraftInput }
  | { valid: false; error: string } {
  const title = input.title.trim().replace(/\s+/g, " ");
  const body = input.body.trim();
  const deviceTag = input.deviceTag.trim().slice(0, 60) || "Android Device";

  if (title.length < 5 || title.length > 120) {
    return {
      valid: false,
      error: "Post title must be between 5 and 120 characters.",
    };
  }
  if (body.length < 12 || body.length > 1000) {
    return {
      valid: false,
      error: "Post story/details must be between 12 and 1,000 characters.",
    };
  }
  const blockedTerm =
    containsUnsafeSafetyKeyword(title) ?? containsUnsafeSafetyKeyword(body);
  if (blockedTerm) {
    return {
      valid: false,
      error: `Post contains restricted safety keyword "${blockedTerm}". Remove it to continue.`,
    };
  }

  return {
    valid: true,
    normalized: {
      title,
      category: input.category,
      body,
      deviceTag,
      imageUrl: input.imageUrl.trim(),
      imageName: input.imageName.trim(),
    },
  };
}

export function validatePostImageAttachment(meta: {
  sizeBytes: number;
  mimeType: string;
}): { valid: true } | { valid: false; error: string } {
  if (
    !ALLOWED_COMMUNITY_IMAGE_TYPES.includes(
      meta.mimeType as (typeof ALLOWED_COMMUNITY_IMAGE_TYPES)[number],
    )
  ) {
    return {
      valid: false,
      error: "Attach a JPEG, PNG, or WebP screenshot only.",
    };
  }
  if (meta.sizeBytes <= 0 || meta.sizeBytes > MAX_COMMUNITY_IMAGE_BYTES) {
    return {
      valid: false,
      error: "Community post image must be 5 MB or smaller.",
    };
  }
  return { valid: true };
}

export function validateCommunityCommentInput(
  rawBody: string,
): { valid: true; body: string } | { valid: false; error: string } {
  const clean = rawBody.trim().replace(/\s+/g, " ");
  if (clean.length < 2) {
    return { valid: false, error: "Write at least 2 characters to comment." };
  }
  if (clean.length > 500) {
    return { valid: false, error: "Comment cannot exceed 500 characters." };
  }
  const blocked = containsUnsafeSafetyKeyword(clean);
  if (blocked) {
    return {
      valid: false,
      error: `Comment blocked by safety filter ("${blocked}").`,
    };
  }
  return { valid: true, body: clean };
}

export function validateSupportTicketInput(params: {
  topic: SupportTicketTopic;
  subject: string;
  description: string;
  contactEmail: string;
  orderRefId?: string;
}):
  | {
      valid: true;
      normalized: {
        topic: SupportTicketTopic;
        subject: string;
        description: string;
        contactEmail: string;
        orderRefId?: string;
      };
    }
  | { valid: false; error: string } {
  const subject = params.subject.trim().replace(/\s+/g, " ");
  const description = params.description.trim();
  const contactEmail = params.contactEmail.trim().toLowerCase();
  const orderRefId = params.orderRefId?.trim() || undefined;

  if (subject.length < 5 || subject.length > 120) {
    return {
      valid: false,
      error: "Ticket subject must be between 5 and 120 characters.",
    };
  }
  if (description.length < 15 || description.length > 1500) {
    return {
      valid: false,
      error: "Describe your issue in 15 to 1,500 characters.",
    };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    return {
      valid: false,
      error: "Enter a valid reply email address.",
    };
  }
  if (orderRefId && orderRefId.length > 48) {
    return {
      valid: false,
      error: "Order reference cannot exceed 48 characters.",
    };
  }

  return {
    valid: true,
    normalized: {
      topic: params.topic,
      subject,
      description,
      contactEmail,
      orderRefId,
    },
  };
}

export function validateFeedbackSubmissionInput(params: {
  category: Exclude<FeedbackCategory, "All">;
  title: string;
  details: string;
  rating: number;
}):
  | {
      valid: true;
      normalized: {
        category: Exclude<FeedbackCategory, "All">;
        title: string;
        details: string;
        rating: number;
      };
    }
  | { valid: false; error: string } {
  const title = params.title.trim().replace(/\s+/g, " ");
  const details = params.details.trim();
  if (title.length < 5 || title.length > 100) {
    return {
      valid: false,
      error: "Feedback summary must be between 5 and 100 characters.",
    };
  }
  if (details.length < 12 || details.length > 600) {
    return {
      valid: false,
      error: "Feedback details must be between 12 and 600 characters.",
    };
  }
  if (!Number.isInteger(params.rating) || params.rating < 1 || params.rating > 5) {
    return { valid: false, error: "Select a rating between 1 and 5." };
  }
  return {
    valid: true,
    normalized: {
      category: params.category,
      title,
      details,
      rating: params.rating,
    },
  };
}

export function filterAndSortCommunityPosts(
  posts: readonly CommunityPostRecord[],
  opts: {
    category: CommunityPostCategory;
    query: string;
    sort: CommunityPostSort;
    hiddenIds?: readonly string[];
  },
): CommunityPostRecord[] {
  const hidden = new Set(opts.hiddenIds ?? []);
  const cleanQuery = opts.query.trim().toLowerCase();

  const filtered = posts.filter((post) => {
    if (post.moderationStatus === "removed" || hidden.has(post.id)) {
      return false;
    }
    if (opts.category !== "All" && post.category !== opts.category) {
      return false;
    }
    if (!cleanQuery) return true;
    return (
      post.title.toLowerCase().includes(cleanQuery) ||
      post.body.toLowerCase().includes(cleanQuery) ||
      post.authorHandle.toLowerCase().includes(cleanQuery) ||
      post.deviceTag.toLowerCase().includes(cleanQuery)
    );
  });

  return [...filtered].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    if (opts.sort === "latest") {
      return b.createdAt.localeCompare(a.createdAt);
    }
    if (opts.sort === "top") {
      return b.likesCount - a.likesCount;
    }
    const scoreA = a.likesCount + a.commentsCount * 3 + a.bookmarksCount * 2;
    const scoreB = b.likesCount + b.commentsCount * 3 + b.bookmarksCount * 2;
    return scoreB - scoreA;
  });
}

export function filterHelpFaqs(
  faqs: readonly HelpFaqItem[],
  opts: { category: HelpFaqCategory; query: string },
): HelpFaqItem[] {
  const cleanQuery = opts.query.trim().toLowerCase();
  return faqs.filter((item) => {
    if (opts.category !== "All" && item.category !== opts.category) {
      return false;
    }
    if (!cleanQuery) return true;
    return (
      item.question.toLowerCase().includes(cleanQuery) ||
      item.answer.toLowerCase().includes(cleanQuery) ||
      item.tags.some((t) => t.toLowerCase().includes(cleanQuery))
    );
  });
}

export function filterAndSortFeedbackItems(
  items: readonly FeedbackItemRecord[],
  opts: { category: FeedbackCategory; query: string; sort: FeedbackSortMode },
): FeedbackItemRecord[] {
  const cleanQuery = opts.query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (opts.category !== "All" && item.category !== opts.category) {
      return false;
    }
    if (!cleanQuery) return true;
    return (
      item.title.toLowerCase().includes(cleanQuery) ||
      item.details.toLowerCase().includes(cleanQuery) ||
      item.authorHandle.toLowerCase().includes(cleanQuery)
    );
  });

  return [...filtered].sort((a, b) => {
    if (opts.sort === "newest") {
      return b.createdAt.localeCompare(a.createdAt);
    }
    return b.votesCount - a.votesCount;
  });
}

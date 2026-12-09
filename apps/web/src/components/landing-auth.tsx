"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  X,
} from "lucide-react";
import { createClient } from "@vignify/supabase/client";
import { VignifyLogo } from "@vignify/ui";
import { ThemeSwitcher } from "@/components/theme-switcher";

type AuthMode = "login" | "signup" | "forgot" | "reset";
type LandingUser = { name: string; email: string };

const visualContent: Record<
  AuthMode,
  { icon: string; label: string; floating: [string, string, string] }
> = {
  login: {
    icon: "V",
    label: "Create. Edit. Transform.",
    floating: ["▧", "▶", "✳"],
  },
  signup: {
    icon: "✳",
    label: "Be part of a creative community.",
    floating: ["▧", "＋", "✦"],
  },
  forgot: {
    icon: "✉",
    label: "Your next chapter starts here.",
    floating: ["✉", "↗", "✦"],
  },
  reset: {
    icon: "⌑",
    label: "Your security matters.",
    floating: ["⌑", "✦", "↻"],
  },
};

const visualHeadings: Record<AuthMode, ReactNode> = {
  login: <>Welcome <span className="text-[#00D9FF]">Back!</span></>,
  signup: <>Create your <span className="text-[#00D9FF]">account.</span></>,
  forgot: <>Forgot your <span className="text-[#00D9FF]">password?</span></>,
  reset: <>Create a new <span className="text-[#00D9FF]">password.</span></>,
};

const visualDescriptions: Record<AuthMode, string> = {
  login:
    "Sign in to your Vignify account and manage your creations, downloads, and earnings.",
  signup:
    "Join Vignify and start making your Android experience uniquely yours.",
  forgot: "No worries. Enter your email and we’ll help you get back on track.",
  reset: "Choose a strong password to keep your account safe and secure.",
};

type AuthContextValue = {
  user: LandingUser | null;
  setUser: (user: LandingUser | null) => void;
  openAuth: (mode: AuthMode) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function useLandingAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("Landing auth controls must be used within LandingAuthProvider.");
  }
  return context;
}

function getLandingUser(user: {
  email?: string;
  user_metadata?: Record<string, unknown>;
}): LandingUser {
  const email = user.email ?? "";
  const name =
    (typeof user.user_metadata?.full_name === "string" &&
      user.user_metadata.full_name) ||
    (typeof user.user_metadata?.name === "string" &&
      user.user_metadata.name) ||
    email.split("@")[0] ||
    "Vignify member";

  return { name, email };
}

function isMissingOrInvalidSessionError(error: {
  name?: string;
  message?: string;
  code?: string;
  status?: number;
}): boolean {
  return (
    error.name === "AuthSessionMissingError" ||
    error.message === "Auth session missing!" ||
    error.code === "user_not_found" ||
    error.code === "session_not_found" ||
    error.status === 401 ||
    error.status === 403 ||
    error.status === 404 ||
    Boolean(error.message?.includes("User from sub claim in JWT does not exist"))
  );
}

function navigateImmediately(path: string) {
  if (typeof window !== "undefined") {
    window.location.replace(new URL(path, window.location.origin).toString());
  }
}

export function LandingAuthProvider({
  children,
  initialMode,
  nextPath = null,
  initialUser = null,
  initialError = "",
}: {
  children: ReactNode;
  initialMode: AuthMode | null;
  nextPath?: string | null;
  initialUser?: LandingUser | null;
  initialError?: string;
}) {
  const [user, setUser] = useState<LandingUser | null>(initialUser);
  const [mode, setMode] = useState<AuthMode | null>(initialMode);
  const [authError, setAuthError] = useState(initialError);
  const targetPath =
    nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
      ? nextPath
      : "/explore";

  function openAuth(nextMode: AuthMode) {
    setAuthError("");
    setMode(nextMode);
  }

  function closeModal() {
    setMode(null);
    setAuthError("");
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (
        url.searchParams.has("auth") ||
        url.searchParams.has("next") ||
        url.searchParams.has("authError") ||
        url.searchParams.has("code")
      ) {
        url.searchParams.delete("auth");
        url.searchParams.delete("next");
        url.searchParams.delete("authError");
        url.searchParams.delete("code");
        const cleanUrl = url.pathname + (url.search || "") + url.hash;
        window.history.replaceState({}, "", cleanUrl);
      }
    }
  }

  useEffect(() => {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    ) {
      return;
    }

    let unsubscribe: (() => void) | undefined;

    try {
      const supabase = createClient();

      // Exchange PKCE auth code (e.g. from password reset or email confirmation links).
      const url = new URL(window.location.href);
      const code = url.searchParams.get("code");
      if (code) {
        void supabase.auth
          .exchangeCodeForSession(code)
          .then(({ data, error }) => {
            url.searchParams.delete("code");
            window.history.replaceState(
              {},
              "",
              url.pathname + (url.search || "") + url.hash,
            );
            if (error || !data.user) {
              if (error) {
                console.warn(
                  "Auth code exchange could not complete:",
                  error.message,
                );
              }
              setUser(null);
              setAuthError(
                "Your sign-in session expired or started on another origin. Please sign in again.",
              );
              setMode(initialMode === "reset" ? "forgot" : "login");
              return;
            }
            setAuthError("");
            setUser(getLandingUser(data.user));
            if (initialMode !== "reset") {
              navigateImmediately(targetPath);
            }
          });
      }

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY") {
          setMode("reset");
        }
        if (session?.user) {
          setUser(getLandingUser(session.user));
        } else if (event === "SIGNED_OUT") {
          setUser(null);
        }
      });
      unsubscribe = () => subscription.unsubscribe();

      void supabase.auth.getUser().then(({ data, error }) => {
        if (error) {
          if (isMissingOrInvalidSessionError(error)) {
            setUser(null);
            if (
              error.name !== "AuthSessionMissingError" &&
              error.message !== "Auth session missing!"
            ) {
              void supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
            }
            return;
          }
          console.warn("Unable to load the signed-in user:", error.message);
          return;
        }
        if (data.user) {
          setUser(getLandingUser(data.user));
        } else {
          setUser(null);
        }
      });
    } catch (error) {
      console.warn("Unable to initialize account status:", error);
    }

    return () => {
      unsubscribe?.();
    };
  }, [initialMode, targetPath]);

  return (
    <AuthContext.Provider value={{ user, setUser, openAuth }}>
      {children}
      {mode && (
        <LandingAuthModal
          key={`${mode}:${authError ? "err" : "ok"}`}
          initialMode={mode}
          nextPath={targetPath}
          initialError={authError}
          onClose={closeModal}
          onSignedIn={(signedInUser) => {
            setUser(signedInUser);
            navigateImmediately(targetPath);
          }}
        />
      )}
    </AuthContext.Provider>
  );
}

export function LandingAuthActions() {
  const { user, openAuth } = useLandingAuth();
  const router = useRouter();

  return (
    <div className="v-landing-auth-actions">
      <button
        className="v-landing-signin"
        type="button"
        onClick={() => {
          if (user) {
            router.push("/explore");
          } else {
            openAuth("login");
          }
        }}
      >
        Sign In
      </button>
      <button
        className="v-landing-get-started"
        type="button"
        onClick={() => {
          if (user) {
            router.push("/explore");
          } else {
            openAuth("signup");
          }
        }}
      >
        <span>Get Started</span>
      </button>
    </div>
  );
}

export function LandingAuthButton({
  mode = "signup",
  authenticatedHref = "/creator",
  children,
  className,
}: {
  mode?: AuthMode;
  authenticatedHref?: string;
  children: ReactNode;
  className: string;
}) {
  const { user, openAuth } = useLandingAuth();
  if (user) {
    return (
      <Link href={authenticatedHref} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={className}
      onClick={() => openAuth(mode)}
    >
      {children}
    </button>
  );
}

function GoogleLogoIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.08.72-2.47 1.15-4.23 1.15-3.25 0-6.01-2.19-6.99-5.14H1.01v3.14C3.05 21.19 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.01 14c-.25-.72-.39-1.49-.39-2.29s.14-1.57.39-2.29V6.28H1.01C.37 7.56 0 9.01 0 11.71s.37 4.15 1.01 5.43L5.01 14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.58c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.09 15.29 0 12 0 7.21 0 3.05 2.81 1.01 6.85L5.01 10c.98-2.95 3.74-5.42 6.99-5.42Z"
      />
    </svg>
  );
}

function LandingAuthModal({
  initialMode,
  nextPath,
  initialError = "",
  onClose,
  onSignedIn,
}: {
  initialMode: AuthMode;
  nextPath: string;
  initialError?: string;
  onClose: () => void;
  onSignedIn: (user: LandingUser) => void;
}) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState(initialError);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  async function handleGoogleAuth() {
    setError("");
    setMessage("");

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const supabasePublishableKey =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

    if (!supabaseUrl || !supabasePublishableKey) {
      setError(
        "Google authentication is unavailable because Supabase is not configured.",
      );
      return;
    }

    setIsGoogleLoading(true);
    try {
      try {
        const settingsResponse = await fetch(
          new URL("/auth/v1/settings", supabaseUrl).toString(),
          {
            headers: { apikey: supabasePublishableKey },
            cache: "no-store",
          },
        );
        if (settingsResponse.ok) {
          const settings = (await settingsResponse.json()) as {
            external?: Record<string, boolean>;
          };
          if (settings.external && settings.external.google === false) {
            setError(
              "Google sign-in is not enabled in Supabase yet. Enable the Google provider in your Supabase Auth settings or continue with email.",
            );
            setIsGoogleLoading(false);
            return;
          }
        }
      } catch {
        // Proceed to OAuth redirect if the settings pre-check cannot complete.
      }

      const supabase = createClient();
      const callbackUrl = new URL("/auth/callback", window.location.origin);
      callbackUrl.searchParams.set("next", nextPath);

      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: callbackUrl.toString(),
          queryParams: {
            access_type: "offline",
            prompt: "select_account",
          },
        },
      });

      if (oauthError) {
        setError(oauthError.message);
        setIsGoogleLoading(false);
      }
    } catch (oauthErr) {
      console.error("Google sign-in failed:", oauthErr);
      setError("Unable to start Google sign-in. Please try again.");
      setIsGoogleLoading(false);
    }
  }

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  function changeMode(nextMode: AuthMode) {
    setError("");
    setMessage("");
    setMode(nextMode);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSubmitting(true);

    const normalizedEmail = email.trim().toLowerCase();
    const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);

    try {
      if (mode === "login") {
        if (!emailIsValid || !password) {
          setError("Enter a valid email address and password.");
          return;
        }

        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: normalizedEmail, password, remember }),
        });
        const result = (await response.json()) as {
          error?: string;
          user?: { email?: string; name?: string };
        };

        if (!response.ok || !result.user) {
          setError(result.error ?? "Unable to sign in. Please try again.");
          return;
        }

        setIsRedirecting(true);
        onSignedIn({
          email: result.user.email ?? normalizedEmail,
          name: result.user.name ?? normalizedEmail.split("@")[0],
        });
        return;
      }

      if (mode === "signup") {
        if (!name.trim() || !emailIsValid || !password || !confirmPassword) {
          setError("Complete all fields with a valid email address.");
          return;
        }
        if (
          password.length < 8 ||
          !/[A-Z]/.test(password) ||
          !/[0-9]/.test(password)
        ) {
          setError(
            "Use at least 8 characters, including an uppercase letter and a number."
          );
          return;
        }
        if (password !== confirmPassword) {
          setError("Passwords do not match.");
          return;
        }
        if (!acceptedTerms) {
          setError("Please accept the Terms of Service and Privacy Policy.");
          return;
        }

        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: name.trim(),
            email: normalizedEmail,
            password,
          }),
        });
        const result = (await response.json()) as {
          error?: string;
          message?: string;
          requiresEmailConfirmation?: boolean;
        };

        if (!response.ok) {
          setError(result.error ?? "Registration failed. Please try again.");
          return;
        }
        if (result.requiresEmailConfirmation) {
          setMessage(
            result.message ??
              "Check your email to confirm your account, then sign in."
          );
          setPassword("");
          setConfirmPassword("");
          return;
        }

        setIsRedirecting(true);
        onSignedIn({ name: name.trim(), email: normalizedEmail });
        return;
      }

      if (mode === "forgot") {
        if (!emailIsValid) {
          setError("Enter a valid email address.");
          return;
        }
        const { error: resetError } = await createClient().auth.resetPasswordForEmail(
          normalizedEmail,
          { redirectTo: `${window.location.origin}/?auth=reset` }
        );
        if (resetError) {
          setError(resetError.message);
          return;
        }
        setMessage("If an account exists for this email, a reset link is on its way.");
        return;
      }

      if (
        password.length < 8 ||
        !/[A-Z]/.test(password) ||
        !/[0-9]/.test(password)
      ) {
        setError(
          "Use at least 8 characters, including an uppercase letter and a number."
        );
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      const { error: updateError } = await createClient().auth.updateUser({
        password,
      });
      if (updateError) {
        setError(updateError.message);
        return;
      }
      setMessage("Your password has been updated. You can now sign in.");
      setPassword("");
      setConfirmPassword("");
    } catch (submitError) {
      console.error("Authentication request failed:", submitError);
      setError("Unable to connect. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const titles: Record<AuthMode, string> = {
    login: "Sign in to Vignify",
    signup: "Create your account",
    forgot: "Reset your password",
    reset: "Choose a new password",
  };
  const descriptions: Record<AuthMode, string> = {
    login: "Access your profile, creations, downloads, and earnings.",
    signup: "Join Vignify. Explore freely, and sign in when you’re ready to earn.",
    forgot: "Enter the email address linked to your account.",
    reset: "Choose a strong password to secure your account.",
  };
  const submitLabels: Record<AuthMode, string> = {
    login: "Sign in",
    signup: "Create account",
    forgot: "Send reset link",
    reset: "Save new password",
  };
  const art = visualContent[mode];

  return (
    <div
      className="landing-auth-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="landing-auth-modal v-auth"
        role="dialog"
        aria-modal="true"
        aria-labelledby="landing-auth-title"
      >
        <div aria-hidden="true" className="v-auth-ambient landing-auth-modal__ambient" />
        <div aria-hidden="true" className="v-auth-grid landing-auth-modal__grid" />

        <aside className="landing-auth-visual v-auth-visual-panel">
          <div className="v-auth-orb v-auth-orb-one" />
          <div className="v-auth-orb v-auth-orb-two" />
          <div className="v-auth-orbit" />
          <Link href="/" className="landing-auth-brand" onClick={onClose}>
            <VignifyLogo size={40} />
            <span className="text-2xl font-bold tracking-tight">
              <span className="text-[#00D9FF]">Vignify</span>
            </span>
          </Link>
          <div className="relative z-10 max-w-lg">
            <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-[#00D9FF]">
              {mode === "login"
                ? "Welcome back"
                : mode === "signup"
                  ? "Join the community"
                  : "Account recovery"}
            </p>
            <h2 className="text-4xl font-semibold leading-[1.08] tracking-tight">
              {visualHeadings[mode]}
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/55">
              {visualDescriptions[mode]}
            </p>

            <div className="relative mt-7 h-48 max-w-md">
              <div className="v-auth-art-card v-auth-art-card-back">
                <span>{art.floating[0]}</span>
              </div>
              <div className="v-auth-art-card v-auth-art-card-front">
                <span>{art.icon}</span>
              </div>
              <div className="v-auth-art-chip">{art.floating[1]}</div>
              <div className="v-auth-art-chip v-auth-art-chip-two">
                {art.floating[2]}
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-3">
            <p className="text-[10px] text-white/40">{art.label}</p>
            <div className="flex items-center gap-3">
              <ThemeSwitcher />
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="h-1.5 w-7 rounded-full bg-[#00D9FF]" />
                <span className="h-1.5 w-4 rounded-full bg-white/15" />
                <span className="h-1.5 w-4 rounded-full bg-white/15" />
              </div>
            </div>
          </div>
        </aside>

        <div className="landing-auth-form-panel v-auth-form-enter">
          <div className="landing-auth-glass v-auth-glass">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close authentication modal"
              className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white active:scale-90"
            >
              <X size={16} aria-hidden="true" />
            </button>
            <div className="landing-auth-heading">
              <p className="landing-auth-eyebrow">
                {mode === "login"
                  ? "Welcome back"
                  : mode === "signup"
                    ? "Join the community"
                    : "Account recovery"}
              </p>
              <h1 id="landing-auth-title">{titles[mode]}</h1>
              <p>{descriptions[mode]}</p>
            </div>

            {message ? (
              <div className="landing-auth-message" role="status">
                <span><Check size={19} /></span>
                <p>{message}</p>
                {(mode === "forgot" || mode === "reset" || mode === "signup") && (
                  <button
                    type="button"
                    onClick={() =>
                      mode === "reset" ? onClose() : changeMode("login")
                    }
                  >
                    {mode === "reset" ? "Close" : "Continue to sign in"}
                    {mode !== "reset" && <ArrowRight size={15} />}
                  </button>
                )}
              </div>
            ) : (
              <>
              {(mode === "login" || mode === "signup") && (
                <>
                  <button
                    type="button"
                    className="landing-auth-google"
                    onClick={() => void handleGoogleAuth()}
                    disabled={isGoogleLoading || isSubmitting || isRedirecting}
                  >
                    <GoogleLogoIcon />
                    <span>
                      {isGoogleLoading
                        ? "Connecting to Google..."
                        : mode === "signup"
                          ? "Sign up with Google"
                          : "Sign in with Google"}
                    </span>
                  </button>

                  <div className="landing-auth-divider" aria-hidden="true">
                    <span />
                    <small>or continue with email</small>
                    <span />
                  </div>
                </>
              )}

              <form
                className="landing-auth-form"
                onSubmit={handleSubmit}
                noValidate
              >
              {mode === "signup" && (
                <label>
                  <span>Full name</span>
                  <span className="landing-auth-input">
                    <UserRound size={17} />
                    <input
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your name"
                      disabled={isSubmitting}
                    />
                  </span>
                </label>
              )}

              {mode !== "reset" && (
                <label>
                  <span>Email address</span>
                  <span className="landing-auth-input">
                    <Mail size={17} />
                    <input
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      disabled={isSubmitting}
                      autoFocus
                    />
                  </span>
                </label>
              )}

              {(mode === "login" || mode === "signup" || mode === "reset") && (
                <>
                  <label>
                    <span>Password</span>
                    <span className="landing-auth-input">
                      <LockKeyhole size={17} />
                      <input
                        type={showPassword ? "text" : "password"}
                        autoComplete={
                          mode === "login" ? "current-password" : "new-password"
                        }
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder={
                          mode === "login" ? "Enter your password" : "Create a password"
                        }
                        disabled={isSubmitting}
                      />
                      <button
                        type="button"
                        className="landing-auth-password-toggle"
                        onClick={() => setShowPassword((show) => !show)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </span>
                  </label>
                  {(mode === "signup" || mode === "reset") && (
                    <label>
                      <span>Confirm password</span>
                      <span className="landing-auth-input">
                        <LockKeyhole size={17} />
                        <input
                          type={showPassword ? "text" : "password"}
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(event) => setConfirmPassword(event.target.value)}
                          placeholder="Confirm your password"
                          disabled={isSubmitting}
                        />
                      </span>
                    </label>
                  )}
                </>
              )}

              {mode === "login" && (
                <div className="landing-auth-options">
                  <label>
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(event) => setRemember(event.target.checked)}
                    />
                    Remember me
                  </label>
                  <button type="button" onClick={() => changeMode("forgot")}>
                    Forgot password?
                  </button>
                </div>
              )}

              {mode === "signup" && (
                <label className="landing-auth-terms">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(event) => setAcceptedTerms(event.target.checked)}
                  />
                  <span>
                    I agree to the <Link href="/terms">Terms of Service</Link> and{" "}
                    <Link href="/privacy">Privacy Policy</Link>.
                  </span>
                </label>
              )}

              {error && (
                <p className="landing-auth-error" role="alert">{error}</p>
              )}
              {message && (
                <p className="landing-auth-message" role="status">{message}</p>
              )}

              <button
                type="submit"
                className="landing-auth-submit"
                disabled={isSubmitting || isGoogleLoading || isRedirecting}
              >
                {isRedirecting
                  ? "Redirecting..."
                  : isSubmitting
                    ? "Please wait..."
                    : submitLabels[mode]}
                {!isSubmitting && !isRedirecting && <ArrowRight size={17} />}
              </button>
              </form>
              </>
            )}

            <div className="landing-auth-switch">
              {mode === "login" ? (
                <>
                  New to Vignify?{" "}
                  <button type="button" onClick={() => changeMode("signup")}>
                    Create account
                  </button>
                </>
              ) : mode === "signup" ? (
                <>
                  Already a member?{" "}
                  <button type="button" onClick={() => changeMode("login")}>
                    Sign in
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => changeMode("login")}>
                  ← Back to sign in
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

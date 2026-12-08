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
  Settings,
  UserRound,
  WalletCards,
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

export function LandingAuthProvider({
  children,
  initialMode,
  nextPath = null,
}: {
  children: ReactNode;
  initialMode: AuthMode | null;
  nextPath?: string | null;
}) {
  const router = useRouter();
  const [user, setUser] = useState<LandingUser | null>(null);
  const [mode, setMode] = useState<AuthMode | null>(initialMode);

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
        void supabase.auth.exchangeCodeForSession(code).then(({ error }) => {
          if (error) {
            console.error("Auth code exchange failed:", error.message);
            return;
          }
          url.searchParams.delete("code");
          window.history.replaceState({}, "", url.pathname + url.search + url.hash);
          void supabase.auth.getUser().then(({ data }) => {
            if (data.user) setUser(getLandingUser(data.user));
          });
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
          if (
            error.name === "AuthSessionMissingError" ||
            error.message === "Auth session missing!"
          ) {
            setUser(null);
            return;
          }
          console.error("Unable to load the signed-in user:", error.message);
          return;
        }
        if (data.user) setUser(getLandingUser(data.user));
      });
    } catch (error) {
      console.error("Unable to initialize account status:", error);
    }

    return () => {
      unsubscribe?.();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, openAuth: setMode }}>
      {children}
      {mode && (
        <LandingAuthModal
          key={mode}
          initialMode={mode}
          onClose={() => setMode(null)}
          onSignedIn={(signedInUser) => {
            setUser(signedInUser);
            setMode(null);
            if (nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")) {
              router.push(nextPath);
            } else {
              router.push("/explore");
            }
            router.refresh();
          }}
        />
      )}
    </AuthContext.Provider>
  );
}

export function LandingAuthActions() {
  const { user, setUser, openAuth } = useLandingAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  async function handleSignOut() {
    setSignOutError("");
    try {
      const { error } = await createClient().auth.signOut();
      if (error) {
        console.error("Unable to sign out:", error.message);
        setSignOutError("Could not sign out. Please try again.");
        return;
      }

      setMenuOpen(false);
      setUser(null);
      router.refresh();
    } catch (error) {
      console.error("Unable to sign out:", error);
      setSignOutError("Could not sign out. Please try again.");
    }
  }

  if (!user) {
    return (
      <>
        <button
          className="landing-signin"
          type="button"
          onClick={() => openAuth("login")}
        >
          Sign in
        </button>
        <button
          className="landing-button landing-button--small"
          type="button"
          onClick={() => openAuth("signup")}
        >
          Login
        </button>
      </>
    );
  }

  return (
    <div className="landing-account">
      <button
        className="landing-account__trigger"
        type="button"
        aria-label="Open account settings"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <Settings size={17} aria-hidden="true" />
      </button>
      {menuOpen && (
        <div className="landing-account__menu">
          <div className="landing-account__identity">
            <span className="landing-account__avatar">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            <span>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </span>
          </div>
          <Link href="/profile" onClick={() => setMenuOpen(false)}>
            <UserRound size={15} aria-hidden="true" />
            My profile
          </Link>
          <Link
            href="/profile?tab=settings"
            onClick={() => setMenuOpen(false)}
          >
            <Settings size={15} aria-hidden="true" />
            Profile settings
          </Link>
          <Link
            href="/profile?tab=earnings"
            onClick={() => setMenuOpen(false)}
          >
            <WalletCards size={15} aria-hidden="true" />
            Earnings account
          </Link>
          {signOutError && (
            <p className="landing-account__error" role="alert">
              {signOutError}
            </p>
          )}
          <button
            type="button"
            className="landing-account__signout"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export function LandingAuthButton({
  mode = "signup",
  children,
  className,
}: {
  mode?: AuthMode;
  children: ReactNode;
  className: string;
}) {
  const { user, openAuth } = useLandingAuth();
  if (user) {
    return (
      <Link href="/creator" className={className}>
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

function LandingAuthModal({
  initialMode,
  onClose,
  onSignedIn,
}: {
  initialMode: AuthMode;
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
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
                disabled={isSubmitting}
              >
                {isSubmitting ? "Please wait..." : submitLabels[mode]}
                {!isSubmitting && <ArrowRight size={17} />}
              </button>
              </form>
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

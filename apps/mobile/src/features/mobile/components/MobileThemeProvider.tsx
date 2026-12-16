"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type MobileTheme = "dark" | "light" | "glass";

type MobileThemeContextValue = {
  theme: MobileTheme;
  setTheme: (nextTheme: MobileTheme) => void;
  toggleTheme: () => void;
};

const MobileThemeContext = createContext<MobileThemeContextValue | null>(null);

export function MobileThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [theme, setThemeState] = useState<MobileTheme>(() => {
    try {
      const savedTheme = window.localStorage.getItem("vignify-mobile-theme");

      if (
        savedTheme === "dark" ||
        savedTheme === "light" ||
        savedTheme === "glass"
      ) {
        return savedTheme;
      }
    } catch {
      // Continue with the default dark theme if storage is unavailable.
    }
    return "dark";
  });

  useEffect(() => {
    document.documentElement.dataset.mobileTheme = theme;

    try {
      window.localStorage.setItem("vignify-mobile-theme", theme);
    } catch {
      // Theme still works for the current session if storage is unavailable.
    }
  }, [theme]);

  function setTheme(nextTheme: MobileTheme) {
    setThemeState(nextTheme);
  }

  function toggleTheme() {
    setThemeState((current) =>
      current === "dark" ? "light" : current === "light" ? "glass" : "dark",
    );
  }

  return (
    <MobileThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      <div className="vignify-mobile-root" data-theme={theme}>
        {children}
      </div>
    </MobileThemeContext.Provider>
  );
}

export function useMobileTheme() {
  const context = useContext(MobileThemeContext);

  if (!context) {
    throw new Error(
      "useMobileTheme must be used inside MobileThemeProvider.",
    );
  }

  return context;
}
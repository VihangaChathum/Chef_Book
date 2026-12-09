"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  isSupportedLocale,
  TRANSLATIONS,
  type Locale,
  type TranslationDictionary,
} from "@/lib/i18n";

export type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "chef_book_theme";
const LOCALE_STORAGE_KEY = "chef_book_locale";

interface PreferencesContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslationDictionary;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function applyThemeToDocument(theme: ThemeMode) {
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
        const initialTheme =
          savedTheme === "dark" || savedTheme === "light"
            ? savedTheme
            : window.matchMedia?.("(prefers-color-scheme: dark)").matches
              ? "dark"
              : "light";
        setThemeState(initialTheme);
        applyThemeToDocument(initialTheme);

        const savedLocale = localStorage.getItem(LOCALE_STORAGE_KEY);
        if (isSupportedLocale(savedLocale)) {
          setLocaleState(savedLocale);
          document.documentElement.lang = savedLocale;
        }
      } catch {
        // Ignore storage access errors in restricted environments.
      }
    });

    function handleStorage(event: StorageEvent) {
      if (
        event.key === THEME_STORAGE_KEY &&
        (event.newValue === "dark" || event.newValue === "light")
      ) {
        setThemeState(event.newValue);
        applyThemeToDocument(event.newValue);
      } else if (
        event.key === LOCALE_STORAGE_KEY &&
        isSupportedLocale(event.newValue)
      ) {
        setLocaleState(event.newValue);
        document.documentElement.lang = event.newValue;
      }
    }

    window.addEventListener("storage", handleStorage);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  function setTheme(nextTheme: ThemeMode) {
    setThemeState(nextTheme);
    applyThemeToDocument(nextTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage write errors.
    }
  }

  function toggleTheme() {
    const isCurrentlyDark =
      typeof document !== "undefined"
        ? document.documentElement.classList.contains("dark") ||
          document.documentElement.getAttribute("data-theme") === "dark"
        : theme === "dark";
    setTheme(isCurrentlyDark ? "light" : "dark");
  }

  function setLocale(nextLocale: Locale) {
    setLocaleState(nextLocale);
    document.documentElement.lang = nextLocale;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    } catch {
      // Ignore storage write errors.
    }
  }

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        locale,
        setLocale,
        t: TRANSLATIONS[locale],
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences must be used within a PreferencesProvider.");
  }
  return context;
}

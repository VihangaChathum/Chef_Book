"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { Button, Container } from "@/components/ui";
import { cn } from "@/lib/cn";
import { SUPPORTED_LOCALES, type Locale } from "@/lib/i18n";
import type { ProfileRow } from "@/types/database";

interface NavAuthState {
  user: {
    id: string;
    email?: string | null;
  };
  profile: ProfileRow;
}

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [authState, setAuthState] = useState<NavAuthState | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const mobileToggle = useRef<HTMLButtonElement>(null);
  const profileToggle = useRef<HTMLButtonElement>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();
  const [menuPathname, setMenuPathname] = useState(pathname);
  const router = useRouter();
  const { theme, toggleTheme, locale, setLocale, t } = usePreferences();

  if (pathname !== menuPathname) {
    setMenuPathname(pathname);
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  }

  const navLinks = [
    { label: t.nav.discover, href: "/recipes" },
    { label: t.nav.myRecipes, href: "/my-recipes" },
    { label: t.nav.messages, href: "/messages" },
    { label: t.nav.aiKitchen, href: "/ai" },
  ];

  const themeToggleLabel =
    theme === "dark" ? t.nav.switchToLight : t.nav.switchToDark;

  const refreshAuthState = useCallback(async (): Promise<NavAuthState | null> => {
    try {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      if (!response.ok) {
        setAuthState(null);
        setUnreadCount(0);
        setAuthChecked(true);
        return null;
      }

      const payload = (await response.json()) as Partial<NavAuthState>;
      if (!payload.user || !payload.profile) {
        setAuthState(null);
        setUnreadCount(0);
        setAuthChecked(true);
        return null;
      }

      const nextState: NavAuthState = {
        user: payload.user,
        profile: payload.profile,
      };
      setAuthState(nextState);
      setAuthChecked(true);

      try {
        const msgRes = await fetch("/api/messages", { cache: "no-store" });
        if (msgRes.ok) {
          const msgPayload = (await msgRes.json()) as {
            conversations?: Array<{ unreadCount?: number }>;
          };
          const total = (msgPayload.conversations ?? []).reduce(
            (sum, item) => sum + (item.unreadCount ?? 0),
            0,
          );
          setUnreadCount(total);
        }
      } catch {
        // Let navigation load if the unread count is unavailable.
      }

      return nextState;
    } catch {
      setAuthState(null);
      setUnreadCount(0);
      setAuthChecked(true);
      return null;
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void refreshAuthState(), 0);
    return () => window.clearTimeout(timer);
  }, [pathname, refreshAuthState]);

  useEffect(() => {
    function handleAuthChanged() {
      void refreshAuthState();
    }
    window.addEventListener("chef_book_auth_changed", handleAuthChanged);
    return () => {
      window.removeEventListener("chef_book_auth_changed", handleAuthChanged);
    };
  }, [refreshAuthState]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    function closeMobileMenu(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        mobileToggle.current?.focus();
      }
    }

    document.addEventListener("keydown", closeMobileMenu);
    return () => document.removeEventListener("keydown", closeMobileMenu);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!profileMenuOpen) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
        profileToggle.current?.focus();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileMenuOpen]);

  async function handleProfileButtonClick() {
    setMobileMenuOpen(false);

    if (authState) {
      setProfileMenuOpen((prev) => !prev);
      return;
    }

    if (!authChecked) {
      const resolved = await refreshAuthState();
      if (resolved) {
        setProfileMenuOpen(true);
        return;
      }
    }

    router.push("/login");
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (response.ok) {
        setAuthState(null);
        setUnreadCount(0);
        setProfileMenuOpen(false);
        window.dispatchEvent(new Event("chef_book_auth_changed"));
        router.push("/login");
        router.refresh();
      }
    } finally {
      setIsLoggingOut(false);
    }
  }

  const displayName =
    authState?.profile.full_name || authState?.profile.username || "";
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-sand/80 bg-cream/90 backdrop-blur-md">
      <Container>
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Brand */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 text-espresso transition-opacity hover:opacity-85"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-terracotta text-white shadow-sm">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
                <path d="M9 9h6" />
                <path d="M9 13h4" />
              </svg>
            </span>
            <span className="font-display text-xl font-bold tracking-tight">
              Chef_Book
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 lg:flex"
          >
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "whitespace-nowrap text-sm font-medium transition-colors hover:text-terracotta",
                  pathname?.startsWith(item.href)
                    ? "text-terracotta"
                    : "text-charcoal",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Controls: Language, Theme, Create Recipe, Profile Icon, Mobile Menu */}
          <div className="flex items-center gap-2">
            {/* Desktop Language Selector */}
            <div className="relative hidden items-center md:flex">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-stone"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
              </svg>
              <select
                aria-label={t.nav.language}
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="h-9 cursor-pointer rounded-full border border-sand bg-surface pr-3 pl-7 text-xs font-semibold text-espresso transition-colors hover:bg-cream-dark/60 focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
              >
                {SUPPORTED_LOCALES.map((loc) => (
                  <option key={loc.code} value={loc.code}>
                    {loc.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeToggleLabel}
              aria-pressed={theme === "dark"}
              title={themeToggleLabel}
              className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-sand bg-surface px-2.5 text-xs font-semibold text-espresso transition-colors hover:bg-cream-dark/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/30"
            >
              {theme === "dark" ? (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 text-amber"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                  <span className="hidden xl:inline">{t.nav.darkMode}</span>
                </>
              ) : (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 text-charcoal"
                    aria-hidden="true"
                  >
                    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                  </svg>
                  <span className="hidden xl:inline">{t.nav.lightMode}</span>
                </>
              )}
            </button>

            {/* Desktop Create Recipe CTA */}
            <Link href="/recipes/new" className="hidden md:inline-flex">
              <Button variant="primary" size="sm">
                {t.nav.createRecipe}
              </Button>
            </Link>

            {/* Profile Icon + Authenticated Dropdown */}
            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                ref={profileToggle}
                onClick={handleProfileButtonClick}
                aria-haspopup={authState ? "menu" : undefined}
                aria-expanded={authState ? profileMenuOpen : undefined}
                aria-label={
                  authState ? t.nav.profileMenu : t.nav.loginToViewProfile
                }
                title={authState ? t.nav.profileMenu : t.nav.loginToViewProfile}
                className={cn(
                  "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/40",
                  authState
                    ? "border-terracotta/50 bg-terracotta-soft text-terracotta-dark hover:bg-terracotta-soft/80"
                    : "border-sand bg-surface text-espresso hover:bg-cream-dark/60",
                )}
              >
                {authState?.profile.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={authState.profile.avatar_url}
                    alt={displayName}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : authState && initials ? (
                  <span className="text-xs font-bold">{initials}</span>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                )}
              </button>

              {authState && profileMenuOpen && (
                <div
                  role="menu"
                  aria-label={t.nav.profileMenu}
                  className="absolute right-0 mt-2.5 w-64 origin-top-right overflow-hidden rounded-2xl border border-sand bg-surface shadow-lg"
                >
                  {/* Signed-in Header */}
                  <div className="border-b border-sand/70 bg-cream/60 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-espresso">
                      {displayName}
                    </p>
                    <p className="truncate text-xs text-stone">
                      @{authState.profile.username}
                    </p>
                  </div>

                  {/* Dropdown Items */}
                  <div className="p-1.5">
                    <Link
                      href="/profile"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-cream-dark hover:text-espresso"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-4 w-4 text-stone"
                        aria-hidden="true"
                      >
                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                      <span>{t.nav.myProfile}</span>
                    </Link>

                    <Link
                      href="/my-recipes"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-cream-dark hover:text-espresso"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-4 w-4 text-stone"
                        aria-hidden="true"
                      >
                        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
                      </svg>
                      <span>{t.nav.myRecipe}</span>
                    </Link>

                    <Link
                      href="/notifications"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-cream-dark hover:text-espresso"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-4 w-4 text-stone"
                        aria-hidden="true"
                      >
                        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                      </svg>
                      <span>
                        {t.nav.notifications}
                        {unreadCount > 0 && ` (${unreadCount})`}
                      </span>
                    </Link>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={toggleTheme}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-cream-dark hover:text-espresso"
                    >
                      <span className="flex items-center gap-3">
                        {theme === "dark" ? (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="h-4 w-4 text-amber"
                            aria-hidden="true"
                          >
                            <circle cx="12" cy="12" r="4" />
                            <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                          </svg>
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="h-4 w-4 text-stone"
                            aria-hidden="true"
                          >
                            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                          </svg>
                        )}
                        <span>{t.nav.appearance}</span>
                      </span>
                      <span className="text-xs font-medium text-charcoal">
                        {theme === "dark" ? t.nav.darkMode : t.nav.lightMode}
                      </span>
                    </button>

                    <Link
                      href="/settings"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-cream-dark hover:text-espresso"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-4 w-4 text-stone"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
                      </svg>
                      <span>{t.nav.settings}</span>
                    </Link>
                  </div>

                  {/* Sign Out */}
                  <div className="border-t border-sand/70 p-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      disabled={isLoggingOut}
                      onClick={handleLogout}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger/10 disabled:opacity-60"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-4 w-4"
                        aria-hidden="true"
                      >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" x2="9" y1="12" y2="12" />
                      </svg>
                      <span>{t.nav.signOut}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              ref={mobileToggle}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-sand bg-surface text-espresso transition-colors hover:bg-cream-dark lg:hidden"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            >
              {mobileMenuOpen ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="border-t border-sand/80 py-4 lg:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="flex flex-col space-y-1"
            >
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-charcoal transition-colors hover:bg-cream-dark hover:text-espresso"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Mobile Language Selector */}
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-sand/70 pt-4 md:hidden">
              <label
                htmlFor="mobile-language-select"
                className="text-xs font-semibold uppercase tracking-wider text-stone"
              >
                {t.nav.language}
              </label>
              <select
                id="mobile-language-select"
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="h-9 rounded-full border border-sand bg-surface px-3 text-xs font-semibold text-espresso focus:border-terracotta focus:outline-none"
              >
                {SUPPORTED_LOCALES.map((loc) => (
                  <option key={loc.code} value={loc.code}>
                    {loc.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 flex flex-col gap-2 border-t border-sand/70 pt-4 sm:flex-row">
              {!authState && (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full"
                >
                  <Button variant="outline" size="md" fullWidth>
                    {t.nav.login}
                  </Button>
                </Link>
              )}
              <Link
                href="/recipes/new"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full"
              >
                <Button variant="primary" size="md" fullWidth>
                  {t.nav.createRecipe}
                </Button>
              </Link>
            </div>
          </div>
        )}
      </Container>
    </header>
  );
}

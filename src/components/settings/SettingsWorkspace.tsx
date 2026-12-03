"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  Container,
} from "@/components/ui";
import { SUPPORTED_LOCALES, type Locale } from "@/lib/i18n";
import type { ProfileRow } from "@/types/database";

interface AuthenticatedPayload {
  user: {
    id: string;
    email?: string | null;
  };
  profile: ProfileRow;
}

export function SettingsWorkspace() {
  const router = useRouter();
  const { theme, setTheme, locale, setLocale, t } = usePreferences();
  const [account, setAccount] = useState<AuthenticatedPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadAccount() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.status === 401) {
          router.replace("/login?redirectTo=/settings");
          return;
        }
        const payload = (await res.json()) as AuthenticatedPayload & {
          error?: string;
        };
        if (!res.ok || !payload.profile) {
          if (active) {
            setErrorMessage(
              payload.error ?? "Unable to load account settings.",
            );
          }
          return;
        }
        if (active) {
          setAccount({ user: payload.user, profile: payload.profile });
        }
      } catch {
        if (active) {
          setErrorMessage("Network error while loading settings.");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadAccount();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <section className="py-12 sm:py-16">
      <Container size="md" className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-espresso">
            {t.nav.settings}
          </h1>
          <p className="mt-1 text-sm text-charcoal">
            Manage your appearance, language, and account preferences.
          </p>
        </div>

        {errorMessage && <Alert tone="error">{errorMessage}</Alert>}

        {/* Appearance & Language */}
        <Card>
          <CardHeader className="border-b border-sand/70 pb-4">
            <h2 className="font-display text-lg font-semibold text-espresso">
              {t.nav.appearance} &amp; {t.nav.language}
            </h2>
          </CardHeader>
          <CardContent className="space-y-6 p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold text-espresso">
                  {t.nav.appearance}
                </p>
                <p className="text-xs text-stone">
                  Choose between light parchment and dark kitchen themes.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={theme === "light" ? "primary" : "outline"}
                  onClick={() => setTheme("light")}
                >
                  {t.nav.lightMode}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={theme === "dark" ? "primary" : "outline"}
                  onClick={() => setTheme("dark")}
                >
                  {t.nav.darkMode}
                </Button>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 border-t border-sand/60 pt-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold text-espresso">
                  {t.nav.language}
                </p>
                <p className="text-xs text-stone">
                  Select your preferred display language across Chef_Book.
                </p>
              </div>
              <select
                aria-label={t.nav.language}
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="h-10 rounded-full border border-sand bg-surface px-4 text-sm font-medium text-espresso focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
              >
                {SUPPORTED_LOCALES.map((loc) => (
                  <option key={loc.code} value={loc.code}>
                    {loc.label}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Account Section */}
        <Card>
          <CardHeader className="border-b border-sand/70 pb-4">
            <h2 className="font-display text-lg font-semibold text-espresso">
              {t.footer.account}
            </h2>
          </CardHeader>
          <CardContent className="p-6">
            {isLoading ? (
              <div className="h-16 animate-pulse rounded-xl bg-cream-dark" />
            ) : account ? (
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold text-espresso">
                    {account.profile.full_name || account.profile.username}
                  </p>
                  <p className="text-xs text-stone">
                    @{account.profile.username} &middot; {account.user.email}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link href="/profile">
                    <Button variant="outline" size="sm">
                      {t.nav.myProfile}
                    </Button>
                  </Link>
                  <LogoutButton onError={(msg) => setErrorMessage(msg)} />
                </div>
              </div>
            ) : (
              <p className="text-sm text-stone">
                Unable to retrieve your current account session.
              </p>
            )}
          </CardContent>
        </Card>
      </Container>
    </section>
  );
}

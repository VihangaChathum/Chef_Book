"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { Badge, Button, Container, Input } from "@/components/ui";

/**
 * Editorial hero section introducing Chef_Book with working recipe search.
 */
export function HeroSection() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const { t } = usePreferences();

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(
      trimmed ? `/recipes?q=${encodeURIComponent(trimmed)}` : "/recipes",
    );
  }

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-sand/70 bg-gradient-to-b from-cream via-cream to-cream-dark/40 py-14 sm:py-20 lg:py-24"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <Badge tone="terracotta" className="mb-5">
              {t.hero.badge}
            </Badge>

            <h1 className="font-display text-4xl font-bold tracking-tight text-espresso sm:text-5xl lg:text-6xl">
              {t.hero.titleStart}{" "}
              <span className="text-terracotta">{t.hero.titleHighlight}</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-charcoal sm:text-lg">
              {t.hero.subtitle}
            </p>

            <form onSubmit={handleSearchSubmit} className="mt-8 max-w-xl">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Input
                  type="search"
                  placeholder={t.hero.searchPlaceholder}
                  aria-label="Search recipes"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  leftIcon={
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-4 w-4"
                    >
                      <circle cx="11" cy="11" r="7" />
                      <path strokeLinecap="round" d="m20 20-3.5-3.5" />
                    </svg>
                  }
                />
                <Button type="submit" variant="primary" size="md" className="shrink-0">
                  {t.hero.exploreButton}
                </Button>
              </div>
              <p className="mt-2.5 text-xs text-stone">
                {t.hero.aiHintPrefix}{" "}
                <Link href="/ai" className="font-semibold text-terracotta hover:underline">
                  {t.hero.aiHintLink}
                </Link>
                .
              </p>
            </form>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-sand pt-6">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-stone">
                  {t.hero.curatedDishes}
                </dt>
                <dd className="mt-1 font-display text-2xl font-bold text-espresso">
                  160+
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-stone">
                  {t.hero.categories}
                </dt>
                <dd className="mt-1 font-display text-2xl font-bold text-espresso">
                  12
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-stone">
                  {t.hero.homeCooks}
                </dt>
                <dd className="mt-1 font-display text-2xl font-bold text-espresso">
                  {t.hero.growing}
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md rounded-3xl border border-sand bg-surface p-6 shadow-[var(--shadow-card-hover)] sm:p-7">
              <div className="flex items-center justify-between">
                <Badge tone="sage">{t.hero.editorsTable}</Badge>
                <span className="text-xs font-medium text-stone">
                  Prep 25 min &middot; 4 servings
                </span>
              </div>

              <div className="mt-5 rounded-2xl bg-gradient-to-br from-terracotta-soft via-amber-soft to-sage-soft p-6">
                <div className="flex h-36 flex-col justify-between rounded-xl border border-sand/60 bg-surface/85 p-4 backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-terracotta-dark">
                      Seasonal Feature
                    </span>
                    <span className="h-2.5 w-2.5 rounded-full bg-sage" />
                  </div>
                  <div>
                    <p className="font-display text-xl font-bold text-espresso">
                      Heirloom Tomato &amp; Basil Galette
                    </p>
                    <p className="mt-1 text-xs text-charcoal">
                      Flaky cornmeal crust with caramelized shallots and thyme.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage-soft text-xs font-bold text-sage-dark">
                    ER
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-espresso">
                      Elena Rostova
                    </p>
                    <p className="text-xs text-stone">@elenabakes</p>
                  </div>
                </div>
                <Link href="/recipes">
                  <Button variant="outline" size="sm">
                    {t.hero.browseDishes}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

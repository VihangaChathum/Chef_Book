"use client";

import Link from "next/link";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { Button, Container } from "@/components/ui";

/**
 * Call-to-action banner inviting cooks to join Chef_Book.
 */
export function CommunityBanner() {
  const { t } = usePreferences();

  return (
    <section id="community" className="py-14 sm:py-20">
      <Container>
        <div className="relative overflow-hidden rounded-3xl border border-sand bg-[#1e1b18] px-6 py-12 text-[#faf7f2] shadow-[var(--shadow-card-hover)] sm:px-12 sm:py-16">
          <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#fbece6]">
                {t.sections.digitalCookbook}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {t.sections.bannerTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#faf7f2]/80 sm:text-base">
                {t.sections.bannerSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link href="/register">
                <Button variant="primary" size="lg">
                  {t.sections.startCooking}
                </Button>
              </Link>
              <Link href="/ai">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-white/30 bg-transparent text-white hover:bg-white/10"
                >
                  {t.sections.exploreAiKitchen}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

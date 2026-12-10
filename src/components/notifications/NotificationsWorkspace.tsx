"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  Container,
} from "@/components/ui";
import type { AuthorProfileSummary, MessageWithProfiles } from "@/types/database";

interface ConversationSummary {
  partnerId: string;
  partner: AuthorProfileSummary | null;
  lastMessage: MessageWithProfiles;
  unreadCount: number;
}

export function NotificationsWorkspace() {
  const router = useRouter();
  const { t } = usePreferences();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadNotifications() {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const res = await fetch("/api/messages", { cache: "no-store" });
        if (res.status === 401) {
          router.replace("/login?redirectTo=/notifications");
          return;
        }

        const payload = (await res.json()) as {
          conversations?: ConversationSummary[];
          error?: string;
        };

        if (!res.ok) {
          if (active) {
            setErrorMessage(payload.error ?? "Unable to load notifications.");
          }
          return;
        }

        if (active) {
          setConversations(payload.conversations ?? []);
        }
      } catch {
        if (active) {
          setErrorMessage("Network error while loading notifications.");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadNotifications();
    return () => {
      active = false;
    };
  }, [router]);

  const totalUnread = conversations.reduce((sum, item) => sum + item.unreadCount, 0);

  return (
    <section className="py-12 sm:py-16">
      <Container size="md" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold text-espresso">
              {t.nav.notifications}
            </h1>
            <p className="mt-1 text-sm text-charcoal">
              Recent kitchen messages and conversation alerts.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {totalUnread > 0 && (
              <p className="text-sm text-charcoal">{totalUnread} unread</p>
            )}
            <Link href="/messages">
              <Button variant="outline" size="sm">
                {t.nav.messages}
              </Button>
            </Link>
          </div>
        </div>

        {errorMessage && <Alert tone="error">{errorMessage}</Alert>}

        {isLoading ? (
          <Card>
            <CardContent className="space-y-3 p-6">
              <div className="h-14 animate-pulse rounded-xl bg-cream-dark" />
              <div className="h-14 animate-pulse rounded-xl bg-cream-dark" />
            </CardContent>
          </Card>
        ) : conversations.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="font-medium text-espresso">You are all caught up.</p>
              <p className="mt-1 text-sm text-stone">
                When fellow cooks send you direct messages, notifications will appear here.
              </p>
              <div className="mt-5">
                <Link href="/recipes">
                  <Button variant="primary" size="sm">
                    {t.nav.discover}
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="border-b border-sand/70 pb-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-stone">
                Message Activity
              </h2>
            </CardHeader>
            <CardContent className="divide-y divide-sand/60 p-0">
              {conversations.map((conv) => {
                const name =
                  conv.partner?.full_name ||
                  conv.partner?.username ||
                  "Chef_Book Member";
                const timestamp = new Date(
                  conv.lastMessage.created_at,
                ).toLocaleString();

                return (
                  <Link
                    key={conv.partnerId}
                    href={`/messages?to=${encodeURIComponent(conv.partnerId)}`}
                    className="flex items-start justify-between gap-4 px-6 py-4 transition-colors hover:bg-cream-dark/50"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-espresso">
                          {name}
                        </span>
                        {conv.unreadCount > 0 && (
                          <span className="text-xs font-medium text-charcoal">
                            {conv.unreadCount} new
                          </span>
                        )}
                      </div>
                      <p className="truncate text-sm text-charcoal">
                        {conv.lastMessage.content}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-stone">
                      {timestamp}
                    </span>
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        )}
      </Container>
    </section>
  );
}

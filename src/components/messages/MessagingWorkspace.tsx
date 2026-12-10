"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert, Button, Card, Container, Input } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { AuthorProfileSummary, MessageWithProfiles } from "@/types/database";

interface ConversationSummary {
  partnerId: string;
  partner: AuthorProfileSummary | null;
  lastMessage: MessageWithProfiles;
  unreadCount: number;
}

export function MessagingWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPartnerId = searchParams.get("to");

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(
    initialPartnerId,
  );
  const [selectedPartnerInfo, setSelectedPartnerInfo] =
    useState<AuthorProfileSummary | null>(null);
  const [messages, setMessages] = useState<MessageWithProfiles[]>([]);
  const [newMessage, setNewMessage] = useState("");

  const [userSearch, setUserSearch] = useState("");
  const [searchResults, setSearchResults] = useState<AuthorProfileSummary[]>([]);
  const [isSearchingUsers, setIsSearchingUsers] = useState(false);

  const [isLoadingInbox, setIsLoadingInbox] = useState(true);
  const [isLoadingThread, setIsLoadingThread] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadConversations = useCallback(async () => {
    const res = await fetch("/api/messages", { cache: "no-store" });
    if (res.status === 401) {
      router.replace("/login?redirectTo=/messages");
      return;
    }
    const payload = (await res.json()) as {
      conversations?: ConversationSummary[];
      error?: string;
    };
    if (!res.ok) {
      throw new Error(payload.error ?? "Unable to load conversations.");
    }
    setConversations(payload.conversations ?? []);
  }, [router]);

  useEffect(() => {
    let active = true;

    async function init() {
      setIsLoadingInbox(true);
      setErrorMessage(null);
      try {
        const meRes = await fetch("/api/auth/me", { cache: "no-store" });
        if (meRes.status === 401) {
          router.replace("/login?redirectTo=/messages");
          return;
        }
        const mePayload = (await meRes.json()) as { user?: { id: string } };
        if (!meRes.ok || !mePayload.user?.id) {
          if (active) setErrorMessage("Unable to verify your session.");
          return;
        }

        if (active) setCurrentUserId(mePayload.user.id);
        await loadConversations();
      } catch (err) {
        if (active) {
          setErrorMessage(
            err instanceof Error ? err.message : "Failed to load inbox.",
          );
        }
      } finally {
        if (active) setIsLoadingInbox(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [loadConversations, router]);

  useEffect(() => {
    if (!selectedPartnerId || !currentUserId) return;
    let active = true;

    async function loadThread() {
      setIsLoadingThread(true);
      setErrorMessage(null);
      try {
        const res = await fetch(`/api/messages/${selectedPartnerId}`, {
          cache: "no-store",
        });
        const payload = (await res.json()) as {
          messages?: MessageWithProfiles[];
          error?: string;
        };
        if (!res.ok) {
          if (active) setErrorMessage(payload.error ?? "Failed to load thread.");
          return;
        }
        if (active) {
          setMessages(payload.messages ?? []);
          setConversations((prev) =>
            prev.map((c) =>
              c.partnerId === selectedPartnerId ? { ...c, unreadCount: 0 } : c,
            ),
          );
        }
      } catch {
        if (active) setErrorMessage("Network error while loading messages.");
      } finally {
        if (active) setIsLoadingThread(false);
      }
    }

    loadThread();
    return () => {
      active = false;
    };
  }, [selectedPartnerId, currentUserId]);

  useEffect(() => {
    const q = userSearch.trim();
    if (!q || !currentUserId) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearchingUsers(true);
      try {
        const res = await fetch(
          `/api/profiles?q=${encodeURIComponent(q)}`,
          { cache: "no-store", signal: controller.signal },
        );
        if (!res.ok) return;
        const payload = (await res.json()) as {
          profiles?: AuthorProfileSummary[];
        };
        if (!controller.signal.aborted) {
          setSearchResults(payload.profiles ?? []);
        }
      } catch {
        if (!controller.signal.aborted) setSearchResults([]);
      } finally {
        if (!controller.signal.aborted) setIsSearchingUsers(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [userSearch, currentUserId]);

  function updateUserSearch(value: string) {
    setUserSearch(value);
    setSearchResults([]);
    setIsSearchingUsers(false);
  }

  async function handleSendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedPartnerId || isSending) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmed = newMessage.trim();
    if (!trimmed) {
      setErrorMessage("Please enter a message before sending.");
      return;
    }

    setIsSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientId: selectedPartnerId,
          content: trimmed,
        }),
      });

      const payload = (await res.json()) as {
        message?: MessageWithProfiles;
        error?: string;
      };

      if (!res.ok || !payload.message) {
        setErrorMessage(payload.error ?? "Unable to send message.");
        return;
      }

      setMessages((prev) => [...prev, payload.message as MessageWithProfiles]);
      setNewMessage("");
      setSuccessMessage("Message sent.");
      await loadConversations();
    } catch {
      setErrorMessage("Network error while sending message.");
    } finally {
      setIsSending(false);
    }
  }

  const activeConversation = conversations.find(
    (c) => c.partnerId === selectedPartnerId,
  );
  const activePartner = activeConversation?.partner ?? selectedPartnerInfo;
  const activePartnerName =
    activePartner?.full_name || activePartner?.username || "Chef_Book Cook";

  return (
    <section className="py-8 sm:py-12">
      <Container className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
            Direct Kitchen Chat
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-espresso">
            Messages
          </h1>
          <p className="mt-1 text-sm text-charcoal">
            Private conversations between you and fellow home cooks.
          </p>
        </div>

        {errorMessage && <Alert tone="error">{errorMessage}</Alert>}
        {successMessage && <Alert tone="success">{successMessage}</Alert>}

        <Card className="overflow-hidden">
          <div className="grid min-h-[540px] grid-cols-1 md:grid-cols-12">
            {/* Left Pane: Conversations + New Chat Search */}
            <aside
              className={cn(
                "border-b border-sand bg-cream/35 p-4 md:col-span-4 md:border-r md:border-b-0",
                selectedPartnerId ? "hidden md:block" : "block",
              )}
            >
              <div className="space-y-3">
                <Input
                  name="userSearch"
                  type="search"
                  placeholder="Find a cook by username..."
                  aria-label="Find a cook to message"
                  value={userSearch}
                  onChange={(e) => updateUserSearch(e.target.value)}
                />

                {isSearchingUsers && (
                  <p className="text-xs text-stone">Searching cooks...</p>
                )}

                {searchResults.length > 0 && (
                  <div className="rounded-xl border border-sand bg-surface p-2">
                    <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-stone">
                      Start conversation
                    </p>
                    <ul className="space-y-1">
                      {searchResults.map((profile) => (
                        <li key={profile.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPartnerId(profile.id);
                              setSelectedPartnerInfo(profile);
                              updateUserSearch("");
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-cream-dark/60 cursor-pointer"
                          >
                            <span className="font-medium text-espresso">
                              {profile.full_name || profile.username}
                            </span>
                            <span className="text-xs text-stone">
                              @{profile.username}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-1.5">
                <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-stone">
                  Conversations
                </h2>

                {isLoadingInbox ? (
                  <div className="space-y-2 pt-2">
                    <div className="h-14 animate-pulse rounded-xl bg-cream-dark" />
                    <div className="h-14 animate-pulse rounded-xl bg-cream-dark" />
                  </div>
                ) : conversations.length === 0 ? (
                  <p className="px-1 py-6 text-sm text-stone">
                    No conversations yet. Search for a cook above to start
                    chatting.
                  </p>
                ) : (
                  <ul className="space-y-1.5 pt-1">
                    {conversations.map((conv) => {
                      const label =
                        conv.partner?.full_name ||
                        conv.partner?.username ||
                        "Chef_Book Cook";
                      const isSelected = selectedPartnerId === conv.partnerId;

                      return (
                        <li key={conv.partnerId}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPartnerId(conv.partnerId);
                              setSelectedPartnerInfo(conv.partner);
                              setSuccessMessage(null);
                            }}
                            className={cn(
                              "w-full rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer",
                              isSelected
                                ? "border-terracotta/40 bg-terracotta-soft/70"
                                : "border-transparent bg-surface hover:border-sand",
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate text-sm font-semibold text-espresso">
                                {label}
                              </span>
                              {conv.unreadCount > 0 && (
                                <span className="shrink-0 text-xs font-medium text-charcoal">
                                  {conv.unreadCount} new
                                </span>
                              )}
                            </div>
                            <p className="mt-1 truncate text-xs text-charcoal">
                              {conv.lastMessage.sender_id === currentUserId
                                ? "You: "
                                : ""}
                              {conv.lastMessage.content}
                            </p>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </aside>

            {/* Right Pane: Active Message Thread */}
            <div
              className={cn(
                "flex flex-col md:col-span-8",
                selectedPartnerId ? "flex" : "hidden md:flex",
              )}
            >
              {!selectedPartnerId ? (
                <div className="flex flex-1 items-center justify-center p-8 text-center">
                  <div>
                    <p className="font-display text-xl font-bold text-espresso">
                      Select a conversation
                    </p>
                    <p className="mt-1 text-sm text-stone">
                      Choose a thread on the left or search for a cook to send a
                      message.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between border-b border-sand px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedPartnerId(null)}
                        className="text-sm font-semibold text-terracotta md:hidden"
                      >
                        &larr; Inbox
                      </button>
                      <div>
                        <p className="text-sm font-bold text-espresso">
                          {activePartnerName}
                        </p>
                        {activePartner?.username && (
                          <p className="text-xs text-stone">
                            @{activePartner.username}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 space-y-3 overflow-y-auto p-5">
                    {isLoadingThread ? (
                      <div className="space-y-3">
                        <div className="h-12 w-2/3 animate-pulse rounded-2xl bg-cream-dark" />
                        <div className="ml-auto h-12 w-1/2 animate-pulse rounded-2xl bg-cream-dark" />
                      </div>
                    ) : messages.length === 0 ? (
                      <p className="py-12 text-center text-sm text-stone">
                        No messages yet. Say hello!
                      </p>
                    ) : (
                      messages.map((msg) => {
                        const isSent = msg.sender_id === currentUserId;
                        return (
                          <div
                            key={msg.id}
                            className={cn(
                              "flex flex-col",
                              isSent ? "items-end" : "items-start",
                            )}
                          >
                            <div
                              className={cn(
                                "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                                isSent
                                  ? "rounded-br-sm bg-terracotta text-white"
                                  : "rounded-bl-sm border border-sand bg-cream-dark/60 text-espresso",
                              )}
                            >
                              <p>{msg.content}</p>
                            </div>
                            <span className="mt-1 px-1 text-[11px] text-stone">
                              {isSent ? "You" : activePartnerName} &middot;{" "}
                              {new Date(msg.created_at).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form
                    onSubmit={handleSendMessage}
                    className="flex items-center gap-2.5 border-t border-sand bg-cream/30 p-4"
                  >
                    <Input
                      name="messageContent"
                      placeholder="Write a message..."
                      aria-label="Message content"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      disabled={isSending}
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      isLoading={isSending}
                      className="shrink-0"
                    >
                      {isSending ? "Sending..." : "Send"}
                    </Button>
                  </form>
                </>
              )}
            </div>
          </div>
        </Card>
      </Container>
    </section>
  );
}

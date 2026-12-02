"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogoutButton } from "@/components/auth/LogoutButton";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Container,
} from "@/components/ui";
import type { ProfileRow } from "@/types/database";
import { ProfileEditForm } from "./ProfileEditForm";

interface AuthenticatedPayload {
  user: {
    id: string;
    email?: string | null;
  };
  profile: ProfileRow;
}

export function ProfileWorkspace() {
  const router = useRouter();
  const [data, setData] = useState<AuthenticatedPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        if (response.status === 401) {
          router.replace("/login?redirectTo=/profile");
          return;
        }

        const payload = (await response.json()) as AuthenticatedPayload & {
          error?: string;
        };

        if (!response.ok || !payload.profile) {
          if (active) {
            setErrorMessage(
              payload.error ?? "Could not load your profile right now.",
            );
          }
          return;
        }

        if (active) {
          setData({ user: payload.user, profile: payload.profile });
        }
      } catch {
        if (active) {
          setErrorMessage("Network error while loading your profile.");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [router]);

  if (isLoading) {
    return (
      <section className="py-12 sm:py-16">
        <Container size="md">
          <Card>
            <CardContent className="space-y-4 p-8">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 animate-pulse rounded-full bg-cream-dark" />
                <div className="space-y-2">
                  <div className="h-5 w-44 animate-pulse rounded bg-cream-dark" />
                  <div className="h-4 w-28 animate-pulse rounded bg-cream-dark" />
                </div>
              </div>
              <div className="h-20 animate-pulse rounded-xl bg-cream-dark" />
            </CardContent>
          </Card>
        </Container>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="py-12 sm:py-16">
        <Container size="md">
          <Alert tone="error">
            {errorMessage ?? "Unable to display profile."}
          </Alert>
        </Container>
      </section>
    );
  }

  const { user, profile } = data;
  const displayName = profile.full_name || profile.username;
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const joinedDate = new Date(profile.created_at).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <section className="py-12 sm:py-16">
      <Container size="md" className="space-y-6">
        {errorMessage && <Alert tone="error">{errorMessage}</Alert>}
        {successMessage && <Alert tone="success">{successMessage}</Alert>}

        <Card>
          <CardHeader className="flex flex-col justify-between gap-4 border-b border-sand/70 pb-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              {profile.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar_url}
                  alt={displayName}
                  className="h-16 w-16 rounded-full border border-sand object-cover"
                />
              ) : (
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-terracotta-soft font-display text-xl font-bold text-terracotta-dark">
                  {initials}
                </span>
              )}

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-bold text-espresso">
                    {displayName}
                  </h1>
                  <Badge tone="sage">Verified Cook</Badge>
                </div>
                <p className="text-sm font-medium text-charcoal">
                  @{profile.username}
                </p>
                <p className="mt-0.5 text-xs text-stone">
                  {user.email} &middot; Member since {joinedDate}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {!isEditing && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setSuccessMessage(null);
                    setIsEditing(true);
                  }}
                >
                  Edit Profile
                </Button>
              )}
              <LogoutButton onError={(msg) => setErrorMessage(msg)} />
            </div>
          </CardHeader>

          <CardContent className="p-6 sm:p-8">
            {isEditing ? (
              <ProfileEditForm
                profile={profile}
                onCancel={() => setIsEditing(false)}
                onUpdated={(updated) => {
                  setData({ user, profile: updated });
                  setIsEditing(false);
                  setSuccessMessage("Your profile has been updated.");
                }}
              />
            ) : (
              <div className="space-y-4">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-stone">
                    Kitchen Bio
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal">
                    {profile.bio ??
                      "No bio added yet. Click Edit Profile to introduce yourself to the Chef_Book community."}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </Container>
    </section>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { Alert, Button, Input } from "@/components/ui";
import type { ProfileRow } from "@/types/database";

export interface ProfileEditFormProps {
  profile: ProfileRow;
  onUpdated: (profile: ProfileRow) => void;
  onCancel: () => void;
}

interface ProfileFieldErrors {
  username?: string;
  fullName?: string;
  bio?: string;
  avatarUrl?: string;
}

export function ProfileEditForm({
  profile,
  onUpdated,
  onCancel,
}: ProfileEditFormProps) {
  const [username, setUsername] = useState(profile.username);
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? "");
  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function validateForm(): boolean {
    const errors: ProfileFieldErrors = {};

    if (!/^[a-zA-Z0-9_]{3,30}$/.test(username.trim())) {
      errors.username =
        "Username must be 3-30 characters (letters, numbers, and underscores).";
    }
    if (fullName.trim().length > 100) {
      errors.fullName = "Full name must be 100 characters or fewer.";
    }
    if (bio.trim().length > 500) {
      errors.bio = "Bio must be 500 characters or fewer.";
    }
    const trimmedAvatar = avatarUrl.trim();
    if (trimmedAvatar) {
      try {
        const parsed = new URL(trimmedAvatar);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
          errors.avatarUrl = "Avatar URL must use http or https.";
        }
      } catch {
        errors.avatarUrl = "Please enter a valid URL.";
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    if (!validateForm()) {
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          fullName: fullName.trim() || null,
          bio: bio.trim() || null,
          avatarUrl: avatarUrl.trim() || null,
        }),
      });

      const payload = (await response.json()) as {
        profile?: ProfileRow;
        error?: string;
      };

      if (!response.ok || !payload.profile) {
        setServerError(
          payload.error ?? "Unable to update profile. Please try again.",
        );
        return;
      }

      onUpdated(payload.profile);
    } catch {
      setServerError("Network error while saving profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError && <Alert tone="error">{serverError}</Alert>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          name="username"
          type="text"
          label="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          error={fieldErrors.username}
          disabled={isSaving}
          required
        />
        <Input
          name="fullName"
          type="text"
          label="Full name"
          placeholder="Your display name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={fieldErrors.fullName}
          disabled={isSaving}
        />
      </div>

      <Input
        name="avatarUrl"
        type="url"
        label="Avatar URL"
        placeholder="https://example.com/avatar.jpg"
        value={avatarUrl}
        onChange={(e) => setAvatarUrl(e.target.value)}
        error={fieldErrors.avatarUrl}
        disabled={isSaving}
      />

      <div className="space-y-1.5">
        <label htmlFor="bio" className="block text-sm font-medium text-espresso">
          Kitchen bio
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={3}
          placeholder="Tell the community what you love to cook..."
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          disabled={isSaving}
          className="w-full rounded-xl border border-sand bg-surface px-4 py-3 text-sm text-espresso placeholder:text-stone transition-colors duration-150 focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20 disabled:cursor-not-allowed disabled:bg-cream-dark/50 disabled:opacity-70"
        />
        {fieldErrors.bio ? (
          <p role="alert" className="text-xs font-medium text-danger">
            {fieldErrors.bio}
          </p>
        ) : (
          <p className="text-xs text-stone">{bio.trim().length}/500 characters</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={onCancel}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSaving}
        >
          {isSaving ? "Saving changes..." : "Save Profile"}
        </Button>
      </div>
    </form>
  );
}

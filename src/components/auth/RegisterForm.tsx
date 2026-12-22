"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Input } from "@/components/ui";
import {
  getSignUpPasswordError,
  SIGN_UP_PASSWORD_REQUIREMENTS,
} from "@/lib/auth/validation";

interface RegisterFieldErrors {
  username?: string;
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export function RegisterForm() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validateForm(): boolean {
    const errors: RegisterFieldErrors = {};
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();

    if (!/^[a-zA-Z0-9_]{3,30}$/.test(trimmedUsername)) {
      errors.username =
        "Username must be 3-30 characters (letters, numbers, and underscores only).";
    }
    if (fullName.trim().length > 100) {
      errors.fullName = "Full name must be 100 characters or fewer.";
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }
    const passwordError = getSignUpPasswordError(password);
    if (passwordError) {
      errors.password = passwordError;
    }
    if (confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    setSuccessMessage(null);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          fullName: fullName.trim() || null,
          email: email.trim(),
          password,
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        requiresEmailConfirmation?: boolean;
      };

      if (!response.ok) {
        setServerError(
          payload.error ?? "Unable to create your account. Please try again.",
        );
        return;
      }

      if (payload.requiresEmailConfirmation) {
        setSuccessMessage(
          "Account created! Please check your email inbox to confirm your address before logging in.",
        );
        return;
      }

      setSuccessMessage("Welcome to Chef_Book! Redirecting to your profile...");
      window.dispatchEvent(new Event("chef_book_auth_changed"));
      router.push("/profile");
      router.refresh();
    } catch {
      setServerError(
        "Network error while creating your account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError && <Alert tone="error">{serverError}</Alert>}
      {successMessage && <Alert tone="success">{successMessage}</Alert>}

      <Input
        name="username"
        type="text"
        label="Username"
        placeholder="chef_maya"
        hint="3-30 characters: letters, numbers, and underscores."
        autoComplete="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        error={fieldErrors.username}
        disabled={isSubmitting}
        required
      />

      <Input
        name="fullName"
        type="text"
        label="Full name (optional)"
        placeholder="Maya Lin"
        autoComplete="name"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        error={fieldErrors.fullName}
        disabled={isSubmitting}
      />

      <Input
        name="email"
        type="email"
        label="Email address"
        placeholder="chef@example.com"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={fieldErrors.email}
        disabled={isSubmitting}
        required
      />

      <Input
        name="password"
        type={showPasswords ? "text" : "password"}
        label="Password"
        hint={SIGN_UP_PASSWORD_REQUIREMENTS}
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={fieldErrors.password}
        disabled={isSubmitting}
        required
      />

      <Input
        name="confirmPassword"
        type={showPasswords ? "text" : "password"}
        label="Confirm password"
        placeholder="Re-enter your password"
        autoComplete="new-password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        error={fieldErrors.confirmPassword}
        disabled={isSubmitting}
        required
      />

      <label className="flex cursor-pointer items-center gap-2 text-sm text-charcoal">
        <input
          type="checkbox"
          checked={showPasswords}
          onChange={(event) => setShowPasswords(event.target.checked)}
          className="size-4 accent-terracotta"
        />
        Show both passwords
      </label>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        isLoading={isSubmitting}
        className="mt-2"
      >
        {isSubmitting ? "Creating account..." : "Create Chef_Book Account"}
      </Button>
    </form>
  );
}

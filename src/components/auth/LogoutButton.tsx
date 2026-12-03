"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";

export interface LogoutButtonProps {
  onError?: (message: string) => void;
}

export function LogoutButton({ onError }: LogoutButtonProps) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        onError?.(payload.error ?? "Unable to log out right now.");
        return;
      }

      window.dispatchEvent(new Event("chef_book_auth_changed"));
      router.push("/login");
      router.refresh();
    } catch {
      onError?.("Network error while logging out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      isLoading={isLoggingOut}
      onClick={handleLogout}
    >
      {isLoggingOut ? "Signing out..." : "Log out"}
    </Button>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Log in",
};

export default function LoginPage() {
  return (
    <AuthCardShell
      badge="Welcome Back"
      title="Log in to Chef_Book"
      subtitle="Access your kitchen profile and personal culinary notes."
      footerText="New to Chef_Book?"
      footerLinkLabel="Create an account"
      footerLinkHref="/register"
    >
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-11 animate-pulse rounded-xl bg-cream-dark" />
            <div className="h-11 animate-pulse rounded-xl bg-cream-dark" />
            <div className="h-12 animate-pulse rounded-full bg-cream-dark" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthCardShell>
  );
}

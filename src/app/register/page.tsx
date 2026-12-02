import type { Metadata } from "next";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account",
};

export default function RegisterPage() {
  return (
    <AuthCardShell
      badge="Join the Kitchen"
      title="Create your Chef_Book account"
      subtitle="Set up your cook profile and start building your culinary identity."
      footerText="Already have an account?"
      footerLinkLabel="Log in instead"
      footerLinkHref="/login"
    >
      <RegisterForm />
    </AuthCardShell>
  );
}

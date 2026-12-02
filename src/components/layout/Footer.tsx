import Link from "next/link";
import { Container } from "@/components/ui";

export function Footer() {
  return (
    <footer className="border-t border-sand bg-cream-dark/50">
      <Container className="py-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-lg font-bold text-espresso">
              Chef_Book
            </span>
            <span className="text-xs text-stone">
              &middot; Cook, share, and collect recipes made with care.
            </span>
          </div>
          <nav className="flex items-center gap-6 text-xs font-medium text-charcoal">
            <Link href="/" className="hover:text-terracotta">
              Home
            </Link>
            <Link href="/login" className="hover:text-terracotta">
              Log in
            </Link>
            <Link href="/register" className="hover:text-terracotta">
              Register
            </Link>
            <Link href="/profile" className="hover:text-terracotta">
              Profile
            </Link>
          </nav>
        </div>
      </Container>
    </footer>
  );
}

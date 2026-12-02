import Link from "next/link";
import { Container } from "@/components/ui";

export function Footer() {
  return (
    <footer className="border-t border-sand bg-cream-dark/50">
      <Container className="py-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="font-display text-lg font-bold text-espresso">
              Chef_Book
            </span>
            <span className="ml-2 text-xs text-stone">
              &middot; AI-assisted recipe discovery &amp; kitchen tools.
            </span>
          </div>
          <nav className="flex items-center gap-6 text-xs font-medium text-charcoal">
            <Link href="/ai" className="hover:text-terracotta">
              AI Discovery
            </Link>
            <Link href="/ai/tags" className="hover:text-terracotta">
              Tag Assistant
            </Link>
          </nav>
        </div>
      </Container>
    </footer>
  );
}

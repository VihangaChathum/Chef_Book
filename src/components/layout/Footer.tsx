import Link from "next/link";
<<<<<<< HEAD
import { FOOTER_SECTIONS, SITE_CONFIG } from "@/lib/constants";
import { Container } from "@/components/ui";

/**
 * Responsive application footer with brand overview and navigation columns.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-sand bg-cream-dark/50">
      <Container className="py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Summary */}
          <div className="lg:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-espresso"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-terracotta text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
                  <path d="M9 9h6" />
                  <path d="M9 13h4" />
                </svg>
              </span>
              <span className="font-display text-lg font-bold tracking-tight">
                {SITE_CONFIG.name}
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-charcoal">
              {SITE_CONFIG.description}
            </p>
          </div>

          {/* Link Columns */}
          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone">
                {section.title}
              </h3>
              <ul className="mt-3 space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-charcoal transition-colors hover:text-terracotta"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-sand pt-6 text-xs text-stone sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {SITE_CONFIG.name}. Built as an undergraduate
            portfolio project.
          </p>
          <p>Crafted with Next.js, TypeScript, and Tailwind CSS.</p>
=======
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
>>>>>>> frontend/auth
        </div>
      </Container>
    </footer>
  );
}

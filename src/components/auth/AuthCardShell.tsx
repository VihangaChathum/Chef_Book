import type { ReactNode } from "react";
import Link from "next/link";
import { Badge, Card, CardContent, Container } from "@/components/ui";

export interface AuthCardShellProps {
  badge: string;
  title: string;
  subtitle: string;
  footerText: string;
  footerLinkLabel: string;
  footerLinkHref: string;
  children: ReactNode;
}

export function AuthCardShell({
  badge,
  title,
  subtitle,
  footerText,
  footerLinkLabel,
  footerLinkHref,
  children,
}: AuthCardShellProps) {
  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <Container size="sm">
        <div className="mb-6 text-center">
          <Badge tone="terracotta" className="mb-3">
            {badge}
          </Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-charcoal sm:text-base">{subtitle}</p>
        </div>

        <Card>
          <CardContent className="p-6 sm:p-8">{children}</CardContent>
        </Card>

        <p className="mt-6 text-center text-sm text-charcoal">
          {footerText}{" "}
          <Link
            href={footerLinkHref}
            className="font-semibold text-terracotta hover:text-terracotta-dark hover:underline"
          >
            {footerLinkLabel}
          </Link>
        </p>
      </Container>
    </section>
  );
}

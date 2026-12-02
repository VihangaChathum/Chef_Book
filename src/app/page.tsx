import Link from "next/link";
import { Badge, Button, Container } from "@/components/ui";

export default function HomePage() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <Badge tone="terracotta" className="mb-5">
            Chef_Book Community
          </Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-espresso sm:text-5xl">
            Cook together, share notes, and{" "}
            <span className="text-terracotta">connect over food.</span>
          </h1>
          <p className="mt-5 text-base leading-relaxed text-charcoal sm:text-lg">
            Like dishes, leave photo reviews, discuss recipe tweaks in
            comments, and message fellow home cooks directly.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/messages">
              <Button variant="primary" size="lg">
                Open Messages
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}

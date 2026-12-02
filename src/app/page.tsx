import Link from "next/link";
import { Badge, Button, Container } from "@/components/ui";

export default function HomePage() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <Badge tone="terracotta" className="mb-5">
            AI-Assisted Culinary Discovery
          </Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-espresso sm:text-5xl">
            Find the right recipe with{" "}
            <span className="text-terracotta">natural language.</span>
          </h1>
          <p className="mt-5 text-base leading-relaxed text-charcoal sm:text-lg">
            Search by cravings, get recommendations tailored to your kitchen,
            review automatic tag suggestions, and brainstorm from ingredients on
            hand.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/ai">
              <Button variant="primary" size="lg">
                Open AI Discovery
              </Button>
            </Link>
            <Link href="/ai/tags">
              <Button variant="outline" size="lg">
                Try Tag Assistant
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}

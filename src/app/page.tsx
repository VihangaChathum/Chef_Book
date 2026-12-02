import Link from "next/link";
import { Badge, Button, Container } from "@/components/ui";

export default function HomePage() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <Badge tone="terracotta" className="mb-5">
            Community Recipe Journal
          </Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-espresso sm:text-5xl">
            Every great meal starts with a{" "}
            <span className="text-terracotta">shared recipe.</span>
          </h1>
          <p className="mt-5 text-base leading-relaxed text-charcoal sm:text-lg">
            Browse community-tested recipes, filter by category or prep time,
            and publish your own kitchen favorites.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/recipes">
              <Button variant="primary" size="lg">
                Discover Recipes
              </Button>
            </Link>
            <Link href="/recipes/new">
              <Button variant="outline" size="lg">
                Share a Recipe
              </Button>
            </Link>
            <Link href="/my-recipes">
              <Button variant="ghost" size="lg">
                My Recipes
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}

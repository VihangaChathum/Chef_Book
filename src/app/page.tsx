<<<<<<< HEAD
import {
  CategoryStrip,
  CommunityBanner,
  FeaturedRecipesSection,
  HeroSection,
} from "@/components/home";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoryStrip />
      <FeaturedRecipesSection />
      <CommunityBanner />
    </>
=======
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
            Sign in or create your Chef_Book kitchen profile to manage your
            culinary identity and prepare your personal cookbook.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register">
              <Button variant="primary" size="lg">
                Create Account
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg">
                Log in
              </Button>
            </Link>
            <Link href="/profile">
              <Button variant="ghost" size="lg">
                View Profile
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </section>
>>>>>>> frontend/auth
  );
}

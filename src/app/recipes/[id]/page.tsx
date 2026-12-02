import Link from "next/link";
import { Container } from "@/components/ui";
import { RecipeSocialPanel } from "@/components/social";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function RecipeSocialDetailPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <section className="py-10 sm:py-14">
      <Container size="md" className="space-y-6">
        <Link
          href="/"
          className="inline-block text-sm font-medium text-charcoal hover:text-terracotta"
        >
          &larr; Back to home
        </Link>
        <RecipeSocialPanel recipeId={id} />
      </Container>
    </section>
  );
}

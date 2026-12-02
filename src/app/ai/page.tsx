import type { Metadata } from "next";
import { Container } from "@/components/ui";
import {
  IngredientAssistantSection,
  RecommendationsSection,
  SemanticSearchSection,
} from "@/components/ai";

export const metadata: Metadata = {
  title: "AI Kitchen Discovery",
};

export default function AiDiscoveryPage() {
  return (
    <section className="py-10 sm:py-14">
      <Container className="space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
            Smart Culinary Tools
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
            AI Kitchen &amp; Discovery
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-charcoal sm:text-base">
            Search recipes using natural language, explore personalized
            recommendations, and brainstorm dish ideas from your pantry.
          </p>
        </div>

        <SemanticSearchSection />
        <RecommendationsSection />
        <IngredientAssistantSection />
      </Container>
    </section>
  );
}

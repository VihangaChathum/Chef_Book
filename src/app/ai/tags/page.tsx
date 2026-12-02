import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { TagAssistantWorkspace } from "@/components/ai/TagAssistantWorkspace";

export const metadata: Metadata = {
  title: "Automatic Tag Suggestions",
};

export default function AiTagsPage() {
  return (
    <section className="py-10 sm:py-14">
      <Container size="md">
        <TagAssistantWorkspace />
      </Container>
    </section>
  );
}

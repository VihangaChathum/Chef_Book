import { Suspense } from "react";
import type { Metadata } from "next";
import { MessagingWorkspace } from "@/components/messages/MessagingWorkspace";

export const metadata: Metadata = {
  title: "Messages",
};

export default function MessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12">
          <div className="h-[540px] animate-pulse rounded-2xl bg-cream-dark" />
        </div>
      }
    >
      <MessagingWorkspace />
    </Suspense>
  );
}

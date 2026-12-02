import type { Metadata } from "next";
import { Footer, Navbar } from "@/components/layout";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Chef_Book — AI Kitchen & Recipe Discovery",
    template: "%s | Chef_Book",
  },
  description:
    "Natural-language recipe search, personalized recommendations, tag suggestions, and ingredient-based dish ideas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-cream text-espresso antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

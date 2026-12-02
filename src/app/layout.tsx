import type { Metadata } from "next";
import { Footer, Navbar } from "@/components/layout";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Chef_Book — Community Recipe Social Platform",
    template: "%s | Chef_Book",
  },
  description:
    "Connect with home cooks through likes, comments, photo reviews, and direct messages.",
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

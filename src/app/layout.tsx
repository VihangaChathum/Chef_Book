import type { Metadata } from "next";
import { Footer, Navbar } from "@/components/layout";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Chef_Book — Cook, share, and collect recipes made with care.",
    template: "%s | Chef_Book",
  },
  description:
    "A modern social recipe platform where home cooks and culinary creators share tested dishes and kitchen notes.",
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

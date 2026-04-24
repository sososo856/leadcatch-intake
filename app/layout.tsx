import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LeadCatch AI — Business Intake",
  description: "Configure your LeadCatch AI system — takes 2 minutes.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}

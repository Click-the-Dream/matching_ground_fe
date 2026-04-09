import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Matching Ground",
  description: "Frontend for Matching Ground backend",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-zinc-50 text-zinc-900">{children}</body>
    </html>
  );
}

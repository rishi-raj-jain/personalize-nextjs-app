// File: app/layout.tsx

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Edge Personalization Demo",
  description: "A Next.js 16 app personalized at the edge with Bunny Edge Scripting",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans bg-white text-bunny-navy-text antialiased">
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ember.",
  description: "Особистий щоденник для саморефлексії",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="uk">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}
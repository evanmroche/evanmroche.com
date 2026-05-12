import type { Metadata } from "next";
import "./globals.css";
import { faviconDataUri } from "@/lib/favicon";

export const metadata: Metadata = {
  title: "evanmroche",
  description: "Evan Roche — developer. A terminal portfolio.",
  icons: {
    icon: faviconDataUri("green"),
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

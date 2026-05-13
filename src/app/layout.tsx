import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const sans = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "AuditAI | AI Spend Audit for Startup Teams",
    template: "%s | AuditAI",
  },
  description:
    "Audit your team's AI tool spend, identify wasted seats and plan mismatches, and generate a shareable savings report.",
  openGraph: {
    title: "AuditAI | AI Spend Audit for Startup Teams",
    description:
      "Find wasted AI spend and optimization opportunities in minutes.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AuditAI | AI Spend Audit for Startup Teams",
    description:
      "Find wasted AI spend and optimization opportunities in minutes.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}

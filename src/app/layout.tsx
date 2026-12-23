import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { profile } from "@/content/profile";
import "./globals.css";

const mona = Mona_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-mona",
  display: "swap",
});

// Link previews need a full address. Vercel provides one while building; elsewhere it comes from the profile.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = profile.siteUrl.trim() || (vercelHost ? `https://${vercelHost}` : "");

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: { default: `${profile.name}, ${profile.role}`, template: `%s, ${profile.name}` },
  description: profile.intro,
  openGraph: { type: "website", siteName: profile.name, images: siteUrl ? ["/og.png"] : undefined },
  twitter: siteUrl ? { card: "summary_large_image", images: ["/og.png"] } : undefined,
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={mona.variable}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-10 focus:bg-paper focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="grow">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Inter, Space_Grotesk, Unbounded, Caveat } from "next/font/google";
import "./globals.css";
import { prisma } from "@/lib/prisma";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  display: "swap",
});

// Bold, geometric display face used for the big "Priyank Desai" name treatment.
const unbounded = Unbounded({
  subsets: ["latin"],
  variable: "--font-unbounded",
  display: "swap",
  weight: ["500", "700", "800", "900"],
});

// Handwritten signature accent font.
const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
  weight: ["500", "600", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  let name = "Priyank Desai";
  let tagline =
    "Product Development Leader & Full-Stack Engineer — Vapi, Gujarat, India";
  try {
    const profile = await prisma.profile.findFirst();
    if (profile) {
      name = profile.name;
      tagline = `${profile.title} — ${profile.tagline}`;
    }
  } catch {
    // DB not reachable at build time (e.g. static export) — fall back to defaults.
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://priyankdesai.in";

  return {
    metadataBase: new URL(siteUrl),
    title: `${name} | Portfolio`,
    description: tagline,
    keywords: [
      "Priyank Desai",
      "Full Stack Developer",
      "Product Manager",
      "Fintech",
      "Next.js Developer",
      "Freelance Developer India",
    ],
    openGraph: {
      title: `${name} | Portfolio`,
      description: tagline,
      url: siteUrl,
      siteName: name,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} | Portfolio`,
      description: tagline,
    },
    icons: {
      icon: "/favicon.ico",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} ${unbounded.variable} ${caveat.variable} font-sans bg-base-950 text-slate-200 antialiased selection:bg-accent-violet/30 selection:text-white`}
      >
        {children}
      </body>
    </html>
  );
}

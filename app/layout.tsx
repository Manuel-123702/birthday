import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "BESTO & BESTA — Joyeux anniversaire Aminatou Cheou",
  description:
    "Une surprise d'anniversaire féerique, interactive et personnalisée créée avec affection pour Aminatou Cheou — 31 décembre 2026.",
  icons: {
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
  appleWebApp: {
    capable: true,
    title: "BESTO & BESTA",
    statusBarStyle: "default",
  },
  openGraph: {
    title: "BESTO & BESTA — Joyeux 23e anniversaire Aminatou Cheou 🎂",
    description:
      "Deux personnes, deux surnoms, une belle amitié et des souvenirs qui méritent d'être conservés.",
    locale: "fr_FR",
    type: "website",
    images: [
      {
        url: "/images/birthday-portal.jpg",
        width: 1200,
        height: 675,
        alt: "Portail d'anniversaire BESTO & BESTA pour Aminatou Cheou",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BESTO & BESTA — Joyeux 23e anniversaire Aminatou Cheou 🎂",
    description:
      "Deux personnes, deux surnoms, une belle amitié et des souvenirs qui méritent d'être conservés.",
    images: ["/images/birthday-portal.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0d6e5d",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link rel="preconnect" href="https://www.youtube.com" />
      </head>
      <body>{children}</body>
    </html>
  );
}

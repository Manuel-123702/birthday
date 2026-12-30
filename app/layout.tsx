import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BESTO & BESTA — Joyeux anniversaire Aminatou Cheou",
  description:
    "Une surprise d'anniversaire féerique, interactive et personnalisée créée avec affection pour Aminatou Cheou — 31 décembre 2026.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "BESTO & BESTA — Joyeux anniversaire Aminatou Cheou",
    description:
      "Deux personnes, deux surnoms, une belle amitié et des souvenirs qui méritent d'être conservés.",
    locale: "fr_FR",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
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

import type { Metadata } from "next";
import { Cinzel, Outfit, Noto_Serif } from "next/font/google";
import "./globals.css";
import { CurrencyProvider } from "@/lib/CurrencyContext";
import { WishlistProvider } from "@/lib/WishlistContext";

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["500", "600", "700", "900"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const notoSerif = Noto_Serif({
  variable: "--font-noto-serif",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const SITE_URL = "https://thambapanninanaka.com";
const SITE_NAME = "Thambapanni Nanaka | තම්බපණ්ණි නාණක";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Sri Lankan Old Notes & Ancient Ceylon Coins | Thambapanni Nanaka (තම්බපණ්ණි නාණක)",
    template: "%s | Thambapanni Nanaka — Sri Lanka Numismatic Archive",
  },
  description:
    "Buy and collect authentic Sri Lankan old notes, ancient Ceylon coins, British colonial currency, and rare historical banknotes at Thambapanni Nanaka. 100% bank-authenticated, LKR pricing, islandwide delivery, and instant WhatsApp inquiry.",
  keywords: [
    "sri lankan old notes",
    "sri lanka old notes",
    "old notes sri lanka",
    "old currency sri lanka",
    "ceylon old notes",
    "ceylon banknotes",
    "ancient ceylon coins",
    "sri lankan old currency value",
    "buy old notes sri lanka",
    "rare sri lanka notes",
    "british ceylon banknotes",
    "central bank of ceylon notes",
    "ceylon coins",
    "sri lanka currency history",
    "thambapanni nanaka",
    "kahavanu coin",
    "queen elizabeth 100 rupees ceylon",
    "1979 ceylon fauna note",
    "1998 temple of the tooth note",
    "ශ්‍රී ලංකා පැරණි නෝට්ටු",
    "පැරණි කාසි සහ නෝට්ටු",
    "තම්බපණ්ණි නාණක",
    "ලංකාවේ පැරණි මුදල්",
  ],
  authors: [{ name: "Thambapanni Nanaka", url: SITE_URL }],
  creator: "Thambapanni Nanaka",
  publisher: "Thambapanni Nanaka",
  category: "Numismatics, Collectibles",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_LK",
    alternateLocale: ["si_LK"],
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Thambapanni Nanaka — Sri Lanka's Curated Numismatic Archive",
    description:
      "Authentic Ceylon coins, colonial banknotes and rare historical currency. Bank-verified, LKR-priced, islandwide delivery. Sri Lanka's most trusted numismatic collection.",
    images: [
      {
        url: `${SITE_URL}/images/logo.jpg`,
        width: 1200,
        height: 630,
        alt: "Thambapanni Nanaka — Sri Lanka Numismatic Archive",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Thambapanni Nanaka — Sri Lanka's Heritage in Your Hands",
    description:
      "Authentic Ceylon coins & banknotes, bank-verified and LKR-priced. Sri Lanka's premier numismatic archive.",
    images: [`${SITE_URL}/images/logo.jpg`],
    creator: "@thambapanninanaka",
  },
  alternates: {
    canonical: SITE_URL,
  },
  icons: {
    icon: "/images/logo.jpg",
    shortcut: "/images/logo.jpg",
    apple: "/images/logo.jpg",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${outfit.variable} ${notoSerif.variable} dark scroll-smooth`}
    >
      <body className="min-h-screen bg-[#0c0a08] text-[#f8f6f0] font-sans antialiased selection:bg-[#d4af37]/30 selection:text-[#f3e5ab]">
        <CurrencyProvider>
          <WishlistProvider>
            {children}
          </WishlistProvider>
        </CurrencyProvider>
      </body>
    </html>
  );
}


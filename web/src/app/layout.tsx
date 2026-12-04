import type { Metadata, Viewport } from "next";
import { Unbounded, Anton, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const unbounded = Unbounded({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-condensed",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#06060a" },
    { media: "(prefers-color-scheme: light)", color: "#06060a" },
  ],
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://ourchatstory.co"),
  applicationName: "WhatsApp Wrapped — OurChatStory",
  title: {
    default: "WhatsApp Wrapped 2026 — Free Chat Insights & Story | OurChatStory",
    template: "%s | WhatsApp Wrapped — OurChatStory",
  },
  description:
    "Make your free 2026 WhatsApp Wrapped in 15 seconds. See who texts first, your busiest hours, friendship score, longest silence, top emojis, and word cloud—100% private, open-source, zero database.",
  keywords: [
    "WhatsApp Wrapped",
    "WhatsApp Wrapped 2026",
    "WhatsApp Chat Wrapped",
    "WhatsApp Year in Review",
    "WhatsApp Chat Analyzer",
    "WhatsApp Chat Statistics",
    "WhatsApp Stats",
    "Who Texts First WhatsApp",
    "WhatsApp Word Cloud Generator",
    "WhatsApp Relationship Analysis",
    "WhatsApp Group Chat Wrapped",
    "Private WhatsApp Analytics",
    "OurChatStory",
    "ourchatstory.co",
  ],
  authors: [{ name: "OurChatStory", url: "https://ourchatstory.co" }],
  creator: "OurChatStory",
  publisher: "OurChatStory",
  category: "Social Networking",
  alternates: {
    canonical: "/",
  },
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
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "WhatsApp Wrapped",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://ourchatstory.co",
    siteName: "WhatsApp Wrapped — OurChatStory",
    title: "WhatsApp Wrapped 2026 — Free Chat Insights & Story | OurChatStory",
    description:
      "Turn your WhatsApp chat history into a shareable 2026 story. Busiest hours, who texts first, friendship score, top emojis & more. 100% private, zero data stored.",
    images: [
      {
        url: "/og-whatsapp-wrapped-2026.png",
        width: 1200,
        height: 630,
        alt: "WhatsApp Wrapped 2026 by OurChatStory — Your year in texts, turned into a story",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@ourchatstory",
    creator: "@ourchatstory",
    title: "WhatsApp Wrapped 2026 — Free Chat Insights & Story | OurChatStory",
    description:
      "Turn your 2026 WhatsApp chats into 16 shareable story cards. Reply speed, busiest day, who texts first, links & deleted texts, group awards, word cloud & more. 100% private.",
    images: [
      {
        url: "/og-whatsapp-wrapped-2026.png",
        alt: "WhatsApp Wrapped 2026 by OurChatStory",
      },
    ],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": "https://ourchatstory.co/#webapp",
      name: "WhatsApp Wrapped 2026 by OurChatStory",
      alternateName: ["OurChatStory", "WhatsApp Wrapped"],
      url: "https://ourchatstory.co",
      applicationCategory: "SocialNetworkingApplication",
      operatingSystem: "Any (Web, iOS, Android PWA)",
      browserRequirements: "Requires JavaScript. Works on Chrome, Safari, Firefox, Edge.",
      description:
        "Free, open-source WhatsApp Wrapped generator that turns exported WhatsApp .zip and .txt chats into 16 shareable 2026 story cards and a Spotify-style summary PNG—with zero database and zero data retention.",
      image: "https://ourchatstory.co/og-whatsapp-wrapped-2026.png",
      screenshot: "https://ourchatstory.co/og-whatsapp-wrapped-2026.png",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Total message count and worldwide texter percentile",
        "Who texts first percentage (First Spark)",
        "24-hour thermal peak rhythm waveform",
        "Monthly activity arc and trend correlation",
        "Biggest single day of the year with top clue words",
        "Median reply speed duel and longest uninterrupted monologue",
        "Longest silence streak (Days of Static)",
        "Custom chat word cloud and top 5 emojis",
        "Links shared by platform (Instagram, YouTube, Spotify, TikTok) and deleted messages",
        "1:1 bond chemistry score or Group Chat superlative awards",
        "Custom Chat Place card matched to your texting habits",
        "Spotify-style shareable summary PNG with switchable themes & individual story card PNGs",
        "100% private in-memory processing with zero database",
      ],
      publisher: { "@id": "https://ourchatstory.co/#organization" },
    },
    {
      "@type": "Organization",
      "@id": "https://ourchatstory.co/#organization",
      name: "OurChatStory",
      url: "https://ourchatstory.co",
      logo: {
        "@type": "ImageObject",
        url: "https://ourchatstory.co/logo512.png",
        width: 512,
        height: 512,
      },
      sameAs: [
        "https://github.com/OurChatStory/OurChatStory",
        "https://twitter.com/ourchatstory",
        "https://www.instagram.com/ourchatstory.co/",
      ],
    },
    {
      "@type": "FAQPage",
      "@id": "https://ourchatstory.co/#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "How do I create my WhatsApp Wrapped 2026?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Open any 1:1 or group chat in WhatsApp, export the chat choosing 'Without Media' (.zip on iOS or .txt/.zip on Android), and drop the file directly into OurChatStory.co to unwrap 16 interactive 2026 story cards.",
          },
        },
        {
          "@type": "Question",
          name: "Is OurChatStory WhatsApp Wrapped private and safe?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. OurChatStory is 100% open source and does not own a database. Your exported WhatsApp file is analyzed transiently in memory and immediately discarded—no messages or word clouds are ever stored.",
          },
        },
        {
          "@type": "Question",
          name: "Does WhatsApp Wrapped work for group chats?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. OurChatStory automatically detects both 1:1 chats and WhatsApp group chats, generating group leaderboards, peak hours, top emojis, word clouds, and shareable story cards.",
          },
        },
        {
          "@type": "Question",
          name: "Can I share or download my WhatsApp Wrapped?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. You can save or share any individual 9:16 card as a high-resolution PNG, or customize and share your Spotify-style 2026 WhatsApp Wrapped summary card as a PNG for Instagram Stories or WhatsApp Status.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${unbounded.variable} ${anton.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-[#06060a] text-[#f5f5f7] font-sans antialiased selection:bg-[#7c4dff]/40 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

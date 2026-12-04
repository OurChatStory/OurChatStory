import Link from "next/link";
import type { Metadata } from "next";
import { IoArrowBack, IoShieldCheckmarkOutline } from "react-icons/io5";
import { Navbar } from "@/components/v6/Navbar";
import { FilmGrain } from "@/components/v6/FilmGrain";

export const metadata: Metadata = {
  title: "Privacy Policy — Zero-Database WhatsApp Wrapped",
  description:
    "Zero database, zero message retention, 100% open source. Learn how OurChatStory protects your WhatsApp Wrapped chat exports.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy Policy | WhatsApp Wrapped — OurChatStory",
    description:
      "Zero database, zero message storage, 100% open-source WhatsApp Wrapped analysis.",
    url: "https://ourchatstory.co/privacy",
    images: ["/og-whatsapp-wrapped-2026.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | WhatsApp Wrapped — OurChatStory",
    description:
      "Zero database, zero message storage, 100% open-source WhatsApp Wrapped analysis.",
    images: ["/og-whatsapp-wrapped-2026.png"],
  },
};

const SECTIONS = [
  {
    num: "01",
    title: "Our tool is 100% open-source",
    body: "OurChatStory is an open-source project—anyone can inspect our FastAPI parser and Next.js frontend on GitHub. Every line of code that touches your export is transparent, auditable, and held to our strict privacy commitments.",
  },
  {
    num: "02",
    title: "We don't own a database",
    body: "OurChatStory servers do not connect to a database, enforcing a strict zero-data-storage policy. When you upload your WhatsApp export, it is analyzed transiently in memory and discarded immediately after returning your story insights. No messages, personal text, or wordclouds are ever saved. Only anonymous aggregate meta-data counters may be logged for product improvements and are never linked to your chats.",
  },
  {
    num: "03",
    title: "Encrypted in transit",
    body: "Your file transfer is protected over HTTPS/TLS while being transmitted for analysis. We never sell, rent, or share your chat data with any third parties.",
  },
  {
    num: "04",
    title: "Minimal usage analytics",
    body: "We use Google Analytics to measure aggregate page views and upload success/failure events so we can keep the experience fast and reliable. No chat content or personal messages are ever shared with Google Analytics.",
  },
  {
    num: "05",
    title: "Questions or concerns",
    body: "Have a privacy question or want to verify something yourself? Open an issue on GitHub or reach out on Twitter/X (@ourchatstory) or Instagram (@ourchatstory.co).",
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#06060a] text-[#f5f5f7] relative overflow-x-clip pb-24">
      {/* Subtle Top Aurora Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-[420px] opacity-35 aurora-static-hero"
        style={{
          maskImage: "linear-gradient(180deg, black 0%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(180deg, black 0%, transparent 100%)",
        }}
      />
      <FilmGrain opacity={0.07} />

      <Navbar />

      <main className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 pt-14">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-white/60 hover:text-[#2eff8a] transition-colors mb-8"
        >
          <IoArrowBack size={14} /> Back to Home
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-12">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.24em] uppercase text-[#2eff8a]">
              <IoShieldCheckmarkOutline size={15} /> ZERO-DATA-STORAGE POLICY
            </span>
            <h1 className="font-display font-black text-3xl sm:text-5xl tracking-tight text-white mt-3 leading-tight">
              Privacy Policy
            </h1>
            <p className="text-sm sm:text-base text-[#9194aa] mt-3 max-w-xl leading-relaxed">
              Your conversations are personal. We architected OurChatStory so we never keep
              them in the first place.
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/v6/chrome-padlock.png"
            alt="3D liquid chrome padlock"
            className="w-28 h-28 object-contain flex-shrink-0 animate-chrome-float"
          />
        </div>

        <div className="space-y-4">
          {SECTIONS.map((sec) => (
            <section
              key={sec.num}
              className="glass-panel rounded-3xl p-6 sm:p-8 hover:border-white/20 transition-colors"
            >
              <span className="font-mono text-[11px] tracking-[0.22em] text-[#b8c4ff]">
                SECTION // {sec.num}
              </span>
              <h2 className="font-display font-bold text-xl text-white mt-2">
                {sec.title}
              </h2>
              <p className="text-sm sm:text-base text-[#b6b9cc] mt-3 leading-relaxed">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href="/"
            className="bg-white text-[#06060a] font-semibold text-sm px-6 py-3 rounded-full hover:scale-[1.03] transition-transform"
          >
            Make Your 2026 WhatsApp Wrapped
          </Link>
          <a
            href="https://github.com/OurChatStory/OurChatStory"
            target="_blank"
            rel="noopener noreferrer"
            className="glass-panel text-white text-sm font-medium px-6 py-3 rounded-full hover:border-white/30 transition-colors"
          >
            Audit Source Code on GitHub
          </a>
        </div>
      </main>
    </div>
  );
}

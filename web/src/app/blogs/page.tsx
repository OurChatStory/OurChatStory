import Link from "next/link";
import type { Metadata } from "next";
import { IoArrowBack, IoArrowForward } from "react-icons/io5";
import { Navbar } from "@/components/v6/Navbar";
import { FilmGrain } from "@/components/v6/FilmGrain";

export const metadata: Metadata = {
  title: "WhatsApp Wrapped Guides & Chat Analysis Blog",
  description:
    "Explore what your WhatsApp Wrapped reveals—busiest hours, reply speeds, silent stretches, who texts first, and relationship patterns.",
  alternates: {
    canonical: "/blogs",
  },
  openGraph: {
    title: "WhatsApp Wrapped Guides & Blog | OurChatStory",
    description:
      "Decode peak chat hours, silent stretches, reply velocity, and conversation chemistry with OurChatStory.",
    url: "https://ourchatstory.co/blogs",
    images: ["/og-whatsapp-wrapped-2026.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "WhatsApp Wrapped Guides & Blog | OurChatStory",
    description:
      "Decode peak chat hours, silent stretches, reply velocity, and conversation chemistry with OurChatStory.",
    images: ["/og-whatsapp-wrapped-2026.png"],
  },
};

const ARTICLES = [
  {
    slug: "Initiating WhatsApp Chats Relationship Dynamics Uncovered by OurChatStory",
    tag: "FIRST SPARK",
    title: "Initiating WhatsApp Chats: Relationship Dynamics Uncovered",
  },
  {
    slug: "Longest WhatsApp Conversations Analyzing Chat Endurance with OurChatStory",
    tag: "ENDURANCE",
    title: "Longest WhatsApp Conversations: Analyzing Chat Endurance",
  },
  {
    slug: "Peak Chat Times Are You a Morning or Night WhatsApp User Discover with OurChatStory",
    tag: "PEAK RHYTHM",
    title: "Peak Chat Times: Are You an Early Bird or Night Owl?",
  },
  {
    slug: "Understanding Relationship Gaps WhatsApp Silent Days Analysis by OurChatStory",
    tag: "SILENT DAYS",
    title: "Understanding Relationship Gaps: Silent Days Analysis",
  },
  {
    slug: "WhatsApp Chat Analysis Revealed Discover Your Unique Chat Persona with OurChatStory",
    tag: "CHEMISTRY",
    title: "WhatsApp Chat Analysis: Discover Your Unique Chat Persona",
  },
  {
    slug: "WhatsApp Ranking See Your Global Chat Position on OurChatStory",
    tag: "GLOBAL RANK",
    title: "WhatsApp Ranking: See Your Global Chat Position",
  },
  {
    slug: "WhatsApp Reply Time Are You Quick or Slow Insights from OurChatStory",
    tag: "VELOCITY",
    title: "WhatsApp Reply Time: Are You Quick or Slow?",
  },
  {
    slug: "Your Most Active WhatsApp Day Insights and Fun Facts from OurChatStory",
    tag: "HIGHLIGHTS",
    title: "Your Most Active WhatsApp Day: Insights and Fun Facts",
  },
  {
    slug: "Track Your Year in Messages",
    tag: "YEAR ARC",
    title: "Track Your Year in Messages",
  },
  {
    slug: "Understanding Relationship Gaps WhatsApp Silent Days Analysis",
    tag: "ARCHIVE",
    title: "Deep Dive: Reading Silent Streaks in Your Chats",
  },
];

export default function BlogsPage() {
  return (
    <div className="min-h-screen bg-[#06060a] text-[#f5f5f7] relative overflow-x-clip pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-[400px] opacity-30 aurora-static-hero"
        style={{
          maskImage: "linear-gradient(180deg, black 0%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(180deg, black 0%, transparent 100%)",
        }}
      />
      <FilmGrain opacity={0.07} />

      <Navbar />

      <main className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 pt-14">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-white/60 hover:text-[#2eff8a] transition-colors mb-8"
        >
          <IoArrowBack size={14} /> Back to Home
        </Link>

        <p className="font-mono text-[11px] tracking-[0.26em] uppercase text-[#b8c4ff]">
          OURCHATSTORY // EDITORIAL
        </p>
        <h1 className="font-display font-black text-3xl sm:text-5xl tracking-tight text-white mt-3 leading-tight max-w-3xl">
          Learn what your chats reveal.
        </h1>
        <p className="text-sm sm:text-base text-[#9194aa] mt-3 max-w-2xl leading-relaxed mb-12">
          Guides on conversation rhythms, silent streaks, reply times, and decoding your
          WhatsApp Wrapped insights.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ARTICLES.map((article, idx) => (
            <Link
              key={article.slug}
              href={`/learn/${article.slug}.html`}
              className="glass-panel rounded-3xl p-6 flex flex-col justify-between group hover:border-white/25 hover:-translate-y-1 transition-all duration-300"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase text-white/50">
                  <span>{String(idx + 1).padStart(2, "0")}</span>
                  <span className="text-[#2eff8a]">{article.tag}</span>
                </div>
                <h2 className="font-display font-bold text-lg text-white mt-3 leading-snug group-hover:text-[#b8c4ff] transition-colors">
                  {article.title}
                </h2>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-white/60 group-hover:text-white transition-colors">
                Read article{" "}
                <IoArrowForward className="group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}

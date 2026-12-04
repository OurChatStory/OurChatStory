"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { HiShare } from "react-icons/hi";
import { FaTwitter, FaInstagram, FaCoffee } from "react-icons/fa";
import { IoRefresh, IoSparkles } from "react-icons/io5";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";
import { ThermalAurora } from "../v6/ThermalAurora";
import { BrandLogo } from "../v6/BrandLogo";
import SupportersModal from "../SupportersModal";
import { BMC_TOKEN } from "@/lib/constants";
import { BMCSupporterData, BMCSubscriptionData, Supporter } from "@/types/supporters";
import { activeTime, formatCompactNumber } from "@/utils/parser";

interface ThankCardProps {
  drawData: ChatData;
  isDemo?: boolean;
  onSharePDF?: () => void;
  onUnwrapAnother?: () => void;
  forPDF?: boolean;
  isSharing?: boolean;
}

/**
 * Slide 13 — Airy, Uncrowded Finale Poster.
 * Clean typographic summary + single white primary CTA + quiet footer links.
 */
const ThankCard: React.FC<ThankCardProps> = ({
  drawData,
  isDemo = false,
  onSharePDF,
  onUnwrapAnother,
  forPDF = false,
  isSharing = false,
}) => {
  const [showSupporters, setShowSupporters] = useState(false);
  const [supporters, setSupporters] = useState<Supporter[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchSupporters = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (supporters.length > 0) {
      setShowSupporters(true);
      return;
    }

    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${BMC_TOKEN}` };
      const [supportersRes, subscriptionsRes] = await Promise.all([
        fetch("https://developers.buymeacoffee.com/api/v1/supporters", { headers }),
        fetch("https://developers.buymeacoffee.com/api/v1/subscriptions?status=active", {
          headers,
        }),
      ]);
      const supportersData = await supportersRes.json();
      const subscriptionsData = await subscriptionsRes.json();

      const mappedSupporters = (supportersData.data || []).map((s: BMCSupporterData) => ({
        supporter_name: s.supporter_name || s.payer_name || "Anonymous",
        support_coffees: s.support_coffees,
        support_note: s.support_note,
        support_amount: (parseFloat(s.support_coffee_price || "5") || 5) * s.support_coffees,
      }));

      const mappedSubscriptions = (subscriptionsData.data || []).map(
        (s: BMCSubscriptionData) => ({
          supporter_name: s.payer_name || "Anonymous",
          support_coffees: s.subscription_coffee_num,
          support_note: s.subscription_message,
          support_amount:
            (parseFloat(s.subscription_coffee_price || "5") || 5) *
            s.subscription_coffee_num,
        })
      );

      const allSupporters = [...mappedSupporters, ...mappedSubscriptions];
      if (allSupporters.length > 0) setSupporters(allSupporters);
    } catch (error) {
      console.error("Error fetching supporters:", error);
    } finally {
      setLoading(false);
      setShowSupporters(true);
    }
  };

  const memberLabel = drawData.group
    ? `${drawData.members?.length || 0} Members`
    : (drawData.members || []).slice(0, 2).map((m) => m.split(" ")[0]).join(" × ");

  return (
    <StoryCardShell bgColor="#06060a" forPDF={forPDF} hideWatermark={false}>
      <div className="absolute inset-0 z-0">
        <ThermalAurora variant="finale" interactive={!forPDF} staticMode={forPDF} />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#06060a]/72 via-[#06060a]/58 to-[#06060a]/92"
        />
      </div>

      <div
        className="relative z-10 flex-1 flex flex-col items-center justify-center pt-14 pb-14 px-7 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full flex-1 max-h-[540px] flex flex-col items-center justify-between">
        {/* Top Minimal Brand + Names */}
        <motion.div
          initial={forPDF ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center"
        >
          <BrandLogo size={42} className="mb-3" />
          <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-white/60">
            WHATSAPP WRAPPED 2026
          </p>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight mt-2">
            That&apos;s a wrap.
          </h2>
          <p className="text-sm text-white/75 mt-1.5">{memberLabel}</p>
        </motion.div>

        {/* Unboxed Hairline Metric Strip */}
        <div className="w-full py-5 border-y border-white/15 grid grid-cols-3 gap-2">
          <div>
            <span className="font-condensed text-3xl leading-none text-white block">
              {formatCompactNumber(drawData.total_no_of_chats || 0)}
            </span>
            <span className="font-mono text-[9px] text-white/50 uppercase tracking-widest mt-1.5 block">
              Messages
            </span>
          </div>
          <div className="border-x border-white/12">
            <span className="font-condensed text-3xl leading-none text-white block">
              {activeTime(drawData.most_active_hour?.hour ?? 14)}
            </span>
            <span className="font-mono text-[9px] text-white/50 uppercase tracking-widest mt-1.5 block">
              Peak Hour
            </span>
          </div>
          <div>
            <span className="font-condensed text-3xl leading-none text-white block">
              {drawData.group
                ? `${drawData.total_days_talked ?? 0}d`
                : `${Math.round(drawData.friendship_score ?? 75)}%`}
            </span>
            <span className="font-mono text-[9px] text-white/50 uppercase tracking-widest mt-1.5 block">
              {drawData.group ? "Active" : "Bond"}
            </span>
          </div>
        </div>

        {/* Clean Action Stack — Demo shows Make Your Own; Real shows Share PDF */}
        <div className="w-full flex flex-col gap-3">
          {isDemo && onUnwrapAnother && !forPDF ? (
            <button
              type="button"
              onClick={onUnwrapAnother}
              className="w-full py-3.5 px-5 rounded-full bg-white text-[#06060a] font-semibold text-sm flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-[0_10px_30px_rgba(255,255,255,0.22)] cursor-pointer"
            >
              <IoSparkles size={15} className="text-[#7c4dff]" />
              Make your own Wrapped
            </button>
          ) : (
            <>
              {onSharePDF && !forPDF && (
                <button
                  type="button"
                  onClick={isSharing ? undefined : onSharePDF}
                  disabled={isSharing}
                  className="w-full py-3.5 px-5 rounded-full bg-white text-[#06060a] font-semibold text-sm flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-[0_10px_30px_rgba(255,255,255,0.22)] cursor-pointer disabled:opacity-75"
                >
                  {isSharing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-[#06060a] border-t-transparent rounded-full animate-spin" />
                      Exporting PDF...
                    </>
                  ) : (
                    <>
                      <HiShare size={16} />
                      Share full story (PDF)
                    </>
                  )}
                </button>
              )}

              {onUnwrapAnother && !forPDF && (
                <button
                  type="button"
                  onClick={onUnwrapAnother}
                  className="w-full py-2.5 px-5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <IoRefresh size={14} />
                  Unwrap another chat
                </button>
              )}
            </>
          )}
        </div>

        {/* Quiet Minimal Support & Social Footer */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-4 text-xs text-white/75">
            <a
              href="https://www.buymeacoffee.com/whatsappwrapped"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#ffdd00] transition-colors font-medium"
            >
              <FaCoffee size={12} /> Support us
            </a>
            {!forPDF && (
              <>
                <span className="text-white/25">·</span>
                <button
                  type="button"
                  onClick={fetchSupporters}
                  disabled={loading}
                  className="hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  {loading ? "Loading..." : "Supporters"}
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://twitter.com/ourchatstory"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Twitter"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            >
              <FaTwitter size={13} />
            </a>
            <a
              href="https://www.instagram.com/ourchatstory.co/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            >
              <FaInstagram size={13} />
            </a>
          </div>
        </div>
        </div>
      </div>

      <SupportersModal
        isOpen={showSupporters}
        onClose={() => setShowSupporters(false)}
        supporters={supporters}
        loading={loading}
      />
    </StoryCardShell>
  );
};

export default ThankCard;

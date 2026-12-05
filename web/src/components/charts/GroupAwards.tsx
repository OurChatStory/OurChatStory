"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";

interface GroupAwardsProps {
  drawData: ChatData;
  forPDF?: boolean;
}

/**
 * Group Chat Superlatives — dedicated cast awards poster shown for group chats
 * (filling the Bond Status slot for multi-person groups).
 */
const GroupAwards: React.FC<GroupAwardsProps> = ({ drawData, forPDF = false }) => {
  const awards = (drawData.group_awards || []).slice(0, 5);

  return (
    <StoryCardShell bgColor="#08080f" forPDF={forPDF}>
      {/* Studio Ultraviolet Spotlight */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 24%, rgba(124,77,255,0.34), rgba(76,141,255,0.1) 50%, transparent 78%)",
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col justify-center pt-14 pb-20 px-7">
        <div className="w-full flex-1 max-h-[530px] flex flex-col justify-between">
          {/* Header with Floating 3D Chrome Star */}
          <motion.div
            initial={forPDF ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center justify-between gap-3"
          >
            <div>
              <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#b8c4ff]">
                GROUP AWARDS
              </p>
              <h2 className="font-display font-bold text-2xl text-white mt-1.5 leading-tight">
                The 2026 Cast
              </h2>
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/v6/chrome-star.png"
              alt="3D chrome award star"
              loading="eager"
              decoding="sync"
              className={`w-16 h-16 object-contain flex-shrink-0 ${
                forPDF ? "" : "animate-chrome-float"
              }`}
            />
          </motion.div>

          {/* Clean Hairline Award Rows */}
          <div className="flex flex-col">
            {awards.map((award, idx) => (
              <motion.div
                key={award.role}
                initial={forPDF ? false : { opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + idx * 0.08, duration: 0.45 }}
                className="py-3.5 flex items-center justify-between gap-3 relative"
              >
                {idx > 0 && (
                  <div
                    aria-hidden="true"
                    className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-white/18 via-white/10 to-transparent"
                  />
                )}

                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/55 flex-shrink-0">
                  {award.role}
                </span>

                <div className="text-right min-w-0">
                  <span className="font-display font-bold text-base text-white block truncate">
                    {award.member.split(" ")[0]}
                  </span>
                  <span className="font-mono text-[10px] text-[#b8c4ff]/80 block">
                    {award.stat}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/40 text-center">
            {drawData.members?.length || 0} MEMBERS · 2026
          </p>
        </div>
      </div>
    </StoryCardShell>
  );
};

export default GroupAwards;

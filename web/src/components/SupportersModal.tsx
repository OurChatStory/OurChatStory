"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IoClose } from "react-icons/io5";
import { Supporter } from "@/types/supporters";

interface SupportersModalProps {
  isOpen: boolean;
  onClose: () => void;
  supporters: Supporter[];
  loading: boolean;
}

const SupportersModal: React.FC<SupportersModalProps> = ({
  isOpen,
  onClose,
  supporters,
  loading,
}) => {
  const totalValue = supporters.reduce((sum, s) => sum + s.support_amount, 0);
  const totalSupporters = supporters.length;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-[20000] p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0c0c13]/95 w-full max-w-lg rounded-[28px] shadow-[0_30px_90px_rgba(0,0,0,0.85)] border border-white/14 relative overflow-hidden max-h-[88vh] flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-white/10 flex justify-between items-start">
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#2eff8a]">
                  COMMUNITY // CREDITS
                </p>
                <h2 className="font-display font-bold text-lg text-white mt-0.5">
                  Meet Our Supporters
                </h2>
                {!loading && totalSupporters > 0 && (
                  <p className="font-mono text-xs text-[#9194aa] mt-1">
                    {totalSupporters} supporters · ${totalValue} total
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close supporters modal"
                className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer"
              >
                <IoClose size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto overflow-x-hidden flex-1">
              {loading ? (
                <div className="flex flex-col items-center gap-4 py-12">
                  <div className="w-10 h-10 border-2 border-white/15 border-t-[#2eff8a] rounded-full animate-spin" />
                  <p className="font-mono text-xs tracking-widest uppercase text-[#9194aa]">
                    Loading supporters...
                  </p>
                </div>
              ) : supporters.length > 0 ? (
                <div className="space-y-3">
                  {supporters.map((supporter, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(index * 0.035, 0.35) }}
                      className="bg-white/[0.04] rounded-2xl p-4 border border-white/10 hover:border-white/25 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-semibold text-white truncate">
                            {supporter.supporter_name}
                          </h3>
                          {supporter.support_note && (
                            <p className="text-xs text-[#9194aa] mt-1.5 leading-relaxed">
                              {supporter.support_note}
                            </p>
                          )}
                        </div>
                        <div className="flex-shrink-0 text-right font-mono">
                          <div className="text-[#2eff8a] font-semibold text-xs">
                            ☕ × {supporter.support_coffees}
                          </div>
                          <div className="text-white/50 text-[11px] mt-0.5">
                            ${supporter.support_amount}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10">
                  <p className="text-sm text-[#9194aa]">
                    Be the first to fuel the servers with a coffee!
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-white/10 p-5">
              <a
                href="https://www.buymeacoffee.com/whatsappwrapped"
                target="_blank"
                rel="noreferrer"
                className="block w-full bg-white text-[#06060a] font-semibold py-3 px-4 rounded-full text-center text-sm hover:scale-[1.02] active:scale-[0.98] transition-transform"
              >
                Become a Supporter ☕
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SupportersModal;

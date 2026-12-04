import { ChatData } from "@/types/chat";
import { activeTime, formatCompactNumber } from "./parser";

export interface ChatPlaceProfile {
  id: string;
  title: string;
  image: string;
  accentColor: string;
  topTint: string;
  bottomTint: string;
  captionLead: string;
  captionHighlight: string;
  captionEnd: string;
}

export const CHAT_PLACES: Record<string, ChatPlaceProfile> = {
  "midnight-diner": {
    id: "midnight-diner",
    title: "A corner booth at a 2 AM diner",
    image: "/assets/v6/place-midnight-diner.jpg",
    accentColor: "#fda4af",
    topTint: "#200d0e",
    bottomTint: "#120708",
    captionLead: "Because you traded ",
    captionHighlight: "after-hours monologues",
    captionEnd: " while the rest of the city slept.",
  },
  "subway-midnight": {
    id: "subway-midnight",
    title: "A subway platform at midnight",
    image: "/assets/v6/place-subway-midnight.jpg",
    accentColor: "#a5f3fc",
    topTint: "#0b141a",
    bottomTint: "#070b0f",
    captionLead: "Because your chat ran on ",
    captionHighlight: "late-night texts",
    captionEnd: " and zero-hesitation replies.",
  },
  "house-party": {
    id: "house-party",
    title: "A late-night booth the whole diner hears",
    image: "/assets/v6/place-midnight-diner.jpg",
    accentColor: "#fde68a",
    topTint: "#1d120a",
    bottomTint: "#120a06",
    captionLead: "Because ",
    captionHighlight: "non-stop group banter",
    captionEnd: " kept this room loud all year.",
  },
  "golden-pool": {
    id: "golden-pool",
    title: "An empty pool in 1990s California",
    image: "/assets/v6/place-golden-pool.jpg",
    accentColor: "#d9f99d",
    topTint: "#0d2934",
    bottomTint: "#08141a",
    captionLead: "Because your messages carried ",
    captionHighlight: "sunlit energy & effortless chemistry",
    captionEnd: ". Iconic era.",
  },
  "london-library": {
    id: "london-library",
    title: "A century-old library in London",
    image: "/assets/v6/place-london-library.jpg",
    accentColor: "#fcd34d",
    topTint: "#1c130c",
    bottomTint: "#0f0a07",
    captionLead: "Because you exchanged ",
    captionHighlight: "thoughtful chapters",
    captionEnd: " across quiet, steady days.",
  },
  "morning-cafe": {
    id: "morning-cafe",
    title: "A sunlit corner café before the rush",
    image: "/assets/v6/place-morning-cafe.jpg",
    accentColor: "#bbf7d0",
    topTint: "#111f1a",
    bottomTint: "#09100d",
    captionLead: "Because you checked in with ",
    captionHighlight: "first-light warmth",
    captionEnd: " before anyone else was awake.",
  },
};

/**
 * Deterministically maps a chat's real metrics into one of the 6 atmospheric 35mm worlds.
 */
export function resolveChatPlace(chatData: ChatData): ChatPlaceProfile {
  const peakHour = chatData.most_active_hour?.hour ?? 14;
  const avgReply = chatData.longest_session?.avg_reply_time ?? 30;
  const totalChats = chatData.total_no_of_chats ?? 0;
  const daysTalked = chatData.total_days_talked ?? 0;
  const fType = (chatData.friendship_type || "").toLowerCase();

  if (chatData.group) {
    if (peakHour >= 21 || peakHour < 5) {
      return {
        ...CHAT_PLACES["subway-midnight"],
        captionHighlight: `${formatCompactNumber(totalChats)} late-night drops`,
        captionEnd: ` peaking around ${activeTime(peakHour)}.`,
      };
    }
    return {
      ...CHAT_PLACES["house-party"],
      captionHighlight: `${chatData.members.length} voices & ${formatCompactNumber(totalChats)} messages`,
      captionEnd: " made this thread impossible to mute.",
    };
  }

  // Night owls (9 PM – 4 AM)
  if (peakHour >= 21 || peakHour < 5) {
    if (avgReply <= 20) {
      return {
        ...CHAT_PLACES["midnight-diner"],
        captionHighlight: `${activeTime(peakHour)} deep talks`,
        captionEnd: ` with ${Math.round(avgReply)}s replies and endless refills.`,
      };
    }
    return {
      ...CHAT_PLACES["subway-midnight"],
      captionHighlight: `${activeTime(peakHour)} check-ins`,
      captionEnd: " echoing across the midnight line.",
    };
  }

  // Early birds (5 AM – 10 AM)
  if (peakHour >= 5 && peakHour <= 10) {
    return {
      ...CHAT_PLACES["morning-cafe"],
      captionHighlight: `${activeTime(peakHour)} energy`,
      captionEnd: ` across ${daysTalked} shared mornings.`,
    };
  }

  // High-chemistry daytime or Romantic/Best Friends
  if (
    fType.includes("romantic") ||
    fType.includes("best") ||
    avgReply <= 25
  ) {
    return {
      ...CHAT_PLACES["golden-pool"],
      captionHighlight: `${activeTime(peakHour)} highs & ${Math.round(avgReply)}s replies`,
      captionEnd: ". Unfiltered, unforgettable.",
    };
  }

  // Thoughtful / steady daytime chats
  return {
    ...CHAT_PLACES["london-library"],
    captionHighlight: `${formatCompactNumber(totalChats)} messages over ${daysTalked} days`,
    captionEnd: ". Every note worth keeping.",
  };
}

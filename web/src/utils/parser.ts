import { HourlyChatCount, MemberMessageCount } from "@/types/chat";

export const activeTime = (hour: number): string => {
  if (hour === 0) return "12 AM";
  if (hour === 12) return "12 PM";
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
};

export const activeTimeType = (hour: number): string => {
  if (hour >= 5 && hour < 12) return "Early birds";
  if (hour >= 21 || hour < 5) return "Night owls";
  return "Daytime chatters";
};

export const activeTimeSubtitle = (hour: number): string => {
  if (hour >= 5 && hour < 12) return "First texts before the world wakes up.";
  if (hour >= 21 || hour < 5) return "After-hours energy hits different.";
  return "Keeping the thread alive all day long.";
};

export const isNightOwl = (hour: number): boolean => {
  return hour >= 21 || hour < 5;
};

export const months: Record<string, string> = {
  Jan: "January",
  Feb: "February",
  Mar: "March",
  Apr: "April",
  May: "May",
  Jun: "June",
  Jul: "July",
  Aug: "August",
  Sep: "September",
  Oct: "October",
  Nov: "November",
  Dec: "December",
};

export const monthlyCountData = (
  data: Array<{ month: string; count: number }> = []
) => {
  return data.map(({ month, count }) => ({ x: month, y: count }));
};

export const hourlyCountData = (data: HourlyChatCount[] = []) => {
  return [...data]
    .sort((a, b) => a.hour - b.hour)
    .map(({ hour, count }) => ({ x: hour, y: count }));
};

/**
 * Returns a complete 24-hour array (0..23) so thermal waveforms always have smooth density.
 */
export const normalizeHourlyData = (
  data: HourlyChatCount[] = []
): Array<{ hour: number; count: number }> => {
  const map = new Map<number, number>();
  for (const entry of data) {
    map.set(entry.hour, entry.count);
  }
  return Array.from({ length: 24 }, (_, hour) => ({
    hour,
    count: map.get(hour) ?? 0,
  }));
};

export const formatDate = (date: string | null | undefined): string => {
  if (!date) return "";
  const parts = date.split("-").map(Number);
  const inputDate =
    parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date(date);
  if (Number.isNaN(inputDate.getTime())) return date;

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const day = inputDate.getDate();
  const month = inputDate.getMonth();
  return `${monthNames[month]} ${day}`;
};

export const formatCompactNumber = (num: number): string => {
  if (!Number.isFinite(num)) return "0";
  return new Intl.NumberFormat("en-US").format(Math.round(num));
};

export const formatTopPercent = (topPercent?: number): string => {
  if (typeof topPercent !== "number" || Number.isNaN(topPercent)) return "10";
  const pct = topPercent * 100;
  if (pct < 0.01) return pct.toFixed(4);
  if (pct < 1) return pct.toFixed(2);
  return pct.toFixed(1);
};

export const formatSessionDuration = (totalSeconds = 0): { value: number; unit: string } => {
  if (totalSeconds >= 7200) {
    return { value: Math.round((totalSeconds / 3600) * 10) / 10, unit: "hrs" };
  }
  return { value: Math.max(1, Math.round(totalSeconds / 60)), unit: "mins" };
};

export const formatReplySpeed = (seconds = 0): { value: string; unit: string } => {
  if (seconds < 60) {
    return { value: String(Math.max(1, Math.round(seconds))), unit: "sec" };
  }
  if (seconds < 3600) {
    return { value: String(Math.round(seconds / 60)), unit: "min" };
  }
  return { value: String(Math.round((seconds / 3600) * 10) / 10), unit: "hr" };
};

export const formatShortMonthDay = (date: string | null | undefined): { month: string; day: string } => {
  if (!date) return { month: "JAN", day: "01" };
  const parts = date.split("-").map(Number);
  const d = parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date(date);
  if (Number.isNaN(d.getTime())) return { month: "JAN", day: "01" };
  const shortMonths = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  return {
    month: shortMonths[d.getMonth()] || "JAN",
    day: String(d.getDate()),
  };
};

export const getMemberShares = (members: MemberMessageCount[] = []) => {
  const total = members.reduce((sum, m) => sum + m.count, 0) || 1;
  return [...members]
    .sort((a, b) => b.count - a.count)
    .map((m) => ({
      ...m,
      firstName: m.member.split(" ")[0] || m.member,
      percent: Math.round((m.count / total) * 100),
    }));
};

const generateHash = (seed: string): number => {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
};

export const getRandomElement = <T>(array: T[], randomKey?: string): T => {
  const key = randomKey || Math.random().toString();
  const hash = generateHash(key) % array.length;
  return array[hash];
};

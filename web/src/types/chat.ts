export interface MemberMessageCount {
  member: string;
  count: number;
}

export interface MonthlyChatCount {
  month: string;
  count: number;
}

export interface DayChatCount {
  day: string;
  count: number;
}

export interface HourlyChatCount {
  hour: number;
  count: number;
}

export interface LongestGap {
  length: number;
  start_date: string | null;
  end_date: string | null;
}

export interface LongestSession {
  total_time: number;
  start_time: string | null;
  end_time: string | null;
  total_messages: number;
  avg_reply_time: number;
}

export interface CallStats {
  total_minutes: number;
  month_wise_minutes: Array<{
    month: string;
    duration: number;
  }>;
  most_minutes_month: {
    month: string | null;
    minutes: number;
  };
}

export interface TopWord {
  word: string;
  count: number;
}

export interface ChatData {
  group: boolean;
  members: string[];
  total_no_of_chats: number;
  total_days_talked: number;
  most_active_date: string;
  no_of_messages_per_member: MemberMessageCount[];
  most_active_member: MemberMessageCount;
  who_texts_first: string;
  who_texts_first_percent?: number | null;
  monthly_chats_count: MonthlyChatCount[];
  most_active_month?: MonthlyChatCount;
  month_correlation?: number;
  day_count?: DayChatCount[];
  most_active_day?: DayChatCount;
  hourly_count?: HourlyChatCount[];
  hourly_chats_count?: HourlyChatCount[];
  most_active_hour?: HourlyChatCount;
  top_emojis?: string[];
  most_used_emoji?: Array<{
    emoji: string;
    count: number;
  }>;
  top_percent?: number;
  longest_gap?: LongestGap;
  longest_session?: LongestSession;
  call_stats?: CallStats;
  wordcloud?: string;
  top_words?: TopWord[];
  friendship_score?: number | null;
  friendship_type?: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

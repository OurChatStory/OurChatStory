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

export interface ReplyTimeEntry {
  member: string;
  median_seconds: number;
}

export interface ReplyAndStyle {
  reply_times: ReplyTimeEntry[];
  double_texter?: {
    member: string;
    bursts: number;
  } | null;
  longest_monologue?: {
    member: string;
    count: number;
  } | null;
  words_per_message?: Array<{
    member: string;
    avg_words: number;
  }>;
}

export interface PeakDaySnippetLine {
  sender: string;
  text: string;
}

export interface PeakDayStory {
  date: string | null;
  count: number;
  top_words: string[];
  top_sender?: string | null;
  burst_time?: string | null;
  burst_count?: number;
  burst_minutes?: number;
  snippet?: PeakDaySnippetLine[];
}

export interface MediaAndRegrets {
  total_links: number;
  platforms?: {
    instagram?: number;
    youtube?: number;
    tiktok?: number;
    spotify?: number;
    twitter?: number;
  };
  top_link_dealer?: {
    member: string;
    count: number;
  } | null;
  total_media: number;
  top_media_sender?: {
    member: string;
    count: number;
  } | null;
  total_deleted: number;
  top_deleter?: {
    member: string;
    count: number;
  } | null;
}

export interface GroupAward {
  role: string;
  member: string;
  stat: string;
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
  reply_and_style?: ReplyAndStyle;
  peak_day_story?: PeakDayStory;
  media_and_regrets?: MediaAndRegrets;
  group_awards?: GroupAward[];
  friendship_score?: number | null;
  friendship_type?: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

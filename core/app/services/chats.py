from collections import Counter
import re

import emoji
import pandas as pd

import app.utils.constants as c
from app.services.preprocess import parse_message_with_raw
from app.services.wordcloud import extract_top_words
from app.utils.phone_type import get_phone_type
from app.utils.time import check_dayfirst, parse_datetime
from app.utils.zscore import zscore

months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]

_LINE_RE = {k: re.compile(v) for k, v in c.REGEX.items()}
_CALL_RE = re.compile(r"(?:Video call|Voice call), (?:\d+ (?:min|hr))")
_CALL_EXTRACT_RE = re.compile(r"(Video call|Voice call), (\d+) (min|hr)")
_EMOJI_PATTERN_RE = re.compile(r"[😀-🙏🌀-🗿]|❤️|💕|😂|🤣|😭|😍|🔥|👍|💯")
_INFORMAL_RE = re.compile(
    r"\b(?:hey|hi|lol|omg|btw|idk|nah|yeah|yup|gonna|wanna|u r|ur|txt|u)\b",
    re.IGNORECASE,
)
_LINK_RE = re.compile(r"https?://", re.IGNORECASE)
_MEDIA_RE = re.compile(
    r"(?:<media omitted>|image omitted|video omitted|audio omitted|sticker omitted|gif omitted|voice omitted|contact card omitted|contact omitted|file omitted|document omitted|<media>)",
    re.IGNORECASE,
)
_DELETED_RE = re.compile(
    r"(?:this message was deleted|you deleted this message)",
    re.IGNORECASE,
)
_PLATFORM_RES = {
    "instagram": re.compile(r"instagram\.com", re.IGNORECASE),
    "youtube": re.compile(r"(?:youtube\.com|youtu\.be)", re.IGNORECASE),
    "tiktok": re.compile(r"tiktok\.com", re.IGNORECASE),
    "spotify": re.compile(r"spotify\.com", re.IGNORECASE),
    "twitter": re.compile(r"(?:twitter\.com|x\.com)/", re.IGNORECASE),
}
_SKIN_TONES = frozenset({"\U0001f3fb", "\U0001f3fc", "\U0001f3fd", "\U0001f3fe", "\U0001f3ff"})
_EMOJI_DATA = emoji.EMOJI_DATA
_SNIPPET_SKIP_RE = re.compile(
    r"(?:"
    r"https?://|www\."
    r"|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
    r"|\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b"
    r"|\d{7,}"
    r"|\b(?:otp|password|passcode|routing|account number|ssn|cvv|zelle|venmo|iban|swift)\b"
    r"|^(?:missed\s+)?(?:voice|video)\s+call\b"
    r"|^poll:"
    r")",
    re.IGNORECASE,
)
_SNIPPET_ENERGY_RE = re.compile(
    r"(?:[!?]{1,}|\b(?:haha+|lmao+|omg+|wait|bro|no way|wtf|literally|insane|crazy|yes+|no+)\b)",
    re.IGNORECASE,
)


class WhatsAppChat:
    def __init__(self, chats: str, year: int = None):
        self._cache = {}
        self.raw_df = pd.DataFrame(columns=["time", "sender", "raw_message"])
        self.df = self._parse_chats(chats, year=year)
        self._valid_df = (
            self.df[self.df["sender"] != "nan"]
            if not self.df.empty
            else self.df
        )

    def _parse_chats(self, chats: str, year: int = None) -> pd.DataFrame:
        """Parse WhatsApp export text into a cleaned DataFrame in a single pass."""
        lines = chats.splitlines()
        if not lines:
            return pd.DataFrame(columns=["time", "sender", "message", "month", "date"])

        phone_type = get_phone_type(lines[0])
        line_match = _LINE_RE[phone_type].match

        # Merge multiline messages using list buffers instead of O(N^2) string +=.
        # Keep \u200e intact until parse_message_with_raw() so iOS system banners can be identified.
        merged = []
        buf = []
        for raw_line in lines:
            clean = (
                raw_line.strip()
                .replace("\r", "")
                .replace("\u202f", "")
            )
            match_candidate = clean.lstrip("\u200e\u200f")
            if not buf:
                buf.append(clean)
            elif line_match(match_candidate):
                merged.append(buf[0] if len(buf) == 1 else "\n".join(buf))
                buf = [clean]
            else:
                buf.append(clean)
        if buf:
            merged.append(buf[0] if len(buf) == 1 else "\n".join(buf))

        # Parse message fields directly in Python (avoids throwaway DataFrames + .apply)
        parsed = [parse_message_with_raw(entry, phone_type) for entry in merged]
        dayfirst = check_dayfirst(row[0] for row in parsed)

        df_times = []
        df_senders = []
        df_messages = []
        df_months = []
        df_dates = []

        raw_times = []
        raw_senders = []
        raw_messages = []

        for time_str, sender, message, raw_message, is_sys in parsed:
            if is_sys:
                continue
            dt = parse_datetime(time_str, dayfirst)
            if dt is None:
                continue
            if year is not None and dt.year != year:
                continue

            sender_str = (
                "nan"
                if sender is None or sender != sender
                else str(sender).lstrip("~").strip()
            )

            if sender_str != "nan":
                raw_times.append(dt)
                raw_senders.append(sender_str)
                raw_messages.append(raw_message)

            if message is None or message != message:
                continue

            df_times.append(dt)
            df_senders.append(sender_str)
            df_messages.append(message)
            df_months.append(dt.month)
            df_dates.append(dt.date())

        self.raw_df = pd.DataFrame(
            {
                "time": pd.to_datetime(raw_times),
                "sender": raw_senders,
                "raw_message": raw_messages,
            }
        )

        return pd.DataFrame(
            {
                "time": pd.to_datetime(df_times),
                "sender": df_senders,
                "message": df_messages,
                "month": df_months,
                "date": df_dates,
            }
        )

    def _get_time_diffs_sec(self) -> pd.Series:
        cached = self._cache.get("time_diffs_sec")
        if cached is None:
            cached = self.df["time"].diff().dt.total_seconds()
            self._cache["time_diffs_sec"] = cached
        return cached

    def get_chat_members(self):
        return self._valid_df["sender"].unique().tolist()

    def get_no_of_messages(self):
        return len(self.df)

    def get_no_of_messages_per_member(self):
        cached = self._cache.get("no_of_messages_per_member")
        if cached is None:
            counts = self._valid_df["sender"].value_counts().to_dict()
            cached = [{"member": x, "count": int(counts[x])} for x in counts]
            self._cache["no_of_messages_per_member"] = cached
        return cached

    def get_no_of_messages_per_month(self) -> tuple:
        m_count = self.df["month"].value_counts().to_dict()
        month_count = [{"month": x, "count": 0} for x in months]

        for mc, cnt in m_count.items():
            month_count[int(mc) - 1]["count"] = int(cnt)

        month_df = pd.DataFrame(month_count)
        month_df["month_codes"] = pd.Series(range(1, 13))
        month_corr = month_df["month_codes"].corr(month_df["count"])
        return month_count, month_corr

    def get_no_of_days_talked(self) -> int:
        cached = self._cache.get("days_talked")
        if cached is None:
            cached = int(self.df["date"].nunique())
            self._cache["days_talked"] = cached
        return cached

    def get_most_used_emojis(self, top: int = 5):
        counts = Counter()
        emoji_data = _EMOJI_DATA
        skin_tones = _SKIN_TONES

        for msg in self.df["message"]:
            if not isinstance(msg, str) or msg.isascii():
                continue
            for ch in msg:
                if ch in emoji_data and ch not in skin_tones:
                    counts[ch] += 1

        return [em for em, _ in counts.most_common(top)]

    def get_no_of_messages_per_hour(self):
        cached = self._cache.get("hourly_count")
        if cached is None:
            hours = self.df["time"].dt.hour.value_counts().to_dict()
            cached = [{"hour": int(x), "count": int(hours[x])} for x in hours]
            self._cache["hourly_count"] = cached
        return cached

    def get_no_of_messages_per_day(self):
        cached = self._cache.get("day_count")
        if cached is None:
            days = self.df["time"].dt.day_name().value_counts().to_dict()
            cached = [{"day": x, "count": int(days[x])} for x in days]
            self._cache["day_count"] = cached
        return cached

    def get_most_active_date(self):
        cached = self._cache.get("most_active_date")
        if cached is None:
            cached = self.df["date"].value_counts().idxmax()
            self._cache["most_active_date"] = cached
        return cached

    def get_longest_gap(self):
        dates = sorted(self.df["date"].unique())
        longest_gap = 0
        start_date = None
        end_date = None
        for i in range(len(dates) - 1):
            gap = (dates[i + 1] - dates[i]).days
            if gap > longest_gap:
                longest_gap = gap
                start_date = dates[i]
                end_date = dates[i + 1]
        return {
            "length": longest_gap,
            "start_date": start_date,
            "end_date": end_date,
        }

    def get_longest_session(self):
        cached = self._cache.get("longest_session")
        if cached is not None:
            return cached

        streak = {
            "total_time": 0,
            "start_time": None,
            "end_time": None,
            "total_messages": 0,
            "avg_reply_time": 0,
        }

        times = self.df["time"].tolist()
        n = len(times)
        if n < 2:
            self._cache["longest_session"] = streak
            return streak

        five_min = pd.Timedelta(minutes=5)
        start_time = None
        end_time = None
        total_messages = 0
        total_time = 0

        for i in range(n - 1):
            t0 = times[i]
            t1 = times[i + 1]
            if (t1 - t0) <= five_min:
                if start_time is None:
                    start_time = t0
                end_time = t1
                total_messages += 1
                total_time = end_time - start_time
            else:
                if total_messages > streak["total_messages"]:
                    streak["total_messages"] = total_messages
                    streak["start_time"] = start_time
                    streak["end_time"] = end_time
                    streak["avg_reply_time"] = total_time / total_messages
                    streak["total_time"] = total_time
                start_time = None
                end_time = None
                total_messages = 0
                total_time = 0

        if total_messages > streak["total_messages"]:
            streak["total_messages"] = total_messages
            streak["start_time"] = start_time
            streak["end_time"] = end_time
            streak["avg_reply_time"] = total_time / total_messages
            streak["total_time"] = total_time

        self._cache["longest_session"] = streak
        return streak

    def get_who_texts_first(self):
        first_texter, _ = self.get_who_texts_first_with_percent()
        return first_texter

    def get_who_texts_first_with_percent(self):
        time_diff_sec = self._get_time_diffs_sec()
        gap_indices = time_diff_sec[time_diff_sec > 5 * 3600].index
        if len(gap_indices) == 0:
            top_member = self.get_no_of_messages_per_member()[0]["member"]
            return top_member, None
        starters = self.df.iloc[gap_indices - 1]
        first_texters = starters[starters["sender"] != "nan"]["sender"].value_counts()
        if first_texters.empty:
            top_member = self.get_no_of_messages_per_member()[0]["member"]
            return top_member, None
        first_texter = first_texters.idxmax()
        total_starts = int(first_texters.sum())
        percent = (
            round((int(first_texters.iloc[0]) / total_starts) * 100)
            if total_starts > 0
            else None
        )
        return first_texter, percent

    def get_top_percent(self):
        total_chats = self.get_no_of_messages()
        _, p = zscore(total_chats)
        return 1 - p

    def get_top_words(self, limit: int = 44):
        return extract_top_words(self.df, limit=limit)

    def get_call_stats(self):
        cached = self._cache.get("call_stats")
        if cached is not None:
            return cached

        calls_mask = self.df["message"].str.contains(_CALL_RE, na=False)
        calls = self.df[calls_mask]
        if calls.empty:
            month_wise_minutes = [{"month": month, "duration": 0} for month in months]
            res = {
                "total_minutes": 0,
                "month_wise_minutes": month_wise_minutes,
                "most_minutes_month": {"month": None, "minutes": 0},
            }
            self._cache["call_stats"] = res
            return res

        total_minutes_per_month = {}
        extract = _CALL_EXTRACT_RE.search
        for msg, m_num in zip(calls["message"], calls["month"]):
            match = extract(msg)
            if match:
                dur = int(match.group(2)) * (60 if match.group(3) == "hr" else 1)
                total_minutes_per_month[m_num] = total_minutes_per_month.get(m_num, 0) + dur

        month_wise_minutes = [
            {"month": months[i - 1], "duration": total_minutes_per_month.get(i, 0)}
            for i in range(1, 13)
        ]
        total_minutes = sum(total_minutes_per_month.values())
        most_month_num = max(
            total_minutes_per_month, key=total_minutes_per_month.get, default=None
        )
        most_minutes_month = (
            {
                "month": months[most_month_num - 1],
                "minutes": total_minutes_per_month[most_month_num],
            }
            if most_month_num
            else {}
        )

        res = {
            "total_minutes": total_minutes,
            "month_wise_minutes": month_wise_minutes,
            "most_minutes_month": most_minutes_month,
        }
        self._cache["call_stats"] = res
        return res

    def _get_message_consistency_score(self) -> float:
        daily_counts = self.df["date"].value_counts().values
        if len(daily_counts) < 2:
            return 0.5

        mean = daily_counts.mean()
        variance = daily_counts.var()
        coefficient_of_variation = (variance ** 0.5) / mean if mean > 0 else 0
        consistency_score = 1 / (1 + coefficient_of_variation)
        return min(float(consistency_score), 1.0)

    def _get_reciprocity_balance_score(self) -> float:
        members = self.get_no_of_messages_per_member()
        if not members:
            return 0.0

        counts = [m["count"] for m in members]
        total_messages = sum(counts)
        if total_messages == 0 or len(counts) == 1:
            return 0.0

        max_percentage = (max(counts) / total_messages) * 100
        if len(counts) == 2:
            balance_score = 1 - (abs(max_percentage - 50) / 50)
        else:
            ideal_percentage = 100 / len(counts)
            balance_score = 1 - (max_percentage - ideal_percentage) / (100 - ideal_percentage)

        return max(min(float(balance_score), 1.0), 0.0)

    def _get_engagement_intensity_score(self) -> float:
        total_messages = len(self.df)
        active_days = self.get_no_of_days_talked()
        if active_days == 0:
            return 0.0

        messages_per_day = total_messages / active_days
        time_diffs_sec = self._get_time_diffs_sec()
        quick_responses = int((time_diffs_sec <= 300).sum())
        quick_response_ratio = quick_responses / max(total_messages - 1, 1)

        streak = self.get_longest_session()
        session_quality = min(streak["total_messages"] / max(messages_per_day, 1), 1.0)

        intensity_score = (
            (messages_per_day / 100) * 0.5
            + quick_response_ratio * 0.3
            + session_quality * 0.2
        )
        return min(float(intensity_score), 1.0)

    def _get_communication_channels_score(self) -> float:
        total_minutes = self.get_call_stats()["total_minutes"]
        if total_minutes == 0:
            return 0.2
        if total_minutes < 60:
            return 0.4
        if total_minutes < 300:
            return 0.6
        if total_minutes < 1000:
            return 0.8
        return 1.0

    def _get_temporal_overlap_score(self) -> float:
        hourly_count = self.get_no_of_messages_per_hour()
        if not hourly_count or len(hourly_count) < 2:
            return 0.5

        counts = [item["count"] for item in hourly_count]
        total = sum(counts)
        active_hours = sum(1 for c_val in counts if c_val > 0)
        active_hours_ratio = active_hours / 24
        concentration = max(counts) / total if total > 0 else 0
        temporal_score = active_hours_ratio * 0.4 + (1 - concentration) * 0.6
        return min(float(temporal_score), 1.0)

    def _get_interaction_pattern_score(self) -> float:
        time_diffs_sec = self._get_time_diffs_sec()
        gaps_count = int((time_diffs_sec > 5 * 3600).sum())
        if gaps_count == 0:
            return 0.5

        gap_frequency = gaps_count / len(self.df) if len(self.df) > 0 else 0
        interaction_score = 1 - (gap_frequency * 0.5)
        return min(float(interaction_score), 1.0)

    def _get_friendship_components(self) -> dict:
        cached = self._cache.get("friendship_components")
        if cached is None:
            cached = {
                "consistency": self._get_message_consistency_score(),
                "reciprocity": self._get_reciprocity_balance_score(),
                "engagement": self._get_engagement_intensity_score(),
                "channels": self._get_communication_channels_score(),
                "temporal": self._get_temporal_overlap_score(),
                "interaction": self._get_interaction_pattern_score(),
            }
            self._cache["friendship_components"] = cached
        return cached

    def get_friendship_score(self) -> int:
        cached = self._cache.get("friendship_score")
        if cached is not None:
            return cached

        c_scores = self._get_friendship_components()
        friendship_score = (
            c_scores["consistency"] * 0.25
            + c_scores["reciprocity"] * 0.20
            + c_scores["engagement"] * 0.20
            + c_scores["channels"] * 0.15
            + c_scores["temporal"] * 0.10
            + c_scores["interaction"] * 0.10
        )
        score = int(friendship_score * 100)
        self._cache["friendship_score"] = score
        return score

    def _analyze_message_content(self) -> dict:
        messages = self.df["message"].tolist()
        n = len(messages)
        if n == 0:
            return {
                "emoji_frequency": 0,
                "exclamation_frequency": 0,
                "question_frequency": 0,
                "avg_message_length": 0,
                "informality_score": 0,
            }

        emoji_search = _EMOJI_PATTERN_RE.search
        informal_search = _INFORMAL_RE.search

        emoji_count = 0
        exclamation_count = 0
        question_count = 0
        total_len = 0
        informal_words = 0

        for msg in messages:
            if not isinstance(msg, str):
                msg = str(msg)
            total_len += len(msg)
            if "!" in msg:
                exclamation_count += msg.count("!")
            if "?" in msg:
                question_count += msg.count("?")
            if not msg.isascii() and emoji_search(msg):
                emoji_count += 1
            if informal_search(msg):
                informal_words += 1

        return {
            "emoji_frequency": emoji_count / n,
            "exclamation_frequency": exclamation_count / n,
            "question_frequency": question_count / n,
            "avg_message_length": total_len / n,
            "informality_score": informal_words / n,
        }

    def get_friendship_type(self) -> str:
        c_scores = self._get_friendship_components()
        consistency = c_scores["consistency"]
        reciprocity = c_scores["reciprocity"]
        engagement = c_scores["engagement"]
        channels = c_scores["channels"]

        is_group = len(self.get_chat_members()) > 2
        content = self._analyze_message_content()
        emoji_freq = content["emoji_frequency"]
        exclamation_freq = content["exclamation_frequency"]
        question_freq = content["question_frequency"]
        avg_msg_len = content["avg_message_length"]
        informality = content["informality_score"]

        hourly_count = self.get_no_of_messages_per_hour()
        hours_dict = {item["hour"]: item["count"] for item in hourly_count}
        business_hours_messages = sum(hours_dict.get(h, 0) for h in range(9, 18))
        total_messages = sum(hours_dict.values())
        business_hours_ratio = (
            business_hours_messages / total_messages if total_messages > 0 else 0
        )

        day_count = self.get_no_of_messages_per_day()
        day_dict = {item["day"]: item["count"] for item in day_count}
        weekend_messages = sum(day_dict.get(d, 0) for d in ("Saturday", "Sunday"))
        weekend_ratio = weekend_messages / total_messages if total_messages > 0 else 0

        friendship_score = self.get_friendship_score()

        if is_group:
            if engagement > 0.7 and reciprocity > 0.6:
                return "Close Friend Group"
            if engagement > 0.5:
                return "Regular Friend Group"
            return "Casual Friend Group"

        if (
            reciprocity > 0.8
            and consistency > 0.75
            and engagement > 0.7
            and channels > 0.6
            and emoji_freq > 0.15
        ):
            return "Romantic/Partnership"

        if (
            engagement > 0.75
            and reciprocity > 0.65
            and emoji_freq > 0.2
            and exclamation_freq > 0.1
            and informality > 0.3
            and avg_msg_len > 30
        ):
            return "Best Friends"

        if (
            engagement > 0.6
            and reciprocity > 0.5
            and emoji_freq > 0.1
            and (weekend_ratio > 0.3 or consistency > 0.6)
        ):
            return "Close Friends"

        if business_hours_ratio > 0.65 and emoji_freq < 0.1 and avg_msg_len < 50:
            return "Work/School Friends"

        if (
            weekend_ratio > 0.5
            and engagement < 0.5
            and consistency < 0.5
            and question_freq > exclamation_freq
        ):
            return "Casual Friends"

        if engagement < 0.3 and reciprocity < 0.4 and emoji_freq < 0.05:
            return "Acquaintances"

        if friendship_score > 75:
            return "Close Friends"
        if friendship_score > 50:
            return "Friends"
        return "Casual Friends"

    def get_reply_and_style(self) -> dict:
        """Compute per-member median reply speed, longest uninterrupted double-text streak, and avg words/msg."""
        valid = self._valid_df
        if valid.empty:
            return {
                "reply_times": [],
                "double_texter": None,
                "longest_monologue": None,
                "words_per_message": [],
            }

        senders = valid["sender"].tolist()
        times = valid["time"]
        deltas = times.diff().dt.total_seconds()
        prev_senders = valid["sender"].shift(1)

        reply_mask = (valid["sender"] != prev_senders) & (deltas > 0) & (deltas <= 6 * 3600)
        reply_times = []
        if reply_mask.any():
            medians = deltas[reply_mask].groupby(valid["sender"][reply_mask]).median().to_dict()
            for member, sec in medians.items():
                reply_times.append(
                    {"member": str(member), "median_seconds": round(float(sec), 1)}
                )
            reply_times.sort(key=lambda x: x["median_seconds"])

        # Double-text bursts & longest uninterrupted monologue
        double_counts = {}
        longest_member = senders[0]
        longest_run = 1
        cur_sender = senders[0]
        cur_run = 1

        for s in senders[1:]:
            if s == cur_sender:
                cur_run += 1
            else:
                if cur_run >= 2:
                    double_counts[cur_sender] = double_counts.get(cur_sender, 0) + 1
                if cur_run > longest_run:
                    longest_run = cur_run
                    longest_member = cur_sender
                cur_sender = s
                cur_run = 1

        if cur_run >= 2:
            double_counts[cur_sender] = double_counts.get(cur_sender, 0) + 1
        if cur_run > longest_run:
            longest_run = cur_run
            longest_member = cur_sender

        double_texter = None
        if double_counts:
            top_dt_member = max(double_counts, key=double_counts.get)
            double_texter = {
                "member": str(top_dt_member),
                "bursts": int(double_counts[top_dt_member]),
            }

        longest_monologue = {
            "member": str(longest_member),
            "count": int(longest_run),
        }

        # Average words per message (self.df already excludes omitted media & deleted notices)
        word_totals = {}
        msg_totals = {}
        for s, msg in zip(senders, valid["message"]):
            wc = len(msg.split()) if isinstance(msg, str) else len(str(msg).split())
            word_totals[s] = word_totals.get(s, 0) + wc
            msg_totals[s] = msg_totals.get(s, 0) + 1

        words_per_message = [
            {
                "member": str(member),
                "avg_words": round(word_totals[member] / msg_totals[member], 1),
            }
            for member in word_totals
        ]
        words_per_message.sort(key=lambda x: x["avg_words"], reverse=True)

        return {
            "reply_times": reply_times,
            "double_texter": double_texter,
            "longest_monologue": longest_monologue,
            "words_per_message": words_per_message,
        }

    def _extract_peak_day_snippet(self, valid_day: pd.DataFrame) -> dict:
        """Pick a tight 3–4 line dialogue excerpt from the most intense 5-minute burst of the day."""
        empty = {
            "burst_time": None,
            "burst_count": 0,
            "burst_minutes": 0,
            "snippet": [],
        }
        if valid_day.empty:
            return empty

        times = valid_day["time"].tolist()
        senders = valid_day["sender"].tolist()
        messages = valid_day["message"].tolist()
        n = len(times)

        # Clean & score each message for screenplay readability
        clean_texts = []
        usable = []
        msg_energy = []
        for raw in messages:
            text = " ".join(str(raw).split()).strip()
            if (
                len(text) < 2
                or len(text) > 140
                or _SNIPPET_SKIP_RE.search(text)
            ):
                clean_texts.append("")
                usable.append(False)
                msg_energy.append(0.0)
                continue

            clean_texts.append(text)
            usable.append(True)
            score = 0.0
            if 8 <= len(text) <= 82:
                score += 1.5
            elif len(text) <= 110:
                score += 0.6
            if _SNIPPET_ENERGY_RE.search(text):
                score += 1.8
            if not text.isascii():
                score += 1.0
            if any(w.isupper() and len(w) >= 3 for w in text.split()):
                score += 1.2
            msg_energy.append(score)

        # Slide a 5-minute window to find the peak intensity burst
        window_sec = 300.0
        best_window = None
        best_score = -1.0
        right = 0

        for left in range(n):
            t_left = times[left]
            while right < n and (times[right] - t_left).total_seconds() <= window_sec:
                right += 1

            usable_indices = [k for k in range(left, right) if usable[k]]
            if len(usable_indices) < 3:
                continue

            window_senders = {senders[k] for k in usable_indices}
            burst_count = right - left
            energy_sum = sum(msg_energy[k] for k in usable_indices[:8])
            w_score = (
                burst_count * 1.4
                + (7.0 if len(window_senders) >= 2 else 0.0)
                + min(len(window_senders), 4) * 1.5
                + energy_sum
            )
            if w_score > best_score:
                best_score = w_score
                best_window = (left, right, usable_indices)

        # Fallback: relax to a 15-minute window if no 5-min window had 3 clean messages
        if best_window is None:
            right = 0
            for left in range(n):
                t_left = times[left]
                while right < n and (times[right] - t_left).total_seconds() <= 900.0:
                    right += 1
                usable_indices = [k for k in range(left, right) if usable[k]]
                if len(usable_indices) < 2:
                    continue
                window_senders = {senders[k] for k in usable_indices}
                w_score = (right - left) + (5.0 if len(window_senders) >= 2 else 0.0)
                if w_score > best_score:
                    best_score = w_score
                    best_window = (left, right, usable_indices)

        if best_window is None:
            return empty

        w_left, w_right, usable_indices = best_window

        # Pick the best 3–4 consecutive clean lines inside the burst, favoring speaker switches
        target_len = min(4, len(usable_indices))
        best_slice = usable_indices[:target_len]
        best_slice_score = -1.0
        for start in range(len(usable_indices) - target_len + 1):
            cand = usable_indices[start : start + target_len]
            switches = sum(
                1 for j in range(1, len(cand)) if senders[cand[j]] != senders[cand[j - 1]]
            )
            c_score = switches * 3.5 + sum(msg_energy[k] for k in cand)
            if c_score > best_slice_score:
                best_slice_score = c_score
                best_slice = cand

        def trim_line(t: str, max_len: int = 84) -> str:
            if len(t) <= max_len:
                return t
            cut = t[: max_len - 1].rsplit(" ", 1)[0]
            return (cut if len(cut) >= 30 else t[: max_len - 1]).rstrip(".,;:") + "…"

        snippet = [
            {"sender": str(senders[k]), "text": trim_line(clean_texts[k])}
            for k in best_slice
        ]

        first_dt = times[best_slice[0]]
        hour_12 = first_dt.hour % 12 or 12
        ampm = "PM" if first_dt.hour >= 12 else "AM"
        burst_time = f"{hour_12}:{first_dt.minute:02d} {ampm}"

        span_sec = max((times[w_right - 1] - times[w_left]).total_seconds(), 60.0)
        burst_minutes = max(1, int(round(span_sec / 60.0)))

        return {
            "burst_time": burst_time,
            "burst_count": int(w_right - w_left),
            "burst_minutes": burst_minutes,
            "snippet": snippet,
        }

    def get_peak_day_story(self) -> dict:
        """Return the single busiest calendar day, its total messages, top sender, top 3 clue words, and peak burst snippet."""
        if self.df.empty:
            return {
                "date": None,
                "count": 0,
                "top_words": [],
                "top_sender": None,
                "burst_time": None,
                "burst_count": 0,
                "burst_minutes": 0,
                "snippet": [],
            }

        peak_date = self.get_most_active_date()
        day_df = self.df[self.df["date"] == peak_date]
        valid_day = day_df[day_df["sender"] != "nan"]
        top_sender = (
            str(valid_day["sender"].value_counts().idxmax())
            if not valid_day.empty
            else None
        )
        day_words = [w["word"] for w in extract_top_words(day_df, limit=3)]
        burst = self._extract_peak_day_snippet(valid_day)

        return {
            "date": str(peak_date),
            "count": int(len(day_df)),
            "top_words": day_words,
            "top_sender": top_sender,
            **burst,
        }

    def get_media_and_regrets(self) -> dict:
        """Count shared links by platform, omitted media drops, and deleted messages per sender."""
        valid = self._valid_df
        raw_valid = self.raw_df
        if valid.empty and raw_valid.empty:
            return {
                "total_links": 0,
                "platforms": {},
                "top_link_dealer": None,
                "total_media": 0,
                "top_media_sender": None,
                "total_deleted": 0,
                "top_deleter": None,
            }

        link_senders = Counter()
        platforms = {name: 0 for name in _PLATFORM_RES}
        total_links = 0
        link_search = _LINK_RE.search

        for sender, msg in zip(valid["sender"], valid["message"]):
            if not isinstance(msg, str) or "http" not in msg.lower():
                continue
            if link_search(msg):
                total_links += 1
                link_senders[sender] += 1
                for p_name, p_re in _PLATFORM_RES.items():
                    if p_re.search(msg):
                        platforms[p_name] += 1

        media_senders = Counter()
        deleted_senders = Counter()
        total_media = 0
        total_deleted = 0
        media_search = _MEDIA_RE.search
        deleted_search = _DELETED_RE.search

        for sender, raw_msg in zip(raw_valid["sender"], raw_valid["raw_message"]):
            if not isinstance(raw_msg, str):
                continue
            raw_low = raw_msg.lower()
            if "omitted" not in raw_low and "deleted" not in raw_low and "<media>" not in raw_low:
                continue
            if media_search(raw_msg):
                total_media += 1
                media_senders[sender] += 1
            elif deleted_search(raw_msg):
                total_deleted += 1
                deleted_senders[sender] += 1

        def top_from_counter(counter: Counter):
            if not counter:
                return None
            member, count = counter.most_common(1)[0]
            return {"member": str(member), "count": int(count)}

        return {
            "total_links": total_links,
            "platforms": platforms,
            "top_link_dealer": top_from_counter(link_senders),
            "total_media": total_media,
            "top_media_sender": top_from_counter(media_senders),
            "total_deleted": total_deleted,
            "top_deleter": top_from_counter(deleted_senders),
        }

    def get_group_awards(
        self,
        no_of_messages_per_member: list,
        texts_first: str,
        texts_first_percent,
        media_and_regrets: dict,
        reply_and_style: dict,
    ) -> list:
        """Build 4–5 fun superlative awards for group chats."""
        valid = self._valid_df
        if valid.empty or len(no_of_messages_per_member) <= 2:
            return []

        sorted_members = sorted(
            no_of_messages_per_member, key=lambda x: x["count"], reverse=True
        )
        awards = []

        carry = sorted_members[0]
        awards.append(
            {
                "role": "THE CARRY",
                "member": str(carry["member"]),
                "stat": f'{carry["count"]:,} msgs',
            }
        )

        ghost = sorted_members[-1]
        if ghost["member"] != carry["member"]:
            awards.append(
                {
                    "role": "THE GHOST",
                    "member": str(ghost["member"]),
                    "stat": f'{ghost["count"]:,} msgs',
                }
            )

        if texts_first:
            spark_stat = (
                f"{texts_first_percent}% starts"
                if texts_first_percent is not None
                else "Starts dead chats"
            )
            awards.append(
                {
                    "role": "THE SPARK",
                    "member": str(texts_first),
                    "stat": spark_stat,
                }
            )

        night_df = valid[valid["time"].dt.hour.isin((0, 1, 2, 3, 4))]
        if not night_df.empty:
            vc = night_df["sender"].value_counts()
            awards.append(
                {
                    "role": "NIGHT OWL",
                    "member": str(vc.idxmax()),
                    "stat": f"{int(vc.iloc[0])} late texts",
                }
            )

        if media_and_regrets.get("top_link_dealer"):
            d = media_and_regrets["top_link_dealer"]
            awards.append(
                {
                    "role": "LINK DEALER",
                    "member": d["member"],
                    "stat": f'{d["count"]} links',
                }
            )
        elif media_and_regrets.get("top_media_sender"):
            m = media_and_regrets["top_media_sender"]
            awards.append(
                {
                    "role": "MEDIA DROPPER",
                    "member": m["member"],
                    "stat": f'{m["count"]} drops',
                }
            )
        elif reply_and_style.get("words_per_message"):
            w = reply_and_style["words_per_message"][0]
            awards.append(
                {
                    "role": "THE NOVELIST",
                    "member": w["member"],
                    "stat": f'{w["avg_words"]} words/msg',
                }
            )

        return awards[:5]

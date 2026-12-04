import re

import emoji
import numpy as np

_OMITTED_SUBSTRINGS = (
    "<media omitted>",
    "image omitted",
    "video omitted",
    "audio omitted",
    "file omitted",
    "sticker omitted",
    "gif omitted",
    "voice omitted",
    "contact card omitted",
    "contact omitted",
    "location omitted",
    "document omitted",
    "<media>",
)

_DELETED_RE = re.compile(
    r"^(?:this message was deleted(?:\s+by\s+admin\b.*)?|you deleted this message)\.?$",
    re.IGNORECASE,
)

_CALL_RE = re.compile(
    r"^(?:missed\s+)?(?:voice|video)\s+call\b",
    re.IGNORECASE,
)

# Standard WhatsApp system notifications (iOS & Android) that are NOT real chat messages.
_SYSTEM_EVENT_RE = re.compile(
    r"^(?:"
    r"messages and calls are end-to-end encrypted\b"
    r"|you created (?:the )?group\b"
    r"|.+?\s+created (?:the )?group\s+[\"'“]"
    r"|you were added\.?$"
    r"|(?:you|.+?)\s+changed (?:the )?(?:group name|group description|group settings|subject)\b"
    r"|(?:you|.+?)\s+changed this group['’]s (?:icon|settings|description)\b"
    r"|(?:you|.+?)\s+deleted this group['’]s icon\.?$"
    r"|.+?\s+joined using (?:this group['’]s|a) invite link\.?$"
    r"|(?:you|.+?)\s+(?:turned on|turned off|updated) disappearing messages\b"
    r"|your security code with .+? changed\b"
    r"|.+?\s+changed (?:their|his|her) phone number\b"
    r"|you(?:'re|’re| are) now an admin\.?$"
    r"|.+?\s+is no longer an admin\.?$"
    r"|(?:you|.+?)\s+pinned a message\.?$"
    r"|waiting for this message\."
    r"|only admins can (?:send messages|edit the group)"
    r"|all participants can (?:send messages|edit the group)"
    r")",
    re.IGNORECASE,
)

# Action-style system notices that only appear on LRM-prefixed iOS lines or Android no-colon lines
_LRM_ACTION_SYSTEM_RE = re.compile(
    r"(?:"
    r"\b(?:added|removed)\s+.+\.?$"
    r"|\bleft\.?$"
    r"|\bjoined\b"
    r"|started a call"
    r"|you (?:added|removed|left|changed|pinned|unpinned|turned)\b"
    r")",
    re.IGNORECASE,
)

_PHONE_OR_URL_START_RE = re.compile(r"^(?:\+?\d|https?://|@)", re.IGNORECASE)


def time_extractor(chat: str, phone: str) -> str:
    if phone == "IOS":
        y = chat.find("] ")
        return chat[1:y]
    y = chat.find(" - ")
    return chat[:y]


def chat_extractor(chat: str, phone: str) -> str:
    if phone == "IOS":
        y = chat.find("] ") + 2
    else:
        y = chat.find(" - ") + 3
    s = chat[y:]
    if "<This message was edited>" in s:
        return s.replace("<This message was edited>", "")
    return s


def person_extractor(chat: str) -> str:
    y = chat.find(": ")
    if y != -1:
        return chat[:y]
    return np.nan


def is_omitted_media(s: str) -> bool:
    low = s.lower()
    if "omitted" in low or "<media>" in low:
        for sub in _OMITTED_SUBSTRINGS:
            if sub in low:
                return True
    return False


def is_deleted_message(s: str) -> bool:
    low = s.strip().lower()
    if "deleted" not in low:
        return False
    return bool(_DELETED_RE.match(low))


def is_filtered_message(s: str) -> bool:
    return is_omitted_media(s) or is_deleted_message(s)


def is_system_message(s: str, is_lrm_prefixed: bool = False) -> bool:
    """Return True for WhatsApp system banners/notifications (not real user messages)."""
    cleaned = s.strip()
    if not cleaned:
        return False
    if _SYSTEM_EVENT_RE.search(cleaned):
        return True
    if is_lrm_prefixed:
        # On iOS, WhatsApp prefixes system notices, calls, media omitted, and deleted texts with \u200e.
        # Keep calls, polls, omitted media, deleted texts, and any pasted phone/URL/mention.
        if (
            _CALL_RE.match(cleaned)
            or cleaned.startswith("POLL:")
            or is_omitted_media(cleaned)
            or is_deleted_message(cleaned)
            or _PHONE_OR_URL_START_RE.match(cleaned)
        ):
            return False
        # Localized or English iOS system event (e.g., "‎Yajat Malhotra added Atharva.", "‎Sainath left.")
        return True
    return False


def message_extractor(chat: str) -> str:
    y = chat.find(": ")
    s = chat[y + 2 :] if y != -1 else chat
    if is_filtered_message(s):
        return np.nan
    return s


def raw_message_extractor(chat: str) -> str:
    y = chat.find(": ")
    return chat[y + 2 :] if y != -1 else chat


def extract_emojis(s: str) -> str:
    if s.isascii():
        return ""
    emoji_data = emoji.EMOJI_DATA
    return "".join(c for c in s if c in emoji_data)


def parse_message(s: str, phone: str) -> list:
    time = time_extractor(s, phone)
    person_chat = chat_extractor(s, phone)
    person = person_extractor(person_chat)
    message = message_extractor(person_chat)
    return [time.lower(), person, message]


def parse_message_with_raw(s: str, phone: str) -> list:
    """Parse a raw line (preserving \u200e markers) into [time, person, message, raw_message, is_system]."""
    if phone == "IOS":
        # Strip leading \u200e before '[' if present
        s_clean_head = s.lstrip("\u200e\u200f")
        sep = s_clean_head.find("] ")
        time = s_clean_head[1:sep].replace("\u200e", "").lower()
        person_chat = s_clean_head[sep + 2 :]
    else:
        sep = s.find(" - ")
        time = s[:sep].replace("\u200e", "").lower()
        person_chat = s[sep + 3 :]

    if "<This message was edited>" in person_chat:
        person_chat = person_chat.replace("<This message was edited>", "")

    colon = person_chat.find(": ")
    if colon != -1:
        raw_person = person_chat[:colon].replace("\u200e", "").replace("\u200f", "").strip()
        raw_body = person_chat[colon + 2 :]
        is_lrm_prefixed = raw_body.startswith("\u200e")
        raw_message = raw_body.replace("\u200e", "").replace("\u200f", "").strip()
        person = raw_person
    else:
        person = np.nan
        is_lrm_prefixed = person_chat.startswith("\u200e")
        raw_message = person_chat.replace("\u200e", "").replace("\u200f", "").strip()

    # Catch Android system notices whose group name itself contains ": " (e.g. You created group "Trip: LA")
    is_sys = is_system_message(raw_message, is_lrm_prefixed=is_lrm_prefixed)
    if not is_sys and colon != -1 and phone == "ANDROID":
        if _SYSTEM_EVENT_RE.match(person_chat.replace("\u200e", "").replace("\u200f", "").strip()):
            is_sys = True
    if not is_sys and colon == -1 and _LRM_ACTION_SYSTEM_RE.search(raw_message):
        is_sys = True

    if is_sys:
        return [time, np.nan, np.nan, raw_message, True]

    message = np.nan if is_filtered_message(raw_message) else raw_message
    return [time, person, message, raw_message, False]

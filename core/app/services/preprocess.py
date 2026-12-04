import numpy as np
import emoji

_OMITTED_EXACT = frozenset(
    {
        "<Media omitted>",
        "This message was deleted",
        "You deleted this message",
    }
)
_OMITTED_SUBSTRINGS = (
    "image omitted",
    "video omitted",
    "audio omitted",
    "file omitted",
    "sticker omitted",
    "gif omitted",
    "voice omitted",
    "contact omitted",
    "location omitted",
    "document omitted",
    "<MEDIA>",
)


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


def is_filtered_message(s: str) -> bool:
    if s in _OMITTED_EXACT:
        return True
    if "omitted" in s or "<MEDIA>" in s:
        for sub in _OMITTED_SUBSTRINGS:
            if sub in s:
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
    if phone == "IOS":
        sep = s.find("] ")
        time = s[1:sep].lower()
        person_chat = s[sep + 2 :]
    else:
        sep = s.find(" - ")
        time = s[:sep].lower()
        person_chat = s[sep + 3 :]

    if "<This message was edited>" in person_chat:
        person_chat = person_chat.replace("<This message was edited>", "")

    colon = person_chat.find(": ")
    if colon != -1:
        person = person_chat[:colon]
        raw_message = person_chat[colon + 2 :]
    else:
        person = np.nan
        raw_message = person_chat

    message = np.nan if is_filtered_message(raw_message) else raw_message
    return [time, person, message, raw_message]

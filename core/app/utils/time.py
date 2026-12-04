# Parse strings in different country datetime formats into datetime objects

import datetime
import re

_WS_RE = re.compile(r"\s+")
_DATETIME_RE = re.compile(
    r"(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{2,4})[ ,]*(\d{1,2})[:\.](\d{1,2})[:\.]?(\d{1,2})?[ ]?([ap]m)?"
)
_DATE_PAIR_RE = re.compile(r"(\d{1,2})[\/\.-](\d{1,2})[\/\.-]")
_CURRENT_YEAR_2D = datetime.datetime.now().year % 100


def parse_datetime(
    s: str,
    dayfirst: bool = True,
) -> datetime.datetime:
    match = _DATETIME_RE.match(s)
    if match is None:
        s_norm = _WS_RE.sub(" ", s)
        match = _DATETIME_RE.match(s_norm)
        if match is None:
            return None

    first = int(match.group(1))
    second = int(match.group(2))
    year = int(match.group(3))
    hour = int(match.group(4))
    minute = int(match.group(5))
    sec_str = match.group(6)
    second_val = int(sec_str) if sec_str else 0
    ampm = match.group(7)

    if year < 100:
        if year <= _CURRENT_YEAR_2D:
            year += 2000
        else:
            year += 1900

    if ampm:
        if ampm == "pm" and hour < 12:
            hour += 12
        elif ampm == "am" and hour == 12:
            hour = 0

    try:
        if dayfirst:
            return datetime.datetime(year, second, first, hour, minute, second_val)
        return datetime.datetime(year, first, second, hour, minute, second_val)
    except ValueError:
        return None


def check_dayfirst(dates) -> bool:
    """Infer whether date strings are DD/MM (dayfirst=True) or MM/DD (dayfirst=False)."""
    count_dayfirst = 0
    count_monthfirst = 0
    match_pair = _DATE_PAIR_RE.match

    for date in dates:
        m = match_pair(date)
        if m is None:
            continue
        first = int(m.group(1))
        second = int(m.group(2))
        if first > 12 and second <= 12:
            count_dayfirst += 1
            if count_dayfirst - count_monthfirst >= 25:
                return True
        elif second > 12 and first <= 12:
            count_monthfirst += 1
            if count_monthfirst - count_dayfirst >= 25:
                return False

    return count_dayfirst >= count_monthfirst


def convert_long_to_date(long_date: int) -> datetime.date:
    dt = datetime.datetime.fromtimestamp(long_date / 1000)
    return datetime.date(dt.year, dt.month, dt.day)

from collections import Counter
import pickle
import re

with open("./assets/stopwords/stop_words.pkl", "rb") as f:
    stopwords = {str(w).lower() for w in pickle.load(f)}

with open("./assets/stopwords/more_stopwords.wordlist", "r") as f:
    stopwords.update(line.strip().lower() for line in f if line.strip())

_URL_RE = re.compile(r"http\S+")
_WORD_RE = re.compile(r"[a-zA-Z0-9']{2,}")


def extract_top_words(df, limit: int = 44):
    """Return top N cleaned, non-stopword tokens with counts for editorial word cloud rendering."""
    if df is None or df.empty:
        return []

    counts = Counter()
    stop = stopwords
    url_sub = _URL_RE.sub
    find_words = _WORD_RE.findall

    for val in df["message"]:
        if not isinstance(val, str):
            val = str(val)
        if not val:
            continue
        if "http" in val:
            val = url_sub("", val)
        for raw_tok in find_words(val.lower()):
            tok = raw_tok.strip("'")
            if len(tok) >= 2 and tok not in stop and not tok.isdigit():
                counts[tok] += 1

    if not counts:
        return []

    return [{"word": word, "count": int(count)} for word, count in counts.most_common(limit)]

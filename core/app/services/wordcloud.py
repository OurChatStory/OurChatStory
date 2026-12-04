import base64
from collections import Counter
import re
import pickle
from wordcloud import WordCloud
import io
from matplotlib.colors import LinearSegmentedColormap

from app.utils.constants import WORDCLOUD_HEIGHT, WORDCLOUD_WIDTH

with open("./assets/stopwords/stop_words.pkl", "rb") as f:
    stopwords = pickle.load(f)

with open("./assets/stopwords/more_stopwords.wordlist", "r") as f:
    more_stopwords = set(f.read().splitlines())
    stopwords.update(more_stopwords)


def words_weight(df):
    chat_words = ""
    for val in df["message"]:
        val = str(val)
        tokens = val.split()
        for i in range(len(tokens)):
            tokens[i] = tokens[i].lower()
        chat_words += " ".join(tokens) + " "
    chat_words = re.sub(r"http\S+", "", chat_words)
    if chat_words.strip() == "":
        return "chat unavailable"
    return chat_words


def extract_top_words(df, limit: int = 44):
    """Return top N cleaned, non-stopword tokens with counts for editorial word cloud rendering."""
    raw = words_weight(df)
    if raw == "chat unavailable":
        return []
    tokens = re.findall(r"[a-zA-Z0-9']{2,}", raw.lower())
    filtered = [
        t.strip("'")
        for t in tokens
        if len(t.strip("'")) >= 2
        and t.strip("'") not in stopwords
        and not t.strip("'").isdigit()
    ]
    counts = Counter(filtered).most_common(limit)
    return [{"word": word, "count": int(count)} for word, count in counts]


def word_cloud(df):
    chat_words = words_weight(df)
    # Refined understated monochrome-silver + cool periwinkle & mint accent palette
    editorial_cmap = LinearSegmentedColormap.from_list(
        "wordcloud_editorial",
        [
            "#64748b",  # Slate mist
            "#94a3b8",  # Cool silver
            "#b8c4ff",  # Periwinkle glow
            "#e2e8f0",  # Platinum
            "#ffffff",  # Crisp white
            "#2eff8a",  # Subtle mint highlight for peak words
        ],
    )
    wordcloud = WordCloud(
        font_path="assets/fonts/Poppins-Medium.ttf",
        min_word_length=2,
        max_words=45,
        prefer_horizontal=1.0,
        margin=10,
        width=WORDCLOUD_WIDTH * 2,
        height=WORDCLOUD_HEIGHT * 2,
        stopwords=stopwords,
        min_font_size=18,
        background_color=None,
        mode="RGBA",
        colormap=editorial_cmap,
    )
    try:
        wc = wordcloud.generate(chat_words)
    except Exception:
        wc = wordcloud.generate("chat unavailable")

    return wc


def word_cloud_to_base64(df):
    img = word_cloud(df)
    img_bytes = io.BytesIO()
    img.to_image().save(img_bytes, format="PNG")
    img_bytes = img_bytes.getvalue()
    img_base64 = base64.b64encode(img_bytes).decode("utf-8")
    return img_base64

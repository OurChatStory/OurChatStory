import os
from dotenv import load_dotenv
from app.utils.logger import get_logger

load_dotenv()

logger = get_logger("app.constants")

MODE = os.getenv("MODE") or "prod"
YEAR = int(os.getenv("WRAPPED_YEAR") or 2026)
ALLOWED_FILE_TYPES = ["txt", "TXT", "zip", "ZIP"]
REGEX = {
    "IOS": r"^[{1}[0-9]+[\/|\–|\-|\.][0-9]+[\/|\–|\-|\.][0-9]+,?\s[0-9]+[:|.][0-9]+[:|.][0-9]+.*$",
    "ANDROID": r"^[0-9]+/[0-9]+/[0-9]+,?\s[0-9]+[:|.][0-9]+\s.*$",
}
MIN_CHATS_REQUIRED = 75
MIN_MEMBERS_REQUIRED = 2
MAX_EMOJIS = 5
LOG = int(os.getenv("LOG") or 0)

# Browser origins allowed to call this API, comma-separated. Set per
# environment (App Platform env var) so the hosted API can serve preview
# deployments and local dev without a code change.
DEFAULT_CORS_ORIGINS = "http://localhost:3000,https://ourchatstory.co"
CORS_ORIGINS = [
    origin.strip()
    for origin in (os.getenv("CORS_ORIGINS") or DEFAULT_CORS_ORIGINS).split(",")
    if origin.strip()
]

logger.info("OurChatStory %s %s", YEAR, MODE)
logger.info("CORS origins: %s", ", ".join(CORS_ORIGINS))

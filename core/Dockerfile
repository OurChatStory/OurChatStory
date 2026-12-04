# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# Build stage: compile anything that has no wheel, into a self-contained venv.
# ---------------------------------------------------------------------------
FROM python:3.13-slim AS builder

ENV PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

RUN apt-get update \
    && apt-get install -y --no-install-recommends build-essential \
    && rm -rf /var/lib/apt/lists/*

RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

COPY requirements.txt ./
RUN pip install --upgrade pip && pip install -r requirements.txt

# ---------------------------------------------------------------------------
# Runtime stage: no compilers, just the venv + app code.
# ---------------------------------------------------------------------------
FROM python:3.13-slim AS runtime

# libgomp1 is needed by numpy OpenMP kernels if present.
RUN apt-get update \
    && apt-get install -y --no-install-recommends libgomp1 \
    && rm -rf /var/lib/apt/lists/*

ENV PATH="/opt/venv/bin:$PATH" \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PORT=8080 \
    WEB_CONCURRENCY=2

COPY --from=builder /opt/venv /opt/venv

# app/services/wordcloud.py loads ./assets/... with a relative path, so the
# process must run with this directory as its working directory.
WORKDIR /app
COPY app ./app
COPY assets ./assets

RUN useradd --create-home --uid 10001 appuser \
    && chown -R appuser:appuser /app
USER appuser

EXPOSE 8080

# App Platform injects PORT (= http_port in the app spec); the default keeps
# `docker run -p 8080:8080` working locally.
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8080} --workers ${WEB_CONCURRENCY:-2}"]

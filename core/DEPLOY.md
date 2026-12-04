# Deploying the core API to DigitalOcean App Platform

The `core/` FastAPI service is deployed from this monorepo as a single
Dockerfile-based App Platform service. The Next.js app in `web/` is *not*
deployed here — it stays where it is and points at this API.

Files involved:

| File                 | Purpose                                              |
| -------------------- | ---------------------------------------------------- |
| `core/Dockerfile`    | Two-stage build (compiler stage → slim runtime)      |
| `core/.dockerignore` | Keeps `.venv`, `.env`, caches out of the build context |
| `.do/app.yaml`       | App Platform spec (repo root)                        |

`core/Procfile` and `core/runtime.txt` are Heroku leftovers. App Platform
ignores them because `dockerfile_path` is set, so the container command comes
from the Dockerfile's `CMD`.

## 1. One-time prerequisites

1. A DigitalOcean account with billing enabled.
2. `doctl` installed and authenticated:

```bash
brew install doctl
```

```bash
doctl auth init
```

3. DigitalOcean authorized to read `OurChatStory/OurChatStory` on GitHub. Do
   this once at <https://cloud.digitalocean.com/apps/github/install> — the
   first `doctl apps create` fails with a GitHub permission error otherwise.

## 2. Check the spec before creating the app

Open `.do/app.yaml` and confirm:

- **`branch: prod`** — the branch App Platform deploys and auto-redeploys from.
- **`region: blr`** — change if you want the API closer to your users.
  Valid: `ams`, `blr`, `fra`, `lon`, `nyc`, `sfo`, `sgp`, `syd`, `tor`.
- **`YEAR` / `WRAPPED_YEAR`** — the spec ships `2026`; your local `.env` says
  `2025`. Set whatever season you're launching, this drives the whole wrap.
- **`CORS_ORIGINS`** — must contain the exact origin the browser loads the web
  app from, scheme included. A missing entry shows up as a CORS error in the
  browser console, not as a server error.
- **`instance_size_slug`** — see [Sizing](#sizing) below.

## 3. Create the app

```bash
doctl apps create --spec .do/app.yaml
```

Note the app ID it prints. Then watch the first build:

```bash
doctl apps logs <APP_ID> core-api --type build --follow
```

Once deployed, the app answers on a free
`ourchatstory-core-<hash>.ondigitalocean.app` hostname with TLS already set up.
Smoke-test it:

```bash
curl https://<your-app-hostname>.ondigitalocean.app/
```

That should return `{"message":"OurChatStory API is running!"}`. The interactive
docs are at `/docs`, and the real endpoint is `POST /wrap` with a `file` form
field (a WhatsApp `.txt` or `.zip` export).

## 4. Updating

Pushes to `prod` redeploy automatically (`deploy_on_push: true`).

After editing `.do/app.yaml` (env vars, instance size, domains), apply it:

```bash
doctl apps update <APP_ID> --spec .do/app.yaml
```

Useful day-to-day:

```bash
doctl apps logs <APP_ID> core-api --type run --follow
```

```bash
doctl apps list-deployments <APP_ID>
```

You can roll back to any of the ten most recent successful deployments from the
control panel.

## 5. Custom domain

1. Point DNS at the app. If `ourchatstory.co` is on DigitalOcean DNS, uncomment
   the `domains:` block in `.do/app.yaml` (the `zone:` field lets App Platform
   manage the record for you) and run `doctl apps update`.
2. If DNS lives elsewhere (Cloudflare, Namecheap, …), add the domain in the
   control panel under **Settings → Domains**, then create the `CNAME` for
   `api.ourchatstory.co` that it shows you. Keep Cloudflare proxying **off**
   (grey cloud) until the certificate is issued.
3. Certificates are issued and renewed by App Platform; `minimum_tls_version`
   in the spec is the only TLS knob.

## 6. Point the web app at it

In the `web/` deployment's environment:

```
NEXT_PUBLIC_API_URL=https://api.ourchatstory.co
```

Then redeploy the web app — `NEXT_PUBLIC_*` values are inlined at build time,
so a restart alone won't pick up the change. Make sure the web app's own origin
is listed in this API's `CORS_ORIGINS`.

## Sizing

The wrap pipeline loads pandas and numpy, and each uvicorn worker holds its own
copy.

| Slug                     | RAM     | Price/mo | Notes                             |
| ------------------------ | ------- | -------- | --------------------------------- |
| `apps-s-1vcpu-0.5gb`     | 512 MiB | $5       | Tight on very large group exports |
| `apps-s-1vcpu-1gb-fixed` | 1 GiB   | $10      | Fine, but cannot be scaled        |
| `apps-s-1vcpu-1gb`       | 1 GiB   | $12      | **Default in the spec**           |
| `apps-s-1vcpu-2gb`       | 2 GiB   | $25      | Headroom for large group exports  |

`WEB_CONCURRENCY` sets the uvicorn worker count (2 by default). Raising it
raises memory use roughly linearly — raise the instance size with it. If you
see workers being killed in the run logs, that is OOM, not a crash in the app.

## Testing the image locally

Requires Docker, which isn't currently installed on this machine.

```bash
docker build -t ourchatstory-core ./core
```

```bash
docker run --rm -p 8080:8080 --env-file core/.env ourchatstory-core
```

The build context is `core/`, and the container runs with `/app` as its working
directory because `app/services/wordcloud.py` loads `./assets/...` by relative
path.

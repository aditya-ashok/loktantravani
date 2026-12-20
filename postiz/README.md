# Postiz — Self-Hosted Social Poster

Runs the [Postiz](https://github.com/gitroomhq/postiz-app) social scheduler locally
so LoktantraVani can push published articles to Instagram, LinkedIn, and X from
one dashboard.

## Run

```bash
# 1. Start Docker Desktop (macOS): open -a Docker
# 2. From this directory:
docker compose up -d
# 3. Open http://localhost:5000 and create your admin account.
```

Data persists in Docker volumes; safe to stop/start.

```bash
docker compose down       # stop
docker compose up -d      # start
docker compose logs -f    # tail logs
docker compose down -v    # nuke (wipes accounts + connected socials)
```

## Connect socials

Postiz doesn't own the platform relationships — you still need a developer app
on each network to plug into Postiz.

1. **X** — https://developer.x.com → Project → App → keys → paste `X_API_KEY` /
   `X_API_SECRET` into [.env](.env), then `docker compose up -d` to reload.
2. **LinkedIn** — https://linkedin.com/developers/apps → create app → request
   Marketing Developer Platform access (few days).
3. **Instagram** — needs an IG **Business/Creator** account linked to a Facebook
   **Page**. Then in https://developers.facebook.com create an app, add
   Instagram Graph API.

After keys are in [.env](.env), reconnect the account inside Postiz UI
(Settings → Channels).

## Wire into LoktantraVani

Once Postiz is up and channels connected, set these in the site's `.env.local`:

```
POSTIZ_URL=http://localhost:5000
POSTIZ_API_KEY=<from Postiz UI: Settings → Developers>
```

The site's `/api/admin/social-queue/send` route will POST scheduled posts to
Postiz. Until then, use the Social Queue tab in Admin to copy captions manually.

## Notes

- Mac must be on for Postiz to fire scheduled posts. If it sleeps, jobs queue
  and fire when it wakes up.
- Site runs on Vercel; Postiz runs on localhost. The Admin browser talks to
  Postiz directly at `http://localhost:5000` — no tunnel needed for
  review-first mode, since only you use it from this Mac.

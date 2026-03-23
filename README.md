# tg-budget-miniapp

A budget tracker that runs inside Telegram as a Mini App. The bot sends you a button, you tap it, and it opens a small web UI inside Telegram. Expenses stored server-side per user.

## What it does

- Add expenses with an amount, category, and optional note
- See all your expenses in a list, most recent first
- Monthly total at the top
- Delete entries you don't need
- Each user's data is isolated by their Telegram user ID

## Structure

```
bot/       — Telegram bot (sends the web_app button)
frontend/  — HTML/CSS/JS mini app (no framework, runs in Telegram's webview)
server/    — Express API + static file serving, JSON file storage
```

## Setup

Copy `.env.example` to `.env` and fill it in:

- `BOT_TOKEN` — get this from @BotFather
- `MINI_APP_URL` — the public URL where your server is hosted (Telegram requires HTTPS)
- `PORT` — defaults to 3000

Install dependencies in both `bot/` and `server/`:

```bash
cd server && npm install
cd ../bot && npm install
```

Run them in separate terminals:

```bash
# terminal 1
cd server && npm start

# terminal 2
cd bot && npm start
```

The server also serves the frontend statically, so you only need one public URL.

## Deployment notes

Telegram requires the mini app URL to be HTTPS. For local dev you can use something like ngrok to tunnel. For prod, throw it behind nginx or deploy to a VPS. The `data.json` file is created automatically in `server/` when the first expense is added.

No database — just a JSON file. Fine for personal use or a portfolio project. Would need a real DB if this got any actual traffic.

## Dev mode

The app falls back to a `dev_user` ID if you open it in a regular browser (outside Telegram), so you can test the UI without a bot setup. Just run the server and open `localhost:3000`.

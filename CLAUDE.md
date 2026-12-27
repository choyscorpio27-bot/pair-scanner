# FX Pair Scanner: rules for Claude

This repository is public. Never put in it: passwords, keys, unlock codes, emails, buyer names, or how the free limit works.

## What is here
- `index.html`: Joy's own app. Change it only when she asks for that.
- `free/`: the public website. `free/app/index.html` is built from `index.html` with `tools/build-free.py`, so never edit it by hand.
- `ace.js`: what Ace knows. `contacts.js`: buyer replies. `team.json`: the Team tab. `news.json`: the news, updated by a scheduled task every weekday.
- `server/worker.js` and `wrangler.jsonc`: the small server that keeps the signal count, for Cloudflare (one project named `fxpairscanner`, build command `sh tools/host.sh`, deploy command `npx wrangler deploy`). GitHub Pages has no server, so the count stays in the browser there. After the move, send the old address to the new one, and set the date in the privacy page.
- `tools/host-text.mjs`: the privacy words that are true only where the server runs.

## Always
- Pushing to `main` puts it live. Test on phone size first.
- Run `node tools/check-site.mjs`, and `node tools/check-team.mjs` when team.json changed.
- Keep the buy and sell rules as they are, unless Joy says yes to a change.
- Never show clients how the signals are made.
- Never show the 71 of 100 alone. Add that one loss costs about two wins, and the 63 of 100 on older prices.
- Write to Joy in short, very simple English.

- When Joy opens the paid packs, set `open:true` in `SHOP` in `tools/build-free.py`, build again, and change the "not open yet" lines on the website.
- `tools/build-free.py` cuts parts out of `index.html`. After a change there, open the free app and try the buttons too.

## Before a website goes live, or gets a new page, form, price or tracking
Do the 20 checks. Run `node tools/check-live.mjs`, then look at the ones that a computer cannot judge. Say plainly what passed, what was fixed and what needs Joy. Never call it ready while a check is open.

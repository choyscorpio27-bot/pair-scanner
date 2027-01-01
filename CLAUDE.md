# FX Pair Scanner: rules for Claude

This repository is public. Never put in it: passwords, keys, unlock codes, personal emails, buyer names, or how the free limit works.
The only email allowed is the business one, fxpairscanner.help@gmail.com (Joy, December 28, 2026). Never write her own email in a file, a commit message or a commit author. `tools/check-site.mjs` stops any other address.

## What is here
- `index.html`: Joy's own app. Change it only when she asks for that.
- `free/`: the public website. `free/app/index.html` is built from `index.html` with `tools/build-free.py`, so never edit it by hand.
- `ace.js`: what Ace knows. `contacts.js`: buyer replies. `team.json`: the Team tab. `news.json`: the news, updated by a scheduled task every weekday.
- `server/worker.js` and `wrangler.jsonc`: the small server that keeps the signal count. `/api/health` shows if its storage works.
- Official logo (Joy chose it on December 28, 2026): `free/icons/logo.svg`, half green bull and half red bear on black. Use it wherever the brand shows. Do not redraw or recolor it.

## Where it runs
- Joy's own app: GitHub Pages, https://choyscorpio27-bot.github.io/pair-scanner/ (a phone that is not hers goes to the public app)
- The public website and free app: Cloudflare, https://fxpairscanner.fxpairscanner-help.workers.dev/ (project `fxpairscanner`, build command `sh tools/host.sh`, deploy command `npx wrangler deploy`). It updates by itself after each push to `main`.
- `free/how-it-works.mp4` is the website video. `server/worker.js` sends it in parts so iPhones can play it, and `free/sw.js` must skip it.
- Its sources are in `tools/video/`. `voice.py` makes the voice (Kokoro, a free computer voice, Apache 2.0) and the times. `mk3.py` makes `film3.html` (the app video) and `short3.html?v=1|2|3` (test videos) from `film2.html` and `short.html`. `film3.py` draws them and `snd3.py` adds our own music. They also need `logo.js` and `free/fonts` (as `f`) beside them. When the app changes, take new pictures with `cap.py`.
- The logo at the top of the website and both apps opens smoothly (`logo.js`). Joy wants it only in the logo: no big scene, no 3D, no pulling. `tools/build-free.py` copies it to the clients' app and to `free/logo.js`.
- Cloudflare sends `terms.html` to `/terms`. `free/sw.js` must rebuild such answers, or the page fails on a second visit. Test live pages twice.
- The old public address on GitHub (`/free/`) only sends people to the new one. If the address changes, change it in `index.html`, `free/*.html`, `NEW` in `tools/build-free.py`, `team.json` and here.

## Always
- Pushing to `main` puts both places live. Test on phone size first.
- Run `node tools/check-site.mjs`, and `node tools/check-team.mjs` when team.json changed.
- Keep the buy and sell rules as they are, unless Joy says yes to a change.
- Never show clients how the signals are made.
- Since January 1, 2027 all 8 pairs and gold can give a strong Swing signal (Joy's choice). `PREC` in `index.html` holds each pair's own past result. Show it before a signal is opened, so people can choose.
- The numbers for all 8 pairs: 70 of 100 won from 2016 to 2026, about $2 ahead for every 100 trades at $2.50, so "about even". About 14 strong signals a month. The old 71 of 100 and $5 were for the first 4 pairs only (USD/JPY, USD/CAD, EUR/JPY, GBP/JPY), and the 63 of 100 from 2005 to 2012 too.
- Never show the 70 of 100 alone. Add that one loss costs about two wins, and the 63 of 100 on older prices.
- Public words sound confident. Say each risk once, clearly, where it matters: the results, "Will I make money?", the signal's loss amount, the footer and the terms. Do not repeat demo, practice or warnings everywhere, and never hide the weaker results.
- Write to Joy in short, very simple English.

- Payment (December 28, 2026): PayPal is the main way, Wise only if a buyer asks. Joy emails the link and QR code herself. The payment links stay out of this repository until she opens the packs. `free/thanks.html` is where PayPal sends a buyer after paying.
- When Joy opens the paid packs, set `open:true` in `SHOP` in `tools/build-free.py`, build again, and change the "not open yet" lines on the website.
- `tools/build-free.py` cuts parts out of `index.html`. After a change there, open the free app and try the buttons too.

## What is free and what is paid (Joy decided on December 29, 2026)
- Free: 5 strong Swing signals in total, plus 1 Scalper and 1 Day signal every day. People who came before December 30 keep their 10.
- Always say it the same way: "5 strong Swing signals to start, plus 2 more every day (1 Scalper and 1 Day)". The 5 are a total, not a daily number.
- Any pack also opens every Scalper and Day signal until the pack ends. Never sell Scalper or Day alone: Scalper lost a little in our tests and Day came out about even. The card shows that result before the tap.
- First pack of 30 or 100: 5 more ("Buy 30, get 5 more on us."). PayPal buyers get it by themselves. For a code made by hand, use 35 or 105.
- Testers who send answers get 5 more, one time, when Joy says yes on Cora's desk. A code of 5 works too.
- Do not say "subscribe". Packs are paid once.

## Extras in the clients' app and on the website (January 1, 2027)
- `tools/free-more.js` goes into the clients' app only: "See a real signal first" (4 steps with the real GBP/JPY signal of September 7, 2026, no key needed, also at `/app/#try`), "Next big news" (from `news.json`), and "Remind me to check" (Google Calendar or a calendar file, nothing is sent to us).
- `free/size.html`: the trade size calculator. It counts in dollars, 100,000 units for a lot and 100 ounces for gold, and rounds down. It is useful without the app, so it is good for helping people in groups.
- `free/screens/`: 3 real app screens for "How it works". Take new ones when the app changes. Use real prices, and keep the Scorecard screen honest.

## Cora's desk (Joy asked for it on December 28, 2026)
- `server/worker.js`: PayPal tells `/api/paypal` about a payment (IPN). It counts only after PayPal answers VERIFIED, and only for the business account. A $5, $12 or $29 payment with a known App ID unlocks the signals by itself.
- `/api/desk` is only for Joy's app (`desk.js`, Contacts tab) and her Gmail script (`cora/gmail-script.txt`, runs in the business Gmail). `OWNER` is the public fingerprint of her key ("connection number"). Never ask her for the key or for the script with the key.
- `server/cora.js`: fixed rules and fixed words. Cora answers only simple questions alone. She signs as "Cora, Digital Assistant". Never let her claim or hint that she is a person. Refunds, disputes, complaints, money questions and anything unclear wait for Joy's yes. Meanwhile the buyer gets one quick note a day that the message arrived (`ack`), and it promises nothing.
- When Joy opens the packs: `OPEN = true` and the 3 links in `server/cora.js`, and QR pictures `free/qr-10.png`, `qr-30.png`, `qr-100.png`.
- Run `node tools/check-cora.mjs` after a change. The Gmail script has a version (`v: 2`); when it changes, raise it here, in the script and in `desk.js`, and Joy must paste it again. Telegram stays manual, because it is her own account.

## Kai, the social media manager (Joy asked for him on December 29, 2026)
- Luna writes, Kai posts, Rex checks the claims. The Buffer connector cannot read comments, so Joy pastes a comment and Kai writes the reply. Joy does not want to post herself. She opens the accounts and types every password.
- Kai posts through Buffer (free plan, 3 pages, 10 waiting posts each), with the Buffer connector in Claude. The files for it are in `free/post/`. YouTube through Buffer takes only upright videos up to 3 minutes.
- One main app video, then about 2 test videos a week. Not every day.
- Facebook Page and YouTube: the app may be shown. YouTube keeps the link in the channel profile. No paid ads or boosts, no Filipino trading groups, no result posts without the weaker numbers.
- No web link in a post: `workers.dev` addresses are also used by scammers, and a new Page with links looks like spam. The link is on the Page and on the channel. Do not write "free signals" in public posts. Say "free to start, testers welcome".
- Videos for YouTube and Facebook: draw them with `?safe=1`, so no word sits under the buttons (bottom 400 and right 160 of 1080x1920).
- `free/test.html` is the page for testers. Their mail starts with "Tester answers", and Cora leaves it for Joy.
- TikTok: test results only and no app link, because its rules since September 2026 are strict about risky money products.
- Never post before Joy can see the words, unless she said yes to exactly those posts.

## Safety (December 28, 2026)
- `tools/headers.mjs` writes `free/_headers`: only our own scripts may run. Run it after every change in `free/`. No `onclick="..."` inside tags, and no scripts from other websites.
- `tools/host.sh` runs the checks on Cloudflare first. If one fails, the old website stays online.
- `tools/watch.mjs` looks at the live website every day (`.github/workflows/watch.yml`). A problem opens an issue named "The website needs a fix", and GitHub emails Joy.
- `server/worker.js`: an App ID is not a secret. A record opens only with the same price key, or with the secret number of that app. Each place gets at most 60 tries a minute.
- In `index.html`: ask for prices with `prices()` (it has a time limit), read saved trades with `saved()` (it keeps damaged data aside), show errors with `plain()`, and save with `LS.set` (it says false when it could not save).
- Never delete saved trades of a user in an update.
- Pause switch (January 1, 2027): `free/status.json`. `{"pause":true,"message":""}` stops every new signal in the clients' app and shows a yellow message. Open apps see it within about 5 minutes. Nobody loses a free or paid signal. An empty message uses the standard words. `"pause":false` with a message only shows the message. Use it at once when signals or prices look wrong, tell Joy, and set it back to false only after the fix is tested. It does not touch Joy's own app. The daily check emails Joy while it is on.
- The full backup plan is Joy's document "FX Pair Scanner: backup plan".

## Before a website goes live, or gets a new page, form, price or tracking
Do the 20 checks. Run `node tools/check-live.mjs`, then look at the ones that a computer cannot judge. Say plainly what passed, what was fixed and what needs Joy. Never call it ready while a check is open.

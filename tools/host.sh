#!/bin/sh
# Prepares the public website and free app for Cloudflare. Joy's own app is never copied.
# Cloudflare settings: build command "sh tools/host.sh", deploy command "npx wrangler deploy", variable SITE_URL = the new address
set -e
cp news.json free/news.json
node tools/host-text.mjs write
if [ -n "$SITE_URL" ]; then sed -i "s#https://choyscorpio27-bot.github.io/pair-scanner/free/#${SITE_URL%/}/#g" free/index.html; fi
ls free

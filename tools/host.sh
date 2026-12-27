#!/bin/sh
# Runs on Cloudflare before each update: the free app needs the news file next to it. Joy's own app is never copied.
# Cloudflare settings: build command "sh tools/host.sh", deploy command "npx wrangler deploy"
# If a check fails, the update stops here and the old, working website stays online.
set -e
node tools/check-site.mjs
node tools/check-cora.mjs
node tools/headers.mjs
cp news.json free/news.json
ls free

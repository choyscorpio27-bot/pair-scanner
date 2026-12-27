#!/bin/sh
# Runs on Cloudflare before each update: the free app needs the news file next to it. Joy's own app is never copied.
# Cloudflare settings: build command "sh tools/host.sh", deploy command "npx wrangler deploy"
set -e
cp news.json free/news.json
ls free

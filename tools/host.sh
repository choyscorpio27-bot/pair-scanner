#!/bin/sh
# Prepares the public website and free app for another host (Cloudflare Pages). Joy's own app is never copied.
# Host settings: build command "sh tools/host.sh", output folder "free", variable SITE_URL = the new address
set -e
cp news.json free/news.json
if [ -n "$SITE_URL" ]; then sed -i "s#https://choyscorpio27-bot.github.io/pair-scanner/free/#${SITE_URL%/}/#g" free/index.html; fi
ls free

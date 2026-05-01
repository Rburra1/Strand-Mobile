#!/usr/bin/env bash
#
# setup.sh - One-time setup: install npm deps, download fonts.
#
# Run once after cloning the repo. Fonts are kept out of git because of
# licensing - we download them at setup time from official Google Fonts CDN.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> installing npm dependencies"
npm install

echo "==> downloading fonts to assets/fonts/"
mkdir -p assets/fonts

download() {
    local url="$1"
    local dest="$2"
    if [[ -f "$dest" ]]; then
        echo "    have $(basename "$dest")"
        return
    fi
    echo "    downloading $(basename "$dest")"
    curl -sSL "$url" -o "$dest"
}

# Instrument Serif
download "https://github.com/google/fonts/raw/main/ofl/instrumentserif/InstrumentSerif-Regular.ttf" \
    "assets/fonts/InstrumentSerif-Regular.ttf"
download "https://github.com/google/fonts/raw/main/ofl/instrumentserif/InstrumentSerif-Italic.ttf" \
    "assets/fonts/InstrumentSerif-Italic.ttf"

# Geist
download "https://github.com/vercel/geist-font/raw/main/packages/next/dist/fonts/geist-sans/Geist-Regular.ttf" \
    "assets/fonts/Geist-Regular.ttf"

# JetBrains Mono
download "https://github.com/JetBrains/JetBrainsMono/raw/master/fonts/ttf/JetBrainsMono-Regular.ttf" \
    "assets/fonts/JetBrainsMono-Regular.ttf"

echo
echo "==> done. start the app with:"
echo "    npm start"
echo
echo "    then press 'i' for iOS simulator or 'a' for Android,"
echo "    or scan the QR code with the Expo Go app on your phone."

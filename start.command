#!/bin/bash
# Installs what Desk Pet needs and starts it. The Mac version of start.bat.
cd "$(dirname "$0")" || exit 1
export PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed."
  echo "Install the LTS version from https://nodejs.org and run this again."
  exit 1
fi
if [ ! -f node_modules/electron/package.json ]; then
  echo "First run: downloading what Desk Pet needs. This takes a minute or two..."
  if ! npm install; then
    echo "Something went wrong while installing."
    exit 1
  fi
fi
echo "Starting Desk Pet. Look at the top-right corner of your screen."
echo "Keep this window open: closing it also closes your pet."
if ! npm start; then
  echo "Desk Pet could not start. The message above may say why."
  exit 1
fi

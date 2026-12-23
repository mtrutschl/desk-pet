#!/bin/bash
# Builds "Desk Pet.app" on this Mac and puts it in the Applications folder, so
# Spotlight can find it. Run it again after downloading a newer version.
cd "$(dirname "$0")" || exit 1
export PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"

failed() {
  echo "Something went wrong. The message above may say why."
  exit 1
}

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed."
  echo "Install the LTS version from https://nodejs.org and run this again."
  exit 1
fi

apps="/Applications"
if [ ! -w "$apps" ]; then
  apps="$HOME/Applications"
  mkdir -p "$apps" || failed
fi
target="$apps/Desk Pet.app"

if [ -e "$target" ]; then
  # Only ever replace our own app, and never while it is running.
  id="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$target/Contents/Info.plist" 2>/dev/null)"
  if [ "$id" != "com.deskpet.app" ]; then
    echo "There is already a different app called \"Desk Pet\" in $apps. Move or rename it, then run this again."
    exit 1
  fi
  if pgrep -f "$target/Contents/MacOS/" >/dev/null; then
    echo "Desk Pet is running. Right-click your pet, choose Quit Desk Pet, then run this again."
    exit 1
  fi
fi

if [ ! -f node_modules/electron/package.json ]; then
  echo "First run: downloading what Desk Pet needs. This takes a minute or two..."
  npm install || failed
fi

echo "Building Desk Pet. This takes a minute or two..."
npm run app:mac || failed

built=""
for candidate in dist/mac*/"Desk Pet.app"; do
  if [ -d "$candidate" ] && { [ -z "$built" ] || [ "$candidate" -nt "$built" ]; }; then built="$candidate"; fi
done
[ -n "$built" ] || failed

if [ -e "$target" ]; then rm -rf "$target" || failed; fi
ditto "$built" "$target" || failed
rm -rf "$built" # so Spotlight does not list the app twice

echo "Done! Press Command+Space, type \"Desk Pet\", and press Return."
echo "You can close this window."

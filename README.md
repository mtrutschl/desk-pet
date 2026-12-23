# Desk Pet

A cute, customizable pet that lives in the top-right corner of your Windows screen. Click it and a chat bubble pops out so you can talk to it. The chat is powered by Claude.

![The cat pet](assets/icon.png)

## What it does

- **Lives in the corner.** A small pet sits on top of your other windows in the top-right of the screen. Drag it anywhere and it remembers the spot.
- **Built-in chat.** Click the pet to open a chat bubble. Press `Esc` or click the pet again to close it.
- **Four pets.** Cat, dog, bunny and ghost. Switch any time.
- **Customizable.**
  - Colors and accessories: bow, top hat, glasses, flower, crown
  - Name and personality: sweet, sassy, calm or playful, plus your own notes
  - Size (small, medium, large) and position
  - Five chat bubble themes, including a dark one
- **Little animations.** Breathing, blinking, tail wags, a hop when clicked, and a sway while it thinks.
- **Tray icon and right-click menu** for quick switching and quitting.

## Quick start

You need:

- **Windows 10 or 11.** Mac and Linux are not supported yet.
- **[Node.js](https://nodejs.org) 22.12 or newer.** The current LTS version is fine.
- **A Claude API key** if you want to chat (see [below](#getting-an-api-key)). The pet works without one, it just can't talk.

First, get the code: on this repository's GitHub page, click the green **Code** button, choose **Download ZIP**, and unzip it. Or clone it with Git.

**Easy way:** open the folder and double-click `start.bat`. The first run downloads what it needs, which takes a minute or two.

**Terminal way:** in the project folder, run

```
npm install
npm start
```

Your pet appears in the top-right corner. Right-click it and choose **Settings** to customize it.

### Open it from Windows search

Double-click `add-to-start-menu.bat` once. After that, press the Windows key, type "Desk Pet", and press Enter. No terminal window opens.

If you move the project folder, run the script again. To undo it, right-click Desk Pet in the Start menu, choose **Open file location**, and delete the shortcut.

### Keep it on the taskbar

Turn on **Show Desk Pet on the taskbar** in Settings (or in the right-click menu). To keep the icon there after you quit, right-click it on the taskbar and choose **Pin to taskbar**. Windows does not let apps pin themselves, so that last step is yours. When running from source, the label on hover may say "Electron"; the installed app says "Desk Pet".

## Getting an API key

The chat needs a Claude API key. The API is paid per use and is billed separately from a Claude subscription, so a Claude plan on its own does not include it.

1. Go to the [Claude Console](https://platform.claude.com) and sign in or create an account.
2. Add some credit under billing.
3. Open the [API keys page](https://platform.claude.com/settings/keys), click **Create key**, name it, and copy the key. It starts with `sk-ant-` and is only shown once.
4. In Desk Pet, open **Settings**, paste the key under **Claude**, and press **Save**.

Full instructions are in the [official guide](https://platform.claude.com/docs/en/get-api-key).

The default model is Claude Haiku 5.5, the fastest and cheapest option. You can pick a bigger model in Settings.

## Privacy

- Your API key is stored only on your computer, encrypted with Windows' built-in protection. It is never shown again in the app and is sent only to Anthropic's API.
- Conversations are kept in memory and disappear when you close the app or press the trash button.
- The app only contacts `api.anthropic.com`, to send your chat messages. Separately, Electron (the framework it is built on) may download a spell-check dictionary from Google's servers.

## Build an installer

```
npm run dist
```

This creates a Windows installer in the `dist` folder. The installer is not code-signed, so Windows shows a "Windows protected your PC" warning the first time; choose **More info**, then **Run anyway**. The "start when I sign in" setting works in the installed app.

## Project layout

```
main.js              windows, tray, settings storage, Claude API calls
preload.js           the safe bridge between the windows and main.js
start.bat            installs what is needed and starts the pet
add-to-start-menu.bat  adds Desk Pet to Windows search
scripts/start-menu.js  creates the shortcut for add-to-start-menu.bat
renderer/
  pets.js            draws the pets and accessories (add new ones here)
  pets.css           pet animations
  themes.css         chat bubble themes (add new ones here)
  pet.html / pet.js          the pet window
  chat.html / chat.js        the chat bubble
  settings.html / settings.js  the settings window
assets/              app icon
```

## Ideas for later

- More pets and accessories
- Replies that appear word by word
- Reminders and timers
- A keyboard shortcut to open the chat
- A Mac version

## License

MIT. See [LICENSE](LICENSE).

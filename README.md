<p align="center">
  <img src="docs/banner.svg" alt="Desk Pet: a tiny friend for your Windows desktop. A cat, dog, bunny and ghost sit in a row." width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-ff6f91?style=flat-square" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-5a3d86?style=flat-square" alt="Windows 10 and 11">
  <img src="https://img.shields.io/badge/built%20with-Electron-8b6fe0?style=flat-square" alt="Built with Electron">
  <img src="https://img.shields.io/badge/powered%20by-Claude-f08a4b?style=flat-square" alt="Powered by Claude">
</p>

<p align="center">
  <b>A little pet that lives in the corner of your screen, and talks back.</b><br>
  It breathes, blinks and wags its tail while you work. Click it, and it opens a chat powered by Claude.
</p>

<p align="center">
  <a href="#how-to-install">How to install</a> ·
  <a href="#make-it-yours">Make it yours</a> ·
  <a href="#getting-an-api-key">API key</a> ·
  <a href="#privacy">Privacy</a> ·
  <a href="#contributing">Contributing</a>
</p>

<p align="center">
  <img src="docs/chats.png" alt="Two chats side by side: Mochi the cat in the pink theme and Boo the ghost in the dark theme" width="630">
</p>
<p align="center"><sub>Every pet has its own look and personality. Example conversations.</sub></p>

## Why you'll like it

- 🐾 **Always nearby.** Your pet floats above your other windows. Drag it anywhere and it remembers the spot.
- 💬 **Actually helpful.** Ask a question, get unstuck, or just say hi, without opening a browser tab.
- 🎨 **Properly yours.** Choose its look, name, personality and chat theme.
- ✨ **Full of life.** It hops when you click it and sways while it thinks.
- 🔒 **Private by design.** No account with us, no analytics, and no saved chat history.

## How to install

Desk Pet runs on **Windows 10 and 11**. You don't need to know how to code.

1. **Install Node.js.** Download the LTS version from [nodejs.org](https://nodejs.org), run the installer, and keep the default options. Already have it? You need version 22.12 or newer.
2. **Download Desk Pet.** Click the green **Code** button at the top of this page, then **Download ZIP**.
3. **Unzip it.** Right-click the downloaded file and choose **Extract All**. Don't skip this: it won't run from inside the ZIP.
4. **Start it.** Open the extracted folder and double-click `start.bat`. If Windows shows a warning, choose **More info**, then **Run anyway**. The first run takes a minute or two while it downloads what it needs.
5. **Say hi.** Your pet appears in the top-right corner of your screen.

Next time, just double-click `start.bat` again, or [add it to Windows search](#keep-it-close).

To chat, your pet needs a [Claude API key](#getting-an-api-key). Without one it still keeps you company; it just can't talk.

<details>
<summary><b>Prefer the terminal?</b></summary>

```
git clone https://github.com/mtrutschl/desk-pet.git
cd desk-pet
npm install
npm start
```

</details>

### Keep it close

| I want to... | Do this |
| --- | --- |
| **Open it from Windows search** | Double-click `add-to-start-menu.bat` once, then search for "Desk Pet". Run it again if you move the folder. |
| **See it on the taskbar** | Turn on **Show Desk Pet on the taskbar** in Settings. To keep the icon after you quit, right-click it and choose **Pin to taskbar**. |
| **Start it with Windows** | [Build the installer](#build-an-installer), install the app, then turn on **Start Desk Pet when I sign in to Windows** in Settings. |

<details>
<summary><b>Small print</b></summary>

- To remove Desk Pet from search, right-click it in the Start menu, choose **Open file location**, and delete the shortcut.
- Windows does not let apps pin themselves to the taskbar, so that last click is yours.
- When running from this folder, the taskbar label may say "Electron" on hover. The installed app says "Desk Pet".

</details>

## Make it yours

<img src="docs/settings.png" alt="The settings window, with choices for pet, color and accessory" width="270" align="right">

- **Pets:** cat, dog, bunny, ghost
- **Look:** any color, three sizes, and a bow, top hat, glasses, flower or crown
- **Personality:** sweet, sassy, calm or playful, plus a name and your own notes
- **Chat themes:** strawberry, mint, lavender, peach, midnight

Right-click your pet and choose **Settings**. Changes show up straight away.

<br clear="right">

## Getting an API key

The chat uses the Claude API, which is **paid per use and billed separately from a Claude subscription**. A Claude plan on its own does not include it.

1. Sign in to the [Claude Console](https://platform.claude.com), or create an account.
2. Add some credit under billing.
3. On the [API keys page](https://platform.claude.com/settings/keys), click **Create key** and copy it. It starts with `sk-ant-` and is only shown once.
4. In Desk Pet, open **Settings**, paste it under **Claude**, and press **Save**.

Desk Pet uses Claude Haiku 5.5 by default, the fastest and cheapest of the three models it offers. You can switch to Sonnet or Opus in Settings. Need more help? See the [official guide](https://platform.claude.com/docs/en/get-api-key).

## Privacy

- **Your key stays on your computer**, encrypted with Windows' built-in protection. It is only ever sent to Anthropic's API.
- **Chats are not saved by the app.** They disappear when you quit or press the trash button.
- **Your messages go to `api.anthropic.com`** and nowhere else. Separately, Electron, the framework Desk Pet is built on, may download a spell-check dictionary from Google's servers.

## Build an installer

```
npm install
npm run dist
```

You'll find the Windows installer in the `dist` folder. It is not code-signed, so Windows shows a "Windows protected your PC" warning the first time. Choose **More info**, then **Run anyway**.

## Contributing

Ideas, bug reports and pull requests are welcome. Drawing a new pet is a fun place to start: each one is a short function made of simple shapes in [`renderer/pets.js`](renderer/pets.js).

**Ideas for later**

- [ ] More pets and accessories
- [ ] Replies that appear word by word
- [ ] Reminders and timers
- [ ] A keyboard shortcut to open the chat
- [ ] A Mac version

<details>
<summary><b>Project layout</b></summary>

```
main.js                  windows, tray, settings storage, Claude API calls
preload.js               the safe bridge between the windows and main.js
start.bat                installs what is needed and starts the pet
add-to-start-menu.bat    adds Desk Pet to Windows search
scripts/start-menu.js    creates the shortcut for add-to-start-menu.bat
renderer/
  pets.js                draws the pets and accessories
  pets.css               pet animations
  themes.css             chat bubble themes
  pet.html, pet.js       the pet window
  chat.html, chat.js     the chat bubble
  settings.html, settings.js   the settings window
assets/                  app icon
docs/                    images for this page
```

</details>

## License

[MIT](LICENSE). Free to use, change and share.

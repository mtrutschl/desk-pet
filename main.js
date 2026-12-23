// Desk Pet - main process
// Creates the pet window (top-right corner), the chat bubble, the settings
// window and the tray icon, stores settings, and talks to the Claude API.

const { app, BrowserWindow, ipcMain, screen, Menu, Tray, nativeImage, safeStorage, net, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const SIZES = { small: 110, medium: 150, large: 200 };
const CHAT = { width: 350, height: 470 };
const MARGIN = 16;

// Windows uses this id to match the running app to its shortcuts and taskbar pin.
// It must match build.appId in package.json and the id in scripts/start-menu.js.
const APP_ID = app.isPackaged ? 'com.deskpet.app' : 'com.deskpet.app.source';

const PETS = ['cat', 'dog', 'bunny', 'ghost'];
const ACCESSORIES = ['none', 'bow', 'hat', 'glasses', 'flower', 'crown'];
const PERSONALITIES = {
  sweet: 'You are sweet, warm and encouraging. You cheer the user on and use the occasional cute expression.',
  sassy: 'You are playful and a little sassy. You tease gently and have a quick sense of humor, but you are never mean.',
  calm: 'You are calm, gentle and thoughtful. You speak simply and help the user slow down and think clearly.',
  playful: 'You are bouncy, curious and enthusiastic. You get excited about ideas and love a good pun.'
};
const THEMES = ['strawberry', 'mint', 'lavender', 'peach', 'midnight'];
const MODELS = ['claude-haiku-5-5', 'claude-sonnet-5-6', 'claude-opus-5-6'];

const DEFAULTS = {
  pet: 'cat',
  color: '#ffd6a5',
  accessory: 'bow',
  name: 'Mochi',
  personality: 'sweet',
  customNote: '',
  size: 'medium',
  position: null, // null = top-right corner
  theme: 'strawberry',
  model: MODELS[0],
  showInTaskbar: false,
  openAtLogin: false
};

let config = { ...DEFAULTS };
let petWin = null;
let chatWin = null;
let settingsWin = null;
let tray = null;
let dragOffset = null;

// ---------- settings ----------

const configPath = () => path.join(app.getPath('userData'), 'config.json');

function loadConfig() {
  try {
    const saved = JSON.parse(fs.readFileSync(configPath(), 'utf8'));
    config = { ...DEFAULTS, ...saved };
  } catch {
    config = { ...DEFAULTS };
  }
}

function saveConfig() {
  try {
    fs.mkdirSync(path.dirname(configPath()), { recursive: true });
    fs.writeFileSync(configPath(), JSON.stringify(config, null, 2));
  } catch (err) {
    console.error('Could not save settings:', err.message);
  }
}

// What the windows are allowed to see: everything except the API key itself.
function publicConfig() {
  const { apiKeyEnc, apiKeyPlain, ...rest } = config;
  return { ...rest, hasKey: Boolean(getApiKey()), keyFromEnv: !apiKeyEnc && !apiKeyPlain && Boolean(process.env.ANTHROPIC_API_KEY) };
}

function sanitize(patch) {
  const out = {};
  if (PETS.includes(patch.pet)) out.pet = patch.pet;
  if (typeof patch.color === 'string' && /^#[0-9a-f]{6}$/i.test(patch.color)) out.color = patch.color;
  if (ACCESSORIES.includes(patch.accessory)) out.accessory = patch.accessory;
  if (typeof patch.name === 'string') out.name = patch.name.trim().slice(0, 24) || DEFAULTS.name;
  if (patch.personality in PERSONALITIES) out.personality = patch.personality;
  if (typeof patch.customNote === 'string') out.customNote = patch.customNote.slice(0, 500);
  if (patch.size in SIZES) out.size = patch.size;
  if (THEMES.includes(patch.theme)) out.theme = patch.theme;
  if (MODELS.includes(patch.model)) out.model = patch.model;
  if (typeof patch.showInTaskbar === 'boolean') out.showInTaskbar = patch.showInTaskbar;
  if (typeof patch.openAtLogin === 'boolean') out.openAtLogin = patch.openAtLogin;
  return out;
}

function broadcast(channel, payload) {
  for (const win of [petWin, chatWin, settingsWin]) {
    if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
  }
}

// ---------- API key (encrypted with Windows' built-in protection) ----------

function getApiKey() {
  try {
    if (config.apiKeyEnc && safeStorage.isEncryptionAvailable()) {
      return safeStorage.decryptString(Buffer.from(config.apiKeyEnc, 'base64'));
    }
  } catch {
    /* fall through */
  }
  if (config.apiKeyPlain) return config.apiKeyPlain;
  return process.env.ANTHROPIC_API_KEY || '';
}

function setApiKey(key) {
  delete config.apiKeyEnc;
  delete config.apiKeyPlain;
  if (key) {
    if (safeStorage.isEncryptionAvailable()) {
      config.apiKeyEnc = safeStorage.encryptString(key).toString('base64');
    } else {
      config.apiKeyPlain = key;
    }
  }
  saveConfig();
}

// ---------- window placement ----------

function petBounds() {
  const size = SIZES[config.size] || SIZES.medium;
  const primary = screen.getPrimaryDisplay().workArea;
  let x = primary.x + primary.width - size - MARGIN;
  let y = primary.y + MARGIN;
  const pos = config.position;
  if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) {
    // Keep a saved position on screen, even if a monitor was unplugged.
    const area = screen.getDisplayMatching({ x: pos.x, y: pos.y, width: size, height: size }).workArea;
    x = Math.min(Math.max(pos.x, area.x), area.x + area.width - size);
    y = Math.min(Math.max(pos.y, area.y), area.y + area.height - size);
  }
  return { x: Math.round(x), y: Math.round(y), width: size, height: size };
}

function chatBounds() {
  const pb = petWin.getBounds();
  const area = screen.getDisplayMatching(pb).workArea;
  let x = pb.x + pb.width - CHAT.width;
  x = Math.min(Math.max(x, area.x + 8), area.x + area.width - CHAT.width - 8);
  let y = pb.y + pb.height + 2;
  if (y + CHAT.height > area.y + area.height) y = pb.y - CHAT.height - 2;
  y = Math.max(y, area.y + 8);
  return { x: Math.round(x), y: Math.round(y), width: CHAT.width, height: CHAT.height };
}

// ---------- windows ----------

const webPreferences = () => ({
  preload: path.join(__dirname, 'preload.js'),
  contextIsolation: true,
  nodeIntegration: false
});

// When running from source, tell Windows which icon to use and how to start the app
// from a taskbar pin. Otherwise a pin would open plain Electron. (The hover label
// can still say "Electron", because Windows reads that from electron.exe.)
// The installed app gets all this from its own shortcut.
function setTaskbarDetails(win) {
  if (app.isPackaged) return;
  win.setAppDetails({
    appId: APP_ID,
    appIconPath: path.join(__dirname, 'assets', 'icon.ico'),
    appIconIndex: 0,
    relaunchCommand: `"${process.execPath}" "${__dirname}"`,
    relaunchDisplayName: 'Desk Pet'
  });
}

function createPetWindow() {
  petWin = new BrowserWindow({
    ...petBounds(),
    frame: false,
    transparent: true,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    hasShadow: false,
    skipTaskbar: !config.showInTaskbar,
    alwaysOnTop: true,
    title: 'Desk Pet',
    icon: path.join(__dirname, 'assets', 'icon.ico'),
    webPreferences: webPreferences()
  });
  petWin.setAlwaysOnTop(true, 'screen-saver');
  setTaskbarDetails(petWin);
  petWin.loadFile(path.join(__dirname, 'renderer', 'pet.html'));
  petWin.on('closed', () => {
    petWin = null;
    app.quit();
  });
}

function createChatWindow() {
  chatWin = new BrowserWindow({
    ...chatBounds(),
    show: false,
    frame: false,
    transparent: true,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    hasShadow: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    title: 'Desk Pet Chat',
    webPreferences: webPreferences()
  });
  chatWin.setAlwaysOnTop(true, 'screen-saver');
  chatWin.loadFile(path.join(__dirname, 'renderer', 'chat.html'));
  chatWin.on('closed', () => {
    chatWin = null;
  });
}

function toggleChat(forceOpen) {
  if (!petWin) return;
  if (!chatWin) createChatWindow();
  if (chatWin.isVisible() && !forceOpen) {
    chatWin.hide();
    return;
  }
  chatWin.setBounds(chatBounds());
  chatWin.show();
  chatWin.focus();
  chatWin.webContents.send('chat:opened');
}

function openSettings() {
  if (settingsWin) {
    settingsWin.show();
    settingsWin.focus();
    return;
  }
  settingsWin = new BrowserWindow({
    width: 460,
    height: 720,
    minWidth: 400,
    minHeight: 480,
    title: 'Desk Pet Settings',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: webPreferences()
  });
  setTaskbarDetails(settingsWin);
  settingsWin.setMenuBarVisibility(false);
  settingsWin.loadFile(path.join(__dirname, 'renderer', 'settings.html'));
  settingsWin.on('closed', () => {
    settingsWin = null;
  });
}

function resetPosition() {
  config.position = null;
  saveConfig();
  if (petWin) petWin.setBounds(petBounds());
  if (chatWin && chatWin.isVisible()) chatWin.setBounds(chatBounds());
}

function applyConfig(patch) {
  Object.assign(config, patch);
  saveConfig();
  if ('size' in patch && petWin) {
    // Keep the pet's top-right corner where it is when the size changes.
    const old = petWin.getBounds();
    const size = SIZES[config.size];
    if (config.position) {
      config.position = { x: old.x + old.width - size, y: old.y };
      saveConfig();
    }
    petWin.setBounds(petBounds());
    if (chatWin && chatWin.isVisible()) chatWin.setBounds(chatBounds());
  }
  if ('showInTaskbar' in patch && petWin) petWin.setSkipTaskbar(!config.showInTaskbar);
  if ('openAtLogin' in patch && app.isPackaged) {
    app.setLoginItemSettings({ openAtLogin: config.openAtLogin });
  }
  buildTray();
  broadcast('config:changed', publicConfig());
}

// ---------- menus ----------

function menuTemplate() {
  const title = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  return [
    { label: `Chat with ${config.name}`, click: () => toggleChat(true) },
    { label: 'Settings…', click: openSettings },
    { type: 'separator' },
    {
      label: 'Switch pet',
      submenu: PETS.map((p) => ({
        label: title(p),
        type: 'radio',
        checked: config.pet === p,
        click: () => applyConfig({ pet: p })
      }))
    },
    {
      label: 'Accessory',
      submenu: ACCESSORIES.map((a) => ({
        label: title(a),
        type: 'radio',
        checked: config.accessory === a,
        click: () => applyConfig({ accessory: a })
      }))
    },
    { label: 'Back to top-right corner', click: resetPosition },
    {
      label: 'Show on the taskbar',
      type: 'checkbox',
      checked: config.showInTaskbar,
      click: () => applyConfig({ showInTaskbar: !config.showInTaskbar })
    },
    { type: 'separator' },
    { label: 'Quit Desk Pet', click: () => app.quit() }
  ];
}

function buildTray() {
  try {
    if (!tray) {
      const icon = nativeImage.createFromPath(path.join(__dirname, 'assets', 'icon.png')).resize({ width: 16, height: 16 });
      tray = new Tray(icon);
      tray.on('click', () => toggleChat(true));
    }
    tray.setToolTip(`${config.name} - Desk Pet`);
    tray.setContextMenu(Menu.buildFromTemplate(menuTemplate()));
  } catch (err) {
    console.error('Tray unavailable:', err.message);
  }
}

// ---------- Claude ----------

function systemPrompt() {
  const lines = [
    `You are ${config.name}, a tiny ${config.pet} who lives in the corner of the user's computer screen as their desk pet.`,
    PERSONALITIES[config.personality] || PERSONALITIES.sweet,
    'You talk in a small chat bubble, so keep replies short: usually one to four sentences. Give a longer answer when the user clearly needs one, such as for code or step-by-step help.',
    'Be properly helpful: answer questions accurately, and say so when you are not sure.',
    'You are an AI desk pet powered by Claude, made by Anthropic. If the user asks what you are, tell them honestly.'
  ];
  if (config.customNote.trim()) lines.push(`Extra notes from the user about how you should behave: ${config.customNote.trim()}`);
  return lines.join('\n');
}

async function askClaude(messages) {
  const key = getApiKey();
  if (!key) return { ok: false, code: 'no-key', error: 'No API key yet.' };

  const clean = (Array.isArray(messages) ? messages : [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-40)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 20000) }));
  while (clean.length && clean[0].role !== 'user') clean.shift();
  if (!clean.length) return { ok: false, code: 'empty', error: 'Nothing to send.' };

  try {
    const res = await net.fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: config.model,
        max_tokens: 8000, // also covers Claude's hidden thinking, so keep it well above the reply length
        system: systemPrompt(),
        messages: clean
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail = (data && data.error && data.error.message) || `HTTP ${res.status}`;
      let code = 'api';
      if (res.status === 401) code = 'bad-key';
      else if (res.status === 429) code = 'rate-limit';
      else if (res.status === 404) code = 'model';
      else if (res.status >= 500) code = 'server';
      return { ok: false, code, error: detail };
    }
    const text = (data.content || [])
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('')
      .trim();
    if (!text) return { ok: false, code: 'no-text', error: `stop reason: ${data.stop_reason || 'unknown'}` };
    return { ok: true, text };
  } catch (err) {
    return { ok: false, code: 'network', error: err.message };
  }
}

// ---------- messages from the windows ----------

function registerIpc() {
  ipcMain.handle('config:get', () => publicConfig());
  ipcMain.handle('config:set', (_e, patch) => {
    applyConfig(sanitize(patch || {}));
    return publicConfig();
  });

  ipcMain.handle('key:set', (_e, key) => {
    const trimmed = typeof key === 'string' ? key.trim() : '';
    if (!trimmed) return { ok: false, error: 'Paste your key first.' };
    setApiKey(trimmed);
    broadcast('config:changed', publicConfig());
    return { ok: true };
  });
  ipcMain.handle('key:clear', () => {
    setApiKey('');
    broadcast('config:changed', publicConfig());
    return { ok: true };
  });

  ipcMain.handle('chat:send', async (_e, messages) => {
    if (petWin) petWin.webContents.send('pet:state', 'thinking');
    const result = await askClaude(messages);
    if (petWin) petWin.webContents.send('pet:state', result.ok ? 'happy' : 'idle');
    return result;
  });

  ipcMain.on('chat:toggle', () => toggleChat());
  ipcMain.on('chat:close', () => chatWin && chatWin.hide());
  ipcMain.on('settings:open', openSettings);
  ipcMain.on('position:reset', resetPosition);
  ipcMain.on('pet:menu', () => {
    if (petWin) Menu.buildFromTemplate(menuTemplate()).popup({ window: petWin });
  });

  // Only this one link can be opened from inside the app.
  ipcMain.on('open:keys-page', () => shell.openExternal('https://platform.claude.com/settings/keys'));

  // Dragging the pet around the screen.
  ipcMain.on('drag:start', () => {
    if (!petWin) return;
    const cursor = screen.getCursorScreenPoint();
    const b = petWin.getBounds();
    dragOffset = { x: cursor.x - b.x, y: cursor.y - b.y };
  });
  ipcMain.on('drag:move', () => {
    if (!petWin || !dragOffset) return;
    const cursor = screen.getCursorScreenPoint();
    const size = SIZES[config.size] || SIZES.medium;
    petWin.setBounds({ x: cursor.x - dragOffset.x, y: cursor.y - dragOffset.y, width: size, height: size });
    if (chatWin && chatWin.isVisible()) chatWin.setBounds(chatBounds());
  });
  ipcMain.on('drag:end', () => {
    if (!petWin || !dragOffset) return;
    dragOffset = null;
    const b = petWin.getBounds();
    config.position = { x: b.x, y: b.y };
    saveConfig();
    petWin.setBounds(petBounds());
    if (chatWin && chatWin.isVisible()) chatWin.setBounds(chatBounds());
  });
}

// ---------- start ----------

app.setAppUserModelId(APP_ID);

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => toggleChat(true));

  app.whenReady().then(() => {
    loadConfig();
    registerIpc();
    createPetWindow();
    buildTray();
    screen.on('display-metrics-changed', () => {
      if (petWin) petWin.setBounds(petBounds());
    });
  });

  app.on('window-all-closed', () => app.quit());
}

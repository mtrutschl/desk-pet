// Creates the Start menu shortcut. Run by add-to-start-menu.bat.
// Uses Electron because it can store the app id that ties the shortcut, the
// running pet and a taskbar pin together.
const { app, shell } = require('electron');
const path = require('path');

const root = path.join(__dirname, '..');
const link = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Desk Pet.lnk');

const ok = shell.writeShortcutLink(link, 'create', {
  target: process.execPath,
  args: `"${root}"`,
  cwd: root,
  icon: path.join(root, 'assets', 'icon.ico'),
  iconIndex: 0,
  description: 'Desk Pet',
  appUserModelId: 'com.deskpet.app.source' // same as APP_ID in main.js
});
if (!ok) console.error('Could not create the shortcut:', link);
app.exit(ok ? 0 : 1);

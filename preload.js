// The small, safe bridge between the windows and the main process.
const { contextBridge, ipcRenderer } = require('electron');

const listen = (channel) => (callback) => {
  ipcRenderer.on(channel, (_event, payload) => callback(payload));
};

contextBridge.exposeInMainWorld('deskpet', {
  platform: process.platform,

  getConfig: () => ipcRenderer.invoke('config:get'),
  setConfig: (patch) => ipcRenderer.invoke('config:set', patch),
  onConfig: listen('config:changed'),

  setKey: (key) => ipcRenderer.invoke('key:set', key),
  clearKey: () => ipcRenderer.invoke('key:clear'),
  openKeysPage: () => ipcRenderer.send('open:keys-page'),

  send: (messages) => ipcRenderer.invoke('chat:send', messages),
  toggleChat: () => ipcRenderer.send('chat:toggle'),
  closeChat: () => ipcRenderer.send('chat:close'),
  onChatOpened: listen('chat:opened'),

  openSettings: () => ipcRenderer.send('settings:open'),
  resetPosition: () => ipcRenderer.send('position:reset'),
  showMenu: () => ipcRenderer.send('pet:menu'),
  onPetState: listen('pet:state'),

  dragStart: () => ipcRenderer.send('drag:start'),
  dragMove: () => ipcRenderer.send('drag:move'),
  dragEnd: () => ipcRenderer.send('drag:end')
});

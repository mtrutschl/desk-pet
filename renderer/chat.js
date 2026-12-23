// The chat bubble. The conversation lives in memory only and is cleared
// when the app closes or the trash button is pressed.
const $ = (id) => document.getElementById(id);
const messagesEl = $('messages');
const inputEl = $('input');
const sendBtn = $('send');

let config = null;
let history = []; // [{ role: 'user' | 'assistant', content: string }]
let busy = false;

const GREETINGS = {
  sweet: (n) => `Hi! I'm ${n}. I'm so happy you're here. What can I help with?`,
  sassy: (n) => `Oh, you clicked me. ${n}, at your service. What do you need?`,
  calm: (n) => `Hello. I'm ${n}. Take your time, and tell me what's on your mind.`,
  playful: (n) => `Hiya! ${n} here! What are we doing today?`
};

const ERRORS = {
  'bad-key': "That API key didn't work. Check that you pasted the whole key.",
  'rate-limit': "I'm being asked too much right now, or the account is out of credit. Try again in a moment.",
  model: "This account can't use the chosen model. Pick a different one in Settings.",
  server: "Claude is having trouble at the moment. Try again shortly.",
  'no-text': "I couldn't come up with a reply to that. Try asking another way.",
  network: "I couldn't reach the internet. Check your connection and try again."
};

function addBubble(kind, text) {
  const el = document.createElement('div');
  el.className = `msg ${kind}`;
  el.textContent = text;
  messagesEl.appendChild(el);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return el;
}

function addSettingsButton(el, label) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = label;
  btn.addEventListener('click', () => window.deskpet.openSettings());
  el.appendChild(document.createElement('br'));
  el.appendChild(btn);
}

function showStart() {
  messagesEl.innerHTML = '';
  if (!config.hasKey) {
    const box = document.createElement('div');
    box.className = 'setup';
    const title = document.createElement('strong');
    title.textContent = `${config.name} needs an API key to talk`;
    box.appendChild(title);
    box.appendChild(document.createTextNode('Add your Claude API key in Settings. It takes a couple of minutes, and the steps are there.'));
    addSettingsButton(box, 'Open Settings');
    messagesEl.appendChild(box);
    return;
  }
  const greet = GREETINGS[config.personality] || GREETINGS.sweet;
  addBubble('pet', greet(config.name));
}

function applyConfig(next) {
  const first = !config;
  const keyChanged = config && config.hasKey !== next.hasKey;
  config = next;
  document.documentElement.dataset.theme = config.theme;
  $('name').textContent = config.name;
  $('avatar').innerHTML = window.DeskPets.renderPet(config);
  inputEl.placeholder = `Message ${config.name}…`;
  if (first || (keyChanged && !history.length)) showStart();
}

async function send() {
  const text = inputEl.value.trim();
  if (!text || busy) return;
  if (!config.hasKey) {
    showStart();
    return;
  }
  busy = true;
  sendBtn.disabled = true;
  inputEl.value = '';
  resizeInput();
  addBubble('user', text);
  history.push({ role: 'user', content: text });

  const typing = document.createElement('div');
  typing.className = 'msg pet typing';
  typing.innerHTML = '<i></i><i></i><i></i>';
  messagesEl.appendChild(typing);
  messagesEl.scrollTop = messagesEl.scrollHeight;

  const result = await window.deskpet.send(history);
  typing.remove();

  if (result.ok) {
    history.push({ role: 'assistant', content: result.text });
    addBubble('pet', result.text);
  } else {
    history.pop(); // let the user try that message again
    inputEl.value = text;
    resizeInput();
    const friendly = ERRORS[result.code] || 'Something went wrong.';
    const el = addBubble('error', `${friendly}\n(${result.error})`);
    if (result.code === 'bad-key' || result.code === 'model' || result.code === 'no-key') addSettingsButton(el, 'Open Settings');
  }
  busy = false;
  sendBtn.disabled = false;
  inputEl.focus();
}

function resizeInput() {
  inputEl.style.height = '38px';
  inputEl.style.height = Math.min(inputEl.scrollHeight + 4, 96) + 'px';
}

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  send();
});
inputEl.addEventListener('input', resizeInput);
inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    send();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') window.deskpet.closeChat();
});
$('close').addEventListener('click', () => window.deskpet.closeChat());
$('settings').addEventListener('click', () => window.deskpet.openSettings());
$('clear').addEventListener('click', () => {
  if (busy) return;
  history = [];
  showStart();
  inputEl.focus();
});

window.deskpet.onConfig(applyConfig);
window.deskpet.onChatOpened(() => inputEl.focus());
window.deskpet.getConfig().then((c) => {
  applyConfig(c);
  inputEl.focus();
});

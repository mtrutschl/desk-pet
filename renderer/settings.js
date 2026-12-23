// The settings window. Every change is saved straight away and the pet updates live.
const $ = (id) => document.getElementById(id);

const COLORS = ['#ffd6a5', '#ffc2d1', '#fff1c1', '#caffbf', '#bde0fe', '#d7c6ff', '#f1f0f5', '#b8b5c4'];
const PERSONALITIES = ['sweet', 'sassy', 'calm', 'playful'];
const SIZES = ['small', 'medium', 'large'];
const THEMES = {
  strawberry: '#ff6f91',
  mint: '#2fb98a',
  lavender: '#8b6fe0',
  peach: '#f08a4b',
  midnight: '#23202e'
};

// Shows the wording for this system (see .mac-only and .win-only in settings.html).
document.documentElement.dataset.platform = window.deskpet.platform === 'darwin' ? 'mac' : 'win';

let config = null;

const save = (patch) => window.deskpet.setConfig(patch);

function choiceRow(container, values, key, decorate) {
  container.innerHTML = '';
  for (const value of values) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice';
    btn.dataset.value = value;
    btn.setAttribute('aria-pressed', String(config[key] === value));
    if (decorate) decorate(btn, value);
    else btn.textContent = value;
    btn.addEventListener('click', () => save({ [key]: value }));
    container.appendChild(btn);
  }
}

function render() {
  $('preview').innerHTML = window.DeskPets.renderPet(config);
  $('heroName').textContent = config.name;

  choiceRow($('pets'), window.DeskPets.pets, 'pet', (btn, pet) => {
    btn.classList.add('pet-choice');
    const art = document.createElement('div');
    art.className = 'pet';
    art.innerHTML = window.DeskPets.renderPet({ ...config, pet });
    btn.appendChild(art);
    btn.appendChild(document.createTextNode(pet));
  });

  const colors = $('colors');
  colors.innerHTML = '';
  for (const color of COLORS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch';
    btn.style.background = color;
    btn.title = color;
    btn.setAttribute('aria-label', `Color ${color}`);
    btn.setAttribute('aria-pressed', String(config.color.toLowerCase() === color));
    btn.addEventListener('click', () => save({ color }));
    colors.appendChild(btn);
  }
  const picker = document.createElement('input');
  picker.type = 'color';
  picker.value = config.color;
  picker.title = 'Pick any color';
  picker.setAttribute('aria-label', 'Pick any color');
  picker.addEventListener('change', () => save({ color: picker.value }));
  colors.appendChild(picker);

  choiceRow($('accessories'), window.DeskPets.accessories, 'accessory');
  choiceRow($('personalities'), PERSONALITIES, 'personality');
  choiceRow($('sizes'), SIZES, 'size');
  choiceRow($('themes'), Object.keys(THEMES), 'theme', (btn, theme) => {
    btn.classList.add('theme');
    const dot = document.createElement('i');
    dot.style.background = THEMES[theme];
    btn.appendChild(dot);
    btn.appendChild(document.createTextNode(theme));
  });

  // Don't overwrite text boxes while the user is typing in them.
  if (document.activeElement !== $('name')) $('name').value = config.name;
  if (document.activeElement !== $('note')) $('note').value = config.customNote;
  $('model').value = config.model;
  $('taskbar').checked = config.showInTaskbar;
  $('login').checked = config.openAtLogin;

  const status = $('keyStatus');
  if (config.hasKey) {
    status.textContent = config.keyFromEnv ? 'Using the key from your ANTHROPIC_API_KEY setting.' : 'API key saved. Your pet can chat.';
    status.className = 'ok';
  } else {
    status.textContent = 'No API key yet. Your pet needs one to chat.';
    status.className = 'missing';
  }
  $('removeWrap').hidden = !config.hasKey || config.keyFromEnv;
}

let nameTimer = null;
$('name').addEventListener('input', () => {
  clearTimeout(nameTimer);
  nameTimer = setTimeout(() => save({ name: $('name').value }), 400);
});
let noteTimer = null;
$('note').addEventListener('input', () => {
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => save({ customNote: $('note').value }), 500);
});
$('model').addEventListener('change', () => save({ model: $('model').value }));
$('taskbar').addEventListener('change', () => save({ showInTaskbar: $('taskbar').checked }));
$('login').addEventListener('change', () => save({ openAtLogin: $('login').checked }));
$('resetPos').addEventListener('click', () => window.deskpet.resetPosition());

$('saveKey').addEventListener('click', async () => {
  const result = await window.deskpet.setKey($('key').value);
  $('key').value = '';
  $('keyMsg').textContent = result.ok ? 'Saved. Click your pet and say hi!' : result.error;
});
$('key').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('saveKey').click();
});
$('removeKey').addEventListener('click', async () => {
  await window.deskpet.clearKey();
  $('keyMsg').textContent = 'Key removed from this computer.';
});
$('keysLink').addEventListener('click', (e) => {
  e.preventDefault();
  window.deskpet.openKeysPage();
});

window.deskpet.onConfig((next) => {
  config = next;
  render();
});
window.deskpet.getConfig().then((c) => {
  config = c;
  render();
});

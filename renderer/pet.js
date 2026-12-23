// The pet itself: draws it, and handles click (chat), drag (move) and right-click (menu).
const petEl = document.getElementById('pet');
let happyTimer = null;

function draw(config) {
  petEl.innerHTML = window.DeskPets.renderPet(config);
  petEl.dataset.pet = config.pet;
}

function beHappy(ms) {
  petEl.classList.add('happy');
  clearTimeout(happyTimer);
  happyTimer = setTimeout(() => petEl.classList.remove('happy'), ms);
}

function hop() {
  petEl.classList.remove('bounce');
  void petEl.offsetWidth; // restart the animation
  petEl.classList.add('bounce');
  beHappy(1200);
}

// A press that moves more than a few pixels is a drag; otherwise it is a click.
let press = null;

petEl.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  if (e.ctrlKey && window.deskpet.platform === 'darwin') return; // Control-click is a right-click on a Mac
  press = { x: e.screenX, y: e.screenY, dragging: false };
  petEl.setPointerCapture(e.pointerId);
});

petEl.addEventListener('pointermove', (e) => {
  if (!press) return;
  if (!press.dragging) {
    if (Math.hypot(e.screenX - press.x, e.screenY - press.y) < 5) return;
    press.dragging = true;
    petEl.classList.add('dragging');
    window.deskpet.dragStart();
  }
  window.deskpet.dragMove();
});

function release(e) {
  if (!press) return;
  const wasDrag = press.dragging;
  press = null;
  petEl.classList.remove('dragging');
  if (petEl.hasPointerCapture(e.pointerId)) petEl.releasePointerCapture(e.pointerId);
  if (wasDrag) {
    window.deskpet.dragEnd();
  } else if (e.type === 'pointerup') {
    hop();
    window.deskpet.toggleChat();
  }
}
petEl.addEventListener('pointerup', release);
petEl.addEventListener('pointercancel', release);

petEl.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  window.deskpet.showMenu();
});

window.deskpet.onConfig(draw);
window.deskpet.onPetState((state) => {
  petEl.classList.toggle('thinking', state === 'thinking');
  if (state === 'happy') hop();
});
window.deskpet.getConfig().then(draw);

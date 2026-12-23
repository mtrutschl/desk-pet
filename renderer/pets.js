// Draws the pets as SVG. Every pet is built from simple shapes so that the
// color and accessory can be changed freely.
// To add a pet: write a function like cat() below and add it to PETS.
(function () {
  const INK = '#3d2f3a';
  const PINK = '#ff9fb5';

  function shade(hex, amount) {
    const n = parseInt(hex.slice(1), 16);
    const mix = (c) => Math.max(0, Math.min(255, Math.round(amount < 0 ? c * (1 + amount) : c + (255 - c) * amount)));
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((c) => mix(c).toString(16).padStart(2, '0')).join('');
  }

  // Eyes and cheeks shared by every pet. `y` is the height of the eyes.
  function face(y, spread) {
    const l = 100 - spread;
    const r = 100 + spread;
    return `
      <g class="eyes-open">
        <g class="eye"><ellipse cx="${l}" cy="${y}" rx="7" ry="9" fill="${INK}"/><circle cx="${l + 2.5}" cy="${y - 3}" r="2.6" fill="#fff"/></g>
        <g class="eye"><ellipse cx="${r}" cy="${y}" rx="7" ry="9" fill="${INK}"/><circle cx="${r + 2.5}" cy="${y - 3}" r="2.6" fill="#fff"/></g>
      </g>
      <g class="eyes-happy" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round">
        <path d="M${l - 8} ${y + 3} q8 -11 16 0"/>
        <path d="M${r - 8} ${y + 3} q8 -11 16 0"/>
      </g>
      <ellipse cx="${l - 15}" cy="${y + 15}" rx="9" ry="5.5" fill="${PINK}" opacity="0.75"/>
      <ellipse cx="${r + 15}" cy="${y + 15}" rx="9" ry="5.5" fill="${PINK}" opacity="0.75"/>`;
  }

  const smile = (y) =>
    `<path d="M91 ${y} q4.5 6 9 0 q4.5 6 9 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;

  function cat(c) {
    const line = shade(c, -0.18);
    const light = shade(c, 0.45);
    return {
      top: 64,
      side: 38,
      eyeY: 120,
      spread: 23,
      svg: `
        <path class="tail" d="M152 168 q42 -4 30 -46" fill="none" stroke="${line}" stroke-width="13" stroke-linecap="round"/>
        <g fill="${c}" stroke="${line}" stroke-width="3" stroke-linejoin="round">
          <path d="M46 98 L50 36 L98 70 Z"/>
          <path d="M154 98 L150 36 L102 70 Z"/>
        </g>
        <path d="M57 84 L59 52 L83 70 Z" fill="${PINK}"/>
        <path d="M143 84 L141 52 L117 70 Z" fill="${PINK}"/>
        <ellipse cx="100" cy="126" rx="68" ry="60" fill="${c}" stroke="${line}" stroke-width="3"/>
        <ellipse cx="74" cy="183" rx="15" ry="8" fill="${light}" stroke="${line}" stroke-width="2.5"/>
        <ellipse cx="126" cy="183" rx="15" ry="8" fill="${light}" stroke="${line}" stroke-width="2.5"/>
        ${face(120, 23)}
        <path d="M96 128 h8 l-4 4.5 z" fill="${PINK}" stroke="${PINK}" stroke-width="2" stroke-linejoin="round"/>
        ${smile(134)}
        <g stroke="${line}" stroke-width="2.5" stroke-linecap="round">
          <path d="M40 126 h-16 M41 136 l-15 5 M160 126 h16 M159 136 l15 5"/>
        </g>`
    };
  }

  function dog(c) {
    const line = shade(c, -0.18);
    const dark = shade(c, -0.32);
    const light = shade(c, 0.6);
    return {
      top: 64,
      side: 30,
      eyeY: 114,
      spread: 26,
      svg: `
        <path class="tail" d="M158 160 q26 -8 24 -34" fill="none" stroke="${line}" stroke-width="12" stroke-linecap="round"/>
        <ellipse cx="100" cy="126" rx="68" ry="60" fill="${c}" stroke="${line}" stroke-width="3"/>
        <ellipse class="ear ear-l" cx="38" cy="112" rx="17" ry="38" transform="rotate(14 38 112)" fill="${dark}" stroke="${line}" stroke-width="3"/>
        <ellipse class="ear ear-r" cx="162" cy="112" rx="17" ry="38" transform="rotate(-14 162 112)" fill="${dark}" stroke="${line}" stroke-width="3"/>
        <ellipse cx="127" cy="113" rx="19" ry="21" fill="${dark}" opacity="0.55"/>
        <ellipse cx="74" cy="183" rx="15" ry="8" fill="${light}" stroke="${line}" stroke-width="2.5"/>
        <ellipse cx="126" cy="183" rx="15" ry="8" fill="${light}" stroke="${line}" stroke-width="2.5"/>
        <ellipse cx="100" cy="142" rx="27" ry="20" fill="${light}"/>
        ${face(114, 26)}
        <path d="M95 157 q5 13 10 0 z" fill="${PINK}" stroke="#e8809a" stroke-width="2" stroke-linejoin="round"/>
        <ellipse cx="100" cy="132" rx="9" ry="6.5" fill="${INK}"/>
        <path d="M100 138 v7 M89 147 q5.5 6 11 0 q5.5 6 11 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
    };
  }

  function bunny(c) {
    const line = shade(c, -0.18);
    const light = shade(c, 0.5);
    return {
      top: 72,
      side: 44,
      eyeY: 124,
      spread: 23,
      svg: `
        <circle cx="158" cy="166" r="13" fill="#fff" stroke="${line}" stroke-width="2.5"/>
        <g class="ear ear-l" transform="rotate(-9 76 92)">
          <ellipse cx="76" cy="50" rx="16" ry="44" fill="${c}" stroke="${line}" stroke-width="3"/>
          <ellipse cx="76" cy="54" rx="7.5" ry="31" fill="${PINK}"/>
        </g>
        <g class="ear ear-r" transform="rotate(9 124 92)">
          <ellipse cx="124" cy="50" rx="16" ry="44" fill="${c}" stroke="${line}" stroke-width="3"/>
          <ellipse cx="124" cy="54" rx="7.5" ry="31" fill="${PINK}"/>
        </g>
        <ellipse cx="100" cy="130" rx="66" ry="57" fill="${c}" stroke="${line}" stroke-width="3"/>
        <ellipse cx="74" cy="184" rx="16" ry="8" fill="${light}" stroke="${line}" stroke-width="2.5"/>
        <ellipse cx="126" cy="184" rx="16" ry="8" fill="${light}" stroke="${line}" stroke-width="2.5"/>
        ${face(124, 23)}
        <rect x="95.5" y="143" width="9" height="8" rx="2" fill="#fff" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="100" cy="133" rx="5" ry="3.6" fill="${PINK}"/>
        <path d="M100 137 v4 M92 142 q4 5 8 0 q4 5 8 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
    };
  }

  function ghost(c) {
    const line = shade(c, -0.2);
    return {
      top: 40,
      side: 36,
      eyeY: 100,
      spread: 22,
      svg: `
        <ellipse cx="100" cy="192" rx="46" ry="5" fill="#000" opacity="0.12"/>
        <g class="floaty">
          <ellipse cx="38" cy="126" rx="11" ry="8" transform="rotate(-25 38 126)" fill="${c}" stroke="${line}" stroke-width="3"/>
          <ellipse cx="162" cy="126" rx="11" ry="8" transform="rotate(25 162 126)" fill="${c}" stroke="${line}" stroke-width="3"/>
          <path d="M40 112 C40 58 68 38 100 38 C132 38 160 58 160 112 L160 172 q-10 13 -20 0 q-10 -13 -20 0 q-10 13 -20 0 q-10 -13 -20 0 q-10 13 -20 0 q-10 -13 -20 0 Z"
            fill="${c}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/>
          ${face(100, 22)}
          <ellipse cx="100" cy="121" rx="6" ry="7" fill="${INK}"/>
          <ellipse cx="100" cy="124" rx="3.4" ry="3" fill="${PINK}"/>
          <!--accessory-->
        </g>`
    };
  }

  const PETS = { cat, dog, bunny, ghost };

  // Accessories are placed from three anchor points on each pet:
  // the top of its head, a spot to one side of the top, and its eyes.
  function accessory(kind, pet) {
    const { top, side, eyeY, spread } = pet;
    switch (kind) {
      case 'bow':
        return `<g transform="translate(${100 + side} ${top + 14}) rotate(18)">
          <path d="M0 0 L-19 -12 Q-24 0 -19 12 Z" fill="#ff6f91" stroke="#d9486e" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M0 0 L19 -12 Q24 0 19 12 Z" fill="#ff6f91" stroke="#d9486e" stroke-width="2.5" stroke-linejoin="round"/>
          <circle r="6" fill="#ff8fab" stroke="#d9486e" stroke-width="2.5"/></g>`;
      case 'hat':
        return `<g transform="translate(100 ${top + 6}) rotate(-8)">
          <rect x="-19" y="-36" width="38" height="36" rx="4" fill="${INK}"/>
          <rect x="-19" y="-13" width="38" height="8" fill="#ff6f91"/>
          <ellipse cx="0" cy="0" rx="32" ry="7.5" fill="${INK}"/></g>`;
      case 'glasses':
        return `<g fill="rgba(255,255,255,0.28)" stroke="${INK}" stroke-width="3.5">
          <circle cx="${100 - spread}" cy="${eyeY}" r="15"/>
          <circle cx="${100 + spread}" cy="${eyeY}" r="15"/>
          <path d="M${100 - spread + 15} ${eyeY} h${spread * 2 - 30}" fill="none"/></g>`;
      case 'flower':
        return `<g transform="translate(${100 - side} ${top + 15})">
          ${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-10" r="8" transform="rotate(${a})" fill="#fff" stroke="#f3a7c0" stroke-width="2"/>`).join('')}
          <circle r="6.5" fill="#ffd166" stroke="#e9b13c" stroke-width="2"/></g>`;
      case 'crown':
        return `<g transform="translate(100 ${top + 5})">
          <path d="M-24 0 L-25 -22 L-12 -9 L0 -27 L12 -9 L25 -22 L24 0 Z" fill="#ffd166" stroke="#e0a21a" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="0" cy="-8" r="3.5" fill="#ff6f91"/><circle cx="-14" cy="-6" r="2.6" fill="#7bdff2"/><circle cx="14" cy="-6" r="2.6" fill="#7bdff2"/></g>`;
      default:
        return '';
    }
  }

  // Returns the full SVG for a pet. `config` needs pet, color and accessory.
  function renderPet(config) {
    const color = /^#[0-9a-f]{6}$/i.test(config.color || '') ? config.color : '#ffd6a5';
    const pet = (PETS[config.pet] || PETS.cat)(color);
    const extra = accessory(config.accessory, pet);
    // The ghost floats, so its accessory has to float with it.
    const body = pet.svg.includes('<!--accessory-->') ? pet.svg.replace('<!--accessory-->', extra) : pet.svg + extra;
    return `<svg viewBox="-6 -6 212 212" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${config.pet || 'pet'}"><g class="bob">${body}</g></svg>`;
  }

  window.DeskPets = {
    renderPet,
    pets: Object.keys(PETS),
    accessories: ['none', 'bow', 'hat', 'glasses', 'flower', 'crown']
  };
})();

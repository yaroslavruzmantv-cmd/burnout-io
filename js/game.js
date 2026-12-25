// ===== Основная игра Burnout.io =====
// Порядок загрузки: snow.js, yandex.js, mobile.js, game.js

// ===== Константы =====
const IS_TOUCH = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
  ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

const MOBILE = IS_TOUCH || window.innerWidth < 900;

const BOT_COUNT = MOBILE ? 14 : 20;
const MAX_HP = 100;
const BURNOUT_TEMP = 100;
const COOL_RATE = 8;
const COOL_ZONE_RATE = 45;
const HEAT_FROM_MOVE = 1.5;
const HEAT_FROM_DASH = 22;
const DASH_COOLDOWN = 1.2;
const DASH_SPEED = 9;
const DASH_DURATION = 0.18;
const CONTACT_DPS = 24;
const MOVE_SPEED = 2.6;
const BOT_MOVE_SPEED = 2.4;
const ZONE_RADIUS = 160;
const ZONE_MIN_DIST = 600;
const RESPAWN_INVULN = 1.5;
const TEMP_DIFF_FOR_FIGHT = 10;
const BOT_AGGRESSION = 0.3;
// Часть ботов не ищет охлаждение вовремя, поэтому сгорает сама.
const BOT_RECKLESS_CHANCE = 0.25;
const BOT_START_TEMP_MAX = 15;
const MIN_TEMP_DIFF_FOR_DMG = 1;

const HEAL_RADIUS = 12;
const HEAL_PERCENT = 0.25;
const HEAL_RESPAWN_TIME = 5.5;
const HEAL_RESPAWN_MIN_DIST = 180;
const HEAL_RESPAWN_MAX_DIST = 650;

const INITIAL_WORLD_RADIUS = 9000;
const INITIAL_ZONES = MOBILE ? 80 : 120;
const INITIAL_HEALS = MOBILE ? 170 : 300;
const STREAM_RADIUS = 4200;
const EXTRA_SPAWN_RADIUS = 2600;

const MINIMAP_SIZE = 180;
const MINIMAP_RANGE = 2200;

const PLAYER_COLORS = [
  '#00e5ff', '#ff2e63', '#ffd600', '#a855f7',
  '#00e676', '#ff7a00', '#ff4fd8', '#b4ff2e', '#3d5afe'
];

const BOT_COLORS = [
  '#ff3355', '#ffb000', '#33ff99', '#33aaff', '#7a7aff',
  '#ff6644', '#ffff33', '#88ffcc', '#55e0ff', '#b366ff',
  '#ff9966', '#e066ff', '#ffbb33', '#00ffd5', '#ff66cc'
];

// Косметика для головы.
const HEAD_ITEMS = [
  'none', 'hat', 'glasses', 'crown', 'halo', 'ears', 'horns', 'antenna', 'spikes',
  'santa', 'antlers', 'icecrown'
];
const HEAD_POOL = [
  'none', 'none', 'hat', 'glasses', 'crown', 'halo', 'ears', 'horns',
  'antenna', 'spikes', 'santa', 'antlers', 'icecrown'
];
// Ключи переводов для косметики головы: js/i18n.js.
const HEAD_LABEL_KEYS = {
  none: 'accNone',
  hat: 'accHat',
  glasses: 'accGlasses',
  crown: 'accCrown',
  halo: 'accHalo',
  ears: 'accEars',
  horns: 'accHorns',
  antenna: 'accAntenna',
  spikes: 'accSpikes',
  santa: 'accSanta',
  antlers: 'accAntlers',
  icecrown: 'accIceCrown'
};

// Шлейфы: стиль, цвета, размер и форма частиц.
const TRAILS = ['none', 'spark', 'snow', 'fire', 'ice', 'garland'];
const TRAIL_POOL = ['none', 'none', 'spark', 'snow', 'fire', 'ice', 'garland'];
const TRAIL_LABEL_KEYS = {
  none: 'trailNone',
  spark: 'trailSpark',
  snow: 'trailSnow',
  fire: 'trailFire',
  ice: 'trailIce',
  garland: 'trailGarland'
};
// Эффекты рывка: вспышка частиц в момент рывка.
const DASHES = ['none', 'smoke', 'flame', 'sparkle', 'frost'];
const DASH_POOL = ['none', 'none', 'smoke', 'flame', 'sparkle', 'frost'];
const DASH_LABEL_KEYS = {
  none: 'dashNone',
  smoke: 'dashSmoke',
  flame: 'dashFlame',
  sparkle: 'dashSparkle',
  frost: 'dashFrost'
};
const DASH_STYLES = {
  smoke: { colors: ['150, 150, 170', '110, 110, 135', '190, 190, 210'], r: [4, 9], count: 9, speed: 1.1, life: 0.55, shape: 'circle' },
  flame: { colors: ['255, 140, 50', '255, 90, 30', '255, 210, 90'], r: [2, 6], count: 14, speed: 2.4, life: 0.45, shape: 'circle' },
  sparkle: { colors: ['255, 240, 150', '255, 255, 255', '150, 220, 255'], r: [1.5, 4], count: 12, speed: 2.8, life: 0.55, shape: 'diamond' },
  frost: { colors: ['180, 235, 255', '120, 200, 255', '255, 255, 255'], r: [2, 5], count: 12, speed: 2.2, life: 0.65, shape: 'flake' }
};
const TRAIL_STYLES = {
  spark: { colors: ['255, 235, 120', '255, 200, 60'], r: [2, 4.5], life: 0.5, shape: 'circle' },
  snow: { colors: ['235, 245, 255', '255, 255, 255', '190, 225, 255'], r: [1.8, 4], life: 0.8, shape: 'flake' },
  fire: { colors: ['255, 130, 40', '255, 90, 30', '255, 200, 70'], r: [2.5, 5.5], life: 0.45, shape: 'circle' },
  ice: { colors: ['130, 220, 255', '200, 240, 255', '90, 190, 255'], r: [2.2, 4.6], life: 0.7, shape: 'diamond' },
  garland: { colors: ['255, 90, 90', '255, 210, 80', '90, 230, 140', '100, 190, 255', '230, 130, 255'], r: [2, 4], life: 0.65, shape: 'circle' }
};

const DEFAULT_SETTINGS = {
  lang: 'en',
  controls: IS_TOUCH ? 'joystick' : 'mouse',
  volDash: 0.8,
  volCollision: 0.7,
  volKill: 0.85,
  volBurnout: 0.8,
  botSounds: true,
  collisions: true,
  deaths: true,
  dmgNumbers: true,
  grid: true,
  bob: true,
  color: PLAYER_COLORS[0],
  head: 'none',
  trail: 'none',
  dash: 'none'
};

// ===== Утилиты =====
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Math.hypot медленнее обычного корня, а вызывается очень часто.
const dist = (x1, y1, x2, y2) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
};
// Квадрат расстояния: без корня там, где хватает сравнения.
const dist2 = (x1, y1, x2, y2) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return dx * dx + dy * dy;
};
const fmtTime = (s) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
};

function hexToRgbStr(hex) {
  if (!hex || !hex.startsWith('#')) return '255, 255, 255';
  return `${parseInt(hex.slice(1, 3), 16)}, ${parseInt(hex.slice(3, 5), 16)}, ${parseInt(hex.slice(5, 7), 16)}`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// ===== Настройки =====
let settings = { ...DEFAULT_SETTINGS };
let settingsOpenedFrom = 'menu';

// На телефоне доступны только сенсорные способы: джойстик или касание.
const CONTROL_OPTIONS_TOUCH = [
  { value: 'joystick', key: 'ctrlJoystick' },
  { value: 'tap', key: 'ctrlTap' }
];
const CONTROL_OPTIONS_DESKTOP = [
  { value: 'mouse', key: 'ctrlMouse' },
  { value: 'keyboard', key: 'ctrlKeyboard' }
];

function initControlSelect() {
  const select = document.getElementById('controlSelect');
  if (!select) return;
  const list = IS_TOUCH ? CONTROL_OPTIONS_TOUCH : CONTROL_OPTIONS_DESKTOP;
  select.innerHTML = list.map(o => `<option value="${o.value}">${t(o.key)}</option>`).join('');
  select.value = settings.controls;
}

function initLangSelect() {
  const select = document.getElementById('langSelect');
  if (!select || !window.I18N) return;
  select.innerHTML = I18N.languages
    .map(l => `<option value="${l.code}">${l.label}</option>`)
    .join('');
  select.value = settings.lang;
}

function normalizeControls() {
  const allowed = IS_TOUCH ? ['joystick', 'tap'] : ['mouse', 'keyboard'];
  if (allowed.indexOf(settings.controls) === -1) {
    settings.controls = allowed[0];
  }
}

// Короткая обёртка над словарём. Если i18n.js нет, вернётся ключ.
function t(key, vars) {
  return window.I18N ? I18N.t(key, vars) : key;
}

function loadSettings() {
  let parsedLegacyAccessory = null;
  try {
    const raw = localStorage.getItem('burnout_settings');
    if (raw) {
      const parsed = JSON.parse(raw);
      settings = { ...DEFAULT_SETTINGS, ...parsed };
      parsedLegacyAccessory = parsed.accessory || null;
      if (IS_TOUCH && ['mouse', 'keyboard', 'touch'].indexOf(parsed.controls) !== -1) {
        settings.controls = 'joystick';
      }
      if (parsed.sound === false) {
        settings.volDash = 0;
        settings.volCollision = 0;
        settings.volKill = 0;
        settings.volBurnout = 0;
      }
    }
  } catch (e) {
    settings = { ...DEFAULT_SETTINGS };
  }
  normalizeControls();
  if (settings.lang !== 'ru' && settings.lang !== 'en') settings.lang = DEFAULT_SETTINGS.lang;
  // Старые настройки хранили аксессуар в accessory. Переносим его.
  if (parsedLegacyAccessory) {
    if (parsedLegacyAccessory === 'trail') {
      settings.head = 'none';
      settings.trail = 'spark';
    } else {
      settings.head = parsedLegacyAccessory;
    }
    delete settings.accessory;
  }
  if (PLAYER_COLORS.indexOf(settings.color) === -1) settings.color = PLAYER_COLORS[0];
  if (HEAD_ITEMS.indexOf(settings.head) === -1) settings.head = 'none';
  if (TRAILS.indexOf(settings.trail) === -1) settings.trail = 'none';
  if (DASHES.indexOf(settings.dash) === -1) settings.dash = 'none';
}

function saveSettings() {
  try {
    localStorage.setItem('burnout_settings', JSON.stringify(settings));
  } catch (e) {}
}

function updateSliderUI(id, value) {
  const slider = document.getElementById(id);
  const label = document.getElementById(id + 'Val');
  const pct = Math.round(value * 100);
  if (slider) slider.value = pct;
  if (label) label.textContent = pct + '%';
}

function applySettingsToUI() {
  const controlSelect = document.getElementById('controlSelect');
  if (controlSelect) controlSelect.value = settings.controls;
  const langSelect = document.getElementById('langSelect');
  if (langSelect) langSelect.value = settings.lang;
  updateSliderUI('volDash', settings.volDash);
  updateSliderUI('volCollision', settings.volCollision);
  updateSliderUI('volKill', settings.volKill);
  updateSliderUI('volBurnout', settings.volBurnout);

  document.getElementById('toggleBotSounds').classList.toggle('on', settings.botSounds);
  document.getElementById('toggleCollisions').classList.toggle('on', settings.collisions);
  document.getElementById('toggleDeaths').classList.toggle('on', settings.deaths);
  document.getElementById('toggleDamageNumbers').classList.toggle('on', settings.dmgNumbers);
  document.getElementById('toggleGrid').classList.toggle('on', settings.grid);
  document.getElementById('toggleBob').classList.toggle('on', settings.bob);

  document.querySelectorAll('.color-swatch').forEach(el => {
    el.classList.toggle('selected', el.dataset.color === settings.color);
  });

  document.querySelectorAll('.head-btn').forEach(el => {
    el.classList.toggle('selected', el.dataset.head === settings.head);
  });
  document.querySelectorAll('.trail-btn').forEach(el => {
    el.classList.toggle('selected', el.dataset.trail === settings.trail);
  });
  document.querySelectorAll('.dash-btn').forEach(el => {
    el.classList.toggle('selected', el.dataset.dash === settings.dash);
  });
}

// Косметика: вкладки — голова, шлейф и эффект рывка.
const COS_TABS = ['head', 'trail', 'dash'];

function switchCosTab(tab) {
  const active = COS_TABS.indexOf(tab) === -1 ? 'head' : tab;
  COS_TABS.forEach(kind => {
    const pane = document.getElementById('cosPane' + kind[0].toUpperCase() + kind.slice(1));
    if (pane) pane.hidden = kind !== active;
  });
  document.querySelectorAll('.cos-tab').forEach(el => {
    el.classList.toggle('selected', el.dataset.tab === active);
  });
}

function toggleSetting(el, key) {
  settings[key] = !settings[key];
  el.classList.toggle('on', settings[key]);
  saveSettings();
}

function resetSettings() {
  settings = { ...DEFAULT_SETTINGS };
  saveSettings();
  if (window.I18N) I18N.setLang(settings.lang);
  applySettingsToUI();
}

document.addEventListener('change', e => {
  if (e.target.id === 'controlSelect') {
    settings.controls = e.target.value;
    settings.controlsTouched = true;
    saveSettings();
  }
  if (e.target.id === 'langSelect') {
    settings.lang = e.target.value === 'en' ? 'en' : 'ru';
    saveSettings();
    if (window.I18N) I18N.setLang(settings.lang);
  }
});

const sliderIds = ['volDash', 'volCollision', 'volKill', 'volBurnout'];
sliderIds.forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('input', () => {
    const val = parseInt(el.value, 10) / 100;
    settings[id] = val;
    document.getElementById(id + 'Val').textContent = Math.round(val * 100) + '%';
    saveSettings();
  });
});

function initColorPicker() {
  const picker = document.getElementById('colorPicker');
  picker.innerHTML = '';
  PLAYER_COLORS.forEach(color => {
    const swatch = document.createElement('div');
    swatch.className = 'color-swatch';
    swatch.style.background = color;
    swatch.dataset.color = color;
    if (color === settings.color) swatch.classList.add('selected');
    swatch.onclick = () => {
      settings.color = color;
      saveSettings();
      applySettingsToUI();
    };
    picker.appendChild(swatch);
  });
}

function initCosmeticsPickers() {
  const headPicker = document.getElementById('headPicker');
  if (headPicker) {
    headPicker.innerHTML = '';
    HEAD_ITEMS.forEach(item => {
      const btn = document.createElement('button');
      btn.className = 'cos-item head-btn';
      btn.dataset.head = item;
      btn.textContent = t(HEAD_LABEL_KEYS[item]);
      if (item === settings.head) btn.classList.add('selected');
      btn.onclick = () => {
        settings.head = item;
        saveSettings();
        applySettingsToUI();
      };
      headPicker.appendChild(btn);
    });
  }
  const trailPicker = document.getElementById('trailPicker');
  if (trailPicker) {
    trailPicker.innerHTML = '';
    TRAILS.forEach(item => {
      const btn = document.createElement('button');
      btn.className = 'cos-item trail-btn';
      btn.dataset.trail = item;
      btn.textContent = t(TRAIL_LABEL_KEYS[item]);
      if (item === settings.trail) btn.classList.add('selected');
      btn.onclick = () => {
        settings.trail = item;
        saveSettings();
        applySettingsToUI();
      };
      trailPicker.appendChild(btn);
    });
  }
  const dashPicker = document.getElementById('dashPicker');
  if (dashPicker) {
    dashPicker.innerHTML = '';
    DASHES.forEach(item => {
      const btn = document.createElement('button');
      btn.className = 'cos-item dash-btn';
      btn.dataset.dash = item;
      btn.textContent = t(DASH_LABEL_KEYS[item]);
      if (item === settings.dash) btn.classList.add('selected');
      btn.onclick = () => {
        settings.dash = item;
        saveSettings();
        applySettingsToUI();
      };
      dashPicker.appendChild(btn);
    });
  }
  switchCosTab('head');
}

// ===== Аудио =====
let audioCtx = null;
let audioMaster = null;
let noiseBuffer = null;
let lastBotDashSound = 0;

function initAudio() {
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audioCtx = new AudioCtx();

    audioMaster = audioCtx.createGain();
    audioMaster.gain.value = 1;
    audioMaster.connect(audioCtx.destination);

    const bufferSize = Math.floor(audioCtx.sampleRate * 1.5);
    noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

function muteAudio() {
  try {
    if (audioMaster) audioMaster.gain.value = 0;
    if (audioCtx && audioCtx.state === 'running') audioCtx.suspend();
  } catch (e) {}
}

function unmuteAudio() {
  try {
    if (audioMaster) audioMaster.gain.value = 1;
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  } catch (e) {}
}

window.addEventListener('pointerdown', initAudio);
window.addEventListener('keydown', initAudio);

function spatialVolume(x, y, maxDist = 1600) {
  if (!player || player.dead) return 0;
  return clamp(1 - dist(x, y, player.x, player.y) / maxDist, 0, 1);
}

function playDashSound(isPlayer = false, volume = 1, isBot = false) {
  if (!audioCtx || !audioMaster || volume <= 0.01) return;
  if (isBot && !settings.botSounds) return;
  if (settings.volDash <= 0.01) return;
  const now = audioCtx.currentTime;
  const vol = (isPlayer ? 0.24 : 0.15) * settings.volDash * volume;

  const master = audioCtx.createGain();
  master.gain.setValueAtTime(vol, now);
  master.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  master.connect(audioMaster);

  const osc = audioCtx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(180, now);
  osc.frequency.exponentialRampToValueAtTime(520, now + 0.13);
  osc.connect(master);
  osc.start(now);
  osc.stop(now + 0.16);

  if (noiseBuffer) {
    const noise = audioCtx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(700, now);
    filter.frequency.exponentialRampToValueAtTime(2000, now + 0.12);
    filter.Q.value = 1.2;
    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(0.55 * vol, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(audioMaster);
    noise.start(now);
    noise.stop(now + 0.15);
  }
}

function playCollisionSound(intensity = 0.6, isHot = true, volume = 1, isBot = false) {
  if (!audioCtx || !audioMaster || volume <= 0.01) return;
  if (isBot && !settings.botSounds) return;
  if (settings.volCollision <= 0.01) return;

  const now = audioCtx.currentTime;
  const vol = Math.min(0.35, 0.18 * intensity * volume * settings.volCollision);

  const master = audioCtx.createGain();
  master.gain.setValueAtTime(vol, now);
  master.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
  master.connect(audioMaster);

  const osc = audioCtx.createOscillator();
  osc.type = isHot ? 'sawtooth' : 'triangle';
  osc.frequency.setValueAtTime(isHot ? 190 : 140, now);
  osc.frequency.exponentialRampToValueAtTime(45, now + 0.12);
  osc.connect(master);
  osc.start(now);
  osc.stop(now + 0.14);

  if (noiseBuffer) {
    const noise = audioCtx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isHot ? 1300 : 800, now);
    filter.Q.value = 1.2;
    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(vol * 0.8, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(audioMaster);
    noise.start(now);
    noise.stop(now + 0.1);
  }
}

function playKillSound(victimIsPlayer = false, killerIsPlayer = false, volume = 1, isBot = false) {
  if (!audioCtx || !audioMaster || volume <= 0.01) return;
  if (isBot && !settings.botSounds) return;
  if (settings.volKill <= 0.01) return;

  const now = audioCtx.currentTime;
  const vol = (victimIsPlayer ? 1.2 : (killerIsPlayer ? 1.0 : 0.65)) * volume * settings.volKill;

  const master = audioCtx.createGain();
  master.gain.setValueAtTime(0.3 * vol, now);
  master.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
  master.connect(audioMaster);

  const osc = audioCtx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(victimIsPlayer ? 420 : 680, now);
  osc.frequency.exponentialRampToValueAtTime(victimIsPlayer ? 60 : 110, now + 0.3);
  osc.connect(master);
  osc.start(now);
  osc.stop(now + 0.35);

  if (noiseBuffer) {
    const noise = audioCtx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2500, now);
    filter.frequency.exponentialRampToValueAtTime(300, now + 0.3);
    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(0.25 * vol, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(audioMaster);
    noise.start(now);
    noise.stop(now + 0.32);
  }
}

function playBurnoutSound(victimIsPlayer = false, volume = 1, isBot = false) {
  if (!audioCtx || !audioMaster || volume <= 0.01) return;
  if (isBot && !settings.botSounds) return;
  if (settings.volBurnout <= 0.01) return;

  const now = audioCtx.currentTime;
  const vol = (victimIsPlayer ? 1.3 : 0.75) * volume * settings.volBurnout;

  if (noiseBuffer) {
    const noise = audioCtx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3500, now);
    filter.frequency.exponentialRampToValueAtTime(400, now + 0.55);
    filter.Q.value = 2.0;
    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(0.4 * vol, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(audioMaster);
    noise.start(now);
    noise.stop(now + 0.65);
  }

  const osc = audioCtx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(260, now);
  osc.frequency.exponentialRampToValueAtTime(45, now + 0.45);
  const oGain = audioCtx.createGain();
  oGain.gain.setValueAtTime(0.22 * vol, now);
  oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
  osc.connect(oGain);
  oGain.connect(audioMaster);
  osc.start(now);
  osc.stop(now + 0.52);
}

// ===== Имена ботов =====
const NAME_SYLLABLES_START = [
  'ka', 'zo', 've', 'mi', 'ra', 'te', 'lu', 'no', 'si', 'da', 'fe', 'gu', 'hi', 'jo',
  'ko', 'le', 'mo', 'na', 'pe', 'qi', 'ru', 'sa', 'tu', 'vi', 'wa', 'xe', 'ya', 'ze',
  'bru', 'dri', 'gra', 'kro', 'pra', 'ski', 'sne', 'tra', 'vla'
];
const NAME_SYLLABLES_END = [
  'x', 'r', 'n', 's', 'k', 'l', 't', 'z', 'm', 'v', 'p', 'd',
  'on', 'er', 'ix', 'ar', 'ex', 'or', 'us', 'is', 'an', 'en', 'ik', 'ok'
];

function generateRandomName(usedNames) {
  let name;
  let attempts = 0;
  do {
    const s1 = NAME_SYLLABLES_START[Math.floor(Math.random() * NAME_SYLLABLES_START.length)];
    const s2 = NAME_SYLLABLES_END[Math.floor(Math.random() * NAME_SYLLABLES_END.length)];
    let base = s1 + s2;
    if (Math.random() < 0.4) {
      base += NAME_SYLLABLES_END[Math.floor(Math.random() * NAME_SYLLABLES_END.length)];
    }
    base = base.charAt(0).toUpperCase() + base.slice(1);

    const roll = Math.random();
    if (roll < 0.5) {
      name = base;
    } else if (roll < 0.8) {
      name = base + Math.floor(rand(10, 999));
    } else {
      const extra = NAME_SYLLABLES_START[Math.floor(Math.random() * NAME_SYLLABLES_START.length)];
      name = base + '_' + extra;
    }
    attempts++;
  } while (usedNames.has(name) && attempts < 40);
  usedNames.add(name);
  return name;
}

// ===== Canvas =====
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const minimapCanvas = document.getElementById('minimap');
const minimapCtx = minimapCanvas.getContext('2d');
let W = window.innerWidth;
let H = window.innerHeight;
let DPR = 1;

function viewportSize() {
  // visualViewport точнее: он не учитывает панели браузера и рамки Яндекс Игр.
  const vv = window.visualViewport;
  const w = vv && vv.width ? vv.width : window.innerWidth;
  const h = vv && vv.height ? vv.height : window.innerHeight;
  return { w: Math.max(1, Math.round(w)), h: Math.max(1, Math.round(h)) };
}

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  const vp = viewportSize();
  W = vp.w;
  H = vp.h;
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  minimapCanvas.width = Math.round(MINIMAP_SIZE * DPR);
  minimapCanvas.height = Math.round(MINIMAP_SIZE * DPR);
  minimapCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
}

window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 150));
if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
resize();

// ===== Мышь и клавиатура =====
const mouse = { x: W / 2, y: H / 2 };

canvas.addEventListener('mousemove', e => {
  if (e.pointerType === 'touch') return;
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

const keys = {};

function isTypingTarget(el) {
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
}

window.addEventListener('keydown', e => {
  const inNick = document.activeElement === document.getElementById('nickInput');
  if (e.code === 'Space' && !inNick) e.preventDefault();
  if (isTypingTarget(document.activeElement) && e.code !== 'Escape') return;

  keys[e.code] = true;

  const resultOpen = document.getElementById('resultModal').classList.contains('show');
  const rulesOpen = document.getElementById('rulesModal').classList.contains('show');
  const settingsOpenNow = document.getElementById('settingsModal').classList.contains('show');
  const cosmeticsOpenNow = document.getElementById('cosmeticsModal').classList.contains('show');

  if (cosmeticsOpenNow) {
    if (e.code === 'Escape') {
      e.preventDefault();
      closeCosmetics();
      return;
    }
  }

  // Enter работает только в окне поражения. В остальных местах — только Esc.
  if (rulesOpen) {
    if (e.code === 'Escape') {
      e.preventDefault();
      closeRules();
      return;
    }
  }

  if (settingsOpenNow) {
    // Esc — закрыть настройки и вернуться туда, откуда их открыли.
    if (e.code === 'Escape') {
      e.preventDefault();
      closeSettings();
      return;
    }
  }

  if (resultOpen) {
    if (e.code === 'Enter' || e.code === 'NumpadEnter') {
      e.preventDefault();
      onRestartFromResult();
      return;
    }
    if (e.code === 'Escape') {
      e.preventDefault();
      exitToMainMenu();
      return;
    }
  }

  if (e.code === 'Escape' && running && !gameEnded) {
    const pauseOpen = document.getElementById('pauseModal').classList.contains('show');
    if (pauseOpen) {
      closePauseMenu();
    } else {
      openPauseMenu();
    }
  }
});

window.addEventListener('keyup', e => { keys[e.code] = false; });
window.addEventListener('blur', () => {
  for (const k in keys) keys[k] = false;
});

// ===== Ввод с сенсора (joystick / drag по экрану) =====
function touchMoveVector() {
  if (typeof getTouchMove === 'function') return getTouchMove();
  return { x: 0, y: 0, active: false };
}

function dashPressed() {
  const requested = typeof consumeDashRequest === 'function' && consumeDashRequest();
  return !!keys['Space'] || !!requested;
}

// ===== Эффекты =====
let particles = [];
let rings = [];
let flashes = [];
let debris = [];
let dmgNumbers = [];

function spawnCollisionEffect(x, y, tempDiff) {
  if (!settings.collisions) return;
  const intensity = clamp(Math.abs(tempDiff) / 40, 0.4, 1.3);
  rings.push({
    x, y, r: 10, maxR: 55 + intensity * 25,
    life: 0.35, maxLife: 0.35,
    color: tempDiff > 0 ? '255, 180, 80' : '180, 220, 255',
    lineWidth: 3 + intensity * 2
  });
  flashes.push({
    x, y, r: 18 + intensity * 12,
    life: 0.15, maxLife: 0.15,
    color: tempDiff > 0 ? '255, 140, 50' : '150, 210, 255'
  });
  const sparkCount = Math.floor(5 + intensity * 8);
  for (let i = 0; i < sparkCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = rand(80, 260) * intensity;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: rand(2, 4.5),
      life: rand(0.25, 0.55),
      maxLife: 0.55,
      color: tempDiff > 0 ? `255, ${Math.floor(rand(120, 200))}, 50` : `160, 220, 255`
    });
  }
}

function spawnDeathEffect(x, y, colorRGB, cause) {
  if (!settings.deaths) return;
  rings.push({
    x, y, r: 20, maxR: 140, life: 0.6, maxLife: 0.6,
    color: cause === 'burnout' ? '255, 90, 50' : colorRGB,
    lineWidth: 5
  });
  rings.push({
    x, y, r: 10, maxR: 90, life: 0.45, maxLife: 0.45,
    color: '255, 255, 255', lineWidth: 2
  });
  flashes.push({
    x, y, r: 55, life: 0.25, maxLife: 0.25,
    color: cause === 'burnout' ? '255, 120, 40' : colorRGB
  });
  const count = MOBILE ? 18 : 26;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + rand(-0.2, 0.2);
    const speed = rand(120, 420);
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: rand(2.5, 6),
      life: rand(0.5, 1.0),
      maxLife: 1.0,
      color: cause === 'burnout'
        ? `${Math.floor(rand(200, 255))}, ${Math.floor(rand(70, 140))}, 40`
        : colorRGB
    });
  }
  for (let i = 0; i < 8; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = rand(20, 90);
    debris.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: rand(6, 12),
      life: rand(0.8, 1.4),
      maxLife: 1.4,
      color: cause === 'burnout' ? '60, 50, 50' : '80, 80, 95'
    });
  }
}

function spawnDamageNumber(x, y, amount) {
  if (!settings.dmgNumbers) return;
  dmgNumbers.push({
    x: x + rand(-10, 10),
    y: y + rand(-10, 10),
    vy: -60,
    life: 0.7,
    maxLife: 0.7,
    text: '-' + Math.max(1, Math.round(amount * 10))
  });
}

function updateEffects(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy *= 0.94;
  }
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i];
    r.life -= dt;
    if (r.life <= 0) { rings.splice(i, 1); continue; }
    const t = 1 - r.life / r.maxLife;
    r.r = 10 + (r.maxR - 10) * t;
  }
  for (let i = flashes.length - 1; i >= 0; i--) {
    const f = flashes[i];
    f.life -= dt;
    if (f.life <= 0) flashes.splice(i, 1);
  }
  for (let i = debris.length - 1; i >= 0; i--) {
    const d = debris[i];
    d.life -= dt;
    if (d.life <= 0) { debris.splice(i, 1); continue; }
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.vx *= 0.9;
    d.vy *= 0.9;
    d.r += dt * 6;
  }
  for (let i = dmgNumbers.length - 1; i >= 0; i--) {
    const n = dmgNumbers[i];
    n.life -= dt;
    if (n.life <= 0) { dmgNumbers.splice(i, 1); continue; }
    n.y += n.vy * dt;
    n.vy *= 0.95;
  }
}

function inView(x, y, left, right, top, bottom, margin) {
  const m = margin || 0;
  return x + m >= left && x - m <= right && y + m >= top && y - m <= bottom;
}

function renderEffects(left, right, top, bottom) {
  const l = left === undefined ? -Infinity : left;
  const r = right === undefined ? Infinity : right;
  const t = top === undefined ? -Infinity : top;
  const b = bottom === undefined ? Infinity : bottom;

  for (const d of debris) {
    if (!inView(d.x, d.y, l, r, t, b, d.r + 4)) continue;
    const alpha = clamp(d.life / d.maxLife, 0, 1) * 0.5;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${d.color}, ${alpha})`;
    ctx.fill();
  }
  for (const f of flashes) {
    if (!inView(f.x, f.y, l, r, t, b, f.r * 2)) continue;
    const alpha = clamp(f.life / f.maxLife, 0, 1);
    const rr = f.r * (1.5 - alpha * 0.5);
    const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, rr);
    grad.addColorStop(0, `rgba(${f.color}, ${alpha * 0.8})`);
    grad.addColorStop(1, `rgba(${f.color}, 0)`);
    ctx.beginPath();
    ctx.arc(f.x, f.y, rr, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
  }
  for (const ring of rings) {
    if (!inView(ring.x, ring.y, l, r, t, b, ring.r + 6)) continue;
    const alpha = clamp(ring.life / ring.maxLife, 0, 1);
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${ring.color}, ${alpha})`;
    ctx.lineWidth = ring.lineWidth * alpha;
    ctx.stroke();
  }
  for (const p of particles) {
    if (!inView(p.x, p.y, l, r, t, b, p.r + 4)) continue;
    const alpha = clamp(p.life / p.maxLife, 0, 1);
    const pr = p.r * alpha;
    ctx.fillStyle = `rgba(${p.color}, ${alpha})`;
    if (p.shape === 'flake' || p.shape === 'diamond') {
      ctx.beginPath();
      if (p.shape === 'flake') {
        // Снежинка: три пересечённые линии.
        ctx.lineWidth = Math.max(1, pr * 0.45);
        ctx.strokeStyle = `rgba(${p.color}, ${alpha})`;
        for (let a = 0; a < 3; a++) {
          const ang = (a / 3) * Math.PI;
          ctx.moveTo(p.x - Math.cos(ang) * pr, p.y - Math.sin(ang) * pr);
          ctx.lineTo(p.x + Math.cos(ang) * pr, p.y + Math.sin(ang) * pr);
        }
        ctx.stroke();
      } else {
        // Ледяной осколок: повёрнутый квадрат.
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-pr, -pr, pr * 2, pr * 2);
        ctx.restore();
      }
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, pr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (const n of dmgNumbers) {
    if (!inView(n.x, n.y, l, r, t, b, 40)) continue;
    const alpha = clamp(n.life / n.maxLife, 0, 1);
    ctx.font = 'bold 15px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = `rgba(0,0,0,${alpha * 0.7})`;
    ctx.strokeText(n.text, n.x, n.y);
    ctx.fillStyle = `rgba(255, 90, 70, ${alpha})`;
    ctx.fillText(n.text, n.x, n.y);
  }
}

// ===== Аксессуары =====
function getAccessoryTop(accessory, r) {
  switch (accessory) {
    case 'hat': return r * 2.0;
    case 'crown': return r * 1.85;
    case 'halo': return r * 1.5;
    case 'ears': return r * 1.78;
    case 'horns': return r * 1.88;
    case 'antenna': return r * 1.9;
    case 'spikes': return r * 1.46;
    case 'santa': return r * 1.98;
    case 'antlers': return r * 2.1;
    case 'icecrown': return r * 2.1;
    default: return r;
  }
}

// Корона: обод повторяет круг фишки, зубцы стоят на верхней кромке обода.
function drawCrownShape(x, y, r, style) {
  const rx = r * 0.92;
  const baseY = y - r * 0.44;
  const topY = y - r * 1.0;
  const ryBase = r * 0.27;
  const ryTop = r * 0.12;
  const spikes = style.spikes || 5;
  const spikeH = r * style.height;
  const half = r * 0.13;

  if (style.glow) {
    ctx.shadowColor = style.glow;
    ctx.shadowBlur = 10;
  }
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = style.stroke;

  // Обод: нижний край идёт по краю фишки, поэтому углы не висят в воздухе.
  ctx.beginPath();
  ctx.ellipse(x, baseY, rx, ryBase, 0, Math.PI, 0, true);
  ctx.lineTo(x + rx, topY);
  ctx.ellipse(x, topY, rx, ryTop, 0, 0, Math.PI, true);
  ctx.closePath();
  ctx.fillStyle = style.fill;
  ctx.fill();
  ctx.stroke();

  for (let i = 0; i < spikes; i++) {
    const t = (i + 0.5) / spikes;
    const px = x - rx + 2 * rx * t;
    const edgeY = topY + ryTop * Math.sin(t * Math.PI);
    const h = spikeH * (i % 2 === 0 ? 1 : 0.72);
    ctx.beginPath();
    ctx.moveTo(px - half, edgeY + 1);
    ctx.lineTo(px, edgeY - h);
    ctx.lineTo(px + half, edgeY + 1);
    ctx.closePath();
    ctx.fillStyle = style.fill;
    ctx.fill();
    ctx.stroke();
    if (style.tipColor) {
      ctx.beginPath();
      ctx.arc(px, edgeY - h + r * 0.04, r * 0.07, 0, Math.PI * 2);
      ctx.fillStyle = style.tipColor;
      ctx.fill();
    }
  }

  // Камни по ободу.
  if (style.gems) {
    const midY = (baseY + topY) / 2;
    style.gems.forEach((gem, i) => {
      const px = x + (i - (style.gems.length - 1) / 2) * r * 0.42;
      const t = (px - (x - rx)) / (2 * rx);
      const gy = midY + ryBase * 0.35 * Math.sin(t * Math.PI);
      ctx.beginPath();
      ctx.arc(px, gy, r * 0.075, 0, Math.PI * 2);
      ctx.fillStyle = gem;
      ctx.fill();
    });
  }
  ctx.shadowBlur = 0;
}

function drawAccessory(p, x, y, r) {
  switch (p.head) {
    case 'hat': {
      // Поля шляпы: нижняя дуга повторяет край фишки, поэтому углы не висят.
      const brimBase = y - r * 0.58;
      const brimTop = y - r * 0.86;
      const brimRx = r * 0.96;
      const crownTop = y - r * 1.62;
      ctx.beginPath();
      ctx.ellipse(x, brimBase, brimRx, r * 0.3, 0, Math.PI, 0, true);
      ctx.lineTo(x + brimRx, brimTop);
      ctx.ellipse(x, brimTop, brimRx, r * 0.2, 0, 0, Math.PI, true);
      ctx.closePath();
      ctx.fillStyle = '#1f1f2e';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Тулово шляпы.
      ctx.fillStyle = '#2c2c40';
      ctx.beginPath();
      ctx.moveTo(x - r * 0.62, brimTop + r * 0.12);
      ctx.lineTo(x - r * 0.52, crownTop);
      ctx.lineTo(x + r * 0.52, crownTop);
      ctx.lineTo(x + r * 0.62, brimTop + r * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x, crownTop, r * 0.52, r * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();
      // Красная лента.
      ctx.fillStyle = '#ff4757';
      ctx.beginPath();
      ctx.ellipse(x, brimTop + r * 0.1, r * 0.62, r * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'glasses': {
      const yy = y - r * 0.35;
      const lensRx = r * 0.42;
      const lensRy = r * 0.32;
      const lx = x - r * 0.46;
      const rx = x + r * 0.46;

      ctx.beginPath();
      ctx.ellipse(lx, yy, lensRx, lensRy, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 15, 25, 0.9)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#0f0f19';
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(rx, yy, lensRx, lensRy, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 15, 25, 0.9)';
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(lx + lensRx, yy);
      ctx.lineTo(rx - lensRx, yy);
      ctx.strokeStyle = '#0f0f19';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(lx - lensRx * 0.3, yy - lensRy * 0.35, lensRx * 0.25, lensRy * 0.15, -0.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(rx - lensRx * 0.3, yy - lensRy * 0.35, lensRx * 0.25, lensRy * 0.15, -0.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fill();
      break;
    }
    case 'crown': {
      drawCrownShape(x, y, r, {
        fill: '#ffd32a',
        stroke: 'rgba(90, 60, 0, 0.55)',
        height: 0.62,
        spikes: 5,
        gems: ['#ff4757', '#54a0ff', '#ff4757']
      });
      break;
    }
    case 'halo': {
      const yy = y - r * 1.08;
      ctx.beginPath();
      ctx.ellipse(x, yy, r * 0.65, r * 0.2, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffe93b';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#ffe93b';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;
      break;
    }
    case 'ears': {
      // Основание ушей уходит внутрь фишки, поэтому уши растут из неё.
      const yy = y - r * 0.52;
      ctx.fillStyle = '#ff7f50';
      ctx.beginPath();
      ctx.moveTo(x - r * 0.72, yy + r * 0.12);
      ctx.lineTo(x - r * 0.44, y - r * 1.42);
      ctx.lineTo(x - r * 0.12, yy + r * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + r * 0.72, yy + r * 0.12);
      ctx.lineTo(x + r * 0.44, y - r * 1.42);
      ctx.lineTo(x + r * 0.12, yy + r * 0.02);
      ctx.closePath();
      ctx.fill();
      const ny = yy - r * 0.07;
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.moveTo(x - r * 0.56, ny + r * 0.02);
      ctx.lineTo(x - r * 0.44, y - r * 1.16);
      ctx.lineTo(x - r * 0.24, ny - r * 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + r * 0.56, ny + r * 0.02);
      ctx.lineTo(x + r * 0.44, y - r * 1.16);
      ctx.lineTo(x + r * 0.24, ny - r * 0.04);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'horns': {
      const yy = y - r * 0.7;
      ctx.fillStyle = '#2ed573';
      ctx.beginPath();
      ctx.moveTo(x - r * 0.55, yy);
      ctx.quadraticCurveTo(x - r * 0.9, yy - r * 0.9, x - r * 0.3, yy - r * 0.95);
      ctx.quadraticCurveTo(x - r * 0.35, yy - r * 0.4, x - r * 0.2, yy);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + r * 0.55, yy);
      ctx.quadraticCurveTo(x + r * 0.9, yy - r * 0.9, x + r * 0.3, yy - r * 0.95);
      ctx.quadraticCurveTo(x + r * 0.35, yy - r * 0.4, x + r * 0.2, yy);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'antenna': {
      const yy = y - r * 0.7;
      ctx.strokeStyle = '#f7b731';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x, yy);
      ctx.lineTo(x, yy - r * 0.75);
      ctx.stroke();
      ctx.fillStyle = '#ff4757';
      ctx.beginPath();
      ctx.arc(x, yy - r * 0.8, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      break;
    }
    case 'spikes': {
      const count = 8;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const bx = x + Math.cos(a) * r * 0.92;
        const by = y + Math.sin(a) * r * 0.92;
        const tx = x + Math.cos(a) * r * 1.28;
        const ty = y + Math.sin(a) * r * 1.28;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(tx, ty);
        ctx.lineTo(bx + Math.cos(a + 1.57) * 3, by + Math.sin(a + 1.57) * 3);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    // ===== Новогодняя косметика =====
    case 'santa': {
      const brimY = y - r * 0.6;
      const tipX = x + r * 0.62;
      const tipY = y - r * 1.38;
      // Красный колпак: мягкий, загнутый вправо.
      ctx.fillStyle = '#e0313f';
      ctx.beginPath();
      ctx.moveTo(x - r * 0.78, brimY + r * 0.04);
      ctx.bezierCurveTo(x - r * 0.82, y - r * 1.2, x - r * 0.48, y - r * 1.62, x - r * 0.04, y - r * 1.64);
      ctx.bezierCurveTo(x + r * 0.28, y - r * 1.66, x + r * 0.5, y - r * 1.52, tipX, tipY);
      ctx.bezierCurveTo(x + r * 0.44, y - r * 1.22, x + r * 0.72, y - r * 0.86, x + r * 0.78, brimY + r * 0.04);
      ctx.closePath();
      ctx.fill();
      // Белая опушка: нижняя дуга повторяет край фишки, не вылезая за неё.
      ctx.fillStyle = '#f6f7ff';
      ctx.beginPath();
      ctx.ellipse(x, y - r * 0.4, r * 0.9, r * 0.25, 0, Math.PI, 0, true);
      ctx.lineTo(x + r * 0.9, y - r * 0.7);
      ctx.ellipse(x, y - r * 0.7, r * 0.9, r * 0.18, 0, 0, Math.PI, true);
      ctx.closePath();
      ctx.fill();
      // Помпон на загнутом кончике.
      ctx.beginPath();
      ctx.arc(tipX, tipY, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'antlers': {
      ctx.strokeStyle = '#8a5a33';
      ctx.lineWidth = Math.max(2, r * 0.12);
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        const bx = x + side * r * 0.45;
        const by = y - r * 0.75;
        const tx = x + side * r * 0.85;
        const ty = y - r * 1.6;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + side * r * 0.62, y - r * 1.15);
        ctx.lineTo(x + side * r * 0.3, y - r * 1.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + side * r * 0.76, y - r * 1.4);
        ctx.lineTo(x + side * r * 1.05, y - r * 1.82);
        ctx.stroke();
      }
      // Снег на кончиках рогов.
      ctx.fillStyle = '#eef6ff';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(x + side * r * 0.85, y - r * 1.6, r * 0.13, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + side * r * 1.05, y - r * 1.82, r * 0.11, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'icecrown': {
      drawCrownShape(x, y, r, {
        fill: 'rgba(150, 230, 255, 0.92)',
        stroke: 'rgba(235, 252, 255, 0.95)',
        glow: '#7fe4ff',
        height: 0.85,
        spikes: 5,
        tipColor: '#ffffff',
        gems: ['#ffffff', '#bfefff', '#ffffff']
      });
      break;
    }
  }
}

// Частицы шлейфа за игроком или ботом.
function spawnTrailParticles(p) {
  const style = TRAIL_STYLES[p.trail];
  if (!style) return;
  if (particles.length > 420) return;
  const count = p.isPlayer ? 2 : 1;
  // Частицы появляются за фишкой, а не в её центре.
  const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy) || 1;
  const backX = p.x - (p.vx / speed) * p.radius * 0.95;
  const backY = p.y - (p.vy / speed) * p.radius * 0.95;
  for (let k = 0; k < count; k++) {
    const color = style.colors[(Math.random() * style.colors.length) | 0];
    particles.push({
      x: backX + rand(-7, 7),
      y: backY + rand(-7, 7),
      vx: -p.vx * 18 + rand(-10, 10),
      vy: -p.vy * 18 + rand(-10, 10),
      r: rand(style.r[0], style.r[1]),
      life: style.life,
      maxLife: style.life,
      color,
      shape: style.shape
    });
  }
}

// Вспышка частиц при рывке.
function spawnDashBurst(p) {
  const style = DASH_STYLES[p.dash];
  if (!style) return;
  if (particles.length > 420) return;
  for (let k = 0; k < style.count; k++) {
    const a = Math.random() * Math.PI * 2;
    const sp = rand(style.speed * 40, style.speed * 110);
    particles.push({
      x: p.x + Math.cos(a) * p.radius * 0.5,
      y: p.y + Math.sin(a) * p.radius * 0.5,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      r: rand(style.r[0], style.r[1]),
      life: style.life,
      maxLife: style.life,
      color: style.colors[(Math.random() * style.colors.length) | 0],
      shape: style.shape
    });
  }
}

// ===== Игрок =====
class Player {
  constructor(x, y, isPlayer = false, name = '', customColor = null) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.hp = MAX_HP;
    this.temp = 0;
    this.isPlayer = isPlayer;
    this.name = name;
    this.dead = false;

    if (isPlayer) {
      this.color = customColor || settings.color;
    } else {
      this.color = customColor || BOT_COLORS[Math.floor(Math.random() * BOT_COLORS.length)];
    }

    this.head = isPlayer
      ? settings.head
      : HEAD_POOL[Math.floor(Math.random() * HEAD_POOL.length)];
    this.trail = isPlayer
      ? settings.trail
      : (Math.random() < 0.22 ? TRAIL_POOL[Math.floor(Math.random() * TRAIL_POOL.length)] : 'none');
    this.dash = isPlayer
      ? settings.dash
      : (Math.random() < 0.22 ? DASH_POOL[Math.floor(Math.random() * DASH_POOL.length)] : 'none');

    this.radius = 22;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.invuln = 0;
    this.thinkTimer = 0;
    this.targetX = x;
    this.targetY = y;
    this.botWantDash = false;
    this.botAttackMode = false;

    this.interestAngle = Math.random() * Math.PI * 2;
    this.interestTimer = rand(2, 5);

    this.overheatThreshold = isPlayer ? 95 : rand(86, 97);
    this.reckless = !isPlayer && Math.random() < BOT_RECKLESS_CHANCE;
    this.duelTarget = null;
    this.duelTimer = 0;

    this.damageDealt = 0;
    this.kills = 0;
    this.maxTemp = 0;
    this.timeInZone = 0;
    this.survivalTime = 0;
    this.deathCause = null;
    this.lastAttacker = null;
    this.healedTotal = 0;

    this.hitAnim = 0;
    this.tiltX = 0;
    this.tiltY = 0;
    this.bobPhase = Math.random() * Math.PI * 2;

    this.combatAura = null;
    this.dmgPopupCooldown = 0;
    this.removeTimer = 1.2;
    this.inZone = false;
  }

  get speed() {
    const base = this.isPlayer ? MOVE_SPEED : BOT_MOVE_SPEED;
    const heatRatio = clamp(this.temp / BURNOUT_TEMP, 0, 1);
    return base * (1 + heatRatio * 0.45);
  }

  update(dt, zones, heals) {
    if (this.dead) return;
    this.survivalTime += dt;
    if (this.invuln > 0) this.invuln -= dt;
    if (this.dashCooldown > 0) this.dashCooldown -= dt;
    if (this.hitAnim > 0) this.hitAnim -= dt * 4;
    if (this.dmgPopupCooldown > 0) this.dmgPopupCooldown -= dt;
    this.bobPhase += dt * 3;

    let moveX = 0, moveY = 0;
    let wantDash = false;

    if (this.isPlayer) {
      if (settings.controls === 'keyboard') {
        let kx = 0, ky = 0;
        if (keys['KeyW'] || keys['ArrowUp']) ky -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) ky += 1;
        if (keys['KeyA'] || keys['ArrowLeft']) kx -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) kx += 1;
        if (kx !== 0 || ky !== 0) {
          const len = Math.hypot(kx, ky);
          moveX = kx / len;
          moveY = ky / len;
        }
      } else if (settings.controls === 'joystick' || settings.controls === 'tap') {
        const t = touchMoveVector();
        if (t.active) {
          moveX = t.x;
          moveY = t.y;
        }
      } else {
        const dx = mouse.x - W / 2;
        const dy = mouse.y - H / 2;
        const d = Math.hypot(dx, dy);
        if (d > 3) { moveX = dx / d; moveY = dy / d; }
      }
      wantDash = dashPressed();
    } else {
      this.thinkTimer -= dt;
      this.interestTimer -= dt;
      if (this.interestTimer <= 0) {
        this.interestAngle = Math.random() * Math.PI * 2;
        this.interestTimer = rand(2, 5);
      }
      if (this.thinkTimer <= 0) {
        this.thinkTimer = rand(0.3, 0.8);
        this.chooseBotAction(zones, heals);
      }
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const d = Math.hypot(dx, dy);
      if (d > 5) { moveX = dx / d; moveY = dy / d; }
      if (this.botWantDash && this.dashCooldown <= 0) {
        wantDash = true;
        this.botWantDash = false;
      }
    }

    // Рывок без направления не тратит тепло и не срабатывает.
    if (wantDash && (moveX !== 0 || moveY !== 0) && this.dashCooldown <= 0) {
      this.dashTimer = DASH_DURATION;
      this.dashCooldown = DASH_COOLDOWN;
      this.temp = clamp(this.temp + HEAT_FROM_DASH, 0, BURNOUT_TEMP);
      this.vx = moveX * DASH_SPEED;
      this.vy = moveY * DASH_SPEED;
      spawnDashBurst(this);

      if (this.isPlayer) {
        playDashSound(true, 1, false);
      } else {
        const now = performance.now();
        if (now - lastBotDashSound > 90) {
          const sv = spatialVolume(this.x, this.y);
          if (sv > 0.15) {
            playDashSound(false, sv, true);
            lastBotDashSound = now;
          }
        }
      }
    }

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.vx *= 0.9;
      this.vy *= 0.9;
    } else {
      this.vx = moveX * this.speed;
      this.vy = moveY * this.speed;
      if (moveX !== 0 || moveY !== 0) {
        this.temp = clamp(this.temp + HEAT_FROM_MOVE * dt, 0, BURNOUT_TEMP);
      }
    }

    this.tiltX += (this.vx * 0.04 - this.tiltX) * Math.min(1, dt * 8);
    this.tiltY += (this.vy * 0.04 - this.tiltY) * Math.min(1, dt * 8);

    if (this.temp > this.maxTemp) {
      this.maxTemp = this.temp;
    }

    this.x += this.vx * dt * 60;
    this.y += this.vy * dt * 60;

    if (this.trail !== 'none' && (Math.abs(this.vx) > 0.5 || Math.abs(this.vy) > 0.5)) {
      spawnTrailParticles(this);
    }

    if (this.temp >= BURNOUT_TEMP) {
      this.dead = true;
      this.deathCause = 'burnout';
      onPlayerDeath(this, 'burnout', null);
      return;
    }

    let coolRate = COOL_RATE;
    let inZone = false;
    for (const z of zones) {
      if (dist2(this.x, this.y, z.x, z.y) < z.r * z.r) {
        coolRate = COOL_ZONE_RATE;
        inZone = true;
        break;
      }
    }
    this.temp = clamp(this.temp - coolRate * dt, 0, BURNOUT_TEMP);
    this.inZone = inZone;
    if (inZone) this.timeInZone += dt;

    const healRange = this.radius + HEAL_RADIUS;
    const healRange2 = healRange * healRange;
    for (const h of heals) {
      if (h.timer > 0) continue;
      if (dist2(this.x, this.y, h.x, h.y) < healRange2) {
        if (this.hp < MAX_HP) {
          const missing = MAX_HP - this.hp;
          const healAmount = missing * HEAL_PERCENT;
          this.hp = Math.min(MAX_HP, this.hp + healAmount);
          this.healedTotal += healAmount;
        }
        h.timer = HEAL_RESPAWN_TIME;
        h.pickupX = h.x;
        h.pickupY = h.y;
      }
    }
  }

  chooseBotAction(zones, heals) {
    if (this.duelTimer > 0) this.duelTimer -= 0.5;
    if (this.duelTarget && (this.duelTarget.dead || this.duelTimer <= 0)) this.duelTarget = null;

    // Перегретый бот ищет охлаждение. Бесшабашные боты часто не успевают и сгорают.
    if (this.temp > this.overheatThreshold) {
      const shouldCool = !this.reckless || Math.random() < 0.45;
      let best = null, bestD = Infinity;
      if (shouldCool) {
        for (const z of zones) {
          const d = dist(this.x, this.y, z.x, z.y);
          if (d < bestD) { bestD = d; best = z; }
        }
      }
      if (best) {
        this.targetX = best.x;
        this.targetY = best.y;
        this.botAttackMode = false;
        return;
      }
    }

    if (this.hp < MAX_HP * (this.reckless ? 0.22 : 0.35)) {
      let best = null, bestD = Infinity;
      for (const h of heals) {
        if (h.timer > 0) continue;
        const d = dist(this.x, this.y, h.x, h.y);
        if (d < bestD) { bestD = d; best = h; }
      }
      if (best) {
        this.targetX = best.x;
        this.targetY = best.y;
        this.botAttackMode = false;
        return;
      }
    }

    // Цель боя: ближайший враг. Иногда бот крепко цепляется за одну цель.
    let nearestEnemy = null, nearestD = Infinity;
    if (this.duelTarget) {
      nearestEnemy = this.duelTarget;
      nearestD = dist(this.x, this.y, nearestEnemy.x, nearestEnemy.y);
    } else {
      const searchRange = this.reckless ? 620 : 520;
      for (const p of players) {
        if (p === this || p.dead) continue;
        const d = dist(this.x, this.y, p.x, p.y);
        if (d < searchRange && d < nearestD) { nearestD = d; nearestEnemy = p; }
      }
    }

    if (nearestEnemy) {
      const tempDiff = this.temp - nearestEnemy.temp;
      const maxFightTemp = this.reckless ? 88 : 78;

      if ((this.reckless || tempDiff > -TEMP_DIFF_FOR_FIGHT) && this.temp < maxFightTemp) {
        this.targetX = nearestEnemy.x;
        this.targetY = nearestEnemy.y;
        this.botAttackMode = true;

        if (!this.duelTarget && Math.random() < 0.4) {
          this.duelTarget = nearestEnemy;
          this.duelTimer = rand(2, 4);
        }

        if (this.temp < 80) {
          if (tempDiff < 5 && Math.random() < BOT_AGGRESSION) this.botWantDash = true;
          if (nearestD < 170 && Math.random() < BOT_AGGRESSION + 0.1) this.botWantDash = true;
        }
        // Бесшабашный бот жмёт рывок даже на высокой температуре и воспламеняется сам.
        if (this.reckless && this.temp > 65 && Math.random() < 0.1) this.botWantDash = true;
      } else {
        this.botAttackMode = false;
        const dx = this.x - nearestEnemy.x;
        const dy = this.y - nearestEnemy.y;
        const d = Math.hypot(dx, dy) || 1;
        this.targetX = this.x + (dx / d) * 400;
        this.targetY = this.y + (dy / d) * 400;

        if (this.temp < 60 && Math.random() < 0.3) this.botWantDash = true;
      }
      return;
    }

    let nearbyBots = 0;
    let avgX = 0, avgY = 0;
    for (const p of players) {
      if (p === this || p.dead || p.isPlayer) continue;
      const d = dist(this.x, this.y, p.x, p.y);
      if (d < 200) {
        nearbyBots++;
        avgX += p.x;
        avgY += p.y;
      }
    }
    if (nearbyBots >= 2) {
      avgX /= nearbyBots;
      avgY /= nearbyBots;
      const dx = this.x - avgX;
      const dy = this.y - avgY;
      const d = Math.hypot(dx, dy) || 1;
      this.targetX = this.x + (dx / d) * 320;
      this.targetY = this.y + (dy / d) * 320;
      return;
    }

    if (this.temp > 45) {
      let best = null, bestD = Infinity;
      for (const z of zones) {
        const d = dist(this.x, this.y, z.x, z.y);
        if (d < bestD) { bestD = d; best = z; }
      }
      if (best) {
        this.targetX = best.x;
        this.targetY = best.y;
        return;
      }
    }

    const distToTarget = dist(this.x, this.y, this.targetX, this.targetY);
    if (distToTarget < 60) {
      this.interestAngle += rand(-1.2, 1.2);
      const range = rand(200, 500);
      this.targetX = this.x + Math.cos(this.interestAngle) * range;
      this.targetY = this.y + Math.sin(this.interestAngle) * range;
    }
  }

  draw() {
    if (this.dead) return;
    const r = this.radius;
    const heatRatio = this.temp / BURNOUT_TEMP;

    const bob = settings.bob ? Math.sin(this.bobPhase) * 2 : 0;
    const drawY = this.y + bob;

    const hitScale = 1 - Math.max(0, this.hitAnim) * 0.15;
    const rx = r * hitScale;
    const ry = r * hitScale;

    ctx.beginPath();
    ctx.ellipse(this.x + this.tiltX * 2, this.y + r * 0.9 + 6, rx * 1.05, ry * 0.55, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill();

    if (heatRatio > 0.1) {
      const glowR = r + 10 + heatRatio * 25;
      const grad = ctx.createRadialGradient(this.x, drawY, r, this.x, drawY, glowR);
      grad.addColorStop(0, `rgba(255, ${Math.floor(100 - heatRatio * 100)}, 50, ${0.35 * heatRatio})`);
      grad.addColorStop(1, 'rgba(255,100,50,0)');
      ctx.beginPath();
      ctx.arc(this.x, drawY, glowR, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    let baseR = 78, baseG = 205, baseB = 196;
    if (this.color.startsWith('#')) {
      baseR = parseInt(this.color.slice(1, 3), 16);
      baseG = parseInt(this.color.slice(3, 5), 16);
      baseB = parseInt(this.color.slice(5, 7), 16);
    }

    const rCol = Math.floor(baseR + (255 - baseR) * heatRatio * 0.85);
    const gCol = Math.floor(baseG + (80 - baseG) * heatRatio * 0.85);
    const bCol = Math.floor(baseB + (40 - baseB) * heatRatio * 0.85);

    ctx.beginPath();
    ctx.ellipse(this.x, drawY + ry * 0.15, rx * 1.02, ry * 0.95, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgb(${Math.floor(rCol * 0.72)}, ${Math.floor(gCol * 0.72)}, ${Math.floor(bCol * 0.72)})`;
    ctx.fill();

    const bodyGrad = ctx.createRadialGradient(
      this.x - rx * 0.35, drawY - ry * 0.35, rx * 0.1,
      this.x, drawY, rx * 1.1
    );
    bodyGrad.addColorStop(0, `rgb(${Math.min(255, rCol + 60)}, ${Math.min(255, gCol + 60)}, ${Math.min(255, bCol + 60)})`);
    bodyGrad.addColorStop(0.5, `rgb(${rCol}, ${gCol}, ${bCol})`);
    bodyGrad.addColorStop(1, `rgb(${Math.floor(rCol * 0.75)}, ${Math.floor(gCol * 0.75)}, ${Math.floor(bCol * 0.75)})`);

    ctx.beginPath();
    ctx.ellipse(this.x, drawY, rx * 0.95, ry * 0.95, 0, 0, Math.PI * 2);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    ctx.lineWidth = this.isPlayer ? 3 : 1.5;
    ctx.strokeStyle = this.isPlayer ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.45)';
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(this.x - rx * 0.32, drawY - ry * 0.38, rx * 0.28, ry * 0.16, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(this.x - rx * 0.45, drawY - ry * 0.15, rx * 0.1, ry * 0.06, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fill();

    if (!this.isPlayer && this.botAttackMode) {
      ctx.beginPath();
      ctx.arc(this.x, drawY, r + 4, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 70, 70, ${0.3 + heatRatio * 0.5})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (this.isPlayer && this.combatAura === 'hot') {
      ctx.beginPath();
      ctx.arc(this.x, drawY, r + 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 180, 60, 0.75)';
      ctx.lineWidth = 3;
      ctx.stroke();
    } else if (this.isPlayer && this.combatAura === 'cold') {
      ctx.beginPath();
      ctx.arc(this.x, drawY, r + 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(100, 180, 255, 0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (this.invuln > 0) {
      ctx.beginPath();
      ctx.arc(this.x, drawY, r + 6, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    drawAccessory(this, this.x, drawY, r);

    const nameLift = getAccessoryTop(this.head, r) + 14;

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 3;
    ctx.strokeText(this.name, this.x, drawY - nameLift);
    ctx.fillText(this.name, this.x, drawY - nameLift);

    if (this.hp < MAX_HP) {
      const barW = r * 2;
      const barH = 6;
      const barX = this.x - r;
      const barY = drawY - nameLift + 6;
      const hpRatio = clamp(this.hp / MAX_HP, 0, 1);

      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);

      const hpColor = hpRatio > 0.5
        ? `rgb(${Math.floor(255 - (hpRatio - 0.5) * 2 * 180)}, 220, 100)`
        : `rgb(255, ${Math.floor(hpRatio * 2 * 180)}, 80)`;
      ctx.fillStyle = hpColor;
      ctx.fillRect(barX, barY, barW * hpRatio, barH);
    }
  }
}

// ===== Зоны охлаждения =====
class CoolZone {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.r = ZONE_RADIUS;
    this.pulse = Math.random() * Math.PI * 2;
  }
  update(dt) { this.pulse += dt * 1.5; }
  draw() {
    // Зона не двигается, поэтому градиент делаем один раз,
    // а пульсацию показываем через прозрачность.
    if (!this.grad) {
      this.grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r);
      this.grad.addColorStop(0, 'rgba(80, 180, 255, 0.26)');
      this.grad.addColorStop(0.7, 'rgba(80, 180, 255, 0.16)');
      this.grad.addColorStop(1, 'rgba(80, 180, 255, 0)');
    }
    ctx.globalAlpha = clamp((0.12 + Math.sin(this.pulse) * 0.04) / 0.16, 0.4, 1);
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = this.grad;
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(80, 180, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

// ===== Аптечка =====
class HealOrb {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.timer = 0;
    this.pulse = Math.random() * Math.PI * 2;
    this.pickupX = x;
    this.pickupY = y;
  }
  update(dt) {
    this.pulse += dt * 2.5;
    if (this.timer > 0) {
      this.timer -= dt;
      if (this.timer <= 0) {
        const angle = Math.random() * Math.PI * 2;
        const r = rand(HEAL_RESPAWN_MIN_DIST, HEAL_RESPAWN_MAX_DIST);
        this.x = this.pickupX + Math.cos(angle) * r;
        this.y = this.pickupY + Math.sin(angle) * r;
        this.glowGrad = null;   // позиция изменилась — старый градиент не годится
        this.timer = 0;
      }
    }
  }
  draw() {
    if (this.timer > 0) return;
    const r = HEAL_RADIUS;
    const glow = 0.5 + Math.sin(this.pulse) * 0.2;
    const bob = Math.sin(this.pulse) * 3;

    // Свечение тоже с готовым градиентом: пульс — через прозрачность.
    if (!this.glowGrad) {
      this.glowGrad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, r * 2.2);
      this.glowGrad.addColorStop(0, 'rgba(46, 213, 115, 0.35)');
      this.glowGrad.addColorStop(1, 'rgba(46, 213, 115, 0)');
    }
    ctx.globalAlpha = glow;
    ctx.beginPath();
    ctx.arc(this.x, this.y + bob, r * 2.2, 0, Math.PI * 2);
    ctx.fillStyle = this.glowGrad;
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.beginPath();
    ctx.ellipse(this.x, this.y + r * 0.8 + 4, r * 0.9, r * 0.35, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(this.x, this.y + bob, r, 0, Math.PI * 2);
    ctx.fillStyle = '#2ed573';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.stroke();

    const cw = r * 0.9;
    const ch = r * 0.35;
    ctx.fillStyle = '#fff';
    ctx.fillRect(this.x - cw / 2, this.y + bob - ch / 2, cw, ch);
    ctx.fillRect(this.x - ch / 2, this.y + bob - cw / 2, ch, cw);
  }
}

// ===== Мир =====
function randomPointInDisk(radius, cx = 0, cy = 0) {
  const angle = Math.random() * Math.PI * 2;
  const r = Math.sqrt(Math.random()) * radius;
  return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
}

function createBotAt(x, y, usedNames) {
  const botName = generateRandomName(usedNames);
  const botColor = BOT_COLORS[Math.floor(Math.random() * BOT_COLORS.length)];
  const p = new Player(x, y, false, botName, botColor);
  p.invuln = RESPAWN_INVULN;
  p.temp = rand(0, BOT_START_TEMP_MAX);
  p.maxTemp = p.temp;
  return p;
}

function createInitialWorld() {
  for (let i = 0; i < INITIAL_ZONES; i++) {
    const pt = randomPointInDisk(INITIAL_WORLD_RADIUS, 0, 0);
    zones.push(new CoolZone(pt.x, pt.y));
  }
  for (let i = 0; i < INITIAL_HEALS; i++) {
    const pt = randomPointInDisk(INITIAL_WORLD_RADIUS, 0, 0);
    heals.push(new HealOrb(pt.x, pt.y));
  }
  const usedNames = new Set([currentNick]);
  const botPalette = [...BOT_COLORS].sort(() => Math.random() - 0.5);
  for (let i = 0; i < BOT_COUNT; i++) {
    const pt = randomPointInDisk(INITIAL_WORLD_RADIUS, 0, 0);
    const p = createBotAt(pt.x, pt.y, usedNames);
    p.color = botPalette[i % botPalette.length];
    players.push(p);
  }
}

let streamTimer = 0;

function maintainInfiniteWorld(dt) {
  if (!player || player.dead) return;

  streamTimer -= dt;
  if (streamTimer > 0) return;
  streamTimer = 0.25;

  // Чистка далёкого мира — раз в 0.25 с, а не каждый кадр.
  const CULL_DIST = STREAM_RADIUS * 1.8;
  zones = zones.filter(z => dist(z.x, z.y, player.x, player.y) < CULL_DIST);
  heals = heals.filter(h => dist(h.x, h.y, player.x, player.y) < CULL_DIST);
  players = players.filter(p => p.isPlayer || p.dead || dist(p.x, p.y, player.x, player.y) < CULL_DIST);

  const usedNames = new Set(players.map(p => p.name));

  const nearbyBots = players.filter(p => !p.dead && !p.isPlayer &&
    dist(p.x, p.y, player.x, player.y) <= STREAM_RADIUS).length;

  if (nearbyBots < BOT_COUNT) {
    const need = BOT_COUNT - nearbyBots;
    for (let i = 0; i < Math.min(need, 2); i++) {
      const pt = randomPointInDisk(EXTRA_SPAWN_RADIUS, player.x, player.y);
      players.push(createBotAt(pt.x, pt.y, usedNames));
    }
  }

  const nearbyZones = zones.filter(z =>
    dist(z.x, z.y, player.x, player.y) <= STREAM_RADIUS).length;
  const targetZonesNearby = 14;
  if (nearbyZones < targetZonesNearby) {
    for (let i = 0; i < 2; i++) {
      const pt = randomPointInDisk(EXTRA_SPAWN_RADIUS, player.x, player.y);
      zones.push(new CoolZone(pt.x, pt.y));
    }
  }

  const nearbyHeals = heals.filter(h =>
    dist(h.x, h.y, player.x, player.y) <= STREAM_RADIUS && h.timer <= 0).length;
  const targetHealsNearby = 26;
  if (nearbyHeals < targetHealsNearby) {
    for (let i = 0; i < 3; i++) {
      const pt = randomPointInDisk(EXTRA_SPAWN_RADIUS, player.x, player.y);
      heals.push(new HealOrb(pt.x, pt.y));
    }
  }
}

// ===== Состояние игры =====
let players = [];
let zones = [];
let heals = [];
let player = null;
let running = false;
let gameEnded = true;
let gameStartTime = 0;
let deathFeed = [];
let currentNick = 'Игрок';
let paused = false;
let reviveUsed = false;
let adPausedGame = false;

// Мосты для внешних модулей (mobile.js, yandex.js)
window.getGameState = function () {
  return {
    running,
    paused,
    gameEnded,
    started: !!player,
    controls: settings.controls,
    inMenu: !document.getElementById('mainMenu').classList.contains('hidden')
  };
};

window.onAdOpen = function () {
  adPausedGame = running && !paused && !gameEnded;
  paused = true;
  YandexSDK.gameplayStop();
};

window.onAdClose = function () {
  if (adPausedGame) {
    paused = false;
    lastTime = performance.now();
    YandexSDK.gameplayStart();
  }
  adPausedGame = false;
};

window.onYandexPause = function () {
  if (running && !gameEnded && !paused) openPauseMenu();
};

// ===== Снег =====
let menuSnow = null;
let pauseSnow = null;

function initSnow() {
  if (typeof createSnowfall !== 'function') return;
  const menuCanvas = document.getElementById('menuSnow');
  const pauseCanvas = document.getElementById('pauseSnow');
  if (menuCanvas) menuSnow = createSnowfall(menuCanvas, { density: 0.00022, maxFlakes: 180, speed: 1 });
  if (pauseCanvas) pauseSnow = createSnowfall(pauseCanvas, { density: 0.0009, maxFlakes: 60, speed: 0.8, minFlakes: 14 });
}

function updateSnow() {
  const menuOpen = !document.getElementById('mainMenu').classList.contains('hidden');
  const pauseOpen = document.getElementById('pauseModal').classList.contains('show');
  if (menuSnow) {
    if (menuOpen) menuSnow.start(); else menuSnow.stop();
  }
  if (pauseSnow) {
    if (pauseOpen) {
      pauseSnow.resize();
      pauseSnow.start();
      // Карточка паузы появляется с анимацией масштаба — пересчитываем размер после неё.
      setTimeout(() => {
        if (document.getElementById('pauseModal').classList.contains('show')) pauseSnow.resize();
      }, 400);
    } else {
      pauseSnow.stop();
    }
  }
}

// ===== Игра =====
function initGame() {
  player = new Player(0, 0, true, currentNick, settings.color);
  players = [player];
  zones = [];
  heals = [];

  createInitialWorld();

  particles = [];
  rings = [];
  flashes = [];
  debris = [];
  dmgNumbers = [];

  deathFeed = [];
  renderDeathFeed();

  running = true;
  paused = false;
  gameEnded = false;
  reviveUsed = false;
  streamTimer = 0;
  gameStartTime = performance.now();
  document.getElementById('resultModal').classList.remove('show');
  document.getElementById('pauseModal').classList.remove('show');
  document.getElementById('settingsModal').classList.remove('show');
  document.getElementById('rulesModal').classList.remove('show');
  updateSnow();
  YandexSDK.gameplayStart();
  syncBackGuard();
}

function restartGame() {
  if (!player) {
    startFromMenu();
    return;
  }
  initAudio();
  YandexSDK.gameplayStop();
  const go = () => {
    initGame();
    lastTime = performance.now();
    startLoop();
  };
  if (YandexSDK.canShowFullscreenAd()) {
    YandexSDK.showFullscreenAd(() => go());
  } else {
    go();
  }
}

function onRestartFromResult() {
  restartGame();
}

// ===== Меню =====
// Показываем или прячем ошибку ника под полем ввода.
function showNickError(message) {
  const el = document.getElementById('nickError');
  const input = document.getElementById('nickInput');
  if (el) {
    el.textContent = message || '';
    el.classList.toggle('show', !!message);
  }
  if (input) input.classList.toggle('invalid', !!message);
}

function clearNickError() {
  showNickError('');
}

function startFromMenu() {
  initAudio();
  const input = document.getElementById('nickInput');
  const raw = input ? input.value : '';
  const check = window.Nickname
    ? Nickname.check(raw)
    : { ok: true, value: String(raw || '') };
  if (!check.ok) {
    showNickError(t(check.error));
    return;
  }
  clearNickError();
  if (input && input.value !== check.value) input.value = check.value;
  let nick = (check.value || '').trim();
  if (nick.length === 0) nick = t('defaultNick');
  nick = nick.slice(0, 14);
  currentNick = nick;
  try { localStorage.setItem('burnout_nick', nick); } catch (e) {}

  document.getElementById('mainMenu').classList.add('hidden');
  document.getElementById('ingameSettingsIcon').style.display = 'flex';
  initGame();
  updateSnow();
  lastTime = performance.now();
  startLoop();
  YandexSDK.ready();
}

// ===== Кнопка «Назад» на телефоне =====
// Открытое меню добавляет запись в историю браузера. Нажатие «Назад»
// закрывает верхнее меню, как клавиша Esc.
let backGuard = false;

function topModal() {
  const isOpen = id => {
    const el = document.getElementById(id);
    return !!el && el.classList.contains('show');
  };
  if (isOpen('cosmeticsModal')) return 'cosmetics';
  if (isOpen('settingsModal')) return 'settings';
  if (isOpen('rulesModal')) return 'rules';
  if (isOpen('resultModal')) return 'result';
  if (isOpen('pauseModal')) return 'pause';
  return null;
}

function closeModalByKind(kind) {
  if (kind === 'cosmetics') closeCosmetics();
  else if (kind === 'settings') closeSettings();
  else if (kind === 'rules') closeRules();
  else if (kind === 'result') exitToMainMenu();
  else if (kind === 'pause') closePauseMenu();
}

// Приводит историю в соответствие с открытыми меню.
function syncBackGuard() {
  const open = !!topModal();
  if (open && !backGuard) {
    try {
      history.pushState({ burnoutBack: 1 }, '');
      backGuard = true;
    } catch (e) {
      backGuard = false;
    }
  } else if (!open && backGuard) {
    backGuard = false;
    try { history.back(); } catch (e) {}
  }
}

window.addEventListener('popstate', () => {
  backGuard = false;
  const kind = topModal();
  if (!kind) return;
  closeModalByKind(kind);
  syncBackGuard();
});

function openSettings(from) {
  initAudio();
  settingsOpenedFrom = from || 'menu';
  applySettingsToUI();
  document.getElementById('settingsCloseBtn').textContent = t('btnDone');
  if (settingsOpenedFrom === 'pause') {
    document.getElementById('pauseModal').classList.remove('show');
  }
  document.getElementById('settingsModal').classList.add('show');
  updateSnow();
  syncBackGuard();
}

function closeSettings() {
  document.getElementById('settingsModal').classList.remove('show');
  if (settingsOpenedFrom === 'pause') {
    document.getElementById('pauseModal').classList.add('show');
  }
  updateSnow();
  syncBackGuard();
}

// Косметика меняется только в главном меню, до старта матча.
function openCosmetics() {
  if (running && !gameEnded) return;
  initAudio();
  initCosmeticsPickers();
  applySettingsToUI();
  document.getElementById('cosmeticsModal').classList.add('show');
  syncBackGuard();
}

function closeCosmetics() {
  document.getElementById('cosmeticsModal').classList.remove('show');
  syncBackGuard();
}

function openRules() {
  initAudio();
  document.getElementById('rulesModal').classList.add('show');
  syncBackGuard();
}

function closeRules() {
  document.getElementById('rulesModal').classList.remove('show');
  syncBackGuard();
}

function openPauseMenu() {
  if (!running || gameEnded) return;
  paused = true;
  document.getElementById('pauseModal').classList.add('show');
  YandexSDK.gameplayStop();
  updateSnow();
  syncBackGuard();
}

function closePauseMenu() {
  paused = false;
  document.getElementById('pauseModal').classList.remove('show');
  lastTime = performance.now();
  YandexSDK.gameplayStart();
  updateSnow();
  syncBackGuard();
}

function exitToMainMenu() {
  const wasRunning = running;
  paused = false;
  running = false;
  gameEnded = true;
  if (wasRunning) YandexSDK.gameplayStop();
  document.getElementById('pauseModal').classList.remove('show');
  document.getElementById('settingsModal').classList.remove('show');
  document.getElementById('cosmeticsModal').classList.remove('show');
  document.getElementById('rulesModal').classList.remove('show');
  document.getElementById('resultModal').classList.remove('show');
  document.getElementById('mainMenu').classList.remove('hidden');
  document.getElementById('ingameSettingsIcon').style.display = 'none';
  initColorPicker();
  initCosmeticsPickers();
  applySettingsToUI();
  updateSnow();
  syncBackGuard();
}

// ===== Лента смертей =====
function addDeathFeedEntry(html) {
  deathFeed.unshift(html);
  if (deathFeed.length > 3) deathFeed.length = 3;
  renderDeathFeed();
}

function renderDeathFeed() {
  const el = document.getElementById('deathFeed');
  if (!el) return;
  el.innerHTML = deathFeed.slice(0, 3).map(h => `<div class="death-row">${h}</div>`).join('');
  const card = document.getElementById('deathFeedCard');
  if (card) card.style.display = deathFeed.length ? '' : 'none';
}

// ===== Смерть =====
function onPlayerDeath(p, cause, killer) {
  if (cause === 'burnout') {
    addDeathFeedEntry(`<span class="df-victim">${escapeHtml(p.name)}</span> <span class="df-burn">${t('dfBurned')}</span>`);
    const vol = p.isPlayer ? 1 : spatialVolume(p.x, p.y);
    playBurnoutSound(p.isPlayer, vol, !p.isPlayer);
  } else {
    const killerName = killer ? escapeHtml(killer.name) : t('dfUnknown');
    addDeathFeedEntry(`<span class="df-killer">${killerName}</span> ${t('dfKilled')} <span class="df-victim">${escapeHtml(p.name)}</span>`);
    const vol = p.isPlayer ? 1 : spatialVolume(p.x, p.y);
    const isBotOnly = !p.isPlayer && !(killer && killer.isPlayer);
    playKillSound(p.isPlayer, killer && killer.isPlayer, vol, isBotOnly);
  }

  const colorRGB = hexToRgbStr(p.color);
  spawnDeathEffect(p.x, p.y, colorRGB, cause);

  if (p.isPlayer) {
    setTimeout(() => handlePlayerDeathWithAd(killer), 600);
  }
}

function handlePlayerDeathWithAd(killer) {
  if (gameEnded) return;
  endGame(killer);
}

// ===== Возрождение за рекламу =====
function grantRevive() {
  if (reviveUsed) return;
  if (!player || !player.dead) return;
  reviveUsed = true;
  player.dead = false;
  player.deathCause = null;
  player.hp = MAX_HP;
  player.temp = 0;
  player.invuln = 2.5;
  gameEnded = false;
  running = true;
  paused = false;
  document.getElementById('resultModal').classList.remove('show');
  YandexSDK.gameplayStart();
  lastTime = performance.now();
  startLoop();
  syncBackGuard();
}

function tryReviveWithAd() {
  if (reviveUsed) return;
  const btn = document.getElementById('btnRevive');
  if (btn) btn.disabled = true;
  const done = () => { if (btn) btn.disabled = false; };
  if (!YandexSDK.isAvailable()) { grantRevive(); done(); return; }
  YandexSDK.showRewardedAd(grantRevive, done);
}

// ===== Завершение игры =====
function endGame(killer) {
  if (gameEnded) return;
  gameEnded = true;
  running = false;
  paused = false;
  document.getElementById('pauseModal').classList.remove('show');
  document.getElementById('settingsModal').classList.remove('show');
  document.getElementById('rulesModal').classList.remove('show');
  updateSnow();
  YandexSDK.gameplayStop();

  const survival = (performance.now() - gameStartTime) / 1000;
  const modal = document.getElementById('resultModal');
  const title = document.getElementById('modalTitle');
  const subtitle = document.getElementById('modalSubtitle');
  const statsGrid = document.getElementById('statsGrid');

  title.textContent = t('resultTitle');
  title.className = 'modal-title lose';
  if (player.deathCause === 'burnout') {
    subtitle.textContent = t('resultBurnout');
  } else {
    subtitle.textContent = t('resultKilled', {
      name: killer ? killer.name : t('resultOpponent')
    });
  }

  const aliveCount = players.filter(p => !p.dead).length;

  const stats = [
    { label: t('statPlace'), value: `${aliveCount + 1}`, cls: '' },
    { label: t('statTime'), value: fmtTime(survival), cls: '' },
    { label: t('statDamage'), value: Math.round(player.damageDealt), cls: 'good' },
    { label: t('statKills'), value: player.kills, cls: 'good' },
    { label: t('statMaxTemp'), value: Math.round(player.maxTemp) + '%', cls: player.maxTemp > 90 ? 'bad' : 'warn' },
    { label: t('statZones'), value: fmtTime(player.timeInZone), cls: '' }
  ];

  statsGrid.innerHTML = stats.map(s => `
    <div class="stat-item">
      <span class="stat-label">${s.label}</span>
      <span class="stat-value ${s.cls}">${s.value}</span>
    </div>
  `).join('');

  const reviveBtn = document.getElementById('btnRevive');
  if (reviveBtn) {
    reviveBtn.style.display = reviveUsed ? 'none' : '';
    reviveBtn.disabled = false;
  }

  modal.classList.add('show');
  syncBackGuard();
}

// ===== Бой =====
let collisionEffectCooldown = 0;

function handleCombat(dt) {
  if (collisionEffectCooldown > 0) collisionEffectCooldown -= dt;

  if (player && !player.dead) player.combatAura = null;

  for (let i = 0; i < players.length; i++) {
    const a = players[i];
    if (a.dead || a.invuln > 0) continue;
    for (let j = i + 1; j < players.length; j++) {
      const b = players[j];
      if (b.dead || b.invuln > 0) continue;

      const d = dist(a.x, a.y, b.x, b.y);
      if (d < a.radius + b.radius) {
        const overlap = (a.radius + b.radius) - d;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dd = Math.hypot(dx, dy) || 1;
        const pushX = (dx / dd) * (overlap / 2);
        const pushY = (dy / dd) * (overlap / 2);

        a.x -= pushX; a.y -= pushY;
        b.x += pushX; b.y += pushY;

        a.hitAnim = 1;
        b.hitAnim = 1;

        const tempDiff = a.temp - b.temp;
        if (Math.abs(tempDiff) >= MIN_TEMP_DIFF_FOR_DMG) {
          const hotter = tempDiff > 0 ? a : b;
          const colder = tempDiff > 0 ? b : a;
          // Боты бьют друг друга сильнее: так они чаще убивают друг друга.
          const botPair = !a.isPlayer && !b.isPlayer;
          const dmg = CONTACT_DPS * dt * (1 + Math.abs(tempDiff) / 60) * (botPair ? 1.6 : 1);
          colder.hp -= dmg;
          hotter.damageDealt += dmg;
          colder.lastAttacker = hotter;

          if (hotter.isPlayer) player.combatAura = 'hot';
          if (colder.isPlayer) player.combatAura = 'cold';

          if (colder.dmgPopupCooldown <= 0) {
            spawnDamageNumber(colder.x, colder.y - colder.radius - 10, dmg);
            colder.dmgPopupCooldown = 0.25;
          }

          if (collisionEffectCooldown <= 0 && (hotter.isPlayer || colder.isPlayer || Math.random() < 0.35)) {
            const midX = (a.x + b.x) / 2;
            const midY = (a.y + b.y) / 2;
            spawnCollisionEffect(midX, midY, tempDiff);
            const intensity = clamp(Math.abs(tempDiff) / 40, 0.4, 1.3);
            const isBotOnly = !hotter.isPlayer && !colder.isPlayer;
            playCollisionSound(intensity, tempDiff > 0, spatialVolume(midX, midY), isBotOnly);
            collisionEffectCooldown = 0.12;
          }
        } else {
          if (collisionEffectCooldown <= 0 && (a.isPlayer || b.isPlayer)) {
            const midX = (a.x + b.x) / 2;
            const midY = (a.y + b.y) / 2;
            spawnCollisionEffect(midX, midY, 0);
            playCollisionSound(0.4, false, spatialVolume(midX, midY), false);
            collisionEffectCooldown = 0.25;
          }
        }
      }
    }
  }

  for (const p of players) {
    if (!p.dead && p.hp <= 0) {
      p.dead = true;
      p.deathCause = 'combat';
      let killer = p.lastAttacker;
      if (!killer || killer === p || killer.dead) {
        killer = null;
        let bestDamage = -1;
        for (const other of players) {
          if (other === p || other.dead) continue;
          if (dist(p.x, p.y, other.x, other.y) < 120 && other.damageDealt > bestDamage) {
            bestDamage = other.damageDealt;
            killer = other;
          }
        }
      }
      if (killer && killer !== p) killer.kills++;
      onPlayerDeath(p, 'combat', killer);
    }
  }
}

// ===== Рендер =====
// На телефоне экран маленький, поэтому картинка уменьшается и видно больше арены.
function cameraZoom() {
  if (!IS_TOUCH) return 1;
  return Math.max(0.55, Math.min(1, H / 700));
}

// Список живых игроков для отрисовки: один массив на всю игру, без мусора.
const aliveBuffer = [];

function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#0a0a12';
  ctx.fillRect(0, 0, W, H);

  const camX = player.x;
  const camY = player.y;
  const zoom = cameraZoom();

  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);

  if (settings.grid) drawGrid(camX, camY, zoom);

  // Видимая область в мировых координатах: всё за её краем не рисуем.
  const halfW = W / 2 / zoom;
  const halfH = H / 2 / zoom;
  const left = camX - halfW;
  const right = camX + halfW;
  const top = camY - halfH;
  const bottom = camY + halfH;

  for (const z of zones) {
    if (z.x + z.r < left || z.x - z.r > right || z.y + z.r < top || z.y - z.r > bottom) continue;
    z.draw();
  }
  for (const h of heals) {
    if (h.x + 30 < left || h.x - 30 > right || h.y + 30 < top || h.y - 30 > bottom) continue;
    h.draw();
  }

  aliveBuffer.length = 0;
  for (const p of players) if (!p.dead) aliveBuffer.push(p);
  aliveBuffer.sort((a, b) => a.temp - b.temp);
  for (const p of aliveBuffer) {
    const m = p.radius * 2 + 60;   // запас на имя, аксессуар и свечение
    if (p.x + m < left || p.x - m > right || p.y + m < top || p.y - m > bottom) continue;
    p.draw();
  }

  for (const p of aliveBuffer) {
    if (p === player) continue;
    const m = p.radius * 2 + 60;
    if (p.x + m < left || p.x - m > right || p.y + m < top || p.y - m > bottom) continue;
    const r = p.radius;
    const barW = r * 1.6;
    const barH = 3;
    const barX = p.x - barW / 2;
    const barY = p.y + r + 10;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(barX, barY, barW, barH);
    const hr = p.temp / BURNOUT_TEMP;
    ctx.fillStyle = `rgb(${Math.floor(78 + hr * 177)}, ${Math.floor(205 - hr * 135)}, ${Math.floor(196 - hr * 136)})`;
    ctx.fillRect(barX, barY, barW * hr, barH);
  }

  renderEffects(left, right, top, bottom);

  ctx.restore();
}

function drawGrid(camX, camY, zoom) {
  const step = 100;
  const halfW = W / 2 / zoom;
  const halfH = H / 2 / zoom;
  const x0 = Math.floor((camX - halfW) / step) * step;
  const x1 = camX + halfW;
  const y0 = Math.floor((camY - halfH) / step) * step;
  const y1 = camY + halfH;
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = x0; x <= x1; x += step) { ctx.moveTo(x, y0); ctx.lineTo(x, y1); }
  for (let y = y0; y <= y1; y += step) { ctx.moveTo(x0, y); ctx.lineTo(x1, y); }
  ctx.stroke();
}

// ===== Мини-карта =====
function renderMinimap() {
  const mctx = minimapCtx;
  const size = MINIMAP_SIZE;
  const range = MINIMAP_RANGE;
  const scale = size / (range * 2);

  mctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  mctx.clearRect(0, 0, size, size);
  mctx.fillStyle = 'rgba(10, 10, 20, 0.9)';
  mctx.fillRect(0, 0, size, size);

  mctx.strokeStyle = 'rgba(255,255,255,0.05)';
  mctx.lineWidth = 1;
  const gridStep = 500;
  const gridStepPx = gridStep * scale;
  const offsetX = (player.x % gridStep) * scale;
  const offsetY = (player.y % gridStep) * scale;
  // Вся сетка — одним путём и одним stroke вместо четырёх пачек линий.
  mctx.beginPath();
  for (let x = size / 2 - offsetX; x >= 0; x -= gridStepPx) {
    mctx.moveTo(x, 0); mctx.lineTo(x, size);
  }
  for (let x = size / 2 - offsetX; x <= size; x += gridStepPx) {
    mctx.moveTo(x, 0); mctx.lineTo(x, size);
  }
  for (let y = size / 2 - offsetY; y >= 0; y -= gridStepPx) {
    mctx.moveTo(0, y); mctx.lineTo(size, y);
  }
  for (let y = size / 2 - offsetY; y <= size; y += gridStepPx) {
    mctx.moveTo(0, y); mctx.lineTo(size, y);
  }
  mctx.stroke();

  const toMapX = (wx) => size / 2 + (wx - player.x) * scale;
  const toMapY = (wy) => size / 2 + (wy - player.y) * scale;

  for (const z of zones) {
    const mx = toMapX(z.x), my = toMapY(z.y);
    const mr = z.r * scale;
    mctx.beginPath();
    mctx.arc(mx, my, mr, 0, Math.PI * 2);
    mctx.fillStyle = 'rgba(80, 180, 255, 0.25)';
    mctx.fill();
    mctx.strokeStyle = 'rgba(80, 180, 255, 0.5)';
    mctx.lineWidth = 1;
    mctx.stroke();
  }

  for (const h of heals) {
    if (h.timer > 0) continue;
    const mx = toMapX(h.x), my = toMapY(h.y);
    if (mx < 0 || mx > size || my < 0 || my > size) continue;
    mctx.beginPath();
    mctx.arc(mx, my, 2.5, 0, Math.PI * 2);
    mctx.fillStyle = '#2ed573';
    mctx.fill();
  }

  for (const p of players) {
    if (p.dead || p.isPlayer) continue;
    const mx = toMapX(p.x), my = toMapY(p.y);
    if (mx < 0 || mx > size || my < 0 || my > size) continue;
    mctx.beginPath();
    mctx.arc(mx, my, 3, 0, Math.PI * 2);
    mctx.fillStyle = p.color;
    mctx.fill();
  }

  mctx.beginPath();
  mctx.arc(size / 2, size / 2, 4.5, 0, Math.PI * 2);
  mctx.fillStyle = player.color;
  mctx.fill();
  mctx.strokeStyle = '#fff';
  mctx.lineWidth = 1.5;
  mctx.stroke();
}

// ===== Таблица лидеров =====
let lastLeaderboardHtml = '';

function updateLeaderboard() {
  const sorted = [...players]
    .filter(p => !p.dead)
    .sort((a, b) => {
      if (b.kills !== a.kills) return b.kills - a.kills;
      return a.name.localeCompare(b.name);
    });

  const top = sorted.slice(0, 5);
  const playerInTop = top.includes(player);

  let html = '';
  top.forEach((p, idx) => {
    html += `<div class="lb-row ${p.isPlayer ? 'player-row' : ''}">
      <span class="lb-rank">#${idx + 1}</span>
      <span class="lb-name">${escapeHtml(p.name)}</span>
      <span class="lb-score">${p.kills}</span>
    </div>`;
  });

  if (!playerInTop && player && !player.dead) {
    const rank = sorted.indexOf(player) + 1;
    html += `<div class="lb-row player-row">
      <span class="lb-rank">#${rank}</span>
      <span class="lb-name">${escapeHtml(player.name)}</span>
      <span class="lb-score">${player.kills}</span>
    </div>`;
  }

  if (html === lastLeaderboardHtml) return;
  lastLeaderboardHtml = html;
  const body = document.getElementById('lbBody');
  if (body) body.innerHTML = html;
}

// ===== HUD =====
let lbTimer = 0;

// DOM трогаем только когда число правда изменилось.
const hudEls = {};
const hudCache = { temp: null, width: null };

function hudEl(id) {
  if (!hudEls[id]) hudEls[id] = document.getElementById(id);
  return hudEls[id];
}

function updateHUD(dt) {
  const tempPct = clamp(player.temp, 0, BURNOUT_TEMP);
  const tempInt = Math.round(tempPct);
  if (hudCache.temp !== tempInt) {
    hudCache.temp = tempInt;
    const el = hudEl('tempVal');
    if (el) el.textContent = tempInt;
  }

  const width = tempPct + '%';
  if (hudCache.width !== width) {
    hudCache.width = width;
    const bar = hudEl('tempBar');
    if (bar) bar.style.width = width;
  }

  lbTimer -= dt;
  if (lbTimer <= 0) {
    lbTimer = 0.3;
    updateLeaderboard();
  }
}

// ===== Главный цикл =====
let lastTime = 0;
let rafId = 0;
let frameCounter = 0;

function startLoop() {
  if (rafId) cancelAnimationFrame(rafId);
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);
}

function loop(time) {
  rafId = requestAnimationFrame(loop);
  if (!running || paused || !player) return;

  const dt = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;

  for (const z of zones) z.update(dt);
  for (const h of heals) h.update(dt);
  for (const p of players) p.update(dt, zones, heals);
  handleCombat(dt);

  for (let i = players.length - 1; i >= 0; i--) {
    const p = players[i];
    if (p.isPlayer || !p.dead) continue;
    p.removeTimer = (typeof p.removeTimer === 'number' ? p.removeTimer : 1.2) - dt;
    if (p.removeTimer <= 0) players.splice(i, 1);
  }

  updateEffects(dt);
  maintainInfiniteWorld(dt);

  render();
  // Мини-карте хватает 30 обновлений в секунду.
  frameCounter++;
  if (frameCounter % 2 === 0) renderMinimap();
  updateHUD(dt);
}

// ===== Инициализация =====
loadSettings();

// Смена языка: обновляем тексты, которые строит JS, а не разметка.
window.onLanguageChanged = function () {
  if (!window.I18N) return;
  initLangSelect();
  initControlSelect();
  initCosmeticsPickers();
  applySettingsToUI();
};

if (window.I18N) I18N.setLang(settings.lang);
initLangSelect();
initControlSelect();
applySettingsToUI();
initColorPicker();
initCosmeticsPickers();
initSnow();
document.getElementById('ingameSettingsIcon').style.display = 'none';

const savedNick = (() => {
  try { return localStorage.getItem('burnout_nick') || ''; } catch (e) { return ''; }
})();
document.getElementById('nickInput').value = savedNick;

// Ник: сразу убираем посторонние символы и ошибку от прошлой попытки.
document.getElementById('nickInput').addEventListener('input', e => {
  if (window.Nickname) {
    const clean = Nickname.sanitize(e.target.value);
    if (clean !== e.target.value) e.target.value = clean;
  }
  clearNickError();
});

updateSnow();

// SDK: инициализация, затем сообщаем Яндексу, что игра готова.
YandexSDK.init().then(() => {
  YandexSDK.ready();
  if (!savedNick) {
    const name = YandexSDK.getPlayerName();
    if (name) document.getElementById('nickInput').value = name.slice(0, 14);
  }
});

window.addEventListener('pointerdown', () => { YandexSDK.init().then(() => YandexSDK.ready()); }, { once: true });
window.addEventListener('keydown', () => { YandexSDK.init().then(() => YandexSDK.ready()); }, { once: true });

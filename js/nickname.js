// ===== Никнеймы: допустимые символы и фильтр мата =====
// Правила:
//  1. Только русские ИЛИ только английские буквы (не смешивать), цифры, пробел, _ и -.
//  2. Мат запрещён на русском, английском и других языках.
//  3. Обход через латиницу (транслит), цифры и символы (leet) тоже ловится.
(function () {
  const MAX_LEN = 14;
  const ALLOWED = /[^A-Za-zА-Яа-яЁё0-9 _-]/g;
  const CYR = /[А-Яа-яЁё]/;
  const LAT = /[A-Za-z]/;

  // Корни мата в латинице. Русские слова сначала переводятся в латиницу,
  // поэтому один список ловит и русский, и английский, и транслит.
  const ROOTS = [
    // русский мат (кириллица -> латиница)
    'huy', 'hui', 'huya', 'hue', 'hueta', 'huel', // хуй, хуя, хуе...
    'pizd', 'pizda', 'pizdec', 'pizdet',           // пизда, пиздец
    'blya', 'blyad', 'blyat',                       // бля, блядь
    'suka', 'suki', 'suchk', 'suchar',              // сука, сучки
    'ebal', 'eban', 'ebat', 'ebet', 'ebuch', 'ebka',
    'zaeb', 'naeb', 'ueb', 'otueb', 'razyeb', 'dolboeb',
    'mudak', 'mudil', 'mudozvon', 'mudach',
    'gandon', 'gondon', 'droch', 'zalup', 'shluh',
    'pidor', 'pidar', 'pedik', 'mandavoshk', 'manda', 'shlyu',
    'govn', 'gnoin', 'srat', 'sraka',
    // английский мат
    'fuck', 'fck', 'fuka', 'fuker', 'fuking', 'motherfuk', 'mfuk', 'fucku',
    'shit', 'bullshit', 'shithead',
    'bitch', 'bich', 'btch',
    'cunt', 'kunt',
    'dick', 'dildo', 'cock',
    'pussy', 'pusi', 'puss',
    'asshole', 'ashole', 'asshat', 'asslick',
    'whore', 'hore', 'slut', 'slyt',
    'bastard', 'basterd',
    'fagot', 'faggot', 'fagget', 'fag',
    'nigger', 'nigga', 'niger', 'nigr',
    'retard', 'retrd',
    'twat', 'tvat', 'wank', 'wanker', 'prick', 'douche', 'duche',
    'bollock', 'bollok', 'blowjob', 'handjob', 'cocksuk', 'cocksuker',
    'jerkof', 'porn', 'porno',
    // украинский / польский
    'kurwa', 'kurva', 'chuj', 'huj', 'jebac', 'jeban', 'jebat', 'pierdol',
    'spierdal', 'skurwysyn', 'srak', 'dupa',
    // испанский / португальский
    'puta', 'puto', 'putas', 'mierda', 'joder', 'cabron', 'pendej', 'verga',
    'chinga', 'chingar', 'cojone', 'gilipoll', 'carajo', 'marica', 'marikon',
    // немецкий / французский / итальянский
    'scheise', 'scheis', 'scheiße', 'fotze', 'arschloch', 'wichser', 'hurensohn',
    'putain', 'merde', 'connard', 'salope', 'encul', 'branleur', 'ntm',
    'cazzo', 'stronzo', 'puttana', 'merda', 'vaffancul', 'minchia',
    // турецкий / арабский транслит (самое частое)
    'orospu', 'siktir', 'sikeyim', 'amina', 'kahba', 'sharmuta',
    // цифровые замены букв в частых словах
    'bl9t', '6l9t', '6lyat', 'cyka', 'ckaa', 'naxyi', 'nahyi'
  ];

  const CYR_TO_LAT = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z',
    и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
    с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch',
    ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya'
  };

  const LEET = {
    '0': 'o', '1': 'i', '2': 'z', '3': 'e', '4': 'a', '5': 's', '6': 'g',
    '7': 't', '8': 'b', '9': 'g', '@': 'a', '$': 's', '!': 'i', '|': 'i',
    '+': 't', '(': 'c', '€': 'e', '£': 'l'
  };

  function toLatin(s) {
    let out = '';
    for (const ch of s) out += CYR_TO_LAT[ch] !== undefined ? CYR_TO_LAT[ch] : ch;
    return out;
  }

  // Приводим строку к виду для поиска мата.
  function normalize(raw) {
    let s = String(raw || '').toLowerCase();
    s = s.replace(/ё/g, 'е');
    let leet = '';
    for (const ch of s) leet += LEET[ch] !== undefined ? LEET[ch] : ch;
    s = toLatin(leet);
    s = s.replace(/[^a-z]/g, '');        // только буквы
    s = s.replace(/(.)\1+/g, '$1');      // схлопываем повторы: "faaack" -> "fack"
    return s;
  }

  // Второй вариант строки: без замены цифр, чтобы ловить «bl9t», «cyka».
  function normalizeDigits(raw) {
    let s = String(raw || '').toLowerCase().replace(/ё/g, 'е');
    s = toLatin(s).replace(/[^a-z0-9]/g, '');
    return s.replace(/(.)\1+/g, '$1');
  }

  function hasProfanity(raw) {
    const norm = normalize(raw);
    const digits = normalizeDigits(raw);
    const noDigits = digits.replace(/[0-9]/g, '');   // «су4ка» -> «suka»
    for (let i = 0; i < ROOTS.length; i++) {
      const root = ROOTS[i];
      if (norm.indexOf(root) !== -1) return true;
      if (digits.indexOf(root) !== -1) return true;
      if (noDigits.indexOf(root) !== -1) return true;
    }
    return false;
  }

  // Оставляем только разрешённые символы и обрезаем длину.
  function sanitize(raw) {
    return String(raw || '').replace(ALLOWED, '').slice(0, MAX_LEN);
  }

  // Проверка ника. Возвращает { ok, value, error }.
  function checkNick(raw) {
    const value = sanitize(raw);
    if (value.length === 0) return { ok: true, value: '', error: null };
    if (CYR.test(value) && LAT.test(value)) {
      return { ok: false, value, error: 'nickErrorMix' };
    }
    if (hasProfanity(value)) {
      return { ok: false, value, error: 'nickErrorBad' };
    }
    return { ok: true, value, error: null };
  }

  window.Nickname = {
    MAX_LEN,
    sanitize,
    check: checkNick,
    hasProfanity,
    normalize
  };
})();

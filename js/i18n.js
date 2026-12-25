// ===== Переводы интерфейса =====
// Первая версия: русский и английский. Язык хранится в настройках игры.
(function () {
  const DICT = {
    ru: {
      tagline: 'Выживи на тепловой арене',
      ny: 'Новый год 2027',
      nickLabel: 'Ваш никнейм',
      nickPlaceholder: 'Введите ник...',
      colorLabel: 'Ваш цвет',
      accLabel: 'Ваш аксессуар',
      btnCosmetics: 'Косметика',
      cosTitle: 'Косметика',
      cosHead: 'Голова',
      cosTrail: 'Шлейф',
      cosDash: 'Рывок',
      cosHeadNow: 'Голова',
      cosTrailNow: 'Шлейф',
      btnPlay: 'Играть',
      btnRules: 'Правила игры',
      titleSettings: 'Настройки',
      titlePause: 'Пауза и настройки',

      temp: 'Температура',
      lbTitle: 'Убийства',
      dash: 'Рывок',
      controlsHelp: 'Мышь / WASD / Стрелки — движение<br>Пробел — рывок (нагрев)<br>Синие зоны — охлаждение<br>Зелёные кресты — лечение<br>Горячий ранит холодного',

      rotateTitle: 'Поверните телефон',
      rotateText: 'Игра работает в горизонтальном режиме',

      pauseTitle: 'Пауза',
      pauseResume: 'Продолжить',
      pauseSettings: 'Настройки',
      pauseRules: 'Правила игры',
      pauseExit: 'Выйти в главное меню',

      settingsTitle: 'Настройки',
      secLang: 'Язык',
      langLabel: 'Язык игры',
      secControls: 'Управление',
      controlLabel: 'Способ управления',
      ctrlMouse: 'Мышь',
      ctrlKeyboard: 'Клавиатура',
      ctrlJoystick: 'Джойстик',
      ctrlTap: 'Касание экрана',
      secVolume: 'Громкость звуков',
      volDash: 'Рывок',
      volCollision: 'Столкновения',
      volKill: 'Убийства',
      volBurnout: 'Сгорание',
      botSounds: 'Звуки ботов',
      secEffects: 'Анимации и эффекты',
      effCollisions: 'Анимация столкновений',
      effDeaths: 'Анимация смерти',
      effDmg: 'Цифры урона',
      effGrid: 'Сетка на фоне',
      effBob: 'Покачивание 3D-фишек',
      btnReset: 'Сброс',
      btnDone: 'Готово',

      resultTitle: 'Поражение',
      resultBurnout: 'Вы сгорели — температура достигла 100%',
      resultKilled: 'Вас уничтожил {name}',
      resultOpponent: 'противник',
      statPlace: 'Ваше место',
      statTime: 'Время выживания',
      statDamage: 'Нанесено урона',
      statKills: 'Убийств',
      statMaxTemp: 'Макс. температура',
      statZones: 'Время в зонах',
      btnPlayAgain: 'Играть снова',
      btnRevive: 'Продолжить за рекламу',
      resultHint: 'Enter — играть снова · Esc — в главное меню',

      rulesTitle: 'Правила игры',
      rule1: '<b>Цель.</b> Выжить на тепловой арене как можно дольше и набрать больше всех убийств. Таблица лидеров справа показывает лучших по убийствам.',
      rule2: '<b>Управление.</b> Мышь — движение за курсором, в настройках можно включить клавиатуру (WASD / стрелки). На телефоне в настройках есть два варианта: джойстик или касание экрана. Пробел или кнопка «Рывок» — рывок.',
      rule3: '<b>Температура.</b> Движение и рывок нагревают вас. При 100% вы сгораете.',
      rule4: '<b>Охлаждение.</b> В синих зонах температура падает быстрее, чем вне зон.',
      rule5: '<b>Скорость.</b> Чем горячее вы, тем быстрее двигаетесь. Но высокий нагрев ведёт к сгоранию.',
      rule6: '<b>Бой.</b> При столкновении более горячий игрок ранит более холодного. Чем больше разница температур, тем сильнее урон. При почти равной температуре урона нет.',
      rule7: '<b>Здоровье.</b> Зелёные кресты восстанавливают часть здоровья и снова появляются через несколько секунд.',
      rule8: '<b>Убийства.</b> Кто нанёс последний урон тому, у кого кончилось здоровье, получает убийство. Сгоревший игрок никому убийство не даёт.',
      rule9: '<b>Возрождение.</b> Один раз за матч можно продолжить игру за рекламу.',
      rule10: '<b>Мир.</b> Арена бесконечна: боты, синие зоны и зелёные кресты появляются рядом с вами по мере движения.',
      rulesOk: 'Понятно',

      accNone: 'Нет',
      accHat: 'Цилиндр',
      accGlasses: 'Очки',
      accCrown: 'Корона',
      accHalo: 'Нимб',
      accTrail: 'Шлейф',
      accEars: 'Ушки',
      accHorns: 'Рожки',
      accAntenna: 'Антенна',
      accSpikes: 'Шипы',
      accSanta: 'Колпак Деда Мороза',
      accAntlers: 'Рога оленя',
      accIceCrown: 'Ледяная корона',
      trailNone: 'Нет',
      trailSpark: 'Искры',
      trailSnow: 'Снег',
      trailFire: 'Пламя',
      trailIce: 'Мороз',
      trailGarland: 'Гирлянда',
      dashNone: 'Нет',
      dashSmoke: 'Дым',
      dashFlame: 'Пламя',
      dashSparkle: 'Искры',
      dashFrost: 'Мороз',

      dfBurned: 'сгорел (100%)',
      dfKilled: 'уничтожил',
      dfUnknown: 'Неизвестный',

      defaultNick: 'Игрок',
      nickErrorChars: 'Можно писать только русские или английские буквы, цифры, пробел, _ и -.',
      nickErrorMix: 'Нельзя смешивать русские и английские буквы.',
      nickErrorBad: 'Такой ник нельзя использовать. Выберите другой.'
    },

    en: {
      tagline: 'Survive the heat arena',
      ny: 'New Year 2027',
      nickLabel: 'Your nickname',
      nickPlaceholder: 'Enter nickname...',
      colorLabel: 'Your color',
      accLabel: 'Your accessory',
      btnCosmetics: 'Cosmetics',
      cosTitle: 'Cosmetics',
      cosHead: 'Head',
      cosTrail: 'Trail',
      cosDash: 'Dash',
      cosHeadNow: 'Head',
      cosTrailNow: 'Trail',
      btnPlay: 'Play',
      btnRules: 'Game rules',
      titleSettings: 'Settings',
      titlePause: 'Pause and settings',

      temp: 'Temperature',
      lbTitle: 'Kills',
      dash: 'Dash',
      controlsHelp: 'Mouse / WASD / Arrows — move<br>Space — dash (heats you up)<br>Blue zones — cooling<br>Green crosses — healing<br>Hot hurts cold',

      rotateTitle: 'Rotate your phone',
      rotateText: 'The game works in landscape mode',

      pauseTitle: 'Paused',
      pauseResume: 'Resume',
      pauseSettings: 'Settings',
      pauseRules: 'Game rules',
      pauseExit: 'Exit to main menu',

      settingsTitle: 'Settings',
      secLang: 'Language',
      langLabel: 'Game language',
      secControls: 'Controls',
      controlLabel: 'Control method',
      ctrlMouse: 'Mouse',
      ctrlKeyboard: 'Keyboard',
      ctrlJoystick: 'Joystick',
      ctrlTap: 'Tap screen',
      secVolume: 'Sound volume',
      volDash: 'Dash',
      volCollision: 'Collisions',
      volKill: 'Kills',
      volBurnout: 'Burnout',
      botSounds: 'Bot sounds',
      secEffects: 'Animations and effects',
      effCollisions: 'Collision animation',
      effDeaths: 'Death animation',
      effDmg: 'Damage numbers',
      effGrid: 'Background grid',
      effBob: 'Chip bobbing',
      btnReset: 'Reset',
      btnDone: 'Done',

      resultTitle: 'Defeat',
      resultBurnout: 'You burned out — temperature reached 100%',
      resultKilled: '{name} destroyed you',
      resultOpponent: 'an opponent',
      statPlace: 'Your place',
      statTime: 'Survival time',
      statDamage: 'Damage dealt',
      statKills: 'Kills',
      statMaxTemp: 'Max temperature',
      statZones: 'Time in zones',
      btnPlayAgain: 'Play again',
      btnRevive: 'Continue for an ad',
      resultHint: 'Enter — play again · Esc — main menu',

      rulesTitle: 'Game rules',
      rule1: '<b>Goal.</b> Survive on the heat arena as long as you can and get the most kills. The leaderboard on the right shows the best players by kills.',
      rule2: '<b>Controls.</b> Mouse — move toward the cursor; in settings you can switch to the keyboard (WASD / arrows). On a phone settings offer two options: joystick or screen tap. Space or the “Dash” button — dash.',
      rule3: '<b>Temperature.</b> Moving and dashing heat you up. At 100% you burn out.',
      rule4: '<b>Cooling.</b> In blue zones the temperature drops faster than outside.',
      rule5: '<b>Speed.</b> The hotter you are, the faster you move. But high heat leads to burnout.',
      rule6: '<b>Combat.</b> On contact the hotter player hurts the colder one. The bigger the temperature difference, the more damage. At almost equal temperature there is no damage.',
      rule7: '<b>Health.</b> Green crosses restore some health and appear again after a few seconds.',
      rule8: '<b>Kills.</b> The player who dealt the last damage to a player with no health left gets the kill. A burned out player gives no kill to anyone.',
      rule9: '<b>Revive.</b> Once per match you can continue the game for an ad.',
      rule10: '<b>World.</b> The arena is endless: bots, blue zones and green crosses appear near you as you move.',
      rulesOk: 'Got it',

      accNone: 'None',
      accHat: 'Top hat',
      accGlasses: 'Glasses',
      accCrown: 'Crown',
      accHalo: 'Halo',
      accTrail: 'Trail',
      accEars: 'Ears',
      accHorns: 'Horns',
      accAntenna: 'Antenna',
      accSpikes: 'Spikes',
      accSanta: 'Santa hat',
      accAntlers: 'Reindeer antlers',
      accIceCrown: 'Ice crown',
      trailNone: 'None',
      trailSpark: 'Sparks',
      trailSnow: 'Snow',
      trailFire: 'Fire',
      trailIce: 'Frost',
      trailGarland: 'Garland',
      dashNone: 'None',
      dashSmoke: 'Smoke',
      dashFlame: 'Flame',
      dashSparkle: 'Sparkles',
      dashFrost: 'Frost',

      dfBurned: 'burned out (100%)',
      dfKilled: 'destroyed',
      dfUnknown: 'Unknown',

      defaultNick: 'Player',
      nickErrorChars: 'Use only Russian or English letters, digits, space, _ and -.',
      nickErrorMix: 'Do not mix Russian and English letters.',
      nickErrorBad: 'This nickname is not allowed. Choose another one.'
    }
  };

  let lang = 'ru';

  function t(key, vars) {
    const table = DICT[lang] || DICT.ru;
    let s = table[key];
    if (s === undefined) s = DICT.ru[key];
    if (s === undefined) return key;
    if (vars) {
      Object.keys(vars).forEach(k => {
        s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
      });
    }
    return s;
  }

  function paint(root) {
    const scope = root || document;
    scope.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    scope.querySelectorAll('[data-i18n-html]').forEach(el => {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });
    scope.querySelectorAll('[data-i18n-ph]').forEach(el => {
      el.placeholder = t(el.getAttribute('data-i18n-ph'));
    });
    scope.querySelectorAll('[data-i18n-title]').forEach(el => {
      el.title = t(el.getAttribute('data-i18n-title'));
    });
  }

  function setLang(next) {
    lang = DICT[next] ? next : 'ru';
    document.documentElement.lang = lang;
    paint(document);
    if (typeof window.onLanguageChanged === 'function') window.onLanguageChanged(lang);
  }

  window.I18N = {
    t,
    paint,
    setLang,
    getLang: () => lang,
    has: code => !!DICT[code],
    languages: [
      { code: 'ru', label: 'Русский' },
      { code: 'en', label: 'English' }
    ]
  };
})();

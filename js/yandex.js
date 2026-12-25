// ===== Яндекс Игры SDK =====
// Все обращения к SDK собраны здесь. Если SDK нет (локальный запуск),
// игра работает как обычная веб-страница.
const YandexSDK = (() => {
  const AD_COOLDOWN_MS = 60000;
  const MIN_AD_DELAY_MS = 60000;

  let sdk = null;
  let player = null;
  let initPromise = null;
  let readySent = false;
  let adInProgress = false;
  let lastAdTime = Date.now();

  function init() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      try {
        if (!window.YaGames) return null;
        sdk = await window.YaGames.init();
        // Вне площадки Яндекс Игр SDK не имеет окружения и не работает.
        // Внутри Яндекса window.YandexGamesSDKEnvironment всегда определён.
        if (typeof window.YandexGamesSDKEnvironment === 'undefined') {
          sdk = null;
          return null;
        }
        // Внутри площадки сверху и снизу есть панели Яндекса.
        // Класс сдвигает HUD и кнопки внутрь, чтобы их не обрезало.
        try { document.body.classList.add('in-yandex'); } catch (e) {}
        try {
          player = await sdk.getPlayer({ scopes: false });
        } catch (e) {
          player = null;
        }
        try {
          sdk.on('game_api_pause', () => {
            if (typeof window.onYandexPause === 'function') window.onYandexPause();
          });
          sdk.on('game_api_resume', () => {
            if (typeof window.onYandexResume === 'function') window.onYandexResume();
          });
        } catch (e) {}
        return sdk;
      } catch (e) {
        sdk = null;
        return null;
      }
    })();
    return initPromise;
  }

  // Вызывать один раз, когда игра загрузилась: убирает экран загрузки Яндекса.
  function ready() {
    if (readySent) return;
    readySent = true;
    try {
      if (sdk && sdk.features && sdk.features.LoadingAPI) {
        sdk.features.LoadingAPI.ready();
      }
    } catch (e) {}
  }

  function gameplayStart() {
    try {
      if (sdk && sdk.features && sdk.features.GameplayAPI) {
        sdk.features.GameplayAPI.start();
      }
    } catch (e) {}
  }

  function gameplayStop() {
    try {
      if (sdk && sdk.features && sdk.features.GameplayAPI) {
        sdk.features.GameplayAPI.stop();
      }
    } catch (e) {}
  }

  function isAvailable() {
    return !!sdk;
  }

  function getPlayerName() {
    try {
      if (player && player.getName) return player.getName() || '';
    } catch (e) {}
    return '';
  }

  function getLang() {
    try {
      if (sdk && sdk.environment && sdk.environment.i18n) {
        return sdk.environment.i18n.lang || 'ru';
      }
    } catch (e) {}
    return 'ru';
  }

  function canShowFullscreenAd() {
    if (!sdk || !sdk.adv || adInProgress) return false;
    const now = Date.now();
    return now - lastAdTime >= AD_COOLDOWN_MS && now - lastAdTime >= MIN_AD_DELAY_MS;
  }

  function showFullscreenAd(onCloseCb) {
    if (!sdk || !sdk.adv || adInProgress) {
      if (onCloseCb) onCloseCb(false);
      return;
    }
    let finished = false;
    const finish = (wasShown) => {
      if (finished) return;
      finished = true;
      adInProgress = false;
      if (onCloseCb) onCloseCb(wasShown);
    };
    adInProgress = true;
    lastAdTime = Date.now();
    gameplayStop();
    if (typeof window.onAdOpen === 'function') window.onAdOpen();
    try {
      sdk.adv.showFullscreenAdv({
        callbacks: {
          onOpen: () => {},
          onClose: (wasShown) => {
            if (typeof window.onAdClose === 'function') window.onAdClose();
            finish(wasShown);
          },
          onError: () => {
            if (typeof window.onAdClose === 'function') window.onAdClose();
            finish(false);
          }
        }
      });
    } catch (e) {
      if (typeof window.onAdClose === 'function') window.onAdClose();
      finish(false);
    }
  }

  function showRewardedAd(onReward, onClose) {
    if (!sdk || !sdk.adv || adInProgress) {
      if (onClose) onClose();
      return;
    }
    let finished = false;
    let rewarded = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      adInProgress = false;
      if (onClose) onClose();
    };
    adInProgress = true;
    lastAdTime = Date.now();
    gameplayStop();
    if (typeof window.onAdOpen === 'function') window.onAdOpen();
    try {
      sdk.adv.showRewardedVideo({
        callbacks: {
          onOpen: () => {},
          onRewarded: () => {
            rewarded = true;
            if (onReward) onReward();
          },
          onClose: () => {
            if (typeof window.onAdClose === 'function') window.onAdClose();
            finish();
          },
          onError: () => {
            if (typeof window.onAdClose === 'function') window.onAdClose();
            if (!rewarded && onReward) onReward();
            finish();
          }
        }
      });
    } catch (e) {
      if (typeof window.onAdClose === 'function') window.onAdClose();
      finish();
    }
  }

  return {
    init,
    ready,
    gameplayStart,
    gameplayStop,
    isAvailable,
    getPlayerName,
    getLang,
    canShowFullscreenAd,
    showFullscreenAd,
    showRewardedAd
  };
})();

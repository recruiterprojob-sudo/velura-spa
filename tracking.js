/* =====================================================================
   ПИКСЕЛИ РЕКЛАМНЫХ ПЛОЩАДОК
   ---------------------------------------------------------------------
   Отслеживаем:
     1. Открытие страницы  → PageView
     2. Клик по Telegram   → Contact (channel: telegram)
     3. Клик по WhatsApp   → Contact (channel: whatsapp)

   Как включить: вставьте ID в настройки ниже. Пустая строка = площадка
   отключена (её скрипт даже не загружается).
   ===================================================================== */

const PIXELS = {
  // Meta (Facebook / Instagram): Events Manager → Источники данных → ID пикселя
  meta: '',                 // например '123456789012345'

  // TikTok: Ads Manager → Tools → Events → Web Events → ID пикселя
  tiktok: '',               // например 'CABCDE1234567890FGHI'

  // Google Ads: Цели → Конверсии → действие «Клик по мессенджеру» → «Установить тег»
  googleAds: {
    id: '',                 // например 'AW-123456789'
    contactLabel: '',       // например 'AbCdEfGhIjKlMnOp' (метка конверсии)
  },

  // Google Analytics 4 (необязательно): Администратор → Потоки данных → ID
  ga4: '',                  // например 'G-ABC123DEF4'
};

// Пишет каждое событие в консоль браузера (F12 → Console).
// На боевом сайте можно выключить: false.
const TRACKING_DEBUG = true;

/* ---------------------------------------------------------------- */

(function () {
  const isSet = (v) => typeof v === 'string' && v.trim() !== '';
  const googleIds = [PIXELS.googleAds.id, PIXELS.ga4].filter(isSet);

  // Лог отправленных событий — удобно проверять в консоли: window.veluraEvents
  window.veluraEvents = [];

  // Уникальный ID события. Пригодится, когда подключите серверную отправку
  // (Conversions API): по нему площадка склеит дубли из браузера и сервера.
  const newEventId = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);

  function log(name, params) {
    window.veluraEvents.push({ name, ...params, at: new Date().toISOString() });
    if (!TRACKING_DEBUG) return;
    const active = [
      isSet(PIXELS.meta) && 'Meta',
      isSet(PIXELS.tiktok) && 'TikTok',
      googleIds.length && 'Google',
    ].filter(Boolean);
    console.info(
      `%c[tracking] ${name}`, 'color:#B85C38;font-weight:700',
      params,
      active.length ? '→ ' + active.join(', ') : '→ пиксели не подключены (ID не заданы)'
    );
  }

  /* ---------- Загрузка базового кода площадок ---------- */

  // Meta Pixel — официальный сниппет
  if (isSet(PIXELS.meta)) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXELS.meta);
  }

  // TikTok Pixel — официальный сниппет
  if (isSet(PIXELS.tiktok)) {
    !function (w, d, t) {
      w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || [];
      ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent'];
      ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; };
      for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
      ttq.instance = function (t) { for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n]); return e; };
      ttq.load = function (e, n) {
        var r = 'https://analytics.tiktok.com/i18n/pixel/events.js', o = n && n.partner;
        ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = r; ttq._t = ttq._t || {}; ttq._t[e] = +new Date; ttq._o = ttq._o || {}; ttq._o[e] = n || {};
        n = d.createElement('script'); n.type = 'text/javascript'; n.async = !0; n.src = r + '?sdkid=' + e + '&lib=' + t;
        e = d.getElementsByTagName('script')[0]; e.parentNode.insertBefore(n, e);
      };
      ttq.load(PIXELS.tiktok);
    }(window, document, 'ttq');
  }

  // Google tag (gtag.js) — один скрипт для Google Ads и GA4
  if (googleIds.length) {
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + googleIds[0];
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    // config сам отправляет page_view
    googleIds.forEach((id) => gtag('config', id));
  }

  /* ---------- 1. Открытие страницы ---------- */

  function trackPageView() {
    const eventId = newEventId();
    if (isSet(PIXELS.meta)) fbq('track', 'PageView', {}, { eventID: eventId });
    if (isSet(PIXELS.tiktok)) ttq.page();
    // Google: page_view уже отправлен через gtag('config')
    log('PageView', { page: location.pathname, referrer: document.referrer || '(прямой заход)', eventId });
  }
  trackPageView();

  /* ---------- 2–3. Клики по Telegram и WhatsApp ---------- */

  const CHANNELS = { tg: 'telegram', wa: 'whatsapp' };

  function trackContact(link) {
    const channel = CHANNELS[link.dataset.msg];
    if (!channel) return;

    const params = {
      channel,                                   // telegram | whatsapp
      placement: link.dataset.place || 'other',  // где кнопка: header, hero, faq, chat, sticky
      topic: window.veluraTopic || 'none',       // какая тема выбрана в блоке-чате
    };
    const eventId = newEventId();

    // Meta: стандартное событие Contact — его можно выбрать целью оптимизации
    if (isSet(PIXELS.meta)) {
      fbq('track', 'Contact', { content_name: channel, ...params }, { eventID: eventId });
    }

    // TikTok: стандартное событие Contact
    if (isSet(PIXELS.tiktok)) {
      ttq.track('Contact', { content_name: channel, ...params }, { event_id: eventId });
    }

    // Google Ads: конверсия + GA4: событие с параметрами для отчётов
    if (window.gtag) {
      if (isSet(PIXELS.googleAds.id) && isSet(PIXELS.googleAds.contactLabel)) {
        gtag('event', 'conversion', { send_to: `${PIXELS.googleAds.id}/${PIXELS.googleAds.contactLabel}`, transaction_id: eventId });
      }
      if (isSet(PIXELS.ga4)) {
        gtag('event', 'contact_click', params);
      }
    }

    log('Contact', { ...params, eventId });
  }

  // Делегирование: ловим клики по любым кнопкам мессенджеров, в т.ч. добавленным позже.
  // Ссылки открываются в новой вкладке, поэтому страница не выгружается
  // и пиксели успевают отправить запрос.
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-msg]');
    if (link) trackContact(link);
  }, true);
})();

// ===== Header shadow + sticky mobile bar =====
const header = document.querySelector('.header');
const stickyCta = document.getElementById('stickyCta');
const hero = document.querySelector('.hero');
const applySection = document.getElementById('apply');

// Плашку можно закрыть; закрытая не возвращается до конца сессии (до закрытия вкладки)
const stickyClose = document.getElementById('stickyClose');
const CLOSE_DELAY = 5000; // крестик появляется через 5 секунд после первого показа плашки
let stickyDismissed = sessionStorage.getItem('stickyDismissed') === '1';
let closeTimer = null;

function onScroll() {
  header.classList.toggle('is-scrolled', window.scrollY > 10);

  // Мобильная плашка: показываем после hero и прячем, когда виден финальный блок
  const heroBottom = hero.getBoundingClientRect().bottom;
  const applyTop = applySection.getBoundingClientRect().top;
  const show = !stickyDismissed && heroBottom < 0 && applyTop > window.innerHeight * 0.6;
  stickyCta.classList.toggle('is-visible', show);

  // Отсчёт 5 секунд запускаем один раз — при первом появлении плашки
  if (show && !closeTimer) {
    closeTimer = setTimeout(() => {
      stickyCta.classList.add('can-close');
      stickyClose.tabIndex = 0;
    }, CLOSE_DELAY);
  }
}

stickyClose.addEventListener('click', () => {
  stickyDismissed = true;
  sessionStorage.setItem('stickyDismissed', '1');
  stickyCta.classList.remove('is-visible');
  stickyClose.tabIndex = -1;
});
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ===== Pay calculator =====
const SHIFT_PAY = 500;         // оплата за смену — минимальная, поэтому суммы «от»
const AVG_TIPS_PER_SHIFT = 100; // средние чаевые за смену
const shifts = document.getElementById('shifts');
const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');

function paintRange(el) {
  const p = ((el.value - el.min) / (el.max - el.min)) * 100;
  el.style.setProperty('--p', p + '%');
}

function calc() {
  const s = +shifts.value;
  const weekly = s * SHIFT_PAY;   // зарплата зависит только от числа смен
  const tips = s * AVG_TIPS_PER_SHIFT;
  document.getElementById('shiftsOut').textContent = s;
  document.getElementById('calcTotal').textContent = 'от ' + usd(weekly);
  document.getElementById('calcBreak').textContent =
    `от ${usd(weekly * 52)} в год без чаевых · плюс чаевые, в среднем ~${usd(tips)} в неделю`;
  paintRange(shifts);
}

shifts.addEventListener('input', calc);
calc();

// ===== Мессенджеры: готовый текст сообщения по выбранной теме =====
// Контакты вымышленные (учебный проект) — замените на реальные.
const WA_NUMBER = '15125550147';
const TG_USERNAME = 'velura_spa_demo';
// Ключи тем уходят в пиксели как параметр topic
const TOPIC_KEYS = ['no_license', 'licensed', 'relocation', 'pay_benefits'];
const TOPICS = [
  'Здравствуйте! У меня пока нет лицензии. Расскажите подробнее о программе Velura Pathway?',
  'Здравствуйте! Я лицензированный массажист и хочу узнать об открытых вакансиях в Velura.',
  'Здравствуйте! Я из другого города. Расскажите, пожалуйста, про помощь с переездом.',
  'Здравствуйте! Хочу узнать подробнее о доходе и бенефитах для мастеров в Velura.',
];
let currentText = TOPICS[3];
window.veluraTopic = TOPIC_KEYS[3]; // текущая тема — читает tracking.js

function setTopic(i) {
  currentText = TOPICS[i];
  window.veluraTopic = TOPIC_KEYS[i];
  updateLinks();
}

function updateLinks() {
  const body = encodeURIComponent(currentText);
  document.querySelectorAll('[data-msg="wa"]').forEach((a) => { a.href = `https://wa.me/${WA_NUMBER}?text=${body}`; });
  document.querySelectorAll('[data-msg="tg"]').forEach((a) => { a.href = `https://t.me/${TG_USERNAME}`; });
}

// Кнопки на странице (пути, переезд, калькулятор) выбирают тему: она попадает
// в готовый текст WhatsApp и в параметр topic у пикселей
document.querySelectorAll('a[data-topic]').forEach((a) => {
  a.addEventListener('click', () => setTopic(+a.dataset.topic));
});

updateLinks();

// ===== Reveal on scroll =====
const revealTargets = document.querySelectorAll(
  '.section__head, .benefit, .calc__card, .gallery, .review, .step, .promise__list li, .faq__list, .apply__actions'
);
revealTargets.forEach((el) => el.classList.add('reveal'));

const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    el.style.transitionDelay = Math.min(siblings.indexOf(el), 5) * 80 + 'ms';
    el.classList.add('is-in');
    io.unobserve(el);
  });
}, { threshold: 0.15 });
revealTargets.forEach((el) => io.observe(el));

// ===== Stat counters =====
const counters = document.querySelectorAll('[data-count]');
const cio = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = +el.dataset.count;
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const dur = 1200;
    const tick = (t) => {
      const k = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))) + suffix;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    cio.unobserve(el);
  });
}, { threshold: 0.5 });
counters.forEach((el) => cio.observe(el));

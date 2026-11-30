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

// ===== Мессенджеры: готовое сообщение для Telegram и WhatsApp =====
const WA_NUMBER = '17865690892';
const TG_USERNAME = 'litosh_art';
// Этот текст сразу появляется в поле ввода, человеку остаётся нажать «Отправить»
const MESSAGE = 'Здравствуйте! Хочу узнать по поводу работы массажистом.';

const text = encodeURIComponent(MESSAGE);
document.querySelectorAll('[data-msg="wa"]').forEach((a) => { a.href = `https://wa.me/${WA_NUMBER}?text=${text}`; });
document.querySelectorAll('[data-msg="tg"]').forEach((a) => { a.href = `https://t.me/${TG_USERNAME}?text=${text}`; });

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

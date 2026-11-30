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

// ===== Мессенджеры: готовое сообщение для Telegram и WhatsApp =====
const WA_NUMBER = '15550100000';        // демо-номер (555-01xx — диапазон для вымышленных номеров)
const TG_USERNAME = 'velura_spa_demo_contact'; // демо-имя, никому не принадлежит
// Этот текст сразу появляется в поле ввода, человеку остаётся нажать «Отправить»
const MESSAGE = 'Здравствуйте! Хочу узнать по поводу работы массажистом.';

const text = encodeURIComponent(MESSAGE);
document.querySelectorAll('[data-msg="wa"]').forEach((a) => { a.href = `https://wa.me/${WA_NUMBER}?text=${text}`; });
document.querySelectorAll('[data-msg="tg"]').forEach((a) => { a.href = `https://t.me/${TG_USERNAME}?text=${text}`; });

// ===== Reveal on scroll =====
const revealTargets = document.querySelectorAll(
  '.section__head, .benefit, .gallery, .review, .step, .faq__list, .apply__actions'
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

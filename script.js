const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');

const setMenu = (open) => {
  nav?.classList.toggle('open', open);
  menuToggle?.setAttribute('aria-expanded', String(open));
  menuToggle?.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
};
menuToggle?.setAttribute('aria-label', 'Open navigation menu');
menuToggle?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.querySelectorAll('.site-nav a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav?.classList.contains('open')) {
    setMenu(false);
    menuToggle?.focus();
  }
});
document.addEventListener('click', (event) => {
  if (nav?.classList.contains('open') && !nav.contains(event.target) && !menuToggle?.contains(event.target)) setMenu(false);
});
window.addEventListener('scroll', () => header?.classList.toggle('scrolled', window.scrollY > 16), { passive: true });

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const observer = !reduceMotion && 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), { threshold: 0.12 })
  : null;
document.querySelectorAll('.reveal').forEach((element) => observer ? observer.observe(element) : element.classList.add('visible'));

document.querySelectorAll('.expand-button').forEach((button) => button.addEventListener('click', () => {
  const details = document.getElementById(button.getAttribute('aria-controls'));
  const expanded = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!expanded));
  details?.classList.toggle('open', !expanded);
}));

document.querySelectorAll('.filter').forEach((filter) => {
  filter.setAttribute('aria-pressed', filter.classList.contains('active') ? 'true' : 'false');
  filter.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach((item) => {
      const active = item === filter;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    const value = filter.dataset.filter;
    document.querySelectorAll('.project-card').forEach((card) => {
      card.hidden = value !== 'all' && card.dataset.category !== value;
    });
  });
});

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const typedWords = ['Terraform', 'AWS', 'GitHub Actions', 'IAM / OIDC', 'Linux', 'Networking'];
const typedTarget = document.getElementById('typed-words');
if (typedTarget && !reduceMotion) {
  let typedIndex = 0;
  window.setInterval(() => {
    typedIndex = (typedIndex + 1) % typedWords.length;
    typedTarget.animate([{ opacity: .2, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
    typedTarget.textContent = typedWords[typedIndex];
  }, 2300);
}

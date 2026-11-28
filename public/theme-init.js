/* Runs before first paint: marks JS as available and applies the saved theme and motion choice. */
(function () {
  var d = document.documentElement;
  d.classList.add('js');
  var theme = null, motion = null;
  try { theme = localStorage.getItem('theme'); motion = localStorage.getItem('motion'); } catch (e) {}
  d.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.setAttribute('data-motion', (motion === 'on' || (!reduce && motion !== 'off')) ? 'on' : 'off');
})();

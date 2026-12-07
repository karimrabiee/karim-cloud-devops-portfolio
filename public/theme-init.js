/* Runs before first paint: marks JS as available and applies the saved theme (light by default) and motion choice. */
(function () {
  var d = document.documentElement;
  d.classList.add('js');
  var t = null, m = null;
  try { t = localStorage.getItem('theme'); m = localStorage.getItem('motion'); } catch (e) {}
  d.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
  var r = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.setAttribute('data-motion', (m === 'on' || (!r && m !== 'off')) ? 'on' : 'off');
})();

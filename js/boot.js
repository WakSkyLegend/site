// Lancé avant l'affichage : applique tout de suite le feu, l'emblème et les animations
// choisis lors d'une visite précédente (évite un éclair de la mauvaise couleur).
(function () {
  var root = document.documentElement;
  var store = null;
  try { store = window.localStorage; } catch (e) { store = null; }
  function read(key, allowed, fallback) {
    var value = store ? store.getItem(key) : null;
    return allowed.indexOf(value) >= 0 ? value : fallback;
  }
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');
  root.dataset.feu = read('wsl-feu', ['braise', 'azur', 'or', 'spectre'], 'braise');
  root.dataset.motion = read('wsl-anim', ['on', 'off'], calm ? 'off' : 'on');
})();

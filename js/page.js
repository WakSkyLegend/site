// Pages courtes (introuvable) : seulement les braises, sans le reste de l'accueil.
import { startEmbers } from './embers.js';

const canvas = document.querySelector('.embers');
const embers = canvas ? startEmbers(canvas) : null;
const button = document.querySelector('[data-rekindle]');
button?.addEventListener('click', (ev) => {
  const r = button.getBoundingClientRect();
  embers?.burst(r.left + r.width / 2, r.top + r.height / 2, 60);
  ev.preventDefault();
  // Recharge la même page : elle s'ouvrira d'elle-même quand le site sera prêt.
  setTimeout(() => { location.reload(); }, 450);
});

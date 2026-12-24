const email = 'alphayayaouattara0@gmail.com';
const status = document.getElementById('status');
document.getElementById('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(email);
    status.textContent = 'Adresse copiée.';
  } catch {
    status.textContent = 'Copie impossible : sélectionnez l’adresse ci-dessus.';
  }
});
// Indique dans le menu la section affichée
const links = [...document.querySelectorAll('nav a')];
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  links.forEach(a => a.hash === '#' + e.target.id
    ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}), { rootMargin: '-40% 0px -55%' });
links.forEach(a => spy.observe(document.querySelector(a.hash)));

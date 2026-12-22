// Spec 17: the switch between the Visual and the Analytical view of a post. The build serves this file
// as blog/vistas.js, a classic script of the site itself (CSP 'self'). Without JavaScript the switch stays
// hidden and both views show, one after the other.
export function blogViews(doc) {
  const root = doc.querySelector('[data-vistas]');
  if (!root) return null;
  const buttons = [...root.querySelectorAll('[data-vista-boton]')];
  const show = (name) => {
    root.dataset.vista = name;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.vistaBoton === name));
  };
  for (const b of buttons) b.addEventListener('click', () => show(b.dataset.vistaBoton));
  root.querySelector('.selector-vistas').hidden = false;
  show('visual');
  return { show };
}

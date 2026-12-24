// Spec 21: the checklist of a report post. The build serves this file as blog/lista.js, a classic script of
// the site itself (CSP 'self'). Nothing is stored or sent: the marks are gone when the page closes. Without
// JavaScript the boxes can still be marked; only the count and the buttons stay hidden.
export function blogChecklist(doc, win) {
  const root = doc.querySelector('[data-lista]');
  if (!root) return null;
  const boxes = [...root.querySelectorAll('input')];
  const total = root.querySelector('[data-lista-total]');
  const advice = root.querySelector('[data-lista-consejo]');
  const copy = root.querySelector('[data-lista-copiar]');
  const update = () => {
    const done = boxes.filter((box) => box.checked).length;
    total.textContent = `${done} de ${boxes.length}.`;
    advice.textContent =
      done === boxes.length
        ? 'Comprobaste todo: ahora puedes decidir con evidencia.'
        : 'Lo que queda sin marcar es lo que conviene preguntar por escrito antes de firmar.';
    copy.textContent = 'Copiar la lista';
  };
  root.addEventListener('change', update);
  root.querySelector('[data-lista-borrar]').addEventListener('click', () => {
    for (const box of boxes) box.checked = false;
    update();
  });
  copy.addEventListener('click', async () => {
    const text = boxes.map((box) => `${box.checked ? '[x]' : '[ ]'} ${box.labels[0].textContent}`).join('\n');
    try {
      await win.navigator.clipboard.writeText(text);
      copy.textContent = 'Copiada';
    } catch {
      copy.textContent = 'No se pudo copiar';
    }
  });
  root.querySelector('[data-lista-estado]').hidden = false;
  update();
  return { update };
}

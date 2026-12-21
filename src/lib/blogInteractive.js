// Spec 16: the only script of a blog post with figures. The build copies this function into
// blog/interactivo.js as a classic script (no imports, nothing outside the function), served from the
// site itself, so the CSP stays script-src 'self'. It shows the detail of each [data-tip] element with the
// mouse, the keyboard and touch, highlights what is connected, toggles chart lines, marks "today" in the
// timeline and runs the entry animations. Without JavaScript the figures and the tables are all there.
export function blogInteractive(doc, win) {
  const data = doc.getElementById('datos-detalles');
  const tip = doc.getElementById('detalle');
  if (!data || !tip) return null;
  const details = JSON.parse(data.textContent);
  const DAY = 864e5;
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = null;
  doc.documentElement.classList.add('js');

  const todayUTC = () => {
    const n = new win.Date();
    return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
  };

  function content(key) {
    const d = details[key];
    if (!d) return null;
    const frag = doc.createDocumentFragment();
    const title = doc.createElement('strong');
    title.textContent = d.t;
    frag.append(title);
    if (d.f) {
      const dl = doc.createElement('dl');
      for (const [k, v] of d.f) {
        const dt = doc.createElement('dt');
        const dd = doc.createElement('dd');
        dt.textContent = k;
        dd.textContent = v;
        dl.append(dt, dd);
      }
      frag.append(dl);
    }
    let note = d.n;
    if (d.fecha) {
      const days = Math.round((Date.parse(d.fecha) - todayUTC()) / DAY);
      note = days > 0 ? `Faltan ${days} días.` : days === 0 ? 'Es hoy.' : `Hace ${-days} días.`;
    }
    if (note) {
      const p = doc.createElement('p');
      p.textContent = note;
      frag.append(p);
    }
    return frag;
  }

  // The visual viewport: on phones it can be smaller than the layout viewport.
  const viewport = () => [win.visualViewport?.width ?? win.innerWidth, win.visualViewport?.height ?? win.innerHeight];

  function place(el, x) {
    const r = el.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    const [vw, vh] = viewport();
    const m = 10;
    let left;
    let top;
    if (el.classList.contains('columna')) {
      // Chart columns: beside the pointer, near the top of the plot.
      const px = x ?? r.left + r.width / 2;
      left = px + 14 + t.width > vw - m ? px - 14 - t.width : px + 14;
      top = r.top + 6;
    } else {
      left = (x ?? r.left + r.width / 2) - t.width / 2;
      top = r.bottom + m;
      if (top + t.height > vh - m) top = r.top - t.height - m;
    }
    tip.style.left = `${Math.max(m, Math.min(left, vw - t.width - m))}px`;
    tip.style.top = `${Math.max(m, Math.min(top, vh - t.height - m))}px`;
  }

  function hide() {
    if (!current) return;
    const fig = current.closest('.figura');
    fig.classList.remove('enfocado');
    fig.querySelectorAll('.activo, .vecino').forEach((e) => e.classList.remove('activo', 'vecino'));
    current = null;
    tip.hidden = true;
  }

  function show(el, x) {
    const c = content(el.dataset.tip);
    if (!c) return;
    hide();
    current = el;
    tip.replaceChildren(c);
    tip.hidden = false;
    el.classList.add('activo');
    const fig = el.closest('.figura');
    fig.classList.add('enfocado');
    for (const tok of (el.dataset.grupo ?? '').split(' ').filter(Boolean)) {
      fig.querySelectorAll(`[data-grupo~="${tok}"]`).forEach((r) => {
        if (r === el) return;
        r.classList.add('activo');
        // An arrow of a flowchart also lights the node at its other end.
        if (r.classList.contains('flowchart-link'))
          for (const n of r.dataset.grupo.split(' '))
            fig.querySelectorAll(`.node[data-grupo="${n}"]`).forEach((v) => v !== el && v.classList.add('vecino'));
      });
    }
    place(el, x);
  }

  const target = (e) => e.target.closest?.('[data-tip]') ?? null;
  const pointerX = (el, e) => (el.classList.contains('columna') ? e.clientX : undefined);
  doc.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = target(e);
    if (el && el !== current) show(el, pointerX(el, e));
  });
  doc.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && current?.classList.contains('columna')) place(current, e.clientX);
  });
  doc.addEventListener('pointerout', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = target(e);
    if (el && el === current && !el.contains(e.relatedTarget)) hide();
  });
  doc.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const el = target(e);
    if (el) show(el, pointerX(el, e));
    else hide();
  });
  doc.addEventListener('focusin', (e) => {
    const el = target(e);
    if (el && el !== current) show(el);
  });
  doc.addEventListener('focusout', (e) => {
    if (current && e.target === current && !current.matches(':hover')) hide();
  });
  doc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hide();
  });
  win.addEventListener('scroll', () => current && place(current), { passive: true });
  win.addEventListener('resize', () => current && place(current));

  // Legend buttons show or hide a scenario line.
  doc.querySelectorAll('.leyenda button').forEach((b) =>
    b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
      b.closest('.figura').classList.toggle(`sin-${b.dataset.serie}`, !on);
    }),
  );

  // Animation delay of each element, from data-i (a CSS variable set by script: no inline style in the HTML).
  doc.querySelectorAll('[data-i]').forEach((el) => el.style.setProperty('--i', el.dataset.i));

  // Timeline: mark future milestones and insert today's marker before the first one.
  doc.querySelectorAll('.linea-tiempo').forEach((ol) => {
    const today = todayUTC();
    const items = [...ol.querySelectorAll('li[data-fecha]')];
    items.forEach((li) => li.classList.toggle('futuro', Date.parse(li.dataset.fecha) > today));
    const next = items.find((li) => li.classList.contains('futuro'));
    if (!next) return;
    const now = doc.createElement('li');
    now.className = 'hoy';
    now.textContent = `Hoy · ${new win.Date().toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' })}`;
    now.style.setProperty('--i', next.dataset.i);
    ol.insertBefore(now, next);
  });

  // Entry animations, once per figure, when it scrolls into view.
  const figs = [...doc.querySelectorAll('.anim')];
  const settle = (f) => win.setTimeout(() => f.classList.add('listo'), 2200);
  if (reduce || !win.IntersectionObserver) {
    figs.forEach((f) => f.classList.add('visible', 'listo'));
    return { show, hide };
  }
  const io = new win.IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('visible');
        settle(en.target);
        io.unobserve(en.target);
      }),
    { threshold: 0.2 },
  );
  figs.forEach((f) => io.observe(f));
  return { show, hide };
}

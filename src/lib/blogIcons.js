// Spec 21: the icons of the blog, drawn for this site. Lines only, in the color of the text around them
// (`currentColor`), so they add no color of their own and load nothing from another domain.
const PATHS = {
  correo: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6.5L20.5 7"/>',
  enlace: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1.2 1.200M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.700l1.2-1.2"/>',
  registro: '<path d="M4 20h16M5 17h14M4 9h16V7.5L12 3 4 7.5zM7 9v8M12 9v8M17 9v8"/>',
  personas:
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5c2 .8 3.2 2.7 3.5 5.5"/>',
  opiniones: '<path d="M4 5h16v11H10l-4.5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
  mapa: '<path d="M12 21c4.5-5 7-8.5 7-11.5a7 7 0 0 0-14 0C5 12.5 7.5 16 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  contrato: '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/><path d="M9 11h6M9 14h6M9 17.500h4"/>',
  pago: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 12h.01M17.5 12h.01"/>',
  lupa: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2"/>',
  escudo: '<path d="M12 3 5 6v5.5c0 4.5 3 7.5 7 9.5 4-2 7-5 7-9.5V6z"/><path d="m9 12 2.2 2.2 4-4.2"/>',
  alto: '<path d="M8.5 3h7L21 8.5v7L15.5 21h-7L3 15.5v-7z"/><path d="M12 8v5M12 16h.01"/>',
  mundo: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17"/>',
  piramide: '<path d="M12 4 3 20h18zM8.6 10h6.8M5.8 15h12.4"/>',
  negocio: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 12.500h18M12 11.500v2"/>',
  marketing: '<path d="M4 10v4h3l9 4.500v-13L7 10zM8 14l1.5 5.500h2.500L10.8 15.500M19 9.500c1.3 1.4 1.3 3.6 0 5"/>',
  anzuelo: '<circle cx="15" cy="4.5" r="1.5"/><path d="M15 6v9a4.5 4.5 0 0 1-9 0v-3l3 3"/>',
  ensayo: '<path d="M9 3h6M10 3v6l-5 9.500A1.7 1.7 0 0 0 6.5 21h11a1.7 1.7 0 0 0 1.5-2.500L14 9V3M7.5 15h9"/>',
  pasa: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.7 2.700L16 9.5"/>',
  falla: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  duda: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.500a2.5 2.5 0 1 1 3.5 2.300c-.7.3-1 .8-1 1.700M12 16.500h.01"/>',
  pausa: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
};

export const ICONS = Object.keys(PATHS);

/** One icon as inline SVG. It is decoration: the text next to it always says the same. */
export const icon = (name) =>
  `<svg class="icono" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${PATHS[name]}</svg>`;

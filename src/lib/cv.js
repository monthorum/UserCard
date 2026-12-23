// Spec 14: the CV as a PDF, generated at build time from profile.json, so it always says what the site says.
// Only the PDF's standard Helvetica is used (nothing is downloaded) and the dates come from the commit,
// so two builds of the same commit give the same file. It runs only in the prerender: pdfkit never
// reaches the browser.
import PDFDocument from 'pdfkit';
import { byCertType } from './formation.js';
import { absolute, projectDir } from './routes.js';
import { SITE_URL } from './site.js';

const BODY = 11;
const SMALL = 9;

/** The CV as a list of blocks, in reading order. The PDF and the tests use the same list. */
export function cvBlocks(profile, { version, commit }) {
  const { contact } = profile;
  const blocks = [
    { kind: 'name', text: profile.name },
    { kind: 'lead', text: profile.title },
    { kind: 'lead', text: profile.location },
    { kind: 'link', text: contact.email, url: `mailto:${contact.email}` },
    { kind: 'link', text: contact.linkedin, url: contact.linkedin },
    { kind: 'link', text: contact.github, url: contact.github },
    { kind: 'link', text: `Portafolio: ${SITE_URL}`, url: SITE_URL },
    { kind: 'section', text: 'Resumen' },
    { kind: 'text', text: profile.summary },
    { kind: 'section', text: 'Experiencia' },
  ];
  for (const job of profile.experience) {
    blocks.push({ kind: 'item', text: `${job.company} · ${job.role}` }, { kind: 'meta', text: job.period });
    for (const line of job.highlights) blocks.push({ kind: 'bullet', text: line });
  }
  blocks.push({ kind: 'section', text: 'Proyectos' });
  // Projects with a page (a case study with evidence) go first.
  const projects = [...profile.projects].sort((a, b) => Number(Boolean(b.page)) - Number(Boolean(a.page)));
  for (const project of projects) {
    blocks.push({ kind: 'item', text: project.name }, { kind: 'meta', text: project.period }, { kind: 'text', text: project.description });
    if (project.page)
      blocks.push({ kind: 'link', text: `Cómo se hizo: ${absolute(projectDir(project.page))}`, url: absolute(projectDir(project.page)) });
    if (project.url) blocks.push({ kind: 'link', text: `Repositorio: ${project.url}`, url: project.url });
  }
  blocks.push({ kind: 'section', text: 'Skills' });
  for (const group of profile.skills) blocks.push({ kind: 'text', text: `${group.category}: ${group.items.join(', ')}.` });
  blocks.push({ kind: 'section', text: 'Certificaciones y formación' });
  // Spec 18: one line per degree, certification and diploma; the courses go together by school, so the CV stays in two pages.
  const training = byCertType(profile.certifications);
  for (const cert of training.filter((item) => item.type !== 'curso'))
    blocks.push({ kind: 'bullet', text: `${cert.name} · ${cert.issuer}${cert.year ? `, ${cert.year}` : ''} (${cert.type})` });
  const courses = Map.groupBy(
    training.filter((item) => item.type === 'curso'),
    (item) => item.issuer,
  );
  for (const [issuer, list] of courses)
    blocks.push({
      kind: 'bullet',
      text: `Cursos en ${issuer}: ${list.map((c) => `${c.name}${c.year ? ` (${c.year})` : ''}`).join('; ')}.`,
    });
  blocks.push({ kind: 'section', text: 'Idiomas' });
  for (const language of profile.languages)
    blocks.push({ kind: 'bullet', text: `${language.name}: ${language.level}${language.note ? `, ${language.note}` : ''}` });
  blocks.push({ kind: 'footer', text: `Generado desde ${SITE_URL} · v${version} · ${commit.slice(0, 7)}` });
  return blocks;
}

/** Plain text of the CV, for the tests and for anyone who wants to check it without a PDF reader. */
export const cvText = (blocks) => blocks.map((block) => block.text).join('\n');

const STYLE = {
  name: { font: 'Helvetica-Bold', size: 20, gap: 2 },
  lead: { font: 'Helvetica', size: BODY, gap: 0 },
  link: { font: 'Helvetica', size: BODY, gap: 0 },
  section: { font: 'Helvetica-Bold', size: 13, gap: 4, before: 10 },
  item: { font: 'Helvetica-Bold', size: BODY, gap: 0, before: 5 },
  meta: { font: 'Helvetica-Oblique', size: BODY, gap: 2 },
  text: { font: 'Helvetica', size: BODY, gap: 3 },
  bullet: { font: 'Helvetica', size: BODY, gap: 2, indent: 12 },
};

/** Renders the blocks into an A4 PDF in black and white; resolves with the bytes. */
export function renderCvPdf(blocks, { title, author, date }) {
  const when = new Date(date);
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 48, bottom: 56, left: 54, right: 54 },
    bufferPages: true,
    info: { Title: title, Author: author, Subject: 'Curriculum vitae', CreationDate: when, ModDate: when },
  });
  const chunks = [];
  doc.on('data', (chunk) => chunks.push(chunk));
  const done = new Promise((resolve) => doc.on('end', () => resolve(Buffer.concat(chunks))));

  doc.fillColor('#000000');
  const footer = blocks.find((block) => block.kind === 'footer');
  for (const block of blocks) {
    if (block.kind === 'footer') continue;
    const style = STYLE[block.kind];
    if (style.before) doc.moveDown(style.before / BODY);
    doc.font(style.font).fontSize(style.size);
    const options = { paragraphGap: style.gap, ...(block.url ? { link: block.url } : {}) };
    if (block.kind === 'bullet') doc.text(`•  ${block.text}`, { ...options, indent: 0, align: 'left', continued: false });
    else doc.text(block.text, options);
  }

  // The footer goes on every page, below the margin, so it never pushes content to a new page.
  const { start, count } = doc.bufferedPageRange();
  for (let i = start; i < start + count; i++) {
    doc.switchToPage(i);
    const bottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc
      .font('Helvetica')
      .fontSize(SMALL)
      .fillColor('#444444')
      .text(`${footer.text} · página ${i - start + 1} de ${count}`, doc.page.margins.left, doc.page.height - 36, { lineBreak: false });
    doc.page.margins.bottom = bottom;
  }
  doc.end();
  return done;
}

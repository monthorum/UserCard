import CopySkills from './CopySkills.jsx';
import ExternalLink from './ExternalLink.jsx';
import { byCertType } from '../lib/formation.js';
import { CV_FILE } from '../lib/routes.js';
import { buildFaq } from '../lib/seo.js';
import { track } from '../lib/track.js';

export function Hero({ profile }) {
  const { name, title, location, summary, contact } = profile;
  return (
    <header className="hero">
      <p className="eyebrow">{location}</p>
      <h1>{name}</h1>
      <p className="title">{title}</p>
      <p className="summary">{summary}</p>
      <nav className="contact" aria-label="Contacto">
        <a className="button primary" href={`mailto:${contact.email}`} onClick={() => track('contacto', { destino: 'correo' })}>
          Escríbeme
        </a>
        <ExternalLink className="button" href={contact.linkedin} onClick={() => track('contacto', { destino: 'linkedin' })}>
          LinkedIn
        </ExternalLink>
        <ExternalLink className="button" href={contact.github} onClick={() => track('contacto', { destino: 'github' })}>
          GitHub
        </ExternalLink>
        <a className="button" href="./blog/" onClick={() => track('contacto', { destino: 'blog' })} data-testid="blog-link">
          Blog
        </a>
        <a className="button" href={`./${CV_FILE}`} download onClick={() => track('contacto', { destino: 'cv' })} data-testid="cv-link">
          Descargar CV (PDF)
        </a>
      </nav>
    </header>
  );
}

export function Skills({ profile }) {
  return (
    <section aria-labelledby="skills-title">
      <div className="section-head">
        <h2 id="skills-title">Skills</h2>
        <CopySkills profile={profile} />
      </div>
      <div className="skill-grid">
        {profile.skills.map((group) => (
          <article className="card" key={group.category} data-testid="skill-group">
            <div className="card-head">
              <h3>{group.category}</h3>
              <CopySkills profile={profile} category={group.category} className="copy-mini" label="Copiar" />
            </div>
            <ul className="chips">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Projects({ projects }) {
  return (
    <section aria-labelledby="projects-title">
      <h2 id="projects-title">Proyectos</h2>
      <div className="stack">
        {projects.map((project) => (
          <article className="card" key={project.name} data-testid="project">
            <div className="card-head">
              <h3>
                {project.page ? (
                  <a href={`./proyectos/${project.page}/`} data-testid="project-page-link">
                    {project.name}
                  </a>
                ) : project.url ? (
                  <ExternalLink href={project.url}>{project.name} ↗</ExternalLink>
                ) : (
                  project.name
                )}
              </h3>
              <span className="muted">{project.period}</span>
            </div>
            <p>{project.description}</p>
            {project.page && (
              <p className="project-links">
                <a href={`./proyectos/${project.page}/`}>Cómo se hizo →</a>
                {project.url && (
                  <>
                    {' · '}
                    <ExternalLink href={project.url}>Repositorio ↗</ExternalLink>
                  </>
                )}
              </p>
            )}
            <ul className="chips small" aria-label="Tecnologías">
              {project.tech.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Experience({ experience }) {
  return (
    <section aria-labelledby="experience-title">
      <h2 id="experience-title">Experiencia</h2>
      <ol className="timeline">
        {experience.map((job) => (
          <li key={`${job.company}-${job.period}`} data-testid="job">
            <div className="card-head">
              <h3>
                {job.company} <span className="muted">· {job.role}</span>
              </h3>
              <span className="muted">{job.period}</span>
            </div>
            <ul>
              {job.highlights.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** `viewer`: the certificates in 3D (spec 18). It only exists in the browser; the list is always there. */
export function Certifications({ certifications, viewer = null }) {
  return (
    <section aria-labelledby="certs-title">
      <h2 id="certs-title">Certificaciones y formación</h2>
      {viewer}
      <ul className="cert-list">
        {byCertType(certifications).map((cert) => (
          <li key={cert.name} data-testid="cert">
            <span className="tag">{cert.type}</span> {cert.url ? <ExternalLink href={cert.url}>{cert.name} ↗</ExternalLink> : cert.name}
            <span className="muted">
              {' '}
              · {cert.issuer}
              {cert.year ? `, ${cert.year}` : ''}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Languages({ languages }) {
  return (
    <section aria-labelledby="languages-title">
      <h2 id="languages-title">Idiomas</h2>
      <ul className="cert-list">
        {languages.map((language) => (
          <li key={language.name} data-testid="language">
            {language.name}
            <span className="muted">
              {' '}
              · {language.level}
              {language.note ? `: ${language.note}` : ''}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Frequently asked questions (spec 02, AEO): the same answers the FAQPage JSON-LD carries. */
export function Faq({ profile }) {
  return (
    <section aria-labelledby="faq-title">
      <h2 id="faq-title">Preguntas frecuentes</h2>
      <dl className="faq">
        {buildFaq(profile).map(({ question, answer }) => (
          <div key={question} data-testid="faq-item">
            <dt>{question}</dt>
            <dd>{answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

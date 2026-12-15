import { lazy, Suspense, useMemo } from 'react';
import profileData from './data/profile.json';
import { hasWebGL } from './lib/webgl.js';
import { parseStrapVariant } from './components/badge/strapVariant.js';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { Certifications, Experience, Hero, Projects, Skills } from './components/ProfileSections.jsx';

const BadgeScene = lazy(() => import('./components/badge/BadgeScene.jsx'));

// profile.json is validated before every build (scripts/validate-profile.js) and in the unit tests,
// so an invalid edit never reaches the live site. Validating here at runtime would only blank the page.
const profile = profileData;

function BadgeFallback({ message }) {
  return (
    <div className="badge-fallback" role="status" data-testid="badge-fallback">
      <p>{message}</p>
    </div>
  );
}

export default function App() {
  const canRender3D = useMemo(() => hasWebGL(), []);
  const strapVariant = useMemo(() => parseStrapVariant(window.location.search), []);
  const formattedDate = new Date(`${profile.updatedAt}T12:00:00`).toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="layout">
      <div className="badge-area">
        {canRender3D ? (
          <ErrorBoundary fallback={<BadgeFallback message="La tarjeta 3D no está disponible en este dispositivo." />}>
            <Suspense fallback={<BadgeFallback message="Cargando tarjeta 3D…" />}>
              <BadgeScene strapVariant={strapVariant} />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <BadgeFallback message="Tu navegador no tiene WebGL, así que la tarjeta 3D no se muestra. El perfil completo está a continuación." />
        )}
        <p className="hint" aria-hidden="true">
          Arrastra la tarjeta ↕
        </p>
      </div>

      <main className="content">
        <Hero profile={profile} />
        <Skills skills={profile.skills} />
        <Projects projects={profile.projects} />
        <Experience experience={profile.experience} />
        <Certifications certifications={profile.certifications} />
        <footer className="muted">
          Actualizado el <time dateTime={profile.updatedAt}>{formattedDate}</time>
        </footer>
      </main>
    </div>
  );
}

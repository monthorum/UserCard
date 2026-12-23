import { lazy, Suspense, useMemo, useState, useSyncExternalStore } from 'react';
import { readBrowser, subscribe } from './lib/browserSnapshot.js';
import { PRIVACY_URL, showCookiePreferences } from './lib/consent.js';
import { track } from './lib/track.js';
import { BUILD_DATE, COMMIT, VERSION, buildDay, commitUrl, shortCommit } from './lib/version.js';
import profileData from './data/profile.json';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import CertificateViewer from './components/certificados/CertificateViewer.jsx';
import HiddenBug from './components/HiddenBug.jsx';
import { createHiddenBug } from './lib/hiddenBug.js';
import { Certifications, Experience, Faq, Hero, Languages, Projects, Skills } from './components/ProfileSections.jsx';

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
  const browser = useSyncExternalStore(subscribe, readBrowser, () => null);
  const [flipped, setFlipped] = useState(false);
  const hiddenBug = useMemo(() => createHiddenBug(), []);
  const canRender3D = browser?.canRender3D ?? false;

  return (
    <div className="layout">
      <div className="badge-area">
        {!browser ? (
          <BadgeFallback message="Cargando tarjeta 3D…" />
        ) : canRender3D ? (
          <ErrorBoundary fallback={<BadgeFallback message="La tarjeta 3D no está disponible en este dispositivo." />}>
            <Suspense fallback={<BadgeFallback message="Cargando tarjeta 3D…" />}>
              <BadgeScene strapVariant={browser.strapVariant} flipped={flipped} strapStats={browser.strapStats} hiddenBug={hiddenBug} />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <BadgeFallback message="Tu navegador no tiene WebGL, así que la tarjeta 3D no se muestra. El perfil completo está a continuación." />
        )}
        {canRender3D && <HiddenBug bug={hiddenBug} />}
        {canRender3D && (
          <button
            type="button"
            className="flip-button"
            aria-pressed={flipped}
            onClick={() => {
              track('dar_vuelta_tarjeta', { lado: flipped ? 'frente' : 'qr' });
              setFlipped(!flipped);
            }}
            data-testid="flip-button"
          >
            {flipped ? 'Ver frente' : 'Dar vuelta y ver QR'}
          </button>
        )}
        <p className="hint" aria-hidden="true">
          {flipped ? 'Escanea el QR para abrir mi LinkedIn' : 'Arrastra la tarjeta ↕'}
        </p>
      </div>

      <main className="content">
        <Hero profile={profile} />
        <Skills profile={profile} />
        <Projects projects={profile.projects} />
        <Experience experience={profile.experience} />
        <Certifications
          certifications={profile.certifications}
          viewer={browser && <CertificateViewer certifications={profile.certifications} canRender3D={canRender3D} />}
        />
        <Languages languages={profile.languages} />
        <Faq profile={profile} />
        <footer className="muted">
          <button type="button" className="link-button" onClick={() => showCookiePreferences()} data-testid="cookie-preferences">
            Preferencias de cookies
          </button>{' '}
          ·{' '}
          <a href={PRIVACY_URL} data-testid="privacy-link">
            Privacidad y términos
          </a>{' '}
          ·{' '}
          <span className="version-footer" data-testid="version-footer" data-version={VERSION} data-commit={COMMIT}>
            <a href="./versiones/" data-testid="version-link">
              v{VERSION}
            </a>{' '}
            ·{' '}
            <a href={commitUrl(COMMIT)} target="_blank" rel="noopener noreferrer">
              {shortCommit(COMMIT)}
            </a>{' '}
            · <time dateTime={BUILD_DATE}>{buildDay()}</time>
          </span>
        </footer>
      </main>
    </div>
  );
}

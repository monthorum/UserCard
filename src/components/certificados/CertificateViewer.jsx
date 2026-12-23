import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { certificateCards, longDate, wrapIndex } from '../../lib/certificates.js';
import { track } from '../../lib/track.js';

const prefersReducedMotion = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

/** What the back of a sheet says, as text: visible without 3D, and for screen readers when the 3D is on. */
function CertificateBack({ certificate, hidden }) {
  return (
    <div className={hidden ? 'sr-only' : 'cert-back'} data-testid="cert-back">
      <strong>{certificate.name}</strong>
      <span>{certificate.issuer}</span>
      <span>{[longDate(certificate.date), certificate.duration].filter(Boolean).join(' · ')}</span>
      {certificate.code && <span>Código del certificado: {certificate.code}</span>}
    </div>
  );
}

/**
 * The real certificates, one by one (spec 18). It always works with plain images; when the section gets close
 * to the screen and there is WebGL, the 3D scene is downloaded and takes their place.
 */
export default function CertificateViewer({ certifications, canRender3D }) {
  const certificates = certificateCards(certifications);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [scene, setScene] = useState(null);
  const [zoomed, setZoomed] = useState(false);
  const stage = useRef(null);
  const canvas = useRef(null);
  const dialog = useRef(null);
  const certificate = certificates[index];

  const seen = ({ id, type }) => track('ver_certificado', { certificado: id, tipo: type });
  const go = (next) => {
    const target = wrapIndex(next, certificates.length);
    setIndex(target);
    setFlipped(false);
    seen(certificates[target]);
  };
  const turn = (back) => {
    setFlipped(back);
    track('dar_vuelta_certificado', { certificado: certificate.id, lado: back ? 'reverso' : 'frente' });
  };

  const onFirstSight = useEffectEvent(() => seen(certificate));
  const onSelect = useEffectEvent(go);
  const onTurn = useEffectEvent(turn);
  const start = useEffectEvent(
    ({ CertificateScene }) =>
      new CertificateScene(canvas.current, {
        certificates,
        reducedMotion: prefersReducedMotion(),
        onSelect: (next) => onSelect(next),
        onTurn: (back) => onTurn(back),
      }),
  );

  // The first certificate counts as seen when half of the row is on screen, once per visit; the others, on each change.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        onFirstSight();
      },
      { threshold: 0.5 },
    );
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!canRender3D) return undefined;
    let running = null;
    let closed = false;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        try {
          const module = await import('./CertificateScene.js');
          if (closed) return;
          running = start(module);
          setScene(running);
        } catch (error) {
          console.warn('No se pudieron mostrar los certificados en 3D:', error?.message);
        }
      },
      { rootMargin: '400px' },
    );
    observer.observe(canvas.current);
    return () => {
      closed = true;
      observer.disconnect();
      running?.dispose();
    };
  }, [canRender3D]);

  useEffect(() => {
    scene?.show(index, flipped);
  }, [scene, index, flipped]);

  const zoom = () => {
    setZoomed(true);
    dialog.current.showModal();
    track('ampliar_certificado', { certificado: certificate.id });
  };
  const onKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    // With Alt, Ctrl or Cmd the arrows belong to the browser: Alt+← goes back.
    if (!step || zoomed || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    go(index + step);
  };
  const alt = `Documento: ${certificate.name}, ${certificate.issuer}`;

  return (
    <div className="cert-viewer" role="group" aria-label="Certificados" onKeyDown={onKeyDown} data-testid="cert-viewer">
      <div ref={stage} className="cert-stage" data-mode={scene ? '3d' : 'imagen'} data-testid="cert-stage">
        {canRender3D && <canvas ref={canvas} aria-hidden="true" data-testid="cert-canvas" />}
        {!scene && !flipped && (
          <img src={certificate.image} width={certificate.width} height={certificate.height} alt={alt} loading="lazy" />
        )}
        {flipped && <CertificateBack certificate={certificate} hidden={Boolean(scene)} />}
      </div>
      <div className="cert-caption" aria-live="polite">
        <strong data-testid="cert-name">{certificate.name}</strong>
        <span className="muted">
          <span className="tag">{certificate.type}</span> · {certificate.issuer} · {longDate(certificate.date)}
        </span>
      </div>
      <div className="cert-controls">
        <button type="button" className="button" aria-label="Certificado anterior" onClick={() => go(index - 1)}>
          ←
        </button>
        <button type="button" className="button primary" onClick={() => turn(!flipped)} data-testid="cert-turn">
          {flipped ? 'Ver frente' : 'Ver reverso'}
        </button>
        <button type="button" className="button" aria-label="Certificado siguiente" onClick={() => go(index + 1)}>
          →
        </button>
        <span className="muted" data-testid="cert-count">
          {index + 1} de {certificates.length}
        </span>
      </div>
      <div className="cert-links">
        <button type="button" className="link-button" onClick={zoom} data-testid="cert-zoom">
          Ver en grande
        </button>
        {certificate.url && (
          <a
            href={certificate.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('verificar_certificado', { certificado: certificate.id })}
            data-testid="cert-verify"
          >
            Abrir la verificación ↗
          </a>
        )}
      </div>
      <dialog ref={dialog} className="cert-dialog" aria-label={certificate.name} onClose={() => setZoomed(false)} data-testid="cert-dialog">
        <button type="button" className="button" onClick={() => dialog.current.close()}>
          Cerrar
        </button>
        <div className="cert-dialog-body">
          {zoomed && <img src={certificate.image} width={certificate.width} height={certificate.height} alt={alt} />}
        </div>
      </dialog>
    </div>
  );
}

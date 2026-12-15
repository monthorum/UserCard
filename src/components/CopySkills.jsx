import { useEffect, useRef, useState } from 'react';
import { copyText } from '../lib/clipboard.js';
import { buildSkillsText } from '../lib/skillsText.js';
import { track } from '../lib/track.js';

export const COPIED_MS = 2000;

/**
 * "Copiar skills" button (spec 04). Copies all the skills, or one category's, as plain text with a
 * tracked link back to the portfolio. If the clipboard is not available the text is shown already
 * selected, so it can be copied by hand: never a silent failure.
 */
export default function CopySkills({ profile, category, className = 'button copy-button', label = 'Copiar skills' }) {
  const [state, setState] = useState('idle');
  const [fallback, setFallback] = useState('');
  const textarea = useRef(null);

  useEffect(() => {
    if (state !== 'copied') return undefined;
    const timer = setTimeout(() => setState('idle'), COPIED_MS);
    return () => clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    if (!fallback) return;
    textarea.current.focus();
    textarea.current.select();
  }, [fallback]);

  const copy = async () => {
    const { text, count } = buildSkillsText(profile, category);
    const ok = await copyText(text);
    track('copiar_skills', { alcance: category ?? 'todas', cantidad: count });
    if (ok) {
      setFallback('');
      setState('copied');
    } else {
      setFallback(text);
      setState('idle');
    }
  };

  const name = category ? `Copiar skills de ${category}` : undefined;
  return (
    <span className="copy-skills">
      <button type="button" className={className} onClick={copy} aria-label={name} data-testid={category ? 'copy-category' : 'copy-skills'}>
        {state === 'copied' ? 'Copiado ✓' : label}
      </button>
      <span className="visually-hidden" aria-live="polite">
        {state === 'copied' ? 'Skills copiadas al portapapeles' : ''}
      </span>
      {fallback && (
        <span className="copy-fallback">
          <label>
            Mantén presionado y copia:
            <textarea ref={textarea} readOnly value={fallback} rows={6} data-testid="copy-fallback" />
          </label>
        </span>
      )}
    </span>
  );
}

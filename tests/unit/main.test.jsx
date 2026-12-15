// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { act } from 'react';

vi.mock('../../src/App.jsx', () => ({ default: () => <p>app montada</p> }));
vi.mock('../../src/styles.css', () => ({}));

describe('main.jsx', () => {
  it('monta la aplicación en #root', async () => {
    document.body.innerHTML = '<div id="root"></div>';
    await act(async () => {
      await import('../../src/main.jsx');
    });
    expect(document.getElementById('root').textContent).toBe('app montada');
  });
});

// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { Children, isValidElement } from 'react';
import { render } from '@testing-library/react';

const captured = vi.hoisted(() => ({ props: null }));

vi.mock('@react-three/fiber', () => ({
  Canvas: (props) => {
    captured.props = props;
    return <div data-testid="canvas-mock" />;
  },
}));
vi.mock('@react-three/drei', () => ({ Environment: () => null, Lightformer: () => null }));
vi.mock('@react-three/rapier', () => ({ Physics: () => null }));
vi.mock('../../src/components/badge/Band.jsx', () => ({
  default: function Band() {
    return null;
  },
}));

const { default: BadgeScene } = await import('../../src/components/badge/BadgeScene.jsx');
const { Physics } = await import('@react-three/rapier');

const flatten = (children) =>
  Children.toArray(children).flatMap((child) => (isValidElement(child) ? [child, ...flatten(child.props.children)] : []));

describe('BadgeScene', () => {
  it('configura el Canvas accesible, la cámara y la física', () => {
    render(<BadgeScene />);
    const { camera, dpr, role, children } = captured.props;
    expect(captured.props['aria-label']).toMatch(/Credencial 3D/);
    expect(role).toBe('img');
    expect(camera).toEqual({ position: [0, 0, 13], fov: 25 });
    // Up to 3x: on a Galaxy S23 (DPR 3) a 2x canvas was upscaled and the strap looked pixelated.
    expect(dpr).toEqual([1, 3]);

    const elements = flatten(children);
    const physics = elements.find((el) => el.type === Physics);
    expect(physics.props.gravity).toEqual([0, -40, 0]);
    expect(elements.some((el) => el.type?.name === 'Band')).toBe(true);
  });
});

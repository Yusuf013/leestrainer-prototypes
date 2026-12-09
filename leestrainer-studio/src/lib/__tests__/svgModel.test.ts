import { describe, expect, it } from 'vitest';
import {
  createDefaultAnimation,
  parseSvgToScene,
  sanitizeSvgString,
  serializeSceneToSvg,
} from '../svgModel';

describe('svgModel', () => {
  it('verwijdert gevaarlijke scripts en event handlers bij sanitizatie', () => {
    const dirty =
      '<svg viewBox="0 0 1000 420"><script>alert(1)</script><rect id="r1" x="10" y="10" width="50" height="50" onclick="hack()" fill="#ff0000" /></svg>';
    const clean = sanitizeSvgString(dirty);
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onclick');
    expect(clean).toContain('r1');
  });

  it('parset SVG naar bewerkbare lagen en serialiseert met outer/inner animatie-groepen', () => {
    const raw = `<svg viewBox="0 0 1000 420">
      <defs><linearGradient id="g1"><stop offset="0" stop-color="#fff"/></linearGradient></defs>
      <rect id="lucht" x="0" y="0" width="1000" height="420" fill="url(#g1)" />
      <circle id="zon" cx="800" cy="80" r="40" fill="#ffd166" transform="translate(10, 20)" />
    </svg>`;

    const scene = parseSvgToScene(raw, {
      zon: { ...createDefaultAnimation('pulse'), delay: 0.5, duration: 2 },
    });

    expect(scene.layers).toHaveLength(2);
    expect(scene.layers[1].transform.x).toBe(10);
    expect(scene.layers[1].transform.y).toBe(20);
    expect(scene.layers[1].animation.preset).toBe('pulse');

    const serialized = serializeSceneToSvg(scene, {
      scopePrefix: 'test',
      scrubTime: 1.2,
    });
    expect(serialized).toContain('viewBox="0 0 1000 420"');
    expect(serialized).toContain('@keyframes test_kf_zon');
    expect(serialized).toContain('transform="translate(10, 20)"');
    expect(serialized).toContain('animation-delay:-0.7s;animation-play-state:paused;');
  });
});

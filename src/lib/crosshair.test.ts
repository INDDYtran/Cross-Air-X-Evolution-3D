import { describe, expect, it } from 'vitest';
import {
  COLOR_PALETTES,
  DEFAULT_CONFIG,
  LIMITS,
  PRESETS,
  SHAPE_IDS,
  areConfigsEqual,
  buildCrosshairSvg,
  hasArms,
  randomConfig,
  sanitizeConfig,
  sanitizeHex,
  slugify,
  type CrosshairConfig,
} from './crosshair';

function make(overrides: Partial<CrosshairConfig>): CrosshairConfig {
  return sanitizeConfig({ ...DEFAULT_CONFIG, ...overrides });
}

function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

describe('buildCrosshairSvg', () => {
  it('renders a safe, standalone SVG for the default config', () => {
    const svg = buildCrosshairSvg(DEFAULT_CONFIG, { idPrefix: 'test', size: 512 });

    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg.endsWith('</svg>')).toBe(true);
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(svg).toContain('viewBox="0 0 200 200"');
    expect(svg).toContain('width="512" height="512"');
    expect(svg).not.toContain('<script');
    expect(svg).not.toContain('onload');
    expect(svg).toContain('translate(0 0) rotate(0 100 100)');
    expect((svg.match(/<line /g) ?? []).length).toBe(12);
    expect(svg).toContain('#04060c');
  });

  it('never lets injected color values escape into markup', () => {
    const malicious = {
      ...DEFAULT_CONFIG,
      useGradient: true,
      color1: '"><script>alert(1)</script>',
      color2: '#fff" onload="alert(1)',
    } as unknown as CrosshairConfig;

    const svg = buildCrosshairSvg(malicious, { idPrefix: 'x"><script>' });

    expect(svg).not.toContain('<script');
    expect(svg).not.toContain('onload');
    expect(svg).not.toContain('alert(1)');
    expect(svg).toContain(DEFAULT_CONFIG.color1);
    expect(svg).toContain('id="xscript-paint"');
  });

  it('omits size attributes when no size is given (inline HUD usage)', () => {
    const svg = buildCrosshairSvg(DEFAULT_CONFIG);
    expect(svg).not.toMatch(/<svg[^>]*width=/);
    expect(svg).toMatch(/viewBox="0 0 200 200"/);
  });

  it('renders gradients and glow only when enabled', () => {
    const off = buildCrosshairSvg(make({ useGradient: false, glow: 0, outline: false }));
    expect(off).not.toContain('linearGradient');
    expect(off).not.toContain('<filter');
    expect(off).not.toContain('#04060c');

    const on = buildCrosshairSvg(
      make({ useGradient: true, glow: 8, outline: true, color1: '#112233', color2: '#aabbcc' }),
      { idPrefix: 'unit' },
    );
    expect(on).toContain('<linearGradient id="unit-paint"');
    expect(on).toContain('stop-color="#112233"');
    expect(on).toContain('stop-color="#aabbcc"');
    expect(on).toContain('stroke="url(#unit-paint)"');
    expect(on).toContain('filter="url(#unit-glow)"');
    expect(on).toContain('<feGaussianBlur');
  });

  it.each([
    ['cross', 4, 0],
    ['t', 3, 0],
    ['x', 4, 0],
    ['chevron', 2, 0],
    ['brackets', 0, 4],
  ] as const)('renders shape %s with the expected primitives', (shape, lines, paths) => {
    const svg = buildCrosshairSvg(
      make({ shape, showDot: false, showCircle: false, outline: false, glow: 0 }),
    );
    expect((svg.match(/<line /g) ?? []).length).toBe(lines);
    expect((svg.match(/<path /g) ?? []).length).toBe(paths);
    expect(svg).not.toContain('<circle');
  });

  it('renders a ring without explicit flags and a ring + dot when the dot is enabled', () => {
    const ringOnly = buildCrosshairSvg(
      make({ shape: 'ring', showCircle: false, showDot: false, outline: false, glow: 0 }),
    );
    expect((ringOnly.match(/<circle /g) ?? []).length).toBe(1);
    expect(ringOnly).not.toContain('<line');

    const ringAndDot = buildCrosshairSvg(
      make({ shape: 'ring', showCircle: false, showDot: true, outline: false, glow: 0 }),
    );
    expect((ringAndDot.match(/<circle /g) ?? []).length).toBe(2);
  });

  it('renders a dot shape even if showDot is false', () => {
    const svg = buildCrosshairSvg(
      make({ shape: 'dot', showDot: false, showCircle: false, outline: false, glow: 0 }),
    );
    expect((svg.match(/<circle /g) ?? []).length).toBe(1);
    expect(svg).toContain(`r="${DEFAULT_CONFIG.dotSize}"`);
  });

  it('applies offset, rotation and opacity', () => {
    const svg = buildCrosshairSvg(make({ offsetX: 12, offsetY: -8, rotation: 45, opacity: 0.5 }));
    expect(svg).toContain('translate(12 -8) rotate(45 100 100)');
    expect(svg).toContain('<g opacity="0.5">');
  });
});

describe('sanitizeConfig', () => {
  it('returns defaults for garbage input', () => {
    expect(sanitizeConfig(null)).toEqual(DEFAULT_CONFIG);
    expect(sanitizeConfig('nope')).toEqual(DEFAULT_CONFIG);
    expect(sanitizeConfig(42)).toEqual(DEFAULT_CONFIG);
    expect(sanitizeConfig({})).toEqual(DEFAULT_CONFIG);
  });

  it('clamps numeric values to the allowed limits', () => {
    const result = sanitizeConfig({
      armLength: 9999,
      thickness: -50,
      gap: Number.NaN,
      dotSize: 100,
      circleRadius: -4,
      circleThickness: 500,
      outlineWidth: 0,
      glow: 1000,
      opacity: 12,
      rotation: -720,
      offsetX: '25',
      offsetY: 'abc',
    });

    expect(result.armLength).toBe(LIMITS.armLength.max);
    expect(result.thickness).toBe(LIMITS.thickness.min);
    expect(result.gap).toBe(DEFAULT_CONFIG.gap);
    expect(result.dotSize).toBe(LIMITS.dotSize.max);
    expect(result.circleRadius).toBe(LIMITS.circleRadius.min);
    expect(result.circleThickness).toBe(LIMITS.circleThickness.max);
    expect(result.outlineWidth).toBe(LIMITS.outlineWidth.min);
    expect(result.glow).toBe(LIMITS.glow.max);
    expect(result.opacity).toBe(1);
    expect(result.rotation).toBe(-180);
    expect(result.offsetX).toBe(25);
    expect(result.offsetY).toBe(DEFAULT_CONFIG.offsetY);
  });

  it('normalizes enums, colors and booleans', () => {
    const result = sanitizeConfig({
      shape: 'triangle',
      cap: 'square',
      color1: 'ff00aa',
      color2: '#GGGGGG',
      useGradient: 'yes',
      outline: 0,
      showDot: true,
    });

    expect(result.shape).toBe(DEFAULT_CONFIG.shape);
    expect(result.cap).toBe('round');
    expect(result.color1).toBe('#ff00aa');
    expect(result.color2).toBe(DEFAULT_CONFIG.color2);
    expect(result.useGradient).toBe(DEFAULT_CONFIG.useGradient);
    expect(result.outline).toBe(DEFAULT_CONFIG.outline);
    expect(result.showDot).toBe(true);
  });

  it('validates hex colors only', () => {
    expect(sanitizeHex('#ABCDEF', '#000000')).toBe('#abcdef');
    expect(sanitizeHex('123456', '#000000')).toBe('#123456');
    expect(sanitizeHex('#abc', '#000000')).toBe('#000000');
    expect(sanitizeHex('red', '#000000')).toBe('#000000');
    expect(sanitizeHex(null, '#000000')).toBe('#000000');
  });
});

describe('presets and random designs', () => {
  it('ships twelve unique, renderable presets', () => {
    expect(PRESETS.length).toBe(12);
    expect(new Set(PRESETS.map((preset) => preset.id)).size).toBe(PRESETS.length);
    for (const preset of PRESETS) {
      expect(preset.name.length).toBeGreaterThan(2);
      expect(preset.tag.length).toBeGreaterThan(2);
      expect(sanitizeConfig(preset.config)).toEqual(preset.config);
      const svg = buildCrosshairSvg(preset.config, { idPrefix: `p-${preset.id}` });
      expect(svg).toContain('</svg>');
      expect(svg).not.toContain('NaN');
      expect(svg).not.toContain('undefined');
      expect(svg).not.toContain('Infinity');
    }
  });

  it('defines palettes with valid colors', () => {
    expect(COLOR_PALETTES.length).toBe(10);
    for (const palette of COLOR_PALETTES) {
      expect(palette.color1).toMatch(/^#[0-9a-f]{6}$/i);
      expect(palette.color2).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('creates valid random configs for 200 seeds', () => {
    const random = seeded(2026);
    for (let index = 0; index < 200; index += 1) {
      const config = randomConfig(random);
      expect(SHAPE_IDS).toContain(config.shape);
      expect(sanitizeConfig(config)).toEqual(config);
      expect(config.color1).toMatch(/^#[0-9a-f]{6}$/);
      expect(config.color2).toMatch(/^#[0-9a-f]{6}$/);
      const svg = buildCrosshairSvg(config, { idPrefix: `r-${index}` });
      expect(svg).not.toContain('NaN');
      expect(svg).not.toContain('undefined');
    }
  });

  it('knows which shapes have arms', () => {
    expect(hasArms('cross')).toBe(true);
    expect(hasArms('brackets')).toBe(true);
    expect(hasArms('ring')).toBe(false);
    expect(hasArms('dot')).toBe(false);
  });

  it('compares configs deeply', () => {
    expect(areConfigsEqual(DEFAULT_CONFIG, { ...DEFAULT_CONFIG })).toBe(true);
    expect(areConfigsEqual(DEFAULT_CONFIG, { ...DEFAULT_CONFIG, glow: 9 })).toBe(false);
    expect(areConfigsEqual(DEFAULT_CONFIG, { ...DEFAULT_CONFIG, color1: '#4DFF88' })).toBe(true);
  });

  it('slugifies names for exports', () => {
    expect(slugify('Grüner Präzisions-Cross!')).toBe('gruener-praezisions-cross');
    expect(slugify('***')).toBe('crosshair');
    expect(slugify('  Sniper  Pro  ')).toBe('sniper-pro');
  });
});

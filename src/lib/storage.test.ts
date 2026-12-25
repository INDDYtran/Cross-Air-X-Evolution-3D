import { describe, expect, it } from 'vitest';
import { PRESETS } from './crosshair';
import { loadBootState, newId, parseImportedConfig, sanitizeName } from './storage';

describe('storage fallbacks (without browser localStorage)', () => {
  it('boots with the first built-in preset and sane overlay defaults', () => {
    const boot = loadBootState();
    expect(boot.active.activeId).toBe(PRESETS[0].id);
    expect(boot.active.config).toEqual(PRESETS[0].config);
    expect(boot.custom).toEqual([]);
    expect(boot.overlay).toEqual({ enabled: false, size: 128 });
  });

  it('generates custom ids', () => {
    const first = newId();
    const second = newId();
    expect(first.startsWith('custom-')).toBe(true);
    expect(second.startsWith('custom-')).toBe(true);
    expect(first).not.toBe(second);
  });

  it('sanitizes names and imported configs', () => {
    expect(sanitizeName('  Mein   Crosshair  ')).toBe('Mein Crosshair');
    expect(sanitizeName('   ', 'Fallback')).toBe('Fallback');
    expect(sanitizeName('x'.repeat(80)).length).toBe(36);
    expect(sanitizeName(123)).toBe('Mein Crosshair');

    const imported = parseImportedConfig({ config: { shape: 'ring', glow: 9999, color1: 'oops' } });
    expect(imported.shape).toBe('ring');
    expect(imported.glow).toBe(24);
    expect(imported.color1).toBe('#4dff88');
  });
});

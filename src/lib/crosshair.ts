export const SHAPE_IDS = ['cross', 't', 'x', 'chevron', 'brackets', 'ring', 'dot'] as const;
export type CrosshairShape = (typeof SHAPE_IDS)[number];
export type LineCap = 'round' | 'butt';

export interface CrosshairConfig {
  shape: CrosshairShape;
  color1: string;
  color2: string;
  useGradient: boolean;
  opacity: number;
  armLength: number;
  thickness: number;
  gap: number;
  cap: LineCap;
  rotation: number;
  offsetX: number;
  offsetY: number;
  showDot: boolean;
  dotSize: number;
  showCircle: boolean;
  circleRadius: number;
  circleThickness: number;
  outline: boolean;
  outlineWidth: number;
  glow: number;
}

export interface Preset {
  id: string;
  name: string;
  tag: string;
  config: CrosshairConfig;
}

export interface SvgOptions {
  idPrefix?: string;
  size?: number;
}

export interface NumericLimit {
  min: number;
  max: number;
  step: number;
}

export const LIMITS = {
  armLength: { min: 4, max: 64, step: 1 },
  thickness: { min: 1, max: 12, step: 0.1 },
  gap: { min: 0, max: 48, step: 0.5 },
  rotation: { min: -180, max: 180, step: 1 },
  offsetX: { min: -40, max: 40, step: 1 },
  offsetY: { min: -40, max: 40, step: 1 },
  dotSize: { min: 0.8, max: 12, step: 0.1 },
  circleRadius: { min: 4, max: 64, step: 0.5 },
  circleThickness: { min: 0.6, max: 10, step: 0.1 },
  outlineWidth: { min: 0.4, max: 4, step: 0.1 },
  glow: { min: 0, max: 24, step: 0.5 },
  opacity: { min: 0.1, max: 1, step: 0.01 },
} as const satisfies Record<string, NumericLimit>;

export const DEFAULT_CONFIG: CrosshairConfig = {
  shape: 'cross',
  color1: '#4dff88',
  color2: '#16e6c8',
  useGradient: false,
  opacity: 1,
  armLength: 20,
  thickness: 3.4,
  gap: 7,
  cap: 'round',
  rotation: 0,
  offsetX: 0,
  offsetY: 0,
  showDot: true,
  dotSize: 2.2,
  showCircle: false,
  circleRadius: 18,
  circleThickness: 2,
  outline: true,
  outlineWidth: 1.2,
  glow: 2,
};

export const SHAPES: ReadonlyArray<{ id: CrosshairShape; label: string; description: string }> = [
  { id: 'cross', label: 'Kreuz', description: 'Vier Arme, klassisch und vielseitig' },
  { id: 't', label: 'T-Form', description: 'Drei Arme – freie Sicht nach oben' },
  { id: 'x', label: 'X-Form', description: 'Diagonale Arme für schnelle Ziele' },
  { id: 'chevron', label: 'Chevron', description: 'Pfeilspitze mit optionalem Punkt' },
  { id: 'brackets', label: 'Klammern', description: 'Vier Eckwinkel um das Ziel' },
  { id: 'ring', label: 'Ring', description: 'Kreis mit optionalem Zentrumspunkt' },
  { id: 'dot', label: 'Punkt', description: 'Minimalistischer Zielpunkt' },
];

export const COLOR_PALETTES: ReadonlyArray<{ name: string; color1: string; color2: string }> = [
  { name: 'Neon Cyan', color1: '#35f2ff', color2: '#2f8cff' },
  { name: 'Toxic Lime', color1: '#c6ff3d', color2: '#00f0b5' },
  { name: 'Emerald', color1: '#4dff88', color2: '#16e6c8' },
  { name: 'Sunset', color1: '#ffd84a', color2: '#ff5a3c' },
  { name: 'Hyper Pink', color1: '#ff3fd8', color2: '#7a5cff' },
  { name: 'Plasma', color1: '#ff9d2e', color2: '#ff2f92' },
  { name: 'Violet Storm', color1: '#b06bff', color2: '#3fd8ff' },
  { name: 'Blood Orange', color1: '#ff4057', color2: '#ff9d2e' },
  { name: 'Frost', color1: '#e2f8ff', color2: '#6fb7ff' },
  { name: 'Pure White', color1: '#ffffff', color2: '#a9b8ff' },
];

const SHAPE_HAS_ARMS: Record<CrosshairShape, boolean> = {
  cross: true,
  t: true,
  x: true,
  chevron: true,
  brackets: true,
  ring: false,
  dot: false,
};

const ROUND = (value: number) => Math.round(value * 100) / 100;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function hasArms(shape: CrosshairShape): boolean {
  return SHAPE_HAS_ARMS[shape];
}

export function isDotActive(config: CrosshairConfig): boolean {
  return config.shape === 'dot' || config.showDot;
}

export function isCircleActive(config: CrosshairConfig): boolean {
  return config.shape === 'ring' || config.showCircle;
}

export function sanitizeHex(value: unknown, fallback: string): string {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    const withHash = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
    if (/^#[0-9a-fA-F]{6}$/.test(withHash)) return withHash.toLowerCase();
  }
  return fallback;
}

function readNumber(source: Record<string, unknown>, key: keyof typeof LIMITS, fallback: number): number {
  const raw = source[key];
  const numeric = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : Number.NaN;
  const limit = LIMITS[key];
  return clamp(Number.isFinite(numeric) ? numeric : fallback, limit.min, limit.max);
}

function readBoolean(source: Record<string, unknown>, key: string, fallback: boolean): boolean {
  return typeof source[key] === 'boolean' ? (source[key] as boolean) : fallback;
}

/** Validates any external or persisted value and returns a safe, complete config. */
export function sanitizeConfig(value: unknown): CrosshairConfig {
  const source = value !== null && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  const shape = SHAPE_IDS.includes(source.shape as CrosshairShape)
    ? (source.shape as CrosshairShape)
    : DEFAULT_CONFIG.shape;

  return {
    shape,
    color1: sanitizeHex(source.color1, DEFAULT_CONFIG.color1),
    color2: sanitizeHex(source.color2, DEFAULT_CONFIG.color2),
    useGradient: readBoolean(source, 'useGradient', DEFAULT_CONFIG.useGradient),
    opacity: readNumber(source, 'opacity', DEFAULT_CONFIG.opacity),
    armLength: readNumber(source, 'armLength', DEFAULT_CONFIG.armLength),
    thickness: readNumber(source, 'thickness', DEFAULT_CONFIG.thickness),
    gap: readNumber(source, 'gap', DEFAULT_CONFIG.gap),
    cap: source.cap === 'butt' || source.cap === 'round' ? source.cap : DEFAULT_CONFIG.cap,
    rotation: readNumber(source, 'rotation', DEFAULT_CONFIG.rotation),
    offsetX: readNumber(source, 'offsetX', DEFAULT_CONFIG.offsetX),
    offsetY: readNumber(source, 'offsetY', DEFAULT_CONFIG.offsetY),
    showDot: readBoolean(source, 'showDot', DEFAULT_CONFIG.showDot),
    dotSize: readNumber(source, 'dotSize', DEFAULT_CONFIG.dotSize),
    showCircle: readBoolean(source, 'showCircle', DEFAULT_CONFIG.showCircle),
    circleRadius: readNumber(source, 'circleRadius', DEFAULT_CONFIG.circleRadius),
    circleThickness: readNumber(source, 'circleThickness', DEFAULT_CONFIG.circleThickness),
    outline: readBoolean(source, 'outline', DEFAULT_CONFIG.outline),
    outlineWidth: readNumber(source, 'outlineWidth', DEFAULT_CONFIG.outlineWidth),
    glow: readNumber(source, 'glow', DEFAULT_CONFIG.glow),
  };
}

export function areConfigsEqual(a: CrosshairConfig, b: CrosshairConfig): boolean {
  const left = sanitizeConfig(a);
  const right = sanitizeConfig(b);
  return (Object.keys(left) as Array<keyof CrosshairConfig>).every((key) => left[key] === right[key]);
}

function makeConfig(overrides: Partial<CrosshairConfig>): CrosshairConfig {
  return sanitizeConfig({ ...DEFAULT_CONFIG, ...overrides });
}

export const PRESETS: ReadonlyArray<Preset> = [
  {
    id: 'classic-cross',
    name: 'Classic Cross',
    tag: 'Klassisch',
    config: makeConfig({}),
  },
  {
    id: 'neon-pulse',
    name: 'Neon Pulse',
    tag: 'Neon',
    config: makeConfig({
      shape: 'cross',
      color1: '#35f2ff',
      color2: '#ff3fd8',
      useGradient: true,
      armLength: 22,
      thickness: 3.2,
      gap: 7,
      showDot: true,
      dotSize: 2.4,
      showCircle: true,
      circleRadius: 17,
      circleThickness: 1.8,
      outlineWidth: 1.4,
      glow: 9,
    }),
  },
  {
    id: 'circle-dot',
    name: 'Circle Dot',
    tag: 'Präzision',
    config: makeConfig({
      shape: 'ring',
      color1: '#f4f8ff',
      color2: '#9fdcff',
      useGradient: false,
      armLength: 16,
      thickness: 3,
      gap: 6,
      showDot: true,
      dotSize: 2.4,
      showCircle: true,
      circleRadius: 15,
      circleThickness: 2.6,
      outlineWidth: 1.3,
      glow: 3,
    }),
  },
  {
    id: 'tactical-t',
    name: 'Tactical T',
    tag: 'Taktisch',
    config: makeConfig({
      shape: 't',
      color1: '#ff4057',
      color2: '#ff9d2e',
      armLength: 24,
      thickness: 3.6,
      gap: 9,
      cap: 'butt',
      showDot: false,
      outlineWidth: 1.3,
      glow: 0,
    }),
  },
  {
    id: 'x-strike',
    name: 'X Strike',
    tag: 'Neon',
    config: makeConfig({
      shape: 'x',
      color1: '#ff9d2e',
      color2: '#ff2f92',
      useGradient: true,
      armLength: 21,
      thickness: 4,
      gap: 5.5,
      showDot: true,
      dotSize: 2.3,
      outlineWidth: 1.5,
      glow: 5,
    }),
  },
  {
    id: 'sniper-fine',
    name: 'Sniper Fine',
    tag: 'Präzision',
    config: makeConfig({
      shape: 'cross',
      color1: '#ffffff',
      color2: '#9fe8ff',
      armLength: 36,
      thickness: 1.9,
      gap: 8,
      cap: 'butt',
      showDot: true,
      dotSize: 1.5,
      outline: true,
      outlineWidth: 1,
      glow: 0,
    }),
  },
  {
    id: 'chevron-ace',
    name: 'Chevron Ace',
    tag: 'Taktisch',
    config: makeConfig({
      shape: 'chevron',
      color1: '#ffe14a',
      color2: '#ff9d2e',
      armLength: 22,
      thickness: 3.8,
      gap: 7,
      showDot: true,
      dotSize: 2.2,
      outlineWidth: 1.3,
      glow: 3,
    }),
  },
  {
    id: 'bracket-pro',
    name: 'Bracket Pro',
    tag: 'Taktisch',
    config: makeConfig({
      shape: 'brackets',
      color1: '#3fe8ff',
      color2: '#7a8cff',
      useGradient: true,
      armLength: 25,
      thickness: 2.8,
      gap: 12,
      showDot: true,
      dotSize: 2,
      outlineWidth: 1.3,
      glow: 3,
    }),
  },
  {
    id: 'deagle-dot',
    name: 'Deagle Dot',
    tag: 'Minimal',
    config: makeConfig({
      shape: 'dot',
      color1: '#ff3b4f',
      color2: '#ff9d2e',
      dotSize: 4,
      showDot: true,
      outlineWidth: 1.2,
      glow: 2,
    }),
  },
  {
    id: 'hybrid-vector',
    name: 'Hybrid Vector',
    tag: 'Hybrid',
    config: makeConfig({
      shape: 'cross',
      color1: '#ffd84a',
      color2: '#ff8a2e',
      armLength: 10,
      thickness: 3,
      gap: 26,
      showDot: true,
      dotSize: 2.2,
      showCircle: true,
      circleRadius: 13,
      circleThickness: 2.2,
      outlineWidth: 1.3,
      glow: 0,
    }),
  },
  {
    id: 'toxic-lime',
    name: 'Toxic Lime',
    tag: 'Neon',
    config: makeConfig({
      shape: 'cross',
      color1: '#c6ff3d',
      color2: '#00f0b5',
      useGradient: true,
      armLength: 18,
      thickness: 4.2,
      gap: 6,
      showDot: true,
      dotSize: 2.8,
      showCircle: true,
      circleRadius: 22,
      circleThickness: 2.2,
      outlineWidth: 1.5,
      glow: 7,
    }),
  },
  {
    id: 'frostbite',
    name: 'Frostbite',
    tag: 'Hybrid',
    config: makeConfig({
      shape: 'cross',
      color1: '#e2f8ff',
      color2: '#6fb7ff',
      useGradient: true,
      armLength: 12,
      thickness: 2.5,
      gap: 25,
      showDot: true,
      dotSize: 2,
      showCircle: true,
      circleRadius: 21,
      circleThickness: 2,
      outlineWidth: 1.2,
      glow: 4,
    }),
  },
];

type StrokePrimitive =
  | { kind: 'line'; x1: number; y1: number; x2: number; y2: number }
  | { kind: 'path'; d: string }
  | { kind: 'circle'; cx: number; cy: number; r: number; width: number };

function formatNumber(value: number): string {
  return String(ROUND(value));
}

function buildPrimitives(config: CrosshairConfig): StrokePrimitive[] {
  const primitives: StrokePrimitive[] = [];
  const { armLength: length, gap, thickness, shape } = config;

  switch (shape) {
    case 'cross': {
      const end = gap + length;
      primitives.push(
        { kind: 'line', x1: 100, y1: 100 - gap, x2: 100, y2: 100 - end },
        { kind: 'line', x1: 100 + gap, y1: 100, x2: 100 + end, y2: 100 },
        { kind: 'line', x1: 100, y1: 100 + gap, x2: 100, y2: 100 + end },
        { kind: 'line', x1: 100 - gap, y1: 100, x2: 100 - end, y2: 100 },
      );
      break;
    }
    case 't': {
      const end = gap + length;
      primitives.push(
        { kind: 'line', x1: 100 + gap, y1: 100, x2: 100 + end, y2: 100 },
        { kind: 'line', x1: 100, y1: 100 + gap, x2: 100, y2: 100 + end },
        { kind: 'line', x1: 100 - gap, y1: 100, x2: 100 - end, y2: 100 },
      );
      break;
    }
    case 'x': {
      const k = Math.SQRT1_2;
      const inner = gap * k;
      const outer = (gap + length) * k;
      primitives.push(
        { kind: 'line', x1: 100 + inner, y1: 100 + inner, x2: 100 + outer, y2: 100 + outer },
        { kind: 'line', x1: 100 - inner, y1: 100 + inner, x2: 100 - outer, y2: 100 + outer },
        { kind: 'line', x1: 100 + inner, y1: 100 - inner, x2: 100 + outer, y2: 100 - outer },
        { kind: 'line', x1: 100 - inner, y1: 100 - inner, x2: 100 - outer, y2: 100 - outer },
      );
      break;
    }
    case 'chevron': {
      const leg = length * 1.15 * Math.SQRT1_2;
      const apexX = 100;
      const apexY = 100 - gap;
      primitives.push(
        { kind: 'line', x1: apexX, y1: apexY, x2: apexX - leg, y2: apexY + leg },
        { kind: 'line', x1: apexX, y1: apexY, x2: apexX + leg, y2: apexY + leg },
      );
      break;
    }
    case 'brackets': {
      const half = gap + length * 0.75 + thickness * 0.5;
      const segment = Math.max(2, Math.min(half * 0.9, length * 0.72));
      const l = 100 - half;
      const r = 100 + half;
      const t = 100 - half;
      const b = 100 + half;
      primitives.push(
        { kind: 'path', d: `M ${formatNumber(l + segment)} ${formatNumber(t)} L ${formatNumber(l)} ${formatNumber(t)} L ${formatNumber(l)} ${formatNumber(t + segment)}` },
        { kind: 'path', d: `M ${formatNumber(r - segment)} ${formatNumber(t)} L ${formatNumber(r)} ${formatNumber(t)} L ${formatNumber(r)} ${formatNumber(t + segment)}` },
        { kind: 'path', d: `M ${formatNumber(r)} ${formatNumber(b - segment)} L ${formatNumber(r)} ${formatNumber(b)} L ${formatNumber(r - segment)} ${formatNumber(b)}` },
        { kind: 'path', d: `M ${formatNumber(l + segment)} ${formatNumber(b)} L ${formatNumber(l)} ${formatNumber(b)} L ${formatNumber(l)} ${formatNumber(b - segment)}` },
      );
      break;
    }
    case 'ring':
    case 'dot':
      break;
  }

  if (isCircleActive(config)) {
    primitives.push({
      kind: 'circle',
      cx: 100,
      cy: 100,
      r: config.circleRadius,
      width: config.circleThickness,
    });
  }

  return primitives;
}

function renderStrokes(primitives: StrokePrimitive[], extraWidth: number, thickness: number): string {
  return primitives
    .map((primitive) => {
      if (primitive.kind === 'line') {
        const width = thickness + extraWidth * 2;
        return `<line x1="${formatNumber(primitive.x1)}" y1="${formatNumber(primitive.y1)}" x2="${formatNumber(primitive.x2)}" y2="${formatNumber(primitive.y2)}" stroke-width="${formatNumber(width)}"/>`;
      }
      if (primitive.kind === 'path') {
        const width = thickness + extraWidth * 2;
        return `<path d="${primitive.d}" stroke-width="${formatNumber(width)}"/>`;
      }
      return `<circle cx="${formatNumber(primitive.cx)}" cy="${formatNumber(primitive.cy)}" r="${formatNumber(primitive.r)}" stroke-width="${formatNumber(primitive.width + extraWidth * 2)}"/>`;
    })
    .join('');
}

/**
 * Builds a self-contained, scalable SVG crosshair. All user-controlled values
 * are sanitized here as well, so the result is safe for overlays and exports.
 */
export function buildCrosshairSvg(configInput: CrosshairConfig, options: SvgOptions = {}): string {
  const config = sanitizeConfig(configInput);
  const prefix = (options.idPrefix ?? 'ca').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 28) || 'ca';
  const primitives = buildPrimitives(config);
  const dotActive = isDotActive(config);
  const paint = config.useGradient ? `url(#${prefix}-paint)` : config.color1;
  const outlineColor = '#04060c';
  const sizeAttributes = options.size ? ` width="${Math.round(options.size)}" height="${Math.round(options.size)}"` : '';

  const defs: string[] = [];
  if (config.useGradient) {
    defs.push(
      `<linearGradient id="${prefix}-paint" gradientUnits="userSpaceOnUse" x1="34" y1="28" x2="166" y2="172">` +
        `<stop offset="0" stop-color="${config.color1}"/><stop offset="1" stop-color="${config.color2}"/>` +
        `</linearGradient>`,
    );
  }
  if (config.glow > 0) {
    const deviation = ROUND(config.glow * 0.42);
    defs.push(
      `<filter id="${prefix}-glow" x="-70%" y="-70%" width="240%" height="240%" color-interpolation-filters="sRGB">` +
        `<feGaussianBlur stdDeviation="${deviation}" result="blur"/>` +
        `<feMerge><feMergeNode in="blur"/><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>` +
        `</filter>`,
    );
  }

  const outlineParts: string[] = [];
  if (config.outline) {
    outlineParts.push(renderStrokes(primitives, config.outlineWidth, config.thickness));
    if (dotActive) {
      outlineParts.push(
        `<circle cx="100" cy="100" r="${formatNumber(config.dotSize + config.outlineWidth)}" fill="${outlineColor}"/>`,
      );
    }
  }

  const paintedParts: string[] = [renderStrokes(primitives, 0, config.thickness)];
  if (dotActive) {
    paintedParts.push(`<circle cx="100" cy="100" r="${formatNumber(config.dotSize)}" fill="${paint}"/>`);
  }

  const strokeStyle = `fill="none" stroke-linecap="${config.cap}" stroke-linejoin="round"`;
  const outlineGroup = outlineParts.length
    ? `<g ${strokeStyle} stroke="${outlineColor}" opacity="0.94">${outlineParts.join('')}</g>`
    : '';
  const paintGroup = `<g ${strokeStyle} stroke="${paint}">${paintedParts.join('')}</g>`;
  const glowGroup =
    config.glow > 0
      ? `<g ${strokeStyle} stroke="${paint}" filter="url(#${prefix}-glow)">${paintedParts.join('')}</g>`
      : '';

  const defsBlock = defs.length ? `<defs>${defs.join('')}</defs>` : '';
  const transform = `translate(${formatNumber(config.offsetX)} ${formatNumber(config.offsetY)}) rotate(${formatNumber(config.rotation)} 100 100)`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"${sizeAttributes} ` +
    `aria-hidden="true" focusable="false" shape-rendering="geometricPrecision">` +
    defsBlock +
    `<g opacity="${formatNumber(config.opacity)}">` +
    `<g transform="${transform}">` +
    outlineGroup +
    glowGroup +
    paintGroup +
    `</g></g></svg>`
  );
}

/** Returns a dash-free, filesystem-friendly name for exported files. */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'crosshair';
}

function pick<T>(items: readonly T[], random: () => number): T {
  return items[Math.min(items.length - 1, Math.floor(random() * items.length))];
}

/** Creates a varied, always-valid random design. */
export function randomConfig(random: () => number = Math.random): CrosshairConfig {
  const shape = pick(SHAPE_IDS, random);
  const palette = pick(COLOR_PALETTES, random);
  const armShape = hasArms(shape);
  const showCircle = shape === 'ring' ? true : random() > 0.62;
  const showDot = shape === 'dot' ? true : random() > 0.3;
  const gradient = random() > 0.42;
  const rotation = armShape && shape !== 'chevron' ? pick([0, 0, 0, 45, -45, 90], random) : 0;
  const outline = random() > 0.12;
  const glow = pick([0, 0, 2, 4, 6, 9, 12], random);
  const hex = () => Math.floor(random() * 0xffffff).toString(16).padStart(6, '0');

  return sanitizeConfig({
    shape,
    color1: palette.color1,
    color2: gradient && random() > 0.35 ? `#${hex()}` : palette.color2,
    useGradient: gradient,
    opacity: 0.82 + random() * 0.18,
    armLength: 12 + random() * 28,
    thickness: 2 + random() * 3.4,
    gap: shape === 'brackets' ? 5 + random() * 11 : 3 + random() * 18,
    cap: random() > 0.72 ? 'butt' : 'round',
    rotation,
    offsetX: 0,
    offsetY: 0,
    showDot,
    dotSize: 1.3 + random() * 3.2,
    showCircle,
    circleRadius: shape === 'ring' ? 10 + random() * 16 : shape === 'cross' ? 10 + random() * 24 : 12 + random() * 22,
    circleThickness: 1.3 + random() * 2.4,
    outline,
    outlineWidth: 0.8 + random() * 1.2,
    glow,
  });
}

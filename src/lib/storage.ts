import {
  DEFAULT_CONFIG,
  PRESETS,
  clamp,
  sanitizeConfig,
  sanitizeHex,
  type CrosshairConfig,
} from './crosshair';

export interface CustomCrosshair {
  id: string;
  name: string;
  config: CrosshairConfig;
  createdAt: number;
}

export interface ActiveState {
  activeId: string | null;
  config: CrosshairConfig;
}

export interface OverlaySettings {
  enabled: boolean;
  size: number;
}

export interface BootState {
  active: ActiveState;
  custom: CustomCrosshair[];
  overlay: OverlaySettings;
}

const CUSTOM_KEY = 'crossair-x.custom.v1';
const ACTIVE_KEY = 'crossair-x.active.v1';
const OVERLAY_KEY = 'crossair-x.overlay.v1';

export const OVERLAY_MIN_SIZE = 32;
export const OVERLAY_MAX_SIZE = 320;

function readJson(key: string): unknown {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable or full – the app still works in-memory.
  }
}

export function newId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `custom-${crypto.randomUUID()}`;
    }
  } catch {
    // fall through
  }
  return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function sanitizeName(value: unknown, fallback = 'Mein Crosshair'): string {
  const name = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, 36) : '';
  return name || fallback;
}

function sanitizeCustomList(value: unknown): CustomCrosshair[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: CustomCrosshair[] = [];
  for (const item of value) {
    if (item === null || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;
    let id = typeof record.id === 'string' && record.id.startsWith('custom-') ? record.id : newId();
    if (seen.has(id)) id = newId();
    seen.add(id);
    result.push({
      id,
      name: sanitizeName(record.name),
      config: sanitizeConfig(record.config),
      createdAt: typeof record.createdAt === 'number' && Number.isFinite(record.createdAt) ? record.createdAt : Date.now(),
    });
    if (result.length >= 200) break;
  }
  return result;
}

function loadCustom(): CustomCrosshair[] {
  return sanitizeCustomList(readJson(CUSTOM_KEY));
}

function loadActive(custom: CustomCrosshair[]): ActiveState {
  const raw = readJson(ACTIVE_KEY);
  if (raw !== null && typeof raw === 'object') {
    const record = raw as Record<string, unknown>;
    const known = new Set<string>([...PRESETS.map((preset) => preset.id), ...custom.map((item) => item.id)]);
    const activeId = typeof record.activeId === 'string' && known.has(record.activeId) ? record.activeId : null;
    return { activeId, config: sanitizeConfig(record.config) };
  }
  return { activeId: PRESETS[0].id, config: { ...PRESETS[0].config } };
}

function loadOverlay(): OverlaySettings {
  const raw = readJson(OVERLAY_KEY);
  const record = raw !== null && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const size = typeof record.size === 'number' && Number.isFinite(record.size) ? record.size : 128;
  return {
    enabled: record.enabled === true,
    size: Math.round(clamp(size, OVERLAY_MIN_SIZE, OVERLAY_MAX_SIZE)),
  };
}

export function loadBootState(): BootState {
  const custom = loadCustom();
  return {
    active: loadActive(custom),
    custom,
    overlay: loadOverlay(),
  };
}

export function saveCustom(custom: CustomCrosshair[]): void {
  writeJson(CUSTOM_KEY, custom);
}

export function saveActive(active: ActiveState): void {
  writeJson(ACTIVE_KEY, active);
}

export function saveOverlay(overlay: OverlaySettings): void {
  writeJson(OVERLAY_KEY, overlay);
}

export function parseImportedConfig(value: unknown): CrosshairConfig {
  if (value !== null && typeof value === 'object' && 'config' in (value as Record<string, unknown>)) {
    return sanitizeConfig((value as Record<string, unknown>).config);
  }
  return sanitizeConfig(value ?? DEFAULT_CONFIG);
}

export { sanitizeHex };

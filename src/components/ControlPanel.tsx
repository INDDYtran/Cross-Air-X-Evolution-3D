import type { CSSProperties } from 'react';
import {
  Crosshair,
  Download,
  Info,
  Monitor,
  Palette,
  RotateCcw,
} from 'lucide-react';
import {
  COLOR_PALETTES,
  LIMITS,
  SHAPES,
  hasArms,
  type CrosshairConfig,
  type CrosshairShape,
} from '../lib/crosshair';
import { OVERLAY_MAX_SIZE, OVERLAY_MIN_SIZE } from '../lib/storage';
import { ShapeIcon } from './ShapeIcon';
import { Slider } from './Slider';
import { Toggle } from './Toggle';

interface ControlPanelProps {
  config: CrosshairConfig;
  onChange: (patch: Partial<CrosshairConfig>) => void;
  onReset: () => void;
  canReset: boolean;
  isDesktop: boolean;
  overlayEnabled: boolean;
  overlaySize: number;
  onOverlayEnabledChange: (enabled: boolean) => void;
  onOverlaySizeChange: (size: number) => void;
}

const ACTIVE_SHAPE_DESCRIPTIONS: Record<CrosshairShape, string> = Object.fromEntries(
  SHAPES.map((shape) => [shape.id, shape.description]),
) as Record<CrosshairShape, string>;

export function ControlPanel({
  config,
  onChange,
  onReset,
  canReset,
  isDesktop,
  overlayEnabled,
  overlaySize,
  onOverlayEnabledChange,
  onOverlaySizeChange,
}: ControlPanelProps) {
  const armsVisible = hasArms(config.shape);
  const dotVisible = config.shape === 'dot' || config.showDot;
  const ringVisible = config.shape === 'ring' || config.showCircle;

  return (
    <aside className="panel controls-panel" aria-label="Crosshair-Editor">
      <div className="controls-head">
        <div>
          <span className="eyebrow">Editor</span>
          <h2>Crosshair anpassen</h2>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-small"
          onClick={onReset}
          disabled={!canReset}
          title="Auf das Ausgangsdesign zurücksetzen"
        >
          <RotateCcw size={14} />
          Zurücksetzen
        </button>
      </div>

      <div className="panel-scroll controls-scroll">
        {/* ---------------- Form ---------------- */}
        <section className="editor-section" aria-labelledby="section-shape">
          <div className="section-heading">
            <span className="section-icon">
              <Crosshair size={15} />
            </span>
            <div>
              <h3 id="section-shape">Form & Position</h3>
              <p>{ACTIVE_SHAPE_DESCRIPTIONS[config.shape]}</p>
            </div>
          </div>

          <div className="shape-grid" role="group" aria-label="Crosshair-Form">
            {SHAPES.map((shape) => (
              <button
                key={shape.id}
                type="button"
                className={`shape-btn${config.shape === shape.id ? ' is-active' : ''}`}
                aria-pressed={config.shape === shape.id}
                title={shape.description}
                onClick={() => onChange({ shape: shape.id })}
              >
                <ShapeIcon shape={shape.id} size={24} />
                <span>{shape.label}</span>
              </button>
            ))}
          </div>

          {armsVisible ? (
            <div className="control-stack">
              <Slider
                label="Armlänge"
                value={config.armLength}
                onChange={(value) => onChange({ armLength: value })}
                {...LIMITS.armLength}
              />
              <Slider
                label="Strichstärke"
                value={config.thickness}
                onChange={(value) => onChange({ thickness: value })}
                {...LIMITS.thickness}
              />
              <Slider
                label="Abstand zur Mitte"
                value={config.gap}
                onChange={(value) => onChange({ gap: value })}
                {...LIMITS.gap}
              />
              <div className="inline-controls">
                <span className="inline-label">Linienenden</span>
                <div className="segmented segmented-small" role="group" aria-label="Linienenden">
                  <button
                    type="button"
                    className={config.cap === 'round' ? 'is-active' : ''}
                    aria-pressed={config.cap === 'round'}
                    onClick={() => onChange({ cap: 'round' })}
                  >
                    Rund
                  </button>
                  <button
                    type="button"
                    className={config.cap === 'butt' ? 'is-active' : ''}
                    aria-pressed={config.cap === 'butt'}
                    onClick={() => onChange({ cap: 'butt' })}
                  >
                    Eckig
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          <div className="toggle-list">
            {config.shape !== 'dot' ? (
              <Toggle
                checked={config.showDot}
                onChange={(checked) => onChange({ showDot: checked })}
                label="Zentrumspunkt"
                description="Punkt in der Mitte"
              />
            ) : null}
            {dotVisible ? (
              <Slider
                label="Punktgröße"
                value={config.dotSize}
                onChange={(value) => onChange({ dotSize: value })}
                {...LIMITS.dotSize}
                accent="magenta"
              />
            ) : null}

            {config.shape !== 'ring' ? (
              <Toggle
                checked={config.showCircle}
                onChange={(checked) => onChange({ showCircle: checked })}
                label="Kreis / Ring"
                description="Ring um das Ziel"
              />
            ) : null}
            {ringVisible ? (
              <div className="control-stack control-stack-tight">
                <Slider
                  label="Ring-Radius"
                  value={config.circleRadius}
                  onChange={(value) => onChange({ circleRadius: value })}
                  {...LIMITS.circleRadius}
                  accent="magenta"
                />
                <Slider
                  label="Ringstärke"
                  value={config.circleThickness}
                  onChange={(value) => onChange({ circleThickness: value })}
                  {...LIMITS.circleThickness}
                  accent="magenta"
                />
              </div>
            ) : null}
          </div>

          <div className="control-stack">
            <Slider
              label="Rotation"
              value={config.rotation}
              onChange={(value) => onChange({ rotation: value })}
              {...LIMITS.rotation}
              suffix="°"
              accent="magenta"
            />
            <div className="split-sliders">
              <Slider
                label="Versatz X"
                value={config.offsetX}
                onChange={(value) => onChange({ offsetX: value })}
                {...LIMITS.offsetX}
                format={(value) => `${value > 0 ? '+' : ''}${value}`}
              />
              <Slider
                label="Versatz Y"
                value={config.offsetY}
                onChange={(value) => onChange({ offsetY: value })}
                {...LIMITS.offsetY}
                format={(value) => `${value > 0 ? '+' : ''}${value}`}
              />
            </div>
          </div>
        </section>

        <div className="section-divider" />

        {/* ---------------- Colors & effects ---------------- */}
        <section className="editor-section" aria-labelledby="section-colors">
          <div className="section-heading">
            <span className="section-icon section-icon-magenta">
              <Palette size={15} />
            </span>
            <div>
              <h3 id="section-colors">Farbe & Effekte</h3>
              <p>Palette, Leuchten und Kontur</p>
            </div>
          </div>

          <div className="palette-row" role="group" aria-label="Farbpaletten">
            {COLOR_PALETTES.map((palette) => {
              const active =
                config.color1.toLowerCase() === palette.color1.toLowerCase() &&
                (!config.useGradient || config.color2.toLowerCase() === palette.color2.toLowerCase());
              return (
                <button
                  key={palette.name}
                  type="button"
                  className={`palette-swatch${active ? ' is-active' : ''}`}
                  style={{ '--c1': palette.color1, '--c2': palette.color2 } as CSSProperties}
                  onClick={() => onChange({ color1: palette.color1, color2: palette.color2 })}
                  aria-label={`Farbpalette ${palette.name}`}
                  aria-pressed={active}
                  title={palette.name}
                >
                  <span />
                </button>
              );
            })}
          </div>

          <div className="toggle-list">
            <Toggle
              checked={config.useGradient}
              onChange={(checked) => onChange({ useGradient: checked })}
              label="Farbverlauf"
              description="Zwei Farben ineinander"
            />
          </div>

          <div className={`color-fields${config.useGradient ? ' has-two' : ''}`}>
            <label className="color-field">
              <span>Farbe 1</span>
              <span className="color-input-wrap">
                <input
                  type="color"
                  value={config.color1}
                  onChange={(event) => onChange({ color1: event.target.value })}
                  aria-label="Farbe 1"
                />
                <code>{config.color1.toUpperCase()}</code>
              </span>
            </label>
            {config.useGradient ? (
              <label className="color-field">
                <span>Farbe 2</span>
                <span className="color-input-wrap">
                  <input
                    type="color"
                    value={config.color2}
                    onChange={(event) => onChange({ color2: event.target.value })}
                    aria-label="Farbe 2"
                  />
                  <code>{config.color2.toUpperCase()}</code>
                </span>
              </label>
            ) : null}
          </div>

          <div className="control-stack">
            <Slider
              label="Deckkraft"
              value={config.opacity}
              onChange={(value) => onChange({ opacity: value })}
              {...LIMITS.opacity}
              format={(value) => `${Math.round(value * 100)} %`}
            />
            <Slider
              label="Glow"
              value={config.glow}
              onChange={(value) => onChange({ glow: value })}
              {...LIMITS.glow}
              accent="magenta"
            />
          </div>

          <div className="toggle-list">
            <Toggle
              checked={config.outline}
              onChange={(checked) => onChange({ outline: checked })}
              label="Kontur"
              description="Dunkle Umrandung für bessere Sichtbarkeit"
            />
          </div>
          {config.outline ? (
            <Slider
              label="Konturstärke"
              value={config.outlineWidth}
              onChange={(value) => onChange({ outlineWidth: value })}
              {...LIMITS.outlineWidth}
            />
          ) : null}
        </section>

        <div className="section-divider" />

        {/* ---------------- Overlay ---------------- */}
        <section className="editor-section overlay-section" aria-labelledby="section-overlay">
          <div className="section-heading">
            <span className="section-icon section-icon-lime">
              <Monitor size={15} />
            </span>
            <div>
              <h3 id="section-overlay">Desktop-Overlay</h3>
              <p>Transparent & klickdurchlässig</p>
            </div>
            {isDesktop ? (
              <span className={`status-chip${overlayEnabled ? ' is-on' : ''}`}>
                {overlayEnabled ? 'Aktiv' : 'Aus'}
              </span>
            ) : null}
          </div>

          {isDesktop ? (
            <>
              <Toggle
                checked={overlayEnabled}
                onChange={onOverlayEnabledChange}
                label="Overlay auf dem Bildschirm anzeigen"
                description="Liegt mittig über allen Fenstern"
              />
              {overlayEnabled ? (
                <Slider
                  label="Overlay-Größe"
                  value={overlaySize}
                  onChange={onOverlaySizeChange}
                  min={OVERLAY_MIN_SIZE}
                  max={OVERLAY_MAX_SIZE}
                  step={2}
                  suffix=" px"
                  accent="magenta"
                />
              ) : null}
              <p className="overlay-hint">
                <Info size={14} aria-hidden="true" />
                <span>
                  Für Spiele im <strong>Borderless- oder Fenstermodus</strong> gedacht. Exklusives Vollbild
                  kann das Overlay verdecken. Über das Tray-Symbol steuerst du es auch bei minimiertem Editor.
                </span>
              </p>
            </>
          ) : (
            <div className="desktop-cta">
              <div className="desktop-cta-icon">
                <Monitor size={19} aria-hidden="true" />
              </div>
              <div className="desktop-cta-copy">
                <strong>Als Windows-App nutzen</strong>
                <p>
                  Mit transparentem Overlay über deinen Spielen, Tray-Steuerung und installierbarer Version.
                </p>
              </div>
              <a
                className="btn btn-soft btn-small"
                href="https://github.com/INDDYtran/Cross-Air-X-Evolution-3D/releases/latest"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Download size={14} />
                Download
              </a>
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}

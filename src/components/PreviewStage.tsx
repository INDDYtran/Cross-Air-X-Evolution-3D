import { useMemo, useState, type ComponentType } from 'react';
import { Building2, Crosshair, MoonStar, Snowflake, Sun, type LucideProps } from 'lucide-react';
import { buildCrosshairSvg, type CrosshairConfig } from '../lib/crosshair';
import { Arena3D } from './Arena3D';
import { SCENE_LABELS, SceneBackdrop, type SceneId } from './SceneBackdrop';

type StageMode = 'arena' | SceneId;

interface PreviewStageProps {
  config: CrosshairConfig;
  onArenaUnavailable: () => void;
}

const TABS: ReadonlyArray<{ id: StageMode; label: string; icon: ComponentType<LucideProps> }> = [
  { id: 'arena', label: '3D Arena', icon: Crosshair },
  { id: 'neon', label: 'Neon City', icon: Building2 },
  { id: 'snow', label: 'Schnee', icon: Snowflake },
  { id: 'desert', label: 'Wüste', icon: Sun },
  { id: 'night', label: 'Nacht', icon: MoonStar },
];

export function PreviewStage({ config, onArenaUnavailable }: PreviewStageProps) {
  const [mode, setMode] = useState<StageMode>('arena');
  const svg = useMemo(() => buildCrosshairSvg(config, { idPrefix: 'hud' }), [config]);

  const handleArenaFallback = () => {
    setMode('neon');
    onArenaUnavailable();
  };

  const heading = mode === 'arena' ? 'Interaktive 3D-Arena' : `${SCENE_LABELS[mode]} · Kontrast-Test`;
  const meta = mode === 'arena' ? 'Aim-Training aktiv' : 'Szenen-Vorschau';

  return (
    <section className="panel stage-panel" aria-label="Live-Vorschau">
      <div className="stage-toolbar">
        <div className="stage-heading">
          <span className="stage-live-dot" aria-hidden="true" />
          <div>
            <span className="eyebrow">Live-Vorschau</span>
            <strong>{heading}</strong>
          </div>
        </div>

        <div className="stage-tabs" role="tablist" aria-label="Vorschau-Modus">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              className={`stage-tab${mode === id ? ' is-active' : ''}`}
              onClick={() => setMode(id)}
            >
              <Icon size={14} strokeWidth={2.2} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="stage-meta">
          <span className="stage-meta-dot" aria-hidden="true" />
          {meta}
        </div>
      </div>

      <div className={`stage-viewport${mode === 'arena' ? ' is-arena' : ''}`}>
        {mode === 'arena' ? (
          <Arena3D onFallback={handleArenaFallback} />
        ) : (
          <SceneBackdrop scene={mode} />
        )}

        <div className="hud-crosshair" aria-hidden="true">
          <div className="hud-crosshair-inner" dangerouslySetInnerHTML={{ __html: svg }} />
        </div>

        {mode !== 'arena' && (
          <div className="scene-chip">
            <span>Szenen-Test</span>
            <strong>{SCENE_LABELS[mode]}</strong>
          </div>
        )}
      </div>
    </section>
  );
}

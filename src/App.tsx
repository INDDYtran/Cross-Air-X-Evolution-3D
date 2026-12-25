import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Dices,
  Download,
  FileCode2,
  Info,
  Save,
} from 'lucide-react';
import {
  PRESETS,
  areConfigsEqual,
  buildCrosshairSvg,
  randomConfig,
  sanitizeConfig,
  type CrosshairConfig,
} from './lib/crosshair';
import { exportPng, exportSvg } from './lib/export';
import {
  loadBootState,
  newId,
  saveActive,
  saveCustom,
  saveOverlay,
  type CustomCrosshair,
} from './lib/storage';
import { ControlPanel } from './components/ControlPanel';
import { ConfirmDialog, SaveDialog } from './components/Dialogs';
import { LogoMark } from './components/Logo';
import { PresetSidebar } from './components/PresetSidebar';
import { PreviewStage } from './components/PreviewStage';

type ToastTone = 'success' | 'error' | 'info';

interface ToastState {
  id: number;
  message: string;
  tone: ToastTone;
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function App() {
  const [boot] = useState(loadBootState);
  const isDesktop = typeof window !== 'undefined' && Boolean(window.crossAir);

  const [config, setConfig] = useState<CrosshairConfig>(boot.active.config);
  const [activeId, setActiveId] = useState<string | null>(boot.active.activeId);
  const [custom, setCustom] = useState<CustomCrosshair[]>(boot.custom);
  const [overlayEnabled, setOverlayEnabled] = useState<boolean>(isDesktop && boot.overlay.enabled);
  const [overlaySize, setOverlaySize] = useState<number>(boot.overlay.size);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<CustomCrosshair | null>(null);
  const [exportingPng, setExportingPng] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<number | null>(null);

  const builtInActive = useMemo(
    () => (activeId ? PRESETS.find((preset) => preset.id === activeId) : undefined),
    [activeId],
  );
  const customActive = useMemo(
    () => (activeId ? custom.find((item) => item.id === activeId) : undefined),
    [activeId, custom],
  );
  const sourceConfig = customActive?.config ?? builtInActive?.config ?? null;
  const isDirty = sourceConfig ? !areConfigsEqual(config, sourceConfig) : true;

  const activeLabel = customActive?.name ?? builtInActive?.name ?? 'Ungespeichertes Design';
  const statusLabel = activeId === null ? 'Nicht gespeichert' : isDirty ? 'Geändert' : customActive ? 'Eigenes Design' : 'Preset';
  const exportName = customActive
    ? customActive.name
    : builtInActive
      ? isDirty
        ? `${builtInActive.name} Custom`
        : builtInActive.name
      : 'Zufalls-Crosshair';

  const pushToast = useCallback((message: string, tone: ToastTone = 'success') => {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    saveActive({ activeId, config });
  }, [activeId, config]);

  useEffect(() => {
    saveCustom(custom);
  }, [custom]);

  useEffect(() => {
    saveOverlay({ enabled: isDesktop ? overlayEnabled : false, size: overlaySize });
  }, [overlayEnabled, overlaySize, isDesktop]);

  // ---------- Overlay bridge (Electron) ----------
  const overlaySvg = useMemo(() => buildCrosshairSvg(config, { idPrefix: 'overlay' }), [config]);

  useEffect(() => {
    const bridge = window.crossAir;
    if (!bridge) return;
    bridge
      .setOverlay({ visible: overlayEnabled, size: overlaySize, svg: overlaySvg })
      .catch((error: unknown) => {
        console.warn('Overlay konnte nicht aktualisiert werden:', error);
      });
  }, [overlayEnabled, overlaySize, overlaySvg]);

  useEffect(() => {
    const bridge = window.crossAir;
    if (!bridge) return;
    return bridge.onOverlayVisibility((visible) => setOverlayEnabled(visible));
  }, []);

  // ---------- Editing ----------
  const updateConfig = useCallback((patch: Partial<CrosshairConfig>) => {
    setConfig((previous) => sanitizeConfig({ ...previous, ...patch }));
  }, []);

  const selectBuiltIn = useCallback((id: string) => {
    const preset = PRESETS.find((entry) => entry.id === id);
    if (!preset) return;
    setActiveId(preset.id);
    setConfig({ ...preset.config });
  }, []);

  const selectCustom = useCallback(
    (id: string) => {
      const item = custom.find((entry) => entry.id === id);
      if (!item) return;
      setActiveId(item.id);
      setConfig({ ...item.config });
    },
    [custom],
  );

  const handleReset = useCallback(() => {
    if (sourceConfig) {
      setConfig({ ...sourceConfig });
      pushToast('Auf das Ausgangsdesign zurückgesetzt.', 'info');
    } else {
      setActiveId(PRESETS[0].id);
      setConfig({ ...PRESETS[0].config });
      pushToast('Auf „Classic Cross“ zurückgesetzt.', 'info');
    }
  }, [sourceConfig, pushToast]);

  const handleRandom = useCallback(() => {
    setConfig(sanitizeConfig(randomConfig()));
    setActiveId(null);
    pushToast('Neues Zufalls-Crosshair erstellt.', 'info');
  }, [pushToast]);

  // ---------- Save / Delete ----------
  const openSaveDialog = useCallback(() => {
    if (pendingDelete) return;
    setSaveDialogOpen(true);
  }, [pendingDelete]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        if (!pendingDelete) setSaveDialogOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingDelete]);

  const dialogMode: 'new' | 'update' = customActive ? 'update' : 'new';
  const dialogInitialName = customActive
    ? customActive.name
    : builtInActive
      ? `${builtInActive.name} Custom`
      : 'Mein Crosshair';

  const handleSave = useCallback(
    (name: string) => {
      setSaveDialogOpen(false);
      if (customActive) {
        setCustom((previous) =>
          previous.map((item) =>
            item.id === customActive.id ? { ...item, name, config: sanitizeConfig(config) } : item,
          ),
        );
        pushToast(`„${name}“ wurde aktualisiert.`);
        return;
      }
      const created: CustomCrosshair = {
        id: newId(),
        name,
        config: sanitizeConfig(config),
        createdAt: Date.now(),
      };
      setCustom((previous) => [created, ...previous]);
      setActiveId(created.id);
      pushToast(`„${name}“ wurde in deiner Bibliothek gespeichert.`);
    },
    [customActive, config, pushToast],
  );

  const handleConfirmDelete = useCallback(() => {
    if (!pendingDelete) return;
    const removed = pendingDelete;
    setCustom((previous) => previous.filter((item) => item.id !== removed.id));
    if (activeId === removed.id) setActiveId(null);
    setPendingDelete(null);
    pushToast(`„${removed.name}“ wurde gelöscht.`, 'info');
  }, [pendingDelete, activeId, pushToast]);

  // ---------- Export ----------
  const handleExportSvg = useCallback(() => {
    try {
      exportSvg(config, exportName, 1024);
      pushToast('SVG-Datei wurde exportiert.');
    } catch (error) {
      pushToast(getErrorMessage(error, 'SVG-Export fehlgeschlagen.'), 'error');
    }
  }, [config, exportName, pushToast]);

  const handleExportPng = useCallback(async () => {
    if (exportingPng) return;
    setExportingPng(true);
    try {
      await exportPng(config, exportName, 1024);
      pushToast('PNG mit 1024 px wurde exportiert.');
    } catch (error) {
      pushToast(getErrorMessage(error, 'PNG-Export fehlgeschlagen.'), 'error');
    } finally {
      setExportingPng(false);
    }
  }, [config, exportName, exportingPng, pushToast]);

  const handleArenaUnavailable = useCallback(() => {
    pushToast('3D-Ansicht nicht verfügbar – 2D-Szene wird angezeigt.', 'info');
  }, [pushToast]);

  return (
    <div className="app">
      <div className="ambient-glow ambient-glow-one" aria-hidden="true" />
      <div className="ambient-glow ambient-glow-two" aria-hidden="true" />

      <header className="topbar">
        <div className="brand">
          <LogoMark size={46} />
          <div className="brand-copy">
            <div className="brand-title">
              CROSS AIR <span>X</span>
            </div>
            <div className="brand-subtitle">Evolution 3D</div>
          </div>
        </div>

        <div className="topbar-status" aria-live="polite">
          <span className="status-kicker">Aktives Design</span>
          <span className="status-value">
            {activeLabel}
            <em className={`status-pill${isDirty ? ' is-dirty' : ''}`}>{statusLabel}</em>
          </span>
        </div>

        <div className="topbar-actions">
          <button type="button" className="btn btn-ghost" onClick={handleRandom} title="Zufälliges Crosshair erzeugen">
            <Dices size={16} />
            <span className="btn-label">Zufall</span>
          </button>
          <button type="button" className="btn btn-ghost" onClick={handleExportSvg} title="Als SVG exportieren">
            <FileCode2 size={16} />
            <span className="btn-label">SVG</span>
          </button>
          <button
            type="button"
            className="btn btn-soft"
            onClick={handleExportPng}
            disabled={exportingPng}
            title="Als PNG mit 1024 px exportieren"
          >
            <Download size={16} />
            <span className="btn-label">{exportingPng ? 'Exportiere …' : 'PNG'}</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={openSaveDialog}
            title="Crosshair speichern (Strg+S)"
          >
            <Save size={16} />
            <span className="btn-label">Speichern</span>
          </button>
        </div>
      </header>

      <main className="workspace">
        <PresetSidebar
          builtIns={PRESETS}
          custom={custom}
          activeId={activeId}
          isDirty={isDirty}
          onSelectBuiltIn={selectBuiltIn}
          onSelectCustom={selectCustom}
          onRequestDelete={setPendingDelete}
        />

        <PreviewStage config={config} onArenaUnavailable={handleArenaUnavailable} />

        <ControlPanel
          config={config}
          onChange={updateConfig}
          onReset={handleReset}
          canReset={isDirty}
          isDesktop={isDesktop}
          overlayEnabled={overlayEnabled}
          overlaySize={overlaySize}
          onOverlayEnabledChange={setOverlayEnabled}
          onOverlaySizeChange={setOverlaySize}
        />
      </main>

      <SaveDialog
        open={saveDialogOpen}
        initialName={dialogInitialName}
        mode={dialogMode}
        onCancel={() => setSaveDialogOpen(false)}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        name={pendingDelete?.name ?? ''}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <div className="toast-region" aria-live="polite" aria-atomic="true">
        {toast ? (
          <div key={toast.id} className={`toast toast-${toast.tone}`} role="status">
            {toast.tone === 'success' ? (
              <CheckCircle2 size={17} />
            ) : toast.tone === 'error' ? (
              <AlertTriangle size={17} />
            ) : (
              <Info size={17} />
            )}
            <span>{toast.message}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Check, Lightbulb, Search, Trash2, X } from 'lucide-react';
import { buildCrosshairSvg, type Preset } from '../lib/crosshair';
import type { CustomCrosshair } from '../lib/storage';

interface PresetSidebarProps {
  builtIns: ReadonlyArray<Preset>;
  custom: CustomCrosshair[];
  activeId: string | null;
  isDirty: boolean;
  onSelectBuiltIn: (id: string) => void;
  onSelectCustom: (id: string) => void;
  onRequestDelete: (preset: CustomCrosshair) => void;
}

function normalize(value: string): string {
  return value.toLocaleLowerCase('de-DE').trim();
}

export function PresetSidebar({
  builtIns,
  custom,
  activeId,
  isDirty,
  onSelectBuiltIn,
  onSelectCustom,
  onRequestDelete,
}: PresetSidebarProps) {
  const [query, setQuery] = useState('');
  const needle = normalize(query);

  const visibleBuiltIns = useMemo(
    () => (needle ? builtIns.filter((preset) => normalize(`${preset.name} ${preset.tag}`).includes(needle)) : builtIns),
    [builtIns, needle],
  );
  const visibleCustom = useMemo(
    () => (needle ? custom.filter((preset) => normalize(preset.name).includes(needle)) : custom),
    [custom, needle],
  );

  const totalCount = builtIns.length + custom.length;
  const hasResults = visibleBuiltIns.length > 0 || visibleCustom.length > 0;

  return (
    <aside className="panel presets-panel" aria-label="Crosshair-Bibliothek">
      <div className="presets-head">
        <div>
          <span className="eyebrow">Bibliothek</span>
          <h2>Crosshair-Presets</h2>
        </div>
        <span className="count-pill" title={`${totalCount} Designs insgesamt`}>
          {totalCount}
        </span>
      </div>

      <div className="presets-search">
        <Search size={15} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Presets durchsuchen …"
          aria-label="Presets durchsuchen"
          spellCheck={false}
        />
        {query ? (
          <button type="button" onClick={() => setQuery('')} aria-label="Suche leeren">
            <X size={14} />
          </button>
        ) : null}
      </div>

      <div className="panel-scroll presets-scroll">
        {!hasResults ? (
          <div className="empty-state">
            <Search size={22} aria-hidden="true" />
            <strong>Nichts gefunden</strong>
            <span>Kein Preset passt zu „{query}“.</span>
          </div>
        ) : null}

        {visibleBuiltIns.length > 0 ? (
          <>
            <div className="preset-section-label">
              <span>Built-in</span>
              <span className="mini-count">{visibleBuiltIns.length}</span>
            </div>
            <div className="preset-list">
              {visibleBuiltIns.map((preset) => {
                const active = activeId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    className={`preset-item${active ? ' is-active' : ''}${active && isDirty ? ' is-dirty' : ''}`}
                    aria-pressed={active}
                    onClick={() => onSelectBuiltIn(preset.id)}
                  >
                    <span
                      className="preset-thumb"
                      aria-hidden="true"
                      dangerouslySetInnerHTML={{
                        __html: buildCrosshairSvg(preset.config, { idPrefix: `lib-${preset.id}` }),
                      }}
                    />
                    <span className="preset-copy">
                      <span className="preset-name">{preset.name}</span>
                      <span className="preset-tag">{preset.tag}</span>
                    </span>
                    {active ? (
                      <span className={`preset-indicator${isDirty ? ' is-modified' : ''}`}>
                        {isDirty ? 'Geändert' : <Check size={14} strokeWidth={2.6} />}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </>
        ) : null}

        {visibleCustom.length > 0 ? (
          <>
            <div className="preset-section-label">
              <span>Meine Crosshairs</span>
              <span className="mini-count">{visibleCustom.length}</span>
            </div>
            <div className="preset-list">
              {visibleCustom.map((preset) => {
                const active = activeId === preset.id;
                return (
                  <div
                    key={preset.id}
                    className={`preset-custom-row${active ? ' is-active' : ''}`}
                  >
                    <button
                      type="button"
                      className={`preset-item preset-item-custom${active ? ' is-active' : ''}${active && isDirty ? ' is-dirty' : ''}`}
                      aria-pressed={active}
                      onClick={() => onSelectCustom(preset.id)}
                    >
                      <span
                        className="preset-thumb"
                        aria-hidden="true"
                        dangerouslySetInnerHTML={{
                          __html: buildCrosshairSvg(preset.config, { idPrefix: `lib-${preset.id}` }),
                        }}
                      />
                      <span className="preset-copy">
                        <span className="preset-name">{preset.name}</span>
                        <span className="preset-tag">{active && isDirty ? 'Geändert · nicht gespeichert' : 'Eigenes Design'}</span>
                      </span>
                      {active && !isDirty ? (
                        <span className="preset-indicator" aria-label="Aktiv">
                          <Check size={14} strokeWidth={2.6} />
                        </span>
                      ) : null}
                    </button>
                    <button
                      type="button"
                      className="preset-delete"
                      onClick={() => onRequestDelete(preset)}
                      aria-label={`${preset.name} löschen`}
                      title="Crosshair löschen"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        ) : null}
      </div>

      <div className="presets-footer">
        <Lightbulb size={15} aria-hidden="true" />
        <p>
          <strong>Eigenes Design:</strong> Preset anpassen, oben auf <em>Speichern</em> klicken – fertig.
        </p>
      </div>
    </aside>
  );
}

import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Layers,
  RotateCcw,
  Sliders,
  Trash2,
} from 'lucide-react';
import { ANIMATION_PRESETS, createDefaultAnimation } from '../../lib/svgModel';
import type {
  AnimationPresetId,
  StoryStyleGuide,
  SvgLayer,
} from '../../types/project';

interface InspectorPanelProps {
  layers: SvgLayer[];
  selectedLayerId: string | null;
  styleGuide: StoryStyleGuide;
  onSelectLayer: (id: string) => void;
  onUpdateLayer: (id: string, patch: Partial<SvgLayer>) => void;
  onMoveLayer: (id: string, dir: 'up' | 'down') => void;
  onToggleVisible: (id: string) => void;
  onDeleteLayer: (id: string) => void;
}

type SidebarTab = 'edit' | 'layers';

export function InspectorPanel({
  layers,
  selectedLayerId,
  styleGuide,
  onSelectLayer,
  onUpdateLayer,
  onMoveLayer,
  onToggleVisible,
  onDeleteLayer,
}: InspectorPanelProps) {
  const [tab, setTab] = useState<SidebarTab>(selectedLayerId ? 'edit' : 'layers');

  useEffect(() => {
    if (selectedLayerId) {
      setTab('edit');
    }
  }, [selectedLayerId]);

  const selectedIndex = layers.findIndex((l) => l.id === selectedLayerId);
  const selectedLayer = selectedIndex >= 0 ? layers[selectedIndex] : null;
  const isFront = selectedIndex === layers.length - 1;
  const isBack = selectedIndex === 0;

  // Voorste laag bovenaan in de elementenlijst
  const displayLayers = [...layers].reverse();

  const hasCustomTransform = Boolean(
    selectedLayer &&
      (selectedLayer.transform.x !== 0 ||
        selectedLayer.transform.y !== 0 ||
        selectedLayer.transform.scaleX !== 1 ||
        selectedLayer.transform.scaleY !== 1 ||
        selectedLayer.transform.rotation !== 0),
  );

  const animPreset = selectedLayer?.animation.preset ?? 'none';
  const baseDuration = ANIMATION_PRESETS[animPreset]?.defaultDuration ?? 1.5;
  const slowDuration = Number((baseDuration * 1.5).toFixed(1));
  const normalDuration = Number(baseDuration.toFixed(1));
  const fastDuration = Number(Math.max(0.4, baseDuration * 0.6).toFixed(1));

  const currentSpeed: 'slow' | 'normal' | 'fast' = !selectedLayer
    ? 'normal'
    : selectedLayer.animation.duration > baseDuration * 1.2
      ? 'slow'
      : selectedLayer.animation.duration < baseDuration * 0.8
        ? 'fast'
        : 'normal';

  return (
    <aside className="panel" aria-label="Eigenschappen en elementen">
      <div className="tab-row">
        <button
          type="button"
          className={`tab-btn ${tab === 'edit' ? 'active' : ''}`}
          onClick={() => setTab('edit')}
        >
          <Sliders size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          Aanpassen
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'layers' ? 'active' : ''}`}
          onClick={() => setTab('layers')}
        >
          <Layers size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          Elementen ({layers.length})
        </button>
      </div>

      {tab === 'layers' && (
        <div>
          {displayLayers.length === 0 ? (
            <div className="muted" style={{ fontSize: 13 }}>
              Nog geen elementen. Genereer een scène met AI om elementen te zien.
            </div>
          ) : (
            <div className="el-list">
              {displayLayers.map((layer) => {
                const isActive = layer.id === selectedLayerId;
                const swatchBg = layer.fill.startsWith('#') ? layer.fill : '#cbd5e1';

                return (
                  <div
                    key={layer.id}
                    className={`el-row ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      onSelectLayer(layer.id);
                      setTab('edit');
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                      <span className="el-swatch" style={{ background: swatchBg }} />
                      <span
                        className="el-name"
                        style={{ opacity: layer.visible ? 1 : 0.45 }}
                      >
                        {layer.name}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 2, flex: 'none' }}>
                      <button
                        type="button"
                        className="icon-btn"
                        title={layer.visible ? 'Verberg' : 'Toon'}
                        aria-label={layer.visible ? `Verberg ${layer.name}` : `Toon ${layer.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleVisible(layer.id);
                        }}
                      >
                        {layer.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger-ico"
                        title="Verwijder"
                        aria-label={`Verwijder ${layer.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteLayer(layer.id);
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'edit' && !selectedLayer && (
        <div className="muted" style={{ fontSize: 13 }}>
          Klik op een element op het canvas of kies er één bij Elementen.
        </div>
      )}

      {tab === 'edit' && selectedLayer && (
        <div>
          <div className="inspector-el-head">
            <strong style={{ fontSize: 14.5, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {selectedLayer.name}
            </strong>

            <div style={{ display: 'flex', alignItems: 'center', gap: 2, flex: 'none' }}>
              <button
                type="button"
                className="icon-btn"
                disabled={isFront}
                title="Naar voren"
                aria-label="Naar voren"
                onClick={() => onMoveLayer(selectedLayer.id, 'up')}
              >
                <ArrowUp size={14} />
              </button>
              <button
                type="button"
                className="icon-btn"
                disabled={isBack}
                title="Naar achteren"
                aria-label="Naar achteren"
                onClick={() => onMoveLayer(selectedLayer.id, 'down')}
              >
                <ArrowDown size={14} />
              </button>
              <button
                type="button"
                className="icon-btn"
                title={selectedLayer.visible ? 'Verberg' : 'Toon'}
                aria-label={selectedLayer.visible ? 'Verberg element' : 'Toon element'}
                onClick={() => onToggleVisible(selectedLayer.id)}
              >
                {selectedLayer.visible ? <Eye size={14} /> : <EyeOff size={14} />}
              </button>
              <button
                type="button"
                className="icon-btn danger-ico"
                title="Verwijder"
                aria-label="Verwijder element"
                onClick={() => onDeleteLayer(selectedLayer.id)}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          <div className="inspector-section-title">Uiterlijk</div>
          <div className="field-grid">
            <div className="field">
              <label>Kleur</label>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                {styleGuide.palette.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    className="swatch-dot"
                    style={{
                      background: hex,
                      padding: 0,
                      boxShadow: selectedLayer.fill.toLowerCase() === hex.toLowerCase()
                        ? '0 0 0 2px #fff, 0 0 0 4px var(--purple)'
                        : undefined,
                    }}
                    title={`Kies kleur ${hex}`}
                    onClick={() => onUpdateLayer(selectedLayer.id, { fill: hex })}
                  />
                ))}
                <input
                  type="color"
                  aria-label="Kies eigen kleur"
                  value={selectedLayer.fill.startsWith('#') ? selectedLayer.fill : '#0069b4'}
                  onChange={(e) => onUpdateLayer(selectedLayer.id, { fill: e.target.value })}
                  style={{ width: 26, height: 26, border: 0, padding: 0, background: 'none' }}
                />
                <button
                  type="button"
                  className="btn sm"
                  onClick={() => onUpdateLayer(selectedLayer.id, { fill: 'none' })}
                >
                  Geen
                </button>
              </div>
            </div>

            <div className="field">
              <label>Dekking ({Math.round(selectedLayer.opacity * 100)}%)</label>
              <input
                type="range"
                min="0.05"
                max="1"
                step="0.05"
                value={selectedLayer.opacity}
                onChange={(e) => onUpdateLayer(selectedLayer.id, { opacity: Number(e.target.value) })}
              />
            </div>

            {selectedLayer.tag === 'text' && (
              <div className="field">
                <label>Tekstinhoud</label>
                <input
                  className="input"
                  value={selectedLayer.textContent ?? ''}
                  onChange={(e) => onUpdateLayer(selectedLayer.id, { textContent: e.target.value })}
                />
              </div>
            )}

            {hasCustomTransform && (
              <div>
                <button
                  type="button"
                  className="btn sm"
                  onClick={() =>
                    onUpdateLayer(selectedLayer.id, {
                      transform: { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0 },
                    })
                  }
                >
                  <RotateCcw size={13} />
                  <span>Reset positie &amp; grootte</span>
                </button>
              </div>
            )}
          </div>

          <div className="inspector-divider" />

          <div className="inspector-section-title">Animatie</div>
          <div className="field-grid">
            <div className="field">
              <label htmlFor="anim-preset">Beweging</label>
              <select
                id="anim-preset"
                className="select"
                value={selectedLayer.animation.preset}
                onChange={(e) => {
                  const preset = e.target.value as AnimationPresetId;
                  onUpdateLayer(selectedLayer.id, {
                    animation: {
                      ...createDefaultAnimation(preset),
                      delay: 0,
                    },
                  });
                }}
              >
                {Object.values(ANIMATION_PRESETS)
                  .filter((p) => p.id !== 'custom')
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
              </select>
            </div>

            {selectedLayer.animation.preset !== 'none' && (
              <>
                <div className="field">
                  <label>Tempo</label>
                  <div className="seg-mini" role="group" aria-label="Animatietempo">
                    <button
                      type="button"
                      className={`seg-mini-btn ${currentSpeed === 'slow' ? 'active' : ''}`}
                      onClick={() =>
                        onUpdateLayer(selectedLayer.id, {
                          animation: { ...selectedLayer.animation, duration: slowDuration },
                        })
                      }
                    >
                      Rustig
                    </button>
                    <button
                      type="button"
                      className={`seg-mini-btn ${currentSpeed === 'normal' ? 'active' : ''}`}
                      onClick={() =>
                        onUpdateLayer(selectedLayer.id, {
                          animation: { ...selectedLayer.animation, duration: normalDuration },
                        })
                      }
                    >
                      Normaal
                    </button>
                    <button
                      type="button"
                      className={`seg-mini-btn ${currentSpeed === 'fast' ? 'active' : ''}`}
                      onClick={() =>
                        onUpdateLayer(selectedLayer.id, {
                          animation: { ...selectedLayer.animation, duration: fastDuration },
                        })
                      }
                    >
                      Snel
                    </button>
                  </div>
                </div>

                <div className="field">
                  <label>Herhalen</label>
                  <div className="seg-mini" role="group" aria-label="Animatie herhalen">
                    <button
                      type="button"
                      className={`seg-mini-btn ${selectedLayer.animation.iterations !== 'infinite' ? 'active' : ''}`}
                      onClick={() =>
                        onUpdateLayer(selectedLayer.id, {
                          animation: { ...selectedLayer.animation, iterations: 1 },
                        })
                      }
                    >
                      Eenmalig
                    </button>
                    <button
                      type="button"
                      className={`seg-mini-btn ${selectedLayer.animation.iterations === 'infinite' ? 'active' : ''}`}
                      onClick={() =>
                        onUpdateLayer(selectedLayer.id, {
                          animation: { ...selectedLayer.animation, iterations: 'infinite' },
                        })
                      }
                    >
                      Doorlopend
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}

import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Redo2,
  RefreshCw,
  Undo2,
} from 'lucide-react';
import type {
  Keymoment,
  StoryStyleGuide,
  SvgLayer,
  SvgSceneData,
} from '../../types/project';
import { AiRefineBar } from './AiRefineBar';
import { InspectorPanel } from './InspectorPanel';
import { SvgCanvas } from './SvgCanvas';

interface EditorWorkspaceProps {
  keymoments: Keymoment[];
  activeKeymoment: Keymoment | null;
  styleGuide: StoryStyleGuide;
  canUndo: boolean;
  canRedo: boolean;
  refining: boolean;
  refineError: string | null;
  onSelectKeymoment: (id: string) => void;
  onCommitScene: (keymomentId: string, nextScene: SvgSceneData, pushHistory?: boolean) => void;
  onUndo: () => void;
  onRedo: () => void;
  onRegenerate: (keymomentId: string) => void;
  onRefineAi: (keymomentId: string, instruction: string) => void;
  onGoPreview: () => void;
}

export function EditorWorkspace({
  keymoments,
  activeKeymoment,
  styleGuide,
  canUndo,
  canRedo,
  refining,
  refineError,
  onSelectKeymoment,
  onCommitScene,
  onUndo,
  onRedo,
  onRegenerate,
  onRefineAi,
  onGoPreview,
}: EditorWorkspaceProps) {
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(true);
  const [playbackNonce, setPlaybackNonce] = useState(1);
  const [showBgDecor, setShowBgDecor] = useState(true);

  useEffect(() => {
    setSelectedLayerId(activeKeymoment?.scene.layers[0]?.id ?? null);
    setPlaying(true);
    setPlaybackNonce((n) => n + 1);
  }, [activeKeymoment?.id]);

  // Vind het laatst actieve decor vóór een effect-moment
  const activeBackgroundDecor = (() => {
    if (!activeKeymoment || activeKeymoment.type !== 'effect') return null;
    const decorsBefore = keymoments.filter(
      (k) => k.type === 'decor' && k.tokenStart <= activeKeymoment.tokenStart && k.scene.layers.length > 0,
    );
    const match =
      decorsBefore[decorsBefore.length - 1] ??
      keymoments.find((k) => k.type === 'decor' && k.scene.layers.length > 0);
    return match?.scene ?? null;
  })();

  if (!activeKeymoment) {
    return (
      <div className="page-wrap">
        <div className="card">
          <h2>Nog geen keymoment geselecteerd</h2>
          <p className="muted">Kies eerst een keymoment in stap 2.</p>
        </div>
      </div>
    );
  }

  const scene = activeKeymoment.scene;
  const activeIdx = keymoments.findIndex((k) => k.id === activeKeymoment.id);
  const prevKm = activeIdx > 0 ? keymoments[activeIdx - 1] : null;
  const nextKm = activeIdx >= 0 && activeIdx < keymoments.length - 1 ? keymoments[activeIdx + 1] : null;

  const busyMessage =
    activeKeymoment.status === 'generating'
      ? 'Illustratie genereren…'
      : refining
        ? 'AI werkt illustratie bij…'
        : null;

  function updateLayers(updater: (layers: SvgLayer[]) => SvgLayer[], pushHistory = true) {
    if (!activeKeymoment) return;
    onCommitScene(
      activeKeymoment.id,
      { ...scene, layers: updater(scene.layers) },
      pushHistory,
    );
  }

  function handleMoveLayer(id: string, dir: 'up' | 'down') {
    updateLayers((layers) => {
      const idx = layers.findIndex((l) => l.id === id);
      if (idx === -1) return layers;
      // "up" betekent naar voren (hoger index in SVG DOM)
      const swapIdx = dir === 'up' ? idx + 1 : idx - 1;
      if (swapIdx < 0 || swapIdx >= layers.length) return layers;
      const copy = [...layers];
      [copy[idx], copy[swapIdx]] = [copy[swapIdx], copy[idx]];
      return copy;
    });
  }

  function handleDeleteLayer(id: string) {
    updateLayers((layers) => {
      const filtered = layers.filter((l) => l.id !== id);
      if (selectedLayerId === id) {
        setSelectedLayerId(filtered[0]?.id ?? null);
      }
      return filtered;
    });
  }

  return (
    <div className="editor-shell">
      <div className="editor-topbar">
        <div className="editor-km-nav">
          <button
            type="button"
            className="btn sm"
            disabled={!prevKm}
            onClick={() => prevKm && onSelectKeymoment(prevKm.id)}
            title="Vorig keymoment"
            aria-label="Vorig keymoment"
          >
            <ChevronLeft size={15} />
          </button>

          <select
            className="select editor-km-select"
            aria-label="Kies keymoment"
            value={activeKeymoment.id}
            onChange={(e) => onSelectKeymoment(e.target.value)}
          >
            {keymoments.map((km, idx) => (
              <option key={km.id} value={km.id}>
                {idx + 1}/{keymoments.length} · {km.phrase} ({km.type === 'decor' ? 'Decor' : 'Effect'})
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn sm"
            disabled={!nextKm}
            onClick={() => nextKm && onSelectKeymoment(nextKm.id)}
            title="Volgend keymoment"
            aria-label="Volgend keymoment"
          >
            <ChevronRight size={15} />
          </button>
        </div>

        <div className="editor-actions">
          <button
            type="button"
            className="btn sm"
            disabled={!canUndo}
            onClick={onUndo}
            title="Ongedaan maken (Ctrl+Z)"
            aria-label="Ongedaan maken"
          >
            <Undo2 size={14} />
          </button>
          <button
            type="button"
            className="btn sm"
            disabled={!canRedo}
            onClick={onRedo}
            title="Opnieuw uitvoeren (Ctrl+Y)"
            aria-label="Opnieuw uitvoeren"
          >
            <Redo2 size={14} />
          </button>
          <button
            type="button"
            className="btn sm"
            disabled={activeKeymoment.status === 'generating' || refining}
            onClick={() => onRegenerate(activeKeymoment.id)}
          >
            {activeKeymoment.status === 'generating' ? (
              <Loader2 size={14} className="spin-ico" />
            ) : (
              <RefreshCw size={14} />
            )}
            <span>Hergenereren</span>
          </button>
          <button type="button" className="btn primary sm" onClick={onGoPreview}>
            <span>Preview &amp; Export</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      <div className="editor-2pane">
        <div className="editor-main">
          <div className="panel">
            <SvgCanvas
              scene={scene}
              keymomentType={activeKeymoment.type}
              backgroundDecorScene={activeBackgroundDecor}
              showBackgroundDecor={showBgDecor}
              onToggleBackgroundDecor={() => setShowBgDecor((v) => !v)}
              selectedLayerId={selectedLayerId}
              playing={playing}
              playbackNonce={playbackNonce}
              busyMessage={busyMessage}
              onTogglePlay={() => setPlaying((p) => !p)}
              onRestart={() => {
                setPlaying(true);
                setPlaybackNonce((n) => n + 1);
              }}
              onSelectLayer={setSelectedLayerId}
              onUpdateLayerTransform={(id, patch, pushHistory) =>
                updateLayers(
                  (layers) =>
                    layers.map((l) =>
                      l.id === id ? { ...l, transform: { ...l.transform, ...patch } } : l,
                    ),
                  pushHistory,
                )
              }
            />
          </div>

          <AiRefineBar
            busy={refining}
            errorMsg={refineError}
            onRefine={(instruction) => onRefineAi(activeKeymoment.id, instruction)}
          />
        </div>

        <InspectorPanel
          layers={scene.layers}
          selectedLayerId={selectedLayerId}
          styleGuide={styleGuide}
          onSelectLayer={setSelectedLayerId}
          onUpdateLayer={(id, patch) =>
            updateLayers((layers) => layers.map((l) => (l.id === id ? { ...l, ...patch } : l)))
          }
          onMoveLayer={handleMoveLayer}
          onToggleVisible={(id) =>
            updateLayers((layers) => layers.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l)))
          }
          onDeleteLayer={handleDeleteLayer}
        />
      </div>
    </div>
  );
}

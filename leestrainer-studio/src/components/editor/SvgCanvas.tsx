import { useEffect, useMemo, useRef, useState } from 'react';
import { Layers, Loader2, Pause, Play, RotateCcw } from 'lucide-react';
import { getLayerApproxBBox, serializeSceneToSvg } from '../../lib/svgModel';
import type { KeymomentType, SvgLayer, SvgSceneData } from '../../types/project';

interface SvgCanvasProps {
  scene: SvgSceneData;
  keymomentType: KeymomentType;
  backgroundDecorScene: SvgSceneData | null;
  showBackgroundDecor: boolean;
  onToggleBackgroundDecor: () => void;
  selectedLayerId: string | null;
  playing: boolean;
  playbackNonce: number;
  busyMessage?: string | null;
  onTogglePlay: () => void;
  onRestart: () => void;
  onSelectLayer: (id: string | null) => void;
  onUpdateLayerTransform: (id: string, patch: Partial<SvgLayer['transform']>, commitHistory: boolean) => void;
}

type DragMode =
  | { kind: 'move'; layerId: string; startClientX: number; startClientY: number; origX: number; origY: number }
  | {
      kind: 'scale';
      layerId: string;
      startClientX: number;
      startClientY: number;
      origScaleX: number;
      origScaleY: number;
    }
  | {
      kind: 'rotate';
      layerId: string;
      centerX: number;
      centerY: number;
      startAngle: number;
      origRotation: number;
    };

export function SvgCanvas({
  scene,
  keymomentType,
  backgroundDecorScene,
  showBackgroundDecor,
  onToggleBackgroundDecor,
  selectedLayerId,
  playing,
  playbackNonce,
  busyMessage,
  onTogglePlay,
  onRestart,
  onSelectLayer,
  onUpdateLayerTransform,
}: SvgCanvasProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const svgContainerRef = useRef<HTMLDivElement | null>(null);
  const [drag, setDrag] = useState<DragMode | null>(null);
  const [liveBox, setLiveBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);

  const selectedLayer = scene.layers.find((l) => l.id === selectedLayerId) ?? null;

  const serializedSvg = useMemo(
    () =>
      serializeSceneToSvg(scene, {
        scopePrefix: `ed_${playbackNonce}`,
        includeStyle: true,
        includeXmlns: true,
        playing,
      }),
    [scene, playbackNonce, playing],
  );

  const backgroundSvg = useMemo(() => {
    if (!showBackgroundDecor || !backgroundDecorScene) return '';
    return serializeSceneToSvg(backgroundDecorScene, {
      scopePrefix: 'bg_preview',
      includeStyle: false,
      includeXmlns: true,
    });
  }, [showBackgroundDecor, backgroundDecorScene]);

  // Meet echte SVG-boundingbox van de geselecteerde laag zodra deze wijzigt
  useEffect(() => {
    if (!selectedLayer || !svgContainerRef.current) {
      setLiveBox(null);
      return;
    }
    const shapeEl = svgContainerRef.current.querySelector(
      `[data-layer-id="${CSS.escape(selectedLayer.id)}"]`,
    ) as SVGGraphicsElement | null;

    if (shapeEl && typeof shapeEl.getBBox === 'function') {
      try {
        const innerShape = shapeEl.querySelector(`#${CSS.escape(selectedLayer.id)}`) as SVGGraphicsElement | null;
        const box = (innerShape && typeof innerShape.getBBox === 'function' ? innerShape : shapeEl).getBBox();
        if (box.width > 0 || box.height > 0) {
          const sx = selectedLayer.transform.scaleX;
          const sy = selectedLayer.transform.scaleY;
          setLiveBox({
            x: box.x * sx + selectedLayer.transform.x,
            y: box.y * sy + selectedLayer.transform.y,
            width: Math.max(20, box.width * Math.abs(sx)),
            height: Math.max(20, box.height * Math.abs(sy)),
          });
          return;
        }
      } catch {
        // Fallback naar approximatie
      }
    }
    const approx = getLayerApproxBBox(selectedLayer);
    setLiveBox({
      x: approx.x + selectedLayer.transform.x,
      y: approx.y + selectedLayer.transform.y,
      width: Math.max(24, approx.width * Math.abs(selectedLayer.transform.scaleX)),
      height: Math.max(24, approx.height * Math.abs(selectedLayer.transform.scaleY)),
    });
  }, [selectedLayer, serializedSvg]);

  useEffect(() => {
    if (!drag || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const scaleToViewBoxX = 1000 / Math.max(1, rect.width);
    const scaleToViewBoxY = 420 / Math.max(1, rect.height);

    const onPointerMove = (e: PointerEvent) => {
      if (drag.kind === 'move') {
        const nx = drag.origX + (e.clientX - drag.startClientX) * scaleToViewBoxX;
        const ny = drag.origY + (e.clientY - drag.startClientY) * scaleToViewBoxY;
        onUpdateLayerTransform(drag.layerId, { x: Math.round(nx), y: Math.round(ny) }, false);
      } else if (drag.kind === 'scale') {
        const dx = (e.clientX - drag.startClientX) * scaleToViewBoxX;
        const dy = (e.clientY - drag.startClientY) * scaleToViewBoxY;
        const factor = Math.max(0.2, Math.min(3.5, 1 + (dx + dy) / 220));
        onUpdateLayerTransform(
          drag.layerId,
          {
            scaleX: Number((drag.origScaleX * factor).toFixed(2)),
            scaleY: Number((drag.origScaleY * factor).toFixed(2)),
          },
          false,
        );
      } else if (drag.kind === 'rotate') {
        const angle = (Math.atan2(e.clientY - drag.centerY, e.clientX - drag.centerX) * 180) / Math.PI;
        const delta = angle - drag.startAngle;
        const deg = Math.round(drag.origRotation + delta);
        onUpdateLayerTransform(drag.layerId, { rotation: deg }, false);
      }
    };

    const onPointerUp = () => {
      setDrag(null);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp, { once: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [drag, onUpdateLayerTransform]);

  function handleCanvasPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    const target = e.target as Element | null;
    if (!target) return;

    const layerGroup = target.closest('[data-layer-id]');
    if (!layerGroup) {
      onSelectLayer(null);
      return;
    }

    const layerId = layerGroup.getAttribute('data-layer-id');
    if (!layerId) return;
    onSelectLayer(layerId);

    if (playing) {
      onTogglePlay();
    }

    const layer = scene.layers.find((l) => l.id === layerId);
    if (!layer || layer.locked) return;

    onUpdateLayerTransform(layer.id, {}, true); // push undo snapshot
    setDrag({
      kind: 'move',
      layerId: layer.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: layer.transform.x,
      origY: layer.transform.y,
    });
  }

  return (
    <div>
      <div className="canvas-toolbar">
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn sm" onClick={onTogglePlay}>
            {playing ? <Pause size={14} /> : <Play size={14} />}
            <span>{playing ? 'Pauzeer' : 'Speel animaties'}</span>
          </button>

          <button type="button" className="btn sm" onClick={onRestart}>
            <RotateCcw size={14} />
            <span>Herstart</span>
          </button>

          {playing && (
            <span className="muted" style={{ fontSize: 12, marginLeft: 4 }}>
              Klik op een element om te bewerken
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {keymomentType === 'effect' && backgroundDecorScene && (
            <button
              type="button"
              className={`tool-btn ${showBackgroundDecor ? 'on' : ''}`}
              onClick={onToggleBackgroundDecor}
              title="Toon het actieve decor onder dit effect"
            >
              <Layers size={13} />
              <span>Decor op achtergrond</span>
            </button>
          )}
        </div>
      </div>

      <div
        ref={stageRef}
        className={`svg-stage-box ${keymomentType === 'effect' && !showBackgroundDecor ? 'checker' : ''}`}
      >
        {busyMessage && (
          <div className="canvas-loading-overlay" role="status" aria-live="polite">
            <Loader2 size={28} className="spin-ico" />
            <span>{busyMessage}</span>
          </div>
        )}
        {showBackgroundDecor && backgroundSvg && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: 0.48,
              pointerEvents: 'none',
            }}
            dangerouslySetInnerHTML={{ __html: backgroundSvg }}
          />
        )}

        <div
          ref={svgContainerRef}
          onPointerDown={handleCanvasPointerDown}
          style={{
            position: 'absolute',
            inset: 0,
            cursor: playing ? 'pointer' : 'move',
          }}
          dangerouslySetInnerHTML={{ __html: serializedSvg }}
        />

        {selectedLayer && liveBox && !playing && !selectedLayer.locked && (
          <svg
            viewBox="0 0 1000 420"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
            aria-hidden="true"
          >
            <rect
              x={liveBox.x - 4}
              y={liveBox.y - 4}
              width={liveBox.width + 8}
              height={liveBox.height + 8}
              fill="none"
              stroke="#961982"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            {/* Schaal-handle rechtsonder */}
            <circle
              cx={liveBox.x + liveBox.width + 4}
              cy={liveBox.y + liveBox.height + 4}
              r="8"
              fill="#ffffff"
              stroke="#961982"
              strokeWidth="3"
              style={{ pointerEvents: 'all', cursor: 'nwse-resize' }}
              onPointerDown={(e) => {
                e.stopPropagation();
                onUpdateLayerTransform(selectedLayer.id, {}, true);
                setDrag({
                  kind: 'scale',
                  layerId: selectedLayer.id,
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  origScaleX: selectedLayer.transform.scaleX,
                  origScaleY: selectedLayer.transform.scaleY,
                });
              }}
            />
            {/* Rotatie-handle boven */}
            <line
              x1={liveBox.x + liveBox.width / 2}
              y1={liveBox.y - 4}
              x2={liveBox.x + liveBox.width / 2}
              y2={liveBox.y - 26}
              stroke="#0069B4"
              strokeWidth="2"
            />
            <circle
              cx={liveBox.x + liveBox.width / 2}
              cy={liveBox.y - 28}
              r="8"
              fill="#0069B4"
              stroke="#ffffff"
              strokeWidth="2.5"
              style={{ pointerEvents: 'all', cursor: 'grab' }}
              onPointerDown={(e) => {
                e.stopPropagation();
                if (!stageRef.current) return;
                const rect = stageRef.current.getBoundingClientRect();
                const cx = rect.left + ((liveBox.x + liveBox.width / 2) / 1000) * rect.width;
                const cy = rect.top + ((liveBox.y + liveBox.height / 2) / 420) * rect.height;
                const startAngle = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
                onUpdateLayerTransform(selectedLayer.id, {}, true);
                setDrag({
                  kind: 'rotate',
                  layerId: selectedLayer.id,
                  centerX: cx,
                  centerY: cy,
                  startAngle,
                  origRotation: selectedLayer.transform.rotation,
                });
              }}
            />
          </svg>
        )}
      </div>
    </div>
  );
}

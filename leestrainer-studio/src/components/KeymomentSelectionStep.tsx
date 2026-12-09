import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Circle,
  Image,
  Loader2,
  Paintbrush,
  RefreshCw,
  Sparkles,
  Square,
  Trash2,
  Wand2,
} from 'lucide-react';
import { serializeSceneToSvg } from '../lib/svgModel';
import type { Keymoment, WordToken } from '../types/project';

interface KeymomentSelectionStepProps {
  tokens: WordToken[];
  keymoments: Keymoment[];
  selectedKeymomentId: string | null;
  analyzing: boolean;
  batchProgress: { done: number; total: number } | null;
  errorMsg: string | null;
  onSelectKeymoment: (id: string) => void;
  onClickToken: (tokenIndex: number, shiftKey: boolean) => void;
  onUpdateKeymoment: (id: string, patch: Partial<Keymoment>) => void;
  onDeleteKeymoment: (id: string) => void;
  onReanalyzeAi: (keepManual: boolean) => void;
  onGenerateOne: (id: string) => void;
  onGenerateAll: () => void;
  onCancelBatch: () => void;
  onOpenEditor: (id?: string) => void;
}

export function KeymomentSelectionStep({
  tokens,
  keymoments,
  selectedKeymomentId,
  analyzing,
  batchProgress,
  errorMsg,
  onSelectKeymoment,
  onClickToken,
  onUpdateKeymoment,
  onDeleteKeymoment,
  onReanalyzeAi,
  onGenerateOne,
  onGenerateAll,
  onCancelBatch,
  onOpenEditor,
}: KeymomentSelectionStepProps) {
  const storyContainerRef = useRef<HTMLDivElement | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(
    selectedKeymomentId ?? keymoments[0]?.id ?? null,
  );

  useEffect(() => {
    if (selectedKeymomentId) {
      setExpandedId(selectedKeymomentId);
    }
  }, [selectedKeymomentId]);

  const selectedKm = keymoments.find((k) => k.id === selectedKeymomentId) ?? null;
  const expandedKm = keymoments.find((k) => k.id === expandedId) ?? null;

  const paragraphs = useMemo(() => {
    const map = new Map<number, WordToken[]>();
    for (const tok of tokens) {
      const list = map.get(tok.paragraphIndex) ?? [];
      list.push(tok);
      map.set(tok.paragraphIndex, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [tokens]);

  const tokenToKeymoment = useMemo(() => {
    const map = new Map<number, Keymoment>();
    for (const km of keymoments) {
      for (let i = km.tokenStart; i <= km.tokenEnd; i += 1) {
        map.set(i, km);
      }
    }
    return map;
  }, [keymoments]);

  const decorCount = keymoments.filter((k) => k.type === 'decor').length;
  const effectCount = keymoments.filter((k) => k.type === 'effect').length;
  const pendingCount = keymoments.filter((k) => k.status !== 'ready').length;

  const previewSvg = useMemo(() => {
    if (!expandedKm || expandedKm.scene.layers.length === 0) return '';
    return serializeSceneToSvg(expandedKm.scene, {
      scopePrefix: `kmp_${expandedKm.id.replace(/[^a-z0-9]/gi, '_')}`,
      includeStyle: true,
      includeXmlns: true,
    });
  }, [expandedKm]);

  const previewBgSvg = useMemo(() => {
    if (!expandedKm || expandedKm.type !== 'effect') return '';
    const decorsBefore = keymoments.filter(
      (k) => k.type === 'decor' && k.tokenStart <= expandedKm.tokenStart && k.scene.layers.length > 0,
    );
    const match =
      decorsBefore[decorsBefore.length - 1] ??
      keymoments.find((k) => k.type === 'decor' && k.scene.layers.length > 0);
    if (!match) return '';
    return serializeSceneToSvg(match.scene, {
      scopePrefix: 'kmp_bg',
      includeStyle: false,
      includeXmlns: true,
    });
  }, [expandedKm, keymoments]);

  function scrollTokenIntoView(kmId: string) {
    const el = storyContainerRef.current?.querySelector(`[data-km-id="${CSS.escape(kmId)}"]`);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function handleToggleAccordion(kmId: string) {
    onSelectKeymoment(kmId);
    setExpandedId((prev) => {
      const next = prev === kmId ? null : kmId;
      if (next) scrollTokenIntoView(next);
      return next;
    });
  }

  return (
    <div className="page-wrap">
      <div className="select-grid">
        <div className="card story-card">
          <div className="card-header">
            <div>
              <h2>Keymoments in de tekst</h2>
              <p className="muted" style={{ margin: '4px 0 0', fontSize: 13 }}>
                Klik op een woord om toe te voegen · Shift+klik voor een woordgroep
              </p>
            </div>

            <button
              type="button"
              className="btn sm"
              disabled={analyzing || Boolean(batchProgress)}
              onClick={() => onReanalyzeAi(true)}
              title="Laat AI suggesties doen maar behoud jouw handmatige keuzes"
            >
              {analyzing ? <Loader2 size={14} className="spin-ico" /> : <Sparkles size={14} />}
              <span>AI-voorstel vernieuwen</span>
            </button>
          </div>

          <div className="km-legend" aria-label="Legenda keymoments">
            <span className="legend-item">
              <span className="type-dot decor" />
              <span>Decor ({decorCount}) · achtergrond</span>
            </span>
            <span className="legend-item">
              <span className="type-dot effect" />
              <span>Effect ({effectCount}) · overlay</span>
            </span>
          </div>

          <div className="token-story" ref={storyContainerRef}>
            {paragraphs.map(([pIdx, pTokens]) => (
              <p key={pIdx} className="token-para">
                {pTokens.map((tok) => {
                  const km = tokenToKeymoment.get(tok.index);
                  const isSelected = km && selectedKm?.id === km.id;
                  const cls = [
                    'tok',
                    km ? (km.type === 'decor' ? 'km-decor' : 'km-effect') : '',
                    isSelected ? 'km-selected' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  const showBadge = km && tok.index === km.tokenStart;

                  return (
                    <button
                      key={tok.index}
                      type="button"
                      className={cls}
                      data-km-id={showBadge ? km.id : undefined}
                      onClick={(e) => onClickToken(tok.index, e.shiftKey)}
                      title={
                        km
                          ? `${km.phrase} (${km.type === 'decor' ? 'Decor' : 'Effect'})`
                          : 'Klik om keymoment toe te voegen'
                      }
                    >
                      {showBadge && <span className="tok-emoji">{km.emoji}</span>}
                      <span>{tok.raw}</span>
                    </button>
                  );
                })}
              </p>
            ))}
          </div>
        </div>

        <div className="card km-panel">
          <div className="card-header" style={{ marginBottom: 12 }}>
            <div>
              <h3>Keymoments ({keymoments.length})</h3>
            </div>

            {batchProgress ? (
              <button type="button" className="btn sm danger" onClick={onCancelBatch}>
                <Square size={13} />
                <span>Stoppen</span>
              </button>
            ) : pendingCount > 0 ? (
              <button
                type="button"
                className="btn primary sm"
                disabled={keymoments.length === 0}
                onClick={onGenerateAll}
              >
                <Wand2 size={14} />
                <span>Genereer alle ({pendingCount})</span>
              </button>
            ) : keymoments.length > 0 ? (
              <button type="button" className="btn sm" onClick={onGenerateAll}>
                <RefreshCw size={13} />
                <span>Alles opnieuw</span>
              </button>
            ) : null}
          </div>

          {batchProgress && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 4 }}>
                SVG&apos;s genereren: {batchProgress.done} van {batchProgress.total}
              </div>
              <div className="progress-bar">
                <div style={{ width: `${(batchProgress.done / Math.max(1, batchProgress.total)) * 100}%` }} />
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="notice error" style={{ marginBottom: 12 }}>
              <span>{errorMsg}</span>
            </div>
          )}

          {keymoments.length === 0 ? (
            <div className="notice warn">
              <span>
                Nog geen keymoments gekozen. Klik links op een woord in het verhaal of laat de AI een voorstel doen.
              </span>
            </div>
          ) : (
            <div className="km-accordion">
              {keymoments.map((km) => {
                const isOpen = expandedKm?.id === km.id;
                const hasScene = km.scene.layers.length > 0;

                return (
                  <div key={km.id} className={`km-acc-item ${isOpen ? 'open' : ''}`}>
                    <button
                      type="button"
                      className="km-acc-header"
                      aria-expanded={isOpen}
                      onClick={() => handleToggleAccordion(km.id)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                        <span className={`type-dot ${km.type}`} />
                        <span className="km-acc-phrase">{km.phrase}</span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 'none' }}>
                        <span className={`badge-type ${km.type}`}>
                          {km.type === 'decor' ? 'Decor' : 'Effect'}
                        </span>
                        <span className="km-status-ico" title={km.status}>
                          {km.status === 'ready' ? (
                            <CheckCircle2 size={15} color="#366f0c" aria-label="SVG klaar" />
                          ) : km.status === 'generating' ? (
                            <Loader2 size={15} color="#8a6100" className="spin-ico" aria-label="Bezig met genereren" />
                          ) : km.status === 'error' ? (
                            <AlertCircle size={15} color="#c53030" aria-label="Fout" />
                          ) : (
                            <Circle size={13} color="#b0b4c0" aria-label="Wacht op generatie" />
                          )}
                        </span>
                        <ChevronDown size={15} className={`km-chevron ${isOpen ? 'open' : ''}`} />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="km-acc-body">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                          <div className="type-toggle" role="group" aria-label="Type keymoment">
                            <button
                              type="button"
                              className={`type-toggle-btn ${km.type === 'decor' ? 'active decor' : ''}`}
                              onClick={() => onUpdateKeymoment(km.id, { type: 'decor' })}
                            >
                              <Image size={13} />
                              <span>Decor</span>
                            </button>
                            <button
                              type="button"
                              className={`type-toggle-btn ${km.type === 'effect' ? 'active effect' : ''}`}
                              onClick={() => onUpdateKeymoment(km.id, { type: 'effect' })}
                            >
                              <Sparkles size={13} />
                              <span>Effect</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            className="icon-btn danger-ico"
                            onClick={() => onDeleteKeymoment(km.id)}
                            title="Verwijder keymoment"
                            aria-label="Verwijder keymoment"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <div className="field">
                          <label htmlFor={`km-prompt-${km.id}`}>Visuele beschrijving</label>
                          <textarea
                            id={`km-prompt-${km.id}`}
                            className="textarea-sm"
                            value={km.visualPrompt}
                            placeholder="Beschrijf wat er te zien en geanimeerd moet worden…"
                            onChange={(e) => onUpdateKeymoment(km.id, { visualPrompt: e.target.value })}
                          />
                        </div>

                        {km.reason && (
                          <div className="muted" style={{ fontSize: 12 }}>
                            {km.reason}
                          </div>
                        )}

                        {hasScene && previewSvg && (
                          <button
                            type="button"
                            className={`km-preview-thumb ${km.type === 'effect' && !previewBgSvg ? 'checker' : ''}`}
                            onClick={() => onOpenEditor(km.id)}
                            title="Klik om te bewerken in SVG-editor"
                            style={{ padding: 0 }}
                          >
                            {km.type === 'effect' && previewBgSvg && (
                              <div
                                style={{ position: 'absolute', inset: 0, opacity: 0.45, pointerEvents: 'none' }}
                                dangerouslySetInnerHTML={{ __html: previewBgSvg }}
                              />
                            )}
                            <div
                              style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
                              dangerouslySetInnerHTML={{ __html: previewSvg }}
                            />
                          </button>
                        )}

                        {km.errorMessage && (
                          <div className="notice error">
                            <span>{km.errorMessage}</span>
                          </div>
                        )}

                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {km.status === 'ready' && hasScene ? (
                            <>
                              <button
                                type="button"
                                className="btn primary sm"
                                onClick={() => onOpenEditor(km.id)}
                              >
                                <Paintbrush size={14} />
                                <span>Open in SVG-editor →</span>
                              </button>
                              <button
                                type="button"
                                className="btn sm"
                                disabled={Boolean(batchProgress)}
                                onClick={() => onGenerateOne(km.id)}
                              >
                                <RefreshCw size={14} />
                                <span>Opnieuw</span>
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="btn primary sm"
                                disabled={km.status === 'generating' || Boolean(batchProgress)}
                                onClick={() => onGenerateOne(km.id)}
                              >
                                {km.status === 'generating' ? (
                                  <Loader2 size={14} className="spin-ico" />
                                ) : (
                                  <Wand2 size={14} />
                                )}
                                <span>{km.status === 'generating' ? 'Genereren…' : 'Genereer SVG'}</span>
                              </button>
                              <button
                                type="button"
                                className="btn sm"
                                onClick={() => onOpenEditor(km.id)}
                              >
                                <Paintbrush size={14} />
                                <span>Open in editor</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

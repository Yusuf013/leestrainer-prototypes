import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FileArchive,
  FileCode2,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  downloadBlob,
  downloadText,
  exportAssetZip,
  exportStandaloneHtml,
  slugifyFilename,
} from '../lib/exporters';
import { serializeSceneToSvg } from '../lib/svgModel';
import { alignSpokenWords, toSpokenWords } from '../lib/tokenizer';
import type { Keymoment, StudioProject, WordToken } from '../types/project';

interface PreviewExportStepProps {
  project: StudioProject;
}

interface ActiveEffectOverlay {
  instanceId: string;
  svg: string;
}

interface SpeechRecLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function PreviewExportStep({ project }: PreviewExportStepProps) {
  const [pos, setPos] = useState(0);
  const [autoRunning, setAutoRunning] = useState(false);
  const [speedMult, setSpeedMult] = useState(1);
  const [micActive, setMicActive] = useState(false);
  const [showCuesPreview, setShowCuesPreview] = useState(true);
  const [firedKeys, setFiredKeys] = useState<string[]>([]);
  const [activeEffects, setActiveEffects] = useState<ActiveEffectOverlay[]>([]);
  const [zipBusy, setZipBusy] = useState(false);

  const phraseStartRef = useRef(0);
  const posRef = useRef(0);
  const micWantRef = useRef(false);
  const recRef = useRef<SpeechRecLike | null>(null);
  const firedSetRef = useRef<Set<string>>(new Set());

  const tokens = project.tokens;
  const readyMoments = useMemo(
    () =>
      project.keymoments
        .filter((k) => k.scene.layers.length > 0)
        .sort((a, b) => a.tokenStart - b.tokenStart),
    [project.keymoments],
  );

  const triggerMap = useMemo(() => {
    const map = new Map<number, Keymoment[]>();
    for (const km of readyMoments) {
      const list = map.get(km.tokenEnd) ?? [];
      list.push(km);
      map.set(km.tokenEnd, list);
    }
    return map;
  }, [readyMoments]);

  const firstDecor = useMemo(
    () => readyMoments.find((k) => k.type === 'decor') ?? null,
    [readyMoments],
  );

  const [activeDecor, setActiveDecor] = useState<Keymoment | null>(firstDecor);

  useEffect(() => {
    setActiveDecor(firstDecor);
    setPos(0);
    posRef.current = 0;
    phraseStartRef.current = 0;
    firedSetRef.current = new Set();
    setFiredKeys([]);
    setActiveEffects([]);
    setAutoRunning(false);
  }, [project.id, firstDecor]);

  const speechAvailable =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition,
    );

  const fireKeymoment = useCallback((km: Keymoment) => {
    if (firedSetRef.current.has(km.id)) return;
    firedSetRef.current.add(km.id);
    setFiredKeys(Array.from(firedSetRef.current));

    if (km.type === 'decor') {
      setActiveDecor(km);
    } else {
      const instanceId = `${km.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const svg = serializeSceneToSvg(km.scene, {
        scopePrefix: `pv_${km.cueId.replace(/[^a-z0-9]/gi, '_')}`,
        includeStyle: true,
        includeXmlns: true,
      });
      setActiveEffects((prev) => [...prev, { instanceId, svg }]);
      setTimeout(() => {
        setActiveEffects((prev) => prev.filter((item) => item.instanceId !== instanceId));
      }, 3600);
    }
  }, []);

  const advanceTo = useCallback(
    (nextPos: number, silent = false) => {
      const clamped = Math.max(0, Math.min(tokens.length, nextPos));
      const prev = posRef.current;
      if (clamped === prev) return;
      if (!silent && clamped > prev) {
        for (let i = prev; i < clamped; i += 1) {
          const triggers = triggerMap.get(i);
          if (triggers) triggers.forEach(fireKeymoment);
        }
      }
      posRef.current = clamped;
      setPos(clamped);
    },
    [tokens.length, triggerMap, fireKeymoment],
  );

  const jumpToWord = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(tokens.length - 1, targetIdx));
      let decor: Keymoment | null = firstDecor;
      const keep = new Set<string>();
      for (const km of readyMoments) {
        if (km.tokenEnd < clamped) {
          keep.add(km.id);
          if (km.type === 'decor') decor = km;
        }
      }
      firedSetRef.current = keep;
      setFiredKeys(Array.from(keep));
      setActiveDecor(decor);
      setActiveEffects([]);
      posRef.current = clamped;
      phraseStartRef.current = clamped;
      setPos(clamped);
    },
    [tokens.length, firstDecor, readyMoments],
  );

  const resetPreview = useCallback(() => {
    setAutoRunning(false);
    firedSetRef.current = new Set();
    setFiredKeys([]);
    setActiveEffects([]);
    setActiveDecor(firstDecor);
    posRef.current = 0;
    phraseStartRef.current = 0;
    setPos(0);
  }, [firstDecor]);

  // Auto-voorlezen timer
  useEffect(() => {
    if (!autoRunning) return;
    if (pos >= tokens.length) {
      setAutoRunning(false);
      return;
    }
    const tok = tokens[pos];
    const hasCue = triggerMap.has(pos);
    const ms =
      (210 + (tok?.raw.length ?? 4) * 48) * speedMult +
      (/[.!?]$/.test(tok?.raw ?? '') ? 420 * speedMult : 0) +
      (hasCue ? 700 : 0);

    const timer = setTimeout(() => {
      advanceTo(pos + 1, false);
      phraseStartRef.current = pos + 1;
    }, ms);
    return () => clearTimeout(timer);
  }, [autoRunning, pos, tokens, speedMult, triggerMap, advanceTo]);

  // Spatiebalk & pijltjes
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        setAutoRunning(false);
        advanceTo(posRef.current + 1, false);
        phraseStartRef.current = posRef.current;
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setAutoRunning(false);
        jumpToWord(posRef.current - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advanceTo, jumpToWord]);

  function toggleMic() {
    if (!speechAvailable) return;
    if (micActive) {
      micWantRef.current = false;
      recRef.current?.stop();
      setMicActive(false);
      return;
    }

    const Ctor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecLike }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecLike }).webkitSpeechRecognition;
    if (!Ctor) return;

    setAutoRunning(false);
    const rec = new Ctor();
    rec.lang = 'nl-NL';
    rec.continuous = true;
    rec.interimResults = true;
    recRef.current = rec;
    micWantRef.current = true;
    setMicActive(true);

    rec.onresult = (e) => {
      let transcript = '';
      for (let i = e.resultIndex; i < e.results.length; i += 1) {
        transcript += `${e.results[i][0].transcript} `;
      }
      const spoken = toSpokenWords(transcript);
      const nextP = alignSpokenWords(tokens, phraseStartRef.current, spoken);
      if (nextP > posRef.current) {
        advanceTo(nextP, false);
      }
      const last = e.results[e.results.length - 1];
      if (last?.isFinal) {
        phraseStartRef.current = posRef.current;
      }
    };
    rec.onerror = () => {
      micWantRef.current = false;
      setMicActive(false);
    };
    rec.onend = () => {
      if (micWantRef.current) {
        try {
          rec.start();
        } catch {
          setMicActive(false);
        }
      } else {
        setMicActive(false);
      }
    };
    rec.start();
  }

  useEffect(() => {
    return () => {
      micWantRef.current = false;
      recRef.current?.stop();
    };
  }, []);

  const decorSvg = useMemo(() => {
    if (!activeDecor) return '';
    return serializeSceneToSvg(activeDecor.scene, {
      scopePrefix: `dc_${activeDecor.cueId.replace(/[^a-z0-9]/gi, '_')}`,
      includeStyle: true,
      includeXmlns: true,
    });
  }, [activeDecor]);

  const paragraphs = useMemo(() => {
    const map = new Map<number, WordToken[]>();
    for (const tok of tokens) {
      const arr = map.get(tok.paragraphIndex) ?? [];
      arr.push(tok);
      map.set(tok.paragraphIndex, arr);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [tokens]);

  const fileSlug = slugifyFilename(project.title);

  async function handleExportZip() {
    setZipBusy(true);
    try {
      const blob = await exportAssetZip(project);
      downloadBlob(blob, `${fileSlug}-assets.zip`);
    } finally {
      setZipBusy(false);
    }
  }

  return (
    <div className="page-wrap">
      <div className="preview-wrap">
        <div className="preview-header-bar">
          <div>
            <h2>{project.title.trim() || 'Live preview'}</h2>
            <div className="muted" style={{ fontSize: 13 }}>
              {readyMoments.length} {readyMoments.length === 1 ? 'keymoment' : 'keymoments'} actief
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn primary sm"
              onClick={() =>
                downloadText(
                  exportStandaloneHtml(project),
                  `${fileSlug}-leestrainer.html`,
                  'text/html;charset=utf-8',
                )
              }
            >
              <FileCode2 size={14} />
              <span>HTML-prototype</span>
            </button>

            <button type="button" className="btn blue sm" disabled={zipBusy} onClick={handleExportZip}>
              <FileArchive size={14} />
              <span>{zipBusy ? 'ZIP bouwen…' : 'Asset-pakket (.zip)'}</span>
            </button>
          </div>
        </div>

        <div className="preview-stage">
          {decorSvg ? (
            <div className="preview-layer-svg" dangerouslySetInnerHTML={{ __html: decorSvg }} />
          ) : (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'grid',
                placeItems: 'center',
                color: '#00528d',
                fontWeight: 800,
              }}
            >
              Genereer eerst een decor-keymoment om de achtergrond te zien.
            </div>
          )}

          {activeEffects.map((fx) => (
            <div
              key={fx.instanceId}
              className="preview-layer-svg"
              style={{ pointerEvents: 'none' }}
              dangerouslySetInnerHTML={{ __html: fx.svg }}
            />
          ))}
        </div>

        <div className={`preview-text-card ${showCuesPreview ? 'show-cues' : ''}`}>
          <div style={{ fontSize: 12, fontWeight: 900, color: '#961982', textTransform: 'uppercase', marginBottom: 8 }}>
            {project.title.trim() || 'Verhaal'} · Klik op een woord om vanaf daar te lezen
          </div>
          <div className="preview-text">
            {paragraphs.map(([pIdx, pTokens]) => (
              <p key={pIdx} style={{ margin: '0 0 14px' }}>
                {pTokens.map((tok) => {
                  const cues = triggerMap.get(tok.index) ?? [];
                  const isRead = tok.index < pos;
                  const isCur = tok.index === pos;
                  const isFired = cues.some((c) => firedKeys.includes(c.id));
                  const cls = [
                    'pw',
                    isRead ? 'read' : '',
                    isCur ? 'cur' : '',
                    cues.length ? 'cue' : '',
                    isFired ? 'fired' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <span key={tok.index}>
                      <span className={cls} onClick={() => jumpToWord(tok.index)}>
                        {tok.raw}
                        {cues.length > 0 && (
                          <span className="pw-ico">{cues.map((c) => c.emoji).join('')}</span>
                        )}
                      </span>{' '}
                    </span>
                  );
                })}
              </p>
            ))}
          </div>
        </div>

        <div
          className="card"
          style={{
            marginTop: 12,
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn primary sm"
              onClick={() => {
                if (pos >= tokens.length) resetPreview();
                setAutoRunning((r) => !r);
              }}
            >
              {autoRunning ? <Pause size={14} /> : <Play size={14} />}
              <span>{autoRunning ? 'Pauzeer' : 'Auto-voorlezen'}</span>
            </button>

            <button type="button" className="btn sm" onClick={resetPreview}>
              <RotateCcw size={14} />
              <span>Opnieuw</span>
            </button>

            <button
              type="button"
              className={`btn sm ${micActive ? 'danger' : 'blue'}`}
              disabled={!speechAvailable}
              onClick={toggleMic}
              title={
                speechAvailable
                  ? 'Lees hardop met microfoon (Chrome / Edge)'
                  : 'Spraakherkenning niet beschikbaar in deze browser'
              }
            >
              {micActive ? <MicOff size={14} /> : <Mic size={14} />}
              <span>{micActive ? 'Stop microfoon' : 'Lees met microfoon'}</span>
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              className="select"
              style={{ width: 'auto' }}
              value={String(speedMult)}
              onChange={(e) => setSpeedMult(Number(e.target.value))}
              aria-label="Leestempo"
            >
              <option value="1.35">🐢 Rustig</option>
              <option value="1">🚶 Gemiddeld</option>
              <option value="0.72">🐇 Vlot</option>
            </select>

            <button
              type="button"
              className={`tool-btn ${showCuesPreview ? 'on' : ''}`}
              onClick={() => setShowCuesPreview((v) => !v)}
            >
              <span>{showCuesPreview ? '👀 Icoontjes aan' : '🙈 Icoontjes uit'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { KeymomentSelectionStep } from './components/KeymomentSelectionStep';
import { PreviewExportStep } from './components/PreviewExportStep';
import { SettingsModal } from './components/SettingsModal';
import { TextUploadStep } from './components/TextUploadStep';
import { TopBar } from './components/TopBar';
import { EditorWorkspace } from './components/editor/EditorWorkspace';
import { DEFAULT_DENSITY, DEFAULT_STYLE_GUIDE } from './data/defaultStyleGuide';
import {
  analyzeTextForKeymoments,
  DEFAULT_AI_SETTINGS,
  generateSvgForKeymoment,
  refineKeymomentWithAi,
} from './lib/aiService';
import {
  downloadText,
  exportProjectJson,
  importProjectJson,
  slugifyFilename,
} from './lib/exporters';
import { slugifyCueId, tokenizeText } from './lib/tokenizer';
import type {
  AiProvider,
  AiSettings,
  Keymoment,
  StudioProject,
  StudioStep,
  SvgSceneData,
} from './types/project';

const PROJECT_STORAGE_KEY = 'leestrainer-studio-project-v1';
const AI_STORAGE_KEY = 'leestrainer-studio-ai-v1';

function createInitialProject(): StudioProject {
  return {
    version: 1,
    id: `proj-${Date.now().toString(36)}`,
    title: '',
    rawText: '',
    tokens: [],
    density: DEFAULT_DENSITY,
    styleGuide: structuredClone(DEFAULT_STYLE_GUIDE),
    keymoments: [],
    updatedAt: new Date().toISOString(),
  };
}

function loadSavedProject(): StudioProject {
  try {
    const raw = localStorage.getItem(PROJECT_STORAGE_KEY);
    if (raw) return importProjectJson(raw);
  } catch {
    // Fallback naar leeg project
  }
  return createInitialProject();
}

function loadSavedAiSettings(): AiSettings {
  try {
    const raw = localStorage.getItem(AI_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AiSettings> & { provider?: string };
      const provider: AiProvider =
        parsed.provider === 'gemini' || parsed.provider === 'openai' || parsed.provider === 'anthropic'
          ? parsed.provider
          : 'gemini';
      return {
        provider,
        models: { ...DEFAULT_AI_SETTINGS.models, ...parsed.models },
        apiKeys: { ...DEFAULT_AI_SETTINGS.apiKeys, ...parsed.apiKeys },
      };
    }
  } catch {
    // Ignore
  }
  return DEFAULT_AI_SETTINGS;
}

interface HistoryState {
  undo: Record<string, SvgSceneData[]>;
  redo: Record<string, SvgSceneData[]>;
}

export function App() {
  const [project, setProject] = useState<StudioProject>(loadSavedProject);
  const [aiSettings, setAiSettings] = useState<AiSettings>(loadSavedAiSettings);
  const [activeStep, setActiveStep] = useState<StudioStep>('text');
  const [selectedKeymomentId, setSelectedKeymomentId] = useState<string | null>(
    () => loadSavedProject().keymoments[0]?.id ?? null,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [batchProgress, setBatchProgress] = useState<{ done: number; total: number } | null>(null);
  const [refining, setRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryState>({ undo: {}, redo: {} });

  const batchCancelRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(project));
    } catch {
      // Ignore quota errors
    }
  }, [project]);

  useEffect(() => {
    try {
      localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(aiSettings));
    } catch {
      // Ignore
    }
  }, [aiSettings]);

  const updateProjectText = useCallback((rawInput: string) => {
    const { plainText, tokens, importedCues } = tokenizeText(rawInput);
    setProject((prev) => {
      const usedIds = new Set<string>();
      const importedMoments: Keymoment[] = importedCues.map((c, idx) => {
        const cueId = slugifyCueId(c.cueId, usedIds);
        usedIds.add(cueId);
        return {
          id: `km-imp-${idx}-${cueId}`,
          cueId,
          tokenStart: c.tokenIndex,
          tokenEnd: c.tokenIndex,
          phrase: c.word,
          type: idx === 0 ? 'decor' : 'effect',
          label: c.word.charAt(0).toUpperCase() + c.word.slice(1),
          emoji: idx === 0 ? '🖼️' : '✨',
          reason: 'Geïmporteerd uit {woord|cue}-markering.',
          visualPrompt: `Illustratie bij "${c.word}"`,
          source: 'manual',
          status: 'pending',
          scene: { viewBox: '0 0 1000 420', defsSvg: '', layers: [] },
        };
      });

      return {
        ...prev,
        rawText: rawInput.includes('{') ? plainText : rawInput,
        tokens,
        keymoments: importedMoments.length > 0 ? importedMoments : prev.keymoments.filter((k) => k.tokenEnd < tokens.length),
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  async function handleImportFile(file: File) {
    const text = await file.text();
    try {
      const loaded = importProjectJson(text);
      setProject(loaded);
      setSelectedKeymomentId(loaded.keymoments[0]?.id ?? null);
      setActiveStep(loaded.keymoments.length > 0 ? 'select' : 'text');
      setAnalyzeError(null);
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : 'Kon JSON-project niet laden.');
    }
  }

  async function runAnalyze(keepManual: boolean) {
    setAnalyzing(true);
    setAnalyzeError(null);
    try {
      const { tokens } = tokenizeText(project.rawText);
      const { styleGuide, drafts } = await analyzeTextForKeymoments(tokens, aiSettings);

      setProject((prev) => {
        const manualKeep = keepManual ? prev.keymoments.filter((k) => k.source === 'manual') : [];
        const usedIds = new Set(manualKeep.map((k) => k.cueId));

        const aiMoments: Keymoment[] = drafts
          .filter(
            (d) => !manualKeep.some((m) => !(d.tokenEnd < m.tokenStart || d.tokenStart > m.tokenEnd)),
          )
          .map((d, idx) => {
            const cueId = slugifyCueId(d.cueId, usedIds);
            usedIds.add(cueId);
            const phrase = tokens
              .slice(d.tokenStart, d.tokenEnd + 1)
              .map((t) => t.word)
              .join(' ');
            return {
              id: `km-ai-${Date.now().toString(36)}-${idx}`,
              cueId,
              tokenStart: d.tokenStart,
              tokenEnd: d.tokenEnd,
              phrase,
              type: d.type,
              label: d.label,
              emoji: d.emoji,
              reason: d.reason,
              visualPrompt: d.visualPrompt,
              source: 'ai',
              status: 'pending',
              scene: { viewBox: '0 0 1000 420', defsSvg: '', layers: [] },
            };
          });

        const merged = [...manualKeep, ...aiMoments].sort((a, b) => a.tokenStart - b.tokenStart);
        setSelectedKeymomentId(merged[0]?.id ?? null);
        return {
          ...prev,
          tokens,
          styleGuide,
          keymoments: merged,
          updatedAt: new Date().toISOString(),
        };
      });
      setActiveStep('select');
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : 'Tekst analyseren mislukt.');
    } finally {
      setAnalyzing(false);
    }
  }

  function handleClickToken(tokenIndex: number, shiftKey: boolean) {
    const existing = project.keymoments.find(
      (k) => tokenIndex >= k.tokenStart && tokenIndex <= k.tokenEnd,
    );
    if (existing) {
      setSelectedKeymomentId(existing.id);
      return;
    }

    if (shiftKey && selectedKeymomentId) {
      const active = project.keymoments.find((k) => k.id === selectedKeymomentId);
      if (active) {
        const nextStart = Math.min(active.tokenStart, tokenIndex);
        const nextEnd = Math.max(active.tokenEnd, tokenIndex);
        if (nextEnd - nextStart <= 4) {
          const phrase = project.tokens
            .slice(nextStart, nextEnd + 1)
            .map((t) => t.word)
            .join(' ');
          setProject((prev) => ({
            ...prev,
            keymoments: prev.keymoments.map((k) =>
              k.id === active.id
                ? { ...k, tokenStart: nextStart, tokenEnd: nextEnd, phrase, label: phrase }
                : k,
            ),
          }));
          return;
        }
      }
    }

    const tok = project.tokens[tokenIndex];
    if (!tok) return;
    const usedIds = new Set(project.keymoments.map((k) => k.cueId));
    const cueId = slugifyCueId(tok.word, usedIds);
    const label = tok.word.charAt(0).toUpperCase() + tok.word.slice(1);
    const newKm: Keymoment = {
      id: `km-man-${Date.now().toString(36)}`,
      cueId,
      tokenStart: tokenIndex,
      tokenEnd: tokenIndex,
      phrase: tok.word,
      type: project.keymoments.length === 0 ? 'decor' : 'effect',
      label,
      emoji: project.keymoments.length === 0 ? '🖼️' : '✨',
      reason: 'Handmatig geselecteerd woord.',
      visualPrompt: `Kleurrijke illustratie van "${tok.word}" passend bij het verhaal.`,
      source: 'manual',
      status: 'pending',
      scene: { viewBox: '0 0 1000 420', defsSvg: '', layers: [] },
    };

    setProject((prev) => ({
      ...prev,
      keymoments: [...prev.keymoments, newKm].sort((a, b) => a.tokenStart - b.tokenStart),
      updatedAt: new Date().toISOString(),
    }));
    setSelectedKeymomentId(newKm.id);
  }

  async function generateForMoment(kmId: string, projectSnapshot?: StudioProject) {
    const proj = projectSnapshot ?? project;
    const km = proj.keymoments.find((k) => k.id === kmId);
    if (!km) return;

    const decorsBefore = proj.keymoments.filter(
      (k) => k.type === 'decor' && k.tokenStart <= km.tokenStart,
    );
    const activeDecorSummary =
      decorsBefore[decorsBefore.length - 1]?.visualPrompt ?? proj.styleGuide.worldNotes;

    setProject((prev) => ({
      ...prev,
      keymoments: prev.keymoments.map((k) =>
        k.id === kmId ? { ...k, status: 'generating', errorMessage: undefined } : k,
      ),
    }));

    try {
      const scene = await generateSvgForKeymoment(
        km,
        proj.styleGuide,
        proj.tokens,
        activeDecorSummary,
        aiSettings,
      );
      setProject((prev) => ({
        ...prev,
        keymoments: prev.keymoments.map((k) =>
          k.id === kmId ? { ...k, status: 'ready', scene, errorMessage: undefined } : k,
        ),
        updatedAt: new Date().toISOString(),
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'SVG genereren mislukt.';
      setProject((prev) => ({
        ...prev,
        keymoments: prev.keymoments.map((k) =>
          k.id === kmId ? { ...k, status: 'error', errorMessage: message } : k,
        ),
      }));
      throw err;
    }
  }

  async function handleGenerateAll() {
    const targets = project.keymoments.filter((k) => k.status !== 'ready');
    const queue = targets.length > 0 ? targets : project.keymoments;
    if (!queue.length) return;

    batchCancelRef.current = false;
    setAnalyzeError(null);
    setBatchProgress({ done: 0, total: queue.length });

    for (let i = 0; i < queue.length; i += 1) {
      if (batchCancelRef.current) break;
      try {
        await generateForMoment(queue[i].id);
      } catch (err) {
        setAnalyzeError(err instanceof Error ? err.message : 'Fout tijdens batch-generatie.');
      }
      setBatchProgress({ done: i + 1, total: queue.length });
    }
    setBatchProgress(null);
  }

  const commitScene = useCallback(
    (keymomentId: string, nextScene: SvgSceneData, pushHistory = true) => {
      setProject((prev) => {
        const current = prev.keymoments.find((k) => k.id === keymomentId);
        if (!current) return prev;
        if (pushHistory) {
          setHistory((h) => ({
            undo: {
              ...h.undo,
              [keymomentId]: [...(h.undo[keymomentId] ?? []).slice(-29), structuredClone(current.scene)],
            },
            redo: { ...h.redo, [keymomentId]: [] },
          }));
        }
        return {
          ...prev,
          keymoments: prev.keymoments.map((k) =>
            k.id === keymomentId ? { ...k, status: 'ready', scene: nextScene } : k,
          ),
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [],
  );

  const handleUndo = useCallback(() => {
    if (!selectedKeymomentId) return;
    const stack = history.undo[selectedKeymomentId] ?? [];
    if (!stack.length) return;
    const prevScene = stack[stack.length - 1];
    const current = project.keymoments.find((k) => k.id === selectedKeymomentId);
    if (!current) return;

    setHistory((h) => ({
      undo: { ...h.undo, [selectedKeymomentId]: stack.slice(0, -1) },
      redo: {
        ...h.redo,
        [selectedKeymomentId]: [...(h.redo[selectedKeymomentId] ?? []), structuredClone(current.scene)],
      },
    }));
    setProject((prev) => ({
      ...prev,
      keymoments: prev.keymoments.map((k) =>
        k.id === selectedKeymomentId ? { ...k, scene: prevScene } : k,
      ),
    }));
  }, [selectedKeymomentId, history, project.keymoments]);

  const handleRedo = useCallback(() => {
    if (!selectedKeymomentId) return;
    const stack = history.redo[selectedKeymomentId] ?? [];
    if (!stack.length) return;
    const nextScene = stack[stack.length - 1];
    const current = project.keymoments.find((k) => k.id === selectedKeymomentId);
    if (!current) return;

    setHistory((h) => ({
      undo: {
        ...h.undo,
        [selectedKeymomentId]: [...(h.undo[selectedKeymomentId] ?? []), structuredClone(current.scene)],
      },
      redo: { ...h.redo, [selectedKeymomentId]: stack.slice(0, -1) },
    }));
    setProject((prev) => ({
      ...prev,
      keymoments: prev.keymoments.map((k) =>
        k.id === selectedKeymomentId ? { ...k, scene: nextScene } : k,
      ),
    }));
  }, [selectedKeymomentId, history, project.keymoments]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (activeStep !== 'editor') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeStep, handleUndo, handleRedo]);

  async function handleRefineAi(kmId: string, instruction: string) {
    const km = project.keymoments.find((k) => k.id === kmId);
    if (!km) return;
    setRefining(true);
    setRefineError(null);
    try {
      const nextScene = await refineKeymomentWithAi(km, instruction, project.styleGuide, aiSettings);
      commitScene(kmId, nextScene, true);
    } catch (err) {
      setRefineError(err instanceof Error ? err.message : 'Verfijnen met AI mislukt.');
    } finally {
      setRefining(false);
    }
  }

  async function handleOpenEditor(id?: string) {
    const targetId = id ?? selectedKeymomentId ?? project.keymoments[0]?.id ?? null;
    if (!targetId) return;
    setSelectedKeymomentId(targetId);
    setActiveStep('editor');
    const target = project.keymoments.find((k) => k.id === targetId);
    if (target && target.scene.layers.length === 0) {
      try {
        await generateForMoment(targetId);
      } catch {
        // Error shown in UI
      }
    }
  }

  const activeEditorKm =
    project.keymoments.find((k) => k.id === selectedKeymomentId) ?? project.keymoments[0] ?? null;
  const readyCount = project.keymoments.filter((k) => k.status === 'ready').length;

  return (
    <div className="studio-shell">
      <TopBar
        projectTitle={project.title}
        activeStep={activeStep}
        onSelectStep={(step) => {
          if (step === 'editor') {
            void handleOpenEditor();
          } else {
            setActiveStep(step);
          }
        }}
        hasTokens={project.tokens.length > 0}
        keymomentCount={project.keymoments.length}
        readyCount={readyCount}
        aiProvider={aiSettings.provider}
        onOpenSettings={() => setSettingsOpen(true)}
        onSaveProject={() =>
          downloadText(
            exportProjectJson(project),
            `${slugifyFilename(project.title)}.leestrainer.json`,
            'application/json',
          )
        }
        onLoadProject={(file) => void handleImportFile(file)}
      />

      {activeStep === 'text' && (
        <TextUploadStep
          title={project.title}
          rawText={project.rawText}
          analyzing={analyzing}
          errorMsg={analyzeError}
          onChangeTitle={(title) => setProject((p) => ({ ...p, title }))}
          onChangeText={updateProjectText}
          onAnalyzeWithAi={() => void runAnalyze(false)}
          onGoManualSelect={() => setActiveStep('select')}
        />
      )}

      {activeStep === 'select' && (
        <KeymomentSelectionStep
          tokens={project.tokens}
          keymoments={project.keymoments}
          selectedKeymomentId={selectedKeymomentId}
          analyzing={analyzing}
          batchProgress={batchProgress}
          errorMsg={analyzeError}
          onSelectKeymoment={setSelectedKeymomentId}
          onClickToken={handleClickToken}
          onUpdateKeymoment={(id, patch) =>
            setProject((p) => ({
              ...p,
              keymoments: p.keymoments.map((k) => (k.id === id ? { ...k, ...patch } : k)),
            }))
          }
          onDeleteKeymoment={(id) => {
            setProject((p) => {
              const remaining = p.keymoments.filter((k) => k.id !== id);
              if (selectedKeymomentId === id) {
                setSelectedKeymomentId(remaining[0]?.id ?? null);
              }
              return { ...p, keymoments: remaining };
            });
          }}
          onReanalyzeAi={(keepManual) => void runAnalyze(keepManual)}
          onGenerateOne={(id) => void generateForMoment(id)}
          onGenerateAll={() => void handleGenerateAll()}
          onCancelBatch={() => {
            batchCancelRef.current = true;
          }}
          onOpenEditor={(id) => void handleOpenEditor(id)}
        />
      )}

      {activeStep === 'editor' && (
        <EditorWorkspace
          keymoments={project.keymoments}
          activeKeymoment={activeEditorKm}
          styleGuide={project.styleGuide}
          canUndo={Boolean(activeEditorKm && (history.undo[activeEditorKm.id]?.length ?? 0) > 0)}
          canRedo={Boolean(activeEditorKm && (history.redo[activeEditorKm.id]?.length ?? 0) > 0)}
          refining={refining}
          refineError={refineError}
          onSelectKeymoment={(id) => void handleOpenEditor(id)}
          onCommitScene={commitScene}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onRegenerate={(id) => void generateForMoment(id)}
          onRefineAi={(id, instr) => void handleRefineAi(id, instr)}
          onGoPreview={() => setActiveStep('preview')}
        />
      )}

      {activeStep === 'preview' && <PreviewExportStep project={project} />}

      {settingsOpen && (
        <SettingsModal
          settings={aiSettings}
          onChange={setAiSettings}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}

export default App;

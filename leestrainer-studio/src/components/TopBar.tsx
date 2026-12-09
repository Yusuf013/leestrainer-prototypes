import { Download, FolderOpen, Settings, Sparkles } from 'lucide-react';
import type { AiProvider, StudioStep } from '../types/project';

interface TopBarProps {
  projectTitle: string;
  activeStep: StudioStep;
  onSelectStep: (step: StudioStep) => void;
  hasTokens: boolean;
  keymomentCount: number;
  readyCount: number;
  aiProvider: AiProvider;
  onOpenSettings: () => void;
  onSaveProject: () => void;
  onLoadProject: (file: File) => void;
}

const PROVIDER_LABELS: Record<AiProvider, string> = {
  gemini: 'Gemini AI',
  openai: 'OpenAI GPT',
  anthropic: 'Anthropic Claude',
};

export function TopBar({
  projectTitle,
  activeStep,
  onSelectStep,
  hasTokens,
  keymomentCount,
  readyCount,
  aiProvider,
  onOpenSettings,
  onSaveProject,
  onLoadProject,
}: TopBarProps) {
  const steps: Array<{ id: StudioStep; label: string; badge?: string; disabled?: boolean }> = [
    { id: 'text', label: '1. Tekst' },
    {
      id: 'select',
      label: '2. Keymoments',
      badge: keymomentCount > 0 ? String(keymomentCount) : undefined,
      disabled: !hasTokens,
    },
    {
      id: 'editor',
      label: '3. SVG & Animatie Editor',
      badge: keymomentCount > 0 ? `${readyCount}/${keymomentCount}` : undefined,
      disabled: keymomentCount === 0,
    },
    {
      id: 'preview',
      label: '4. Preview & Export',
      disabled: !hasTokens,
    },
  ];

  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-logo" aria-hidden="true">
          ✨
        </div>
        <div>
          <div className="brand-title">{projectTitle.trim() || 'Nieuw verhaal'}</div>
          <div className="brand-sub">Leestrainer Studio · Keymoments, SVG &amp; Animaties</div>
        </div>
      </div>

      <nav className="step-nav" aria-label="Werkstappen">
        {steps.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`step-pill ${activeStep === s.id ? 'active' : ''}`}
            disabled={s.disabled}
            onClick={() => onSelectStep(s.id)}
          >
            <span>{s.label}</span>
            {s.badge && <span className="step-badge">{s.badge}</span>}
          </button>
        ))}
      </nav>

      <div className="top-actions">
        <label className="pill-btn ghost" title="Open een opgeslagen .leestrainer.json project">
          <FolderOpen size={15} />
          <span>Openen</span>
          <input
            type="file"
            accept=".json,.leestrainer.json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onLoadProject(file);
              e.target.value = '';
            }}
          />
        </label>

        <button type="button" className="pill-btn ghost" onClick={onSaveProject} title="Project opslaan als JSON">
          <Download size={15} />
          <span>Opslaan</span>
        </button>

        <button type="button" className="pill-btn" onClick={onOpenSettings}>
          <Sparkles size={15} />
          <span>{PROVIDER_LABELS[aiProvider]}</span>
          <Settings size={14} />
        </button>
      </div>
    </header>
  );
}

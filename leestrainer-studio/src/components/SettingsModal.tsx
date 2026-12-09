import { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, Loader2, X } from 'lucide-react';
import { fetchEnvKeyStatus, testAiConnection, type EnvKeyStatus } from '../lib/aiService';
import type { AiProvider, AiSettings } from '../types/project';

interface SettingsModalProps {
  settings: AiSettings;
  onChange: (next: AiSettings) => void;
  onClose: () => void;
}

const MODEL_SUGGESTIONS: Record<AiProvider, string[]> = {
  gemini: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash'],
  openai: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini'],
  anthropic: ['claude-sonnet-4-20250514', 'claude-3-5-haiku-latest'],
};

export function SettingsModal({ settings, onChange, onClose }: SettingsModalProps) {
  const [envKeys, setEnvKeys] = useState<EnvKeyStatus>({ gemini: false, openai: false, anthropic: false });
  const [testing, setTesting] = useState(false);
  const [testMsg, setTestMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    void fetchEnvKeyStatus().then(setEnvKeys);
  }, []);

  const activeProvider = settings.provider;

  async function handleTest() {
    setTesting(true);
    setTestMsg(null);
    try {
      const msg = await testAiConnection(settings);
      setTestMsg({ kind: 'success', text: msg });
    } catch (err) {
      setTestMsg({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Verbindingstest mislukt.',
      });
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="AI-instellingen">
      <div className="modal-card">
        <div className="card-header">
          <div>
            <div className="eyebrow">AI &amp; Koppeling</div>
            <h2>Instellingen</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Sluiten">
            <X size={20} />
          </button>
        </div>

        <div className="field-grid">
          <div className="field">
            <label htmlFor="ai-provider">AI-provider</label>
            <select
              id="ai-provider"
              className="select"
              value={activeProvider}
              onChange={(e) => {
                setTestMsg(null);
                onChange({ ...settings, provider: e.target.value as AiProvider });
              }}
            >
              <option value="gemini">Google Gemini</option>
              <option value="openai">OpenAI (GPT)</option>
              <option value="anthropic">Anthropic (Claude)</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="ai-model">Model</label>
            <input
              id="ai-model"
              className="input"
              list="model-options"
              value={settings.models[activeProvider]}
              onChange={(e) =>
                onChange({
                  ...settings,
                  models: { ...settings.models, [activeProvider]: e.target.value },
                })
              }
            />
            <datalist id="model-options">
              {MODEL_SUGGESTIONS[activeProvider].map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </div>

          <div className="field">
            <label htmlFor="ai-key">
              API-sleutel ({activeProvider})
              {envKeys[activeProvider] ? ' — ook aanwezig in .env.local' : ''}
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                id="ai-key"
                type="password"
                className="input"
                placeholder={
                  envKeys[activeProvider]
                    ? 'Leeg laten om sleutel uit .env.local te gebruiken'
                    : 'Plak hier je API-sleutel'
                }
                value={settings.apiKeys[activeProvider]}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    apiKeys: { ...settings.apiKeys, [activeProvider]: e.target.value },
                  })
                }
              />
              {settings.apiKeys[activeProvider] && (
                <button
                  type="button"
                  className="btn sm"
                  onClick={() =>
                    onChange({
                      ...settings,
                      apiKeys: { ...settings.apiKeys, [activeProvider]: '' },
                    })
                  }
                >
                  Wis
                </button>
              )}
            </div>
            <span className="muted" style={{ fontSize: 12 }}>
              <KeyRound size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              De sleutel blijft alleen lokaal in je browser (<code>localStorage</code>) en gaat via de lokale
              Vite-proxy naar de gekozen API.
            </span>
          </div>

          {testMsg && (
            <div className={`notice ${testMsg.kind === 'success' ? 'success' : 'error'}`}>
              <CheckCircle2 size={16} style={{ flex: 'none', marginTop: 2 }} />
              <span>{testMsg.text}</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 6 }}>
            <button type="button" className="btn blue" onClick={handleTest} disabled={testing}>
              {testing && <Loader2 size={15} className="spin-ico" />}
              <span>Verbinding testen</span>
            </button>
            <button type="button" className="btn primary" onClick={onClose}>
              Klaar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

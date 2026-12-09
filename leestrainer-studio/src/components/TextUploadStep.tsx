import { Loader2, Sparkles, Wand2 } from 'lucide-react';

interface TextUploadStepProps {
  title: string;
  rawText: string;
  analyzing: boolean;
  errorMsg: string | null;
  onChangeTitle: (title: string) => void;
  onChangeText: (text: string) => void;
  onAnalyzeWithAi: () => void;
  onGoManualSelect: () => void;
}

export function TextUploadStep({
  title,
  rawText,
  analyzing,
  errorMsg,
  onChangeTitle,
  onChangeText,
  onAnalyzeWithAi,
  onGoManualSelect,
}: TextUploadStepProps) {
  const trimmed = rawText.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const paragraphCount = trimmed ? trimmed.split(/\n\s*\n|\n/).filter((p) => p.trim()).length : 0;

  return (
    <div className="page-wrap">
      <div className="text-step-wrap">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="eyebrow">Stap 1 · Verhaal</div>
              <h2>Voer je leestekst in</h2>
            </div>
          </div>

          <div className="field" style={{ marginBottom: 14 }}>
            <label htmlFor="story-title-field">Titel van het verhaal</label>
            <input
              id="story-title-field"
              className="input"
              value={title}
              onChange={(e) => onChangeTitle(e.target.value)}
              placeholder="Bijv. De Storm op het Eiland"
            />
          </div>

          <div className="field">
            <label htmlFor="story-text-field">Verhaaltekst</label>
            <textarea
              id="story-text-field"
              className="story-textarea"
              value={rawText}
              onChange={(e) => onChangeText(e.target.value)}
              placeholder="Plak of typ hier het verhaal. Gebruik een lege regel voor een nieuwe alinea..."
            />
          </div>

          <div className="stats-row">
            <span>{wordCount} woorden</span>
            <span>·</span>
            <span>{paragraphCount} alinea&apos;s</span>
          </div>

          {errorMsg && (
            <div className="notice error" style={{ marginTop: 12 }}>
              <span>{errorMsg}</span>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
            <button
              type="button"
              className="btn primary"
              disabled={wordCount < 3 || analyzing}
              onClick={onAnalyzeWithAi}
            >
              {analyzing ? <Loader2 size={16} /> : <Sparkles size={16} />}
              <span>{analyzing ? 'AI analyseert tekst…' : 'Analyseer tekst & kies keymoments →'}</span>
            </button>

            <button type="button" className="btn" disabled={wordCount < 1 || analyzing} onClick={onGoManualSelect}>
              <Wand2 size={16} />
              <span>Zelf woorden kiezen</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

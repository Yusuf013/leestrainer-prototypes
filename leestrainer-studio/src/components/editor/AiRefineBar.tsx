import { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';

interface AiRefineBarProps {
  busy: boolean;
  errorMsg: string | null;
  onRefine: (instruction: string) => void;
}

export function AiRefineBar({ busy, errorMsg, onRefine }: AiRefineBarProps) {
  const [prompt, setPrompt] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || busy) return;
    onRefine(trimmed);
    setPrompt('');
  }

  return (
    <div style={{ marginTop: 12 }}>
      <form
        onSubmit={submit}
        style={{
          display: 'flex',
          gap: 8,
          background: '#fff',
          padding: 8,
          borderRadius: 16,
          border: '1px solid #e2e5ec',
          alignItems: 'center',
        }}
      >
        <Sparkles size={17} color="#961982" style={{ marginLeft: 4, flex: 'none' }} />
        <input
          className="input"
          style={{ border: 0, flex: 1, padding: '6px 8px' }}
          placeholder="Verfijn met AI: bijv. 'Maak het groter, blauw en laat het rustiger zweven' of 'Voeg een zon toe'…"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={busy}
        />
        <button type="submit" className="btn primary sm" disabled={busy || !prompt.trim()}>
          {busy && <Loader2 size={14} className="spin-ico" />}
          <span>{busy ? 'Bezig…' : 'Aanpassen'}</span>
        </button>
      </form>
      {errorMsg && (
        <div className="notice error" style={{ marginTop: 8 }}>
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}

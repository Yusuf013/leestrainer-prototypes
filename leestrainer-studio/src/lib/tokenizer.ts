import type { Keymoment, WordToken } from '../types/project';

const NUMBER_WORDS: Record<string, string> = {
  '0': 'nul',
  '1': 'een',
  '2': 'twee',
  '3': 'drie',
  '4': 'vier',
  '5': 'vijf',
  '6': 'zes',
  '7': 'zeven',
  '8': 'acht',
  '9': 'negen',
  '10': 'tien',
  '11': 'elf',
  '12': 'twaalf',
  '17': 'zeventien',
  '20': 'twintig',
  '24': 'vierentwintig',
  '100': 'honderd',
  '300': 'driehonderd',
};

export function normWord(input: string): string {
  const cleaned = String(input)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
  return NUMBER_WORDS[cleaned] ?? cleaned;
}

export function stripPunctuation(raw: string): string {
  return raw
    .replace(/^[‘’"'“(]+/, '')
    .replace(/[‘’"'”),.!?:;…]+$/, '');
}

export interface ImportedCueMarker {
  tokenIndex: number;
  cueId: string;
  word: string;
}

export interface TokenizeResult {
  plainText: string;
  tokens: WordToken[];
  importedCues: ImportedCueMarker[];
}

/**
 * Splitst platte tekst óf bestaande {woord|cue}-tekst in klikbare woord-tokens en alinea's.
 */
export function tokenizeText(rawInput: string): TokenizeResult {
  const normalizedNewlines = rawInput.replace(/\r\n?/g, '\n').trim();
  if (!normalizedNewlines) {
    return { plainText: '', tokens: [], importedCues: [] };
  }

  const paragraphs = normalizedNewlines.split(/\n\s*\n|\n/).map((p) => p.trim()).filter(Boolean);
  const tokens: WordToken[] = [];
  const importedCues: ImportedCueMarker[] = [];
  const plainParagraphs: string[] = [];

  paragraphs.forEach((paragraph, paragraphIndex) => {
    const marked = paragraph.replace(
      /\{([^}|]+)\|([^}]+)\}/g,
      (_m, w: string, c: string) => `\u0001${w}\u0002${c}\u0003`,
    );
    const parts = marked.split(/\s+/).filter(Boolean);
    const plainWords: string[] = [];

    parts.forEach((part, idx) => {
      let raw = part;
      let cueId: string | null = null;
      const match = part.match(/^(.*)\u0001(.*)\u0002(.*)\u0003(.*)$/);
      if (match) {
        raw = `${match[1]}${match[2]}${match[4]}`;
        cueId = match[3].split(',')[0]?.trim() || null;
      }

      const word = stripPunctuation(raw) || raw;
      const norm = normWord(raw);
      const tokenIndex = tokens.length;

      tokens.push({
        index: tokenIndex,
        paragraphIndex,
        raw,
        word,
        norm: norm || word.toLowerCase(),
        trailingSpace: idx < parts.length - 1,
      });

      plainWords.push(raw);

      if (cueId) {
        importedCues.push({
          tokenIndex,
          cueId,
          word,
        });
      }
    });

    plainParagraphs.push(plainWords.join(' '));
  });

  return {
    plainText: plainParagraphs.join('\n\n'),
    tokens,
    importedCues,
  };
}

/**
 * Zet tokens + keymoments terug om naar een {woord|cue}-gemarkeerde tekst per alinea.
 */
export function buildMarkedText(tokens: WordToken[], keymoments: Keymoment[]): string {
  if (!tokens.length) return '';

  const cueByEndToken = new Map<number, string[]>();
  for (const km of keymoments) {
    const list = cueByEndToken.get(km.tokenEnd) ?? [];
    if (!list.includes(km.cueId)) {
      list.push(km.cueId);
    }
    cueByEndToken.set(km.tokenEnd, list);
  }

  const paragraphs: string[][] = [];
  for (const tok of tokens) {
    while (paragraphs.length <= tok.paragraphIndex) {
      paragraphs.push([]);
    }
    const cues = cueByEndToken.get(tok.index);
    if (!cues || cues.length === 0) {
      paragraphs[tok.paragraphIndex].push(tok.raw);
      continue;
    }

    const prefixMatch = tok.raw.match(/^([‘’"'“(]*)(.*?)([‘’"'”),.!?:;…]*)$/);
    const prefix = prefixMatch?.[1] ?? '';
    const core = prefixMatch?.[2] || tok.word || tok.raw;
    const suffix = prefixMatch?.[3] ?? '';
    paragraphs[tok.paragraphIndex].push(`${prefix}{${core}|${cues.join(',')}}${suffix}`);
  }

  return paragraphs.map((words) => words.join(' ')).join('\n\n');
}

export function slugifyCueId(label: string, existingCueIds: Iterable<string> = []): string {
  const used = new Set(existingCueIds);
  const base =
    label
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 26) || 'moment';

  if (!used.has(base)) return base;
  let counter = 2;
  while (used.has(`${base}_${counter}`)) {
    counter += 1;
  }
  return `${base}_${counter}`;
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (!m || !n) return m || n;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i += 1) {
    const cur = [i];
    for (let j = 1; j <= n; j += 1) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    prev = cur;
  }
  return prev[n];
}

export function similarWord(recognized: string, expected: string): boolean {
  if (!recognized || !expected) return false;
  if (recognized === expected) return true;
  const minLen = Math.min(recognized.length, expected.length);
  const maxLen = Math.max(recognized.length, expected.length);
  if (minLen >= 4 && (expected.startsWith(recognized) || recognized.startsWith(expected)) && minLen >= 0.7 * maxLen) {
    return true;
  }
  const tol = expected.length >= 8 ? 2 : expected.length >= 4 ? 1 : 0;
  return tol > 0 && levenshtein(recognized, expected) <= tol;
}

export function alignSpokenWords(tokens: WordToken[], startPos: number, spokenWords: string[]): number {
  let pos = startPos;
  for (let i = 0; i < spokenWords.length; i += 1) {
    const tryMatch = (word: string) => {
      for (let k = 0; k <= 4; k += 1) {
        const j = pos + k;
        if (j >= tokens.length) break;
        const expected = tokens[j].norm;
        if (expected.length <= 3 && k > 1) continue;
        if (similarWord(word, expected)) return j;
      }
      return -1;
    };

    let matched = tryMatch(spokenWords[i]);
    if (matched < 0 && i + 1 < spokenWords.length) {
      matched = tryMatch(spokenWords[i] + spokenWords[i + 1]);
      if (matched >= 0) i += 1;
    }
    if (matched >= 0) {
      pos = matched + 1;
    }
  }
  return pos;
}

export function toSpokenWords(transcript: string): string[] {
  return String(transcript)
    .split(/[\s\-–]+/)
    .map(normWord)
    .filter(Boolean);
}

export function getSurroundingSentence(tokens: WordToken[], tokenIndex: number): string {
  if (!tokens.length) return '';
  const target = tokens[Math.max(0, Math.min(tokens.length - 1, tokenIndex))];
  const paraTokens = tokens.filter((t) => t.paragraphIndex === target.paragraphIndex);
  return paraTokens.map((t) => t.raw).join(' ');
}

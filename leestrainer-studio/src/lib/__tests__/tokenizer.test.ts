import { describe, expect, it } from 'vitest';
import {
  alignSpokenWords,
  buildMarkedText,
  normWord,
  similarWord,
  slugifyCueId,
  tokenizeText,
} from '../tokenizer';
import type { Keymoment } from '../../types/project';

describe('tokenizer', () => {
  it('splitst alinea’s, leestekens en bestaande {woord|cue}-tags netjes', () => {
    const input = 'De {boot|schip} voer snel!\n\nIneens klonk er {plons|splash}.';
    const res = tokenizeText(input);

    expect(res.tokens).toHaveLength(8);
    expect(res.tokens[0].paragraphIndex).toBe(0);
    expect(res.tokens[4].paragraphIndex).toBe(1);
    expect(res.tokens[1].word).toBe('boot');
    expect(res.tokens[7].raw).toBe('plons.');
    expect(res.tokens[7].word).toBe('plons');
    expect(res.importedCues).toEqual([
      { tokenIndex: 1, cueId: 'schip', word: 'boot' },
      { tokenIndex: 7, cueId: 'splash', word: 'plons' },
    ]);
  });

  it('zet tokens en meerwoordige keymoments terug naar {woord|cue}-tekst', () => {
    const { tokens } = tokenizeText('Een hoge golf sloeg over de boot.');
    const km: Keymoment = {
      id: 'k1',
      cueId: 'hoge_golf',
      tokenStart: 1,
      tokenEnd: 2,
      phrase: 'hoge golf',
      type: 'effect',
      label: 'Hoge golf',
      emoji: '🌊',
      reason: 'test',
      visualPrompt: 'golf',
      source: 'manual',
      status: 'ready',
      scene: { viewBox: '0 0 1000 420', defsSvg: '', layers: [] },
    };

    const marked = buildMarkedText(tokens, [km]);
    expect(marked).toBe('Een hoge {golf|hoge_golf} sloeg over de boot.');
  });

  it('genereert unieke cue-slugs en matcht Nederlandse spraakherkenning tolerant', () => {
    expect(slugifyCueId('Plons in water!', ['plons_in_water'])).toBe('plons_in_water_2');
    expect(normWord('Één')).toBe('een');
    expect(similarWord('olifant', 'olifanten')).toBe(true);

    const { tokens } = tokenizeText('Okki liep verder het bos in.');
    const nextPos = alignSpokenWords(tokens, 0, ['okki', 'liep', 'verder']);
    expect(nextPos).toBe(3);
  });
});

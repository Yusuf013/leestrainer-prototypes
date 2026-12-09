import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { DEFAULT_STYLE_GUIDE } from '../../data/defaultStyleGuide';
import {
  exportAssetZip,
  exportProjectJson,
  exportStandaloneHtml,
  importProjectJson,
} from '../exporters';
import { createDefaultAnimation, parseSvgToScene } from '../svgModel';
import { tokenizeText } from '../tokenizer';
import type { Keymoment, StudioProject } from '../../types/project';

function buildReadySampleProject(): StudioProject {
  const text = 'Bram vaart over de blauwe zee. Plotseling springt een vrolijke dolfijn uit het water!';
  const { plainText, tokens } = tokenizeText(text);

  const decorScene = parseSvgToScene(
    `<svg viewBox="0 0 1000 420">
      <rect id="lucht" x="0" y="0" width="1000" height="280" fill="#D9F1FB" />
      <rect id="zee" x="0" y="280" width="1000" height="140" fill="#0069B4" />
    </svg>`,
    { lucht: createDefaultAnimation('none'), zee: createDefaultAnimation('float') },
  );

  const effectScene = parseSvgToScene(
    `<svg viewBox="0 0 1000 420">
      <circle id="dolfijn" cx="500" cy="220" r="45" fill="#961982" />
    </svg>`,
    { dolfijn: createDefaultAnimation('bounce') },
  );

  const keymoments: Keymoment[] = [
    {
      id: 'km-0',
      cueId: 'zee',
      tokenStart: 4,
      tokenEnd: 4,
      phrase: tokens[4].word,
      type: 'decor',
      label: 'Blauwe zee',
      emoji: '🌊',
      reason: 'Openingsdecor',
      visualPrompt: 'Blauwe zee onder zachte lucht',
      source: 'ai',
      status: 'ready',
      scene: decorScene,
    },
    {
      id: 'km-1',
      cueId: 'dolfijn',
      tokenStart: 9,
      tokenEnd: 9,
      phrase: tokens[9].word,
      type: 'effect',
      label: 'Dolfijn',
      emoji: '🐬',
      reason: 'Actiemoment',
      visualPrompt: 'Springende dolfijn',
      source: 'ai',
      status: 'ready',
      scene: effectScene,
    },
  ];

  return {
    version: 1,
    id: 'test-proj',
    title: 'De Blauwe Zee',
    rawText: plainText,
    tokens,
    density: 'balanced',
    styleGuide: structuredClone(DEFAULT_STYLE_GUIDE),
    keymoments,
    updatedAt: new Date().toISOString(),
  };
}

describe('exporters', () => {
  it('exporteert een zelfstandig HTML-prototype zonder audio', () => {
    const project = buildReadySampleProject();
    const html = exportStandaloneHtml(project);

    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain(project.title);
    expect(html).toContain('const STORY=');
    expect(html).toContain('const CUES=');
    expect(html).toContain('<svg');
    expect(html).not.toContain('AudioContext');
  });

  it('exporteert een geldig ZIP asset-pakket met story.json, CSS en losse SVGs', async () => {
    const project = buildReadySampleProject();
    const blob = await exportAssetZip(project);
    const zip = await JSZip.loadAsync(blob);

    expect(zip.file('story.json')).not.toBeNull();
    expect(zip.file('story-marked.txt')).not.toBeNull();
    expect(zip.file('animations.css')).not.toBeNull();

    const storyJsonText = await zip.file('story.json')!.async('string');
    const parsed = JSON.parse(storyJsonText) as { keymoments: Array<{ svgFile: string }> };
    expect(parsed.keymoments.length).toBe(project.keymoments.length);
    for (const km of parsed.keymoments) {
      expect(zip.file(km.svgFile)).not.toBeNull();
    }
  });

  it('ondersteunt project JSON round-trip', () => {
    const project = buildReadySampleProject();
    const raw = exportProjectJson(project);
    const loaded = importProjectJson(raw);
    expect(loaded.title).toBe(project.title);
    expect(loaded.keymoments.length).toBe(project.keymoments.length);
  });
});

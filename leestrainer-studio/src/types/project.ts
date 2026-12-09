export type KeymomentType = 'decor' | 'effect';
export type StylePresetId = 'estafette' | 'flat-vector' | 'comic';
export type AiProvider = 'gemini' | 'openai' | 'anthropic';
export type AiDensity = 'calm' | 'balanced' | 'rich';
export type StudioStep = 'text' | 'select' | 'editor' | 'preview';

export interface AnalyzedKeymomentDraft {
  tokenStart: number;
  tokenEnd: number;
  type: KeymomentType;
  cueId: string;
  label: string;
  emoji: string;
  reason: string;
  visualPrompt: string;
}

export interface WordToken {
  index: number;
  paragraphIndex: number;
  raw: string;       // bijv. "olifant,"
  word: string;      // bijv. "olifant"
  norm: string;      // genormaliseerd voor spraakherkenning
  trailingSpace: boolean;
}

export interface StoryStyleGuide {
  preset: StylePresetId;
  palette: string[];         // 5-6 hex-kleuren
  characterNotes: string;    // bijv. "Bram: dapper jongetje met gele regenjas"
  worldNotes: string;        // bijv. "Warme kinderboek-vectorstijl met zachte luchten"
  strokeStyle: string;       // bijv. "geen of subtiele gekleurde omlijning"
}

export type AnimationPresetId =
  | 'none'
  | 'fadeIn'
  | 'fadeOut'
  | 'popIn'
  | 'float'
  | 'bounce'
  | 'shake'
  | 'pulse'
  | 'spin'
  | 'flyLeftToRight'
  | 'flyRightToLeft'
  | 'riseUp'
  | 'fallDown'
  | 'swing'
  | 'grow'
  | 'flash'
  | 'custom';

export interface TransformDelta {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  opacity: number;
}

export interface LayerAnimation {
  preset: AnimationPresetId;
  duration: number;          // seconden
  delay: number;             // seconden
  easing: string;
  iterations: number | 'infinite';
  direction: 'normal' | 'reverse' | 'alternate';
  fillMode: 'both' | 'forwards' | 'none';
  customFrom?: TransformDelta;
  customTo?: TransformDelta;
}

export type SvgTagName =
  | 'rect'
  | 'circle'
  | 'ellipse'
  | 'polygon'
  | 'polyline'
  | 'line'
  | 'path'
  | 'text'
  | 'g';

export interface LayerTransform {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
}

export interface SvgLayer {
  id: string;
  name: string;
  tag: SvgTagName;
  attrs: Record<string, string>;
  textContent?: string;
  innerSvg?: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  transform: LayerTransform;
  visible: boolean;
  locked: boolean;
  animation: LayerAnimation;
}

export interface SvgSceneData {
  viewBox: string; // standaard "0 0 1000 420"
  defsSvg: string; // <linearGradient>, <radialGradient>, enz.
  layers: SvgLayer[];
}

export interface Keymoment {
  id: string;
  cueId: string;
  tokenStart: number;
  tokenEnd: number;
  phrase: string;
  type: KeymomentType;
  label: string;
  emoji: string;
  reason: string;
  visualPrompt: string;
  source: 'ai' | 'manual';
  status: 'pending' | 'generating' | 'ready' | 'error';
  errorMessage?: string;
  scene: SvgSceneData;
}

export interface StudioProject {
  version: 1;
  id: string;
  title: string;
  rawText: string;
  tokens: WordToken[];
  density: AiDensity;
  styleGuide: StoryStyleGuide;
  keymoments: Keymoment[];
  updatedAt: string;
}

export interface AiSettings {
  provider: AiProvider;
  models: Record<AiProvider, string>;
  apiKeys: Record<AiProvider, string>;
}

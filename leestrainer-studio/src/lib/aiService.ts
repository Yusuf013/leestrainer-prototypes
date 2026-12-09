import { DEFAULT_STYLE_GUIDE, FIXED_STYLE_NAME } from '../data/defaultStyleGuide';
import type {
  AiSettings,
  AnalyzedKeymomentDraft,
  AnimationPresetId,
  Keymoment,
  KeymomentType,
  LayerAnimation,
  StoryStyleGuide,
  SvgSceneData,
  WordToken,
} from '../types/project';
import { parseSvgToScene, serializeSceneToSvg } from './svgModel';
import { getSurroundingSentence, slugifyCueId } from './tokenizer';

export const DEFAULT_AI_SETTINGS: AiSettings = {
  provider: 'gemini',
  models: {
    gemini: 'gemini-2.5-flash',
    openai: 'gpt-4o-mini',
    anthropic: 'claude-sonnet-4-20250514',
  },
  apiKeys: {
    gemini: '',
    openai: '',
    anthropic: '',
  },
};

export interface EnvKeyStatus {
  gemini: boolean;
  openai: boolean;
  anthropic: boolean;
}

export async function fetchEnvKeyStatus(): Promise<EnvKeyStatus> {
  try {
    const resp = await fetch('/api/ai/status');
    if (!resp.ok) return { gemini: false, openai: false, anthropic: false };
    const data = (await resp.json()) as { envKeys?: EnvKeyStatus };
    return data.envKeys ?? { gemini: false, openai: false, anthropic: false };
  } catch {
    return { gemini: false, openai: false, anthropic: false };
  }
}

async function callAiProxy(
  settings: AiSettings,
  systemPrompt: string,
  userPrompt: string,
  jsonMode = true,
): Promise<string> {
  const provider = settings.provider;
  const resp = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(settings.apiKeys[provider]?.trim() ? { 'x-api-key': settings.apiKeys[provider].trim() } : {}),
    },
    body: JSON.stringify({
      provider,
      model: settings.models[provider],
      systemPrompt,
      userPrompt,
      jsonMode,
    }),
  });

  const data = (await resp.json().catch(() => ({}))) as { text?: string; error?: string };
  if (!resp.ok) {
    throw new Error(data.error || `AI-aanvraag mislukt (${resp.status}).`);
  }
  if (!data.text) {
    throw new Error('De AI-provider gaf een leeg antwoord terug.');
  }
  return data.text;
}

export function extractJsonObject<T>(rawText: string): T {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as T;
  } catch {
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as T;
    }
    throw new Error('Kon geen geldige JSON uit het AI-antwoord lezen.');
  }
}

export async function testAiConnection(settings: AiSettings): Promise<string> {
  const reply = await callAiProxy(
    settings,
    'Je bent een korte verbindingstest. Antwoord als JSON: {"ok": true, "bericht": "Verbinding geslaagd"}.',
    'Test de verbinding.',
    true,
  );
  const parsed = extractJsonObject<{ ok?: boolean; bericht?: string }>(reply);
  return parsed.bericht || 'Verbinding geslaagd!';
}

export async function analyzeTextForKeymoments(
  tokens: WordToken[],
  settings: AiSettings,
): Promise<{ styleGuide: StoryStyleGuide; drafts: AnalyzedKeymomentDraft[] }> {
  const indexedText = tokens.map((t) => `[${t.index}] ${t.raw}`).join(' ');
  const densityGuide = 'Kies 5 tot 9 goed uitgebalanceerde sleutelmomenten.';

  const systemPrompt = `Je bent een onderwijskundige illustrator voor de Zwijsen Estafette Leestrainer (basisschool).
Analyseer de Nederlandse leestekst met woord-indexen [0], [1], ... en kies sterke visuele keymoments.
Regels:
- Elk keymoment heeft een "tokenStart" en "tokenEnd" (meestal 1 woord, optioneel 2-3 aaneengesloten woorden).
- "type" is óf "decor" (verandert het volledige achtergrondlandschap/de sfeer; begin altijd met een openingsdecor vroeg in de tekst) óf "effect" (een geanimeerd object/actie/stripballon dat bovenop het actieve decor afspeelt).
- ${densityGuide}
- Geef ook een consistente "styleGuide" (5-6 hex kleuren, characterNotes, worldNotes) passend bij stijl "${FIXED_STYLE_NAME}".
Antwoord ALLEEN als geldig JSON volgens dit schema:
{
  "styleGuide": {
    "palette": ["#0069B4", "#961982", "#93D00F", "#FFD166", "#EB5A0A"],
    "characterNotes": "korte beschrijving van personages",
    "worldNotes": "korte sfeernotitie"
  },
  "keymoments": [
    {
      "tokenStart": 0,
      "tokenEnd": 0,
      "type": "decor",
      "cueId": "korte_slug",
      "label": "Korte titel",
      "emoji": "🌊",
      "reason": "Waarom dit een goed moment is voor een jonge lezer",
      "visualPrompt": "Concrete visuele omschrijving voor een 1000x420 SVG-scène"
    }
  ]
}`;

  const rawReply = await callAiProxy(settings, systemPrompt, `Tekst met indices:\n${indexedText}`, true);
  const parsed = extractJsonObject<{
    styleGuide?: Partial<StoryStyleGuide>;
    keymoments?: Array<{
      tokenStart?: number;
      tokenEnd?: number;
      type?: KeymomentType;
      cueId?: string;
      label?: string;
      emoji?: string;
      reason?: string;
      visualPrompt?: string;
    }>;
  }>(rawReply);

  const styleGuide: StoryStyleGuide = {
    ...structuredClone(DEFAULT_STYLE_GUIDE),
    palette:
      Array.isArray(parsed.styleGuide?.palette) && parsed.styleGuide!.palette.length >= 3
        ? parsed.styleGuide!.palette.slice(0, 6)
        : DEFAULT_STYLE_GUIDE.palette,
    characterNotes: parsed.styleGuide?.characterNotes || DEFAULT_STYLE_GUIDE.characterNotes,
    worldNotes: parsed.styleGuide?.worldNotes || DEFAULT_STYLE_GUIDE.worldNotes,
  };

  const usedIds = new Set<string>();
  const drafts: AnalyzedKeymomentDraft[] = [];

  for (const item of parsed.keymoments ?? []) {
    const start = Math.max(0, Math.min(tokens.length - 1, Math.round(item.tokenStart ?? 0)));
    const end = Math.max(start, Math.min(tokens.length - 1, Math.round(item.tokenEnd ?? start)));
    const label = (item.label || tokens[end]?.word || 'Moment').trim();
    const cueId = slugifyCueId(item.cueId || label, usedIds);
    usedIds.add(cueId);

    drafts.push({
      tokenStart: start,
      tokenEnd: end,
      type: item.type === 'decor' ? 'decor' : 'effect',
      cueId,
      label,
      emoji: item.emoji || (item.type === 'decor' ? '🖼️' : '✨'),
      reason: item.reason || 'Gekozen door AI als sprekend leesmoment.',
      visualPrompt: item.visualPrompt || label,
    });
  }

  drafts.sort((a, b) => a.tokenStart - b.tokenStart);
  return { styleGuide, drafts };
}

export async function generateSvgForKeymoment(
  keymoment: Keymoment,
  styleGuide: StoryStyleGuide,
  tokens: WordToken[],
  activeDecorSummary: string,
  settings: AiSettings,
): Promise<SvgSceneData> {
  const sentence = getSurroundingSentence(tokens, keymoment.tokenEnd);
  const typeInstruction =
    keymoment.type === 'decor'
      ? 'Dit is een DECOR: vul het volledige 1000x420 vlak met een gelaagd achtergrondlandschap (lucht, horizon/heuvels, voorgronddetails).'
      : `Dit is een EFFECT-overlay bovenop het huidige decor (${activeDecorSummary || 'het actieve landschap'}): maak GEEN volle achtergrond-rechthoek; houd de achtergrond transparant en teken alleen de losse objecten/actiefiguren/ballon.`;

  const systemPrompt = `Je bent een senior kinderboek vector-illustrator voor SVG's (1000x420).
Maak één geldige, kindvriendelijke, rijk gelaagde SVG met viewBox="0 0 1000 420".
Stijlgids:
- Stijl: ${FIXED_STYLE_NAME}
- Kleurenpalet: ${styleGuide.palette.join(', ')}
- Personages: ${styleGuide.characterNotes}
- Wereld: ${styleGuide.worldNotes}
- Lijnstijl: ${styleGuide.strokeStyle}
${typeInstruction}

Technische eisen voor bewerkbaarheid:
- Gebruik top-level <g id="..."> of vormen (<rect>, <circle>, <ellipse>, <path>, <polygon>, <text>) met duidelijke korte ID's (bijv. id="zon", id="boot", id="wolk").
- GEEN <script>, geen event handlers, geen externe afbeeldingen.
- Geef ook per laag-ID een animatie-advies (kies preset uit: none, fadeIn, popIn, float, bounce, shake, pulse, spin, flyLeftToRight, flyRightToLeft, riseUp, fallDown, swing, grow, flash).

Antwoord ALLEEN als JSON:
{
  "svg": "<svg viewBox=\"0 0 1000 420\">...</svg>",
  "animations": {
    "laag-id": { "preset": "float", "duration": 2.4, "delay": 0, "iterations": "infinite" }
  }
}`;

  const userPrompt = `Keymoment: "${keymoment.phrase}" (${keymoment.label})
Type: ${keymoment.type}
Zin in het verhaal: "${sentence}"
Visuele beschrijving: ${keymoment.visualPrompt}`;

  const rawReply = await callAiProxy(settings, systemPrompt, userPrompt, true);
  const parsed = extractJsonObject<{
    svg?: string;
    animations?: Record<string, Partial<LayerAnimation>>;
  }>(rawReply);

  if (!parsed.svg) {
    throw new Error('AI gaf geen SVG-code terug.');
  }

  const normalizedAnims: Record<string, Partial<LayerAnimation>> = {};
  for (const [id, anim] of Object.entries(parsed.animations ?? {})) {
    normalizedAnims[id] = {
      preset: (anim.preset as AnimationPresetId) || 'none',
      duration: typeof anim.duration === 'number' ? anim.duration : 1.8,
      delay: typeof anim.delay === 'number' ? anim.delay : 0,
      iterations: anim.iterations === 'infinite' || typeof anim.iterations === 'number' ? anim.iterations : 1,
    };
  }

  const scene = parseSvgToScene(parsed.svg, normalizedAnims);
  if (!scene.layers.length) {
    throw new Error('De gegenereerde SVG bevatte geen bruikbare vectorlagen.');
  }
  return scene;
}

export async function refineKeymomentWithAi(
  keymoment: Keymoment,
  instruction: string,
  styleGuide: StoryStyleGuide,
  settings: AiSettings,
): Promise<SvgSceneData> {
  const currentSvg = serializeSceneToSvg(keymoment.scene, { includeStyle: false, includeXmlns: false });
  const currentAnims = Object.fromEntries(keymoment.scene.layers.map((l) => [l.id, l.animation]));

  const systemPrompt = `Je bewerkt een bestaande 1000x420 SVG-scène en bijbehorende animaties op basis van de instructie van de ontwerper.
Behoud de gedeelde stijlgids (${styleGuide.palette.join(', ')}) en duidelijke top-level laag-ID's.
Beschikbare animatie-presets: none, fadeIn, fadeOut, popIn, float, bounce, shake, pulse, spin, flyLeftToRight, flyRightToLeft, riseUp, fallDown, swing, grow, flash.
Antwoord ALLEEN als JSON:
{
  "svg": "<svg viewBox=\"0 0 1000 420\">...</svg>",
  "animations": { "laag-id": { "preset": "...", "duration": 2.0, "delay": 0, "iterations": 1 } }
}`;

  const userPrompt = `Huidige SVG:\n${currentSvg}\n\nHuidige animaties:\n${JSON.stringify(currentAnims)}\n\nAanpassing gevraagd:\n${instruction}`;

  const rawReply = await callAiProxy(settings, systemPrompt, userPrompt, true);
  const parsed = extractJsonObject<{
    svg?: string;
    animations?: Record<string, Partial<LayerAnimation>>;
  }>(rawReply);

  if (!parsed.svg) {
    throw new Error('AI gaf geen bijgewerkte SVG terug.');
  }

  const scene = parseSvgToScene(parsed.svg, parsed.animations);
  if (!scene.layers.length) {
    throw new Error('De bijgewerkte SVG bevatte geen bruikbare vectorlagen.');
  }
  return scene;
}

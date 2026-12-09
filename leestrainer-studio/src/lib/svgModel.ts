import type {
  AnimationPresetId,
  LayerAnimation,
  LayerTransform,
  SvgLayer,
  SvgSceneData,
  SvgTagName,
} from '../types/project';

export interface AnimationPresetMeta {
  id: AnimationPresetId;
  label: string;
  defaultDuration: number;
  defaultIterations: number | 'infinite';
  defaultDirection: 'normal' | 'alternate';
  defaultEasing: string;
  keyframesBody: string; // zonder @keyframes wrapper
}

export const ANIMATION_PRESETS: Record<AnimationPresetId, AnimationPresetMeta> = {
  none: {
    id: 'none',
    label: 'Geen animatie',
    defaultDuration: 1,
    defaultIterations: 1,
    defaultDirection: 'normal',
    defaultEasing: 'ease',
    keyframesBody: '',
  },
  fadeIn: {
    id: 'fadeIn',
    label: 'Verschijnen',
    defaultDuration: 1.0,
    defaultIterations: 1,
    defaultDirection: 'normal',
    defaultEasing: 'ease-out',
    keyframesBody: '0%{opacity:0} 100%{opacity:1}',
  },
  fadeOut: {
    id: 'fadeOut',
    label: 'Verdwijnen',
    defaultDuration: 1.4,
    defaultIterations: 1,
    defaultDirection: 'normal',
    defaultEasing: 'ease-in',
    keyframesBody: '0%{opacity:1} 100%{opacity:0}',
  },
  popIn: {
    id: 'popIn',
    label: 'Pop-in',
    defaultDuration: 0.9,
    defaultIterations: 1,
    defaultDirection: 'normal',
    defaultEasing: 'cubic-bezier(.2,1.5,.4,1)',
    keyframesBody:
      '0%{opacity:0;transform:scale(.25)} 65%{opacity:1;transform:scale(1.1)} 100%{opacity:1;transform:scale(1)}',
  },
  float: {
    id: 'float',
    label: 'Zweven / Dobberen',
    defaultDuration: 3.0,
    defaultIterations: 'infinite',
    defaultDirection: 'alternate',
    defaultEasing: 'ease-in-out',
    keyframesBody:
      '0%{transform:translate(0px,0px)} 50%{transform:translate(6px,-12px)} 100%{transform:translate(-4px,4px)}',
  },
  bounce: {
    id: 'bounce',
    label: 'Stuiteren',
    defaultDuration: 1.4,
    defaultIterations: 'infinite',
    defaultDirection: 'normal',
    defaultEasing: 'ease-in-out',
    keyframesBody:
      '0%,100%{transform:translateY(0)} 45%{transform:translateY(-26px) scaleY(1.04)} 70%{transform:translateY(2px) scaleY(.96)}',
  },
  shake: {
    id: 'shake',
    label: 'Trillen / Schudden',
    defaultDuration: 0.7,
    defaultIterations: 3,
    defaultDirection: 'normal',
    defaultEasing: 'ease-in-out',
    keyframesBody:
      '0%,100%{transform:rotate(0deg)} 25%{transform:rotate(-7deg)} 75%{transform:rotate(7deg)}',
  },
  pulse: {
    id: 'pulse',
    label: 'Ademen / Pulseren',
    defaultDuration: 2.0,
    defaultIterations: 'infinite',
    defaultDirection: 'alternate',
    defaultEasing: 'ease-in-out',
    keyframesBody: '0%{transform:scale(1)} 100%{transform:scale(1.09)}',
  },
  spin: {
    id: 'spin',
    label: 'Draaien',
    defaultDuration: 5.0,
    defaultIterations: 'infinite',
    defaultDirection: 'normal',
    defaultEasing: 'linear',
    keyframesBody: '0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)}',
  },
  flyLeftToRight: {
    id: 'flyLeftToRight',
    label: 'Vlieg links → rechts',
    defaultDuration: 2.8,
    defaultIterations: 1,
    defaultDirection: 'normal',
    defaultEasing: 'ease-in-out',
    keyframesBody:
      '0%{opacity:0;transform:translate(-260px,18px)} 15%{opacity:1} 50%{transform:translate(40px,-22px)} 85%{opacity:1} 100%{opacity:0;transform:translate(320px,-6px)}',
  },
  flyRightToLeft: {
    id: 'flyRightToLeft',
    label: 'Vlieg rechts → links',
    defaultDuration: 2.8,
    defaultIterations: 1,
    defaultDirection: 'normal',
    defaultEasing: 'ease-in-out',
    keyframesBody:
      '0%{opacity:0;transform:translate(260px,12px)} 15%{opacity:1} 50%{transform:translate(-30px,-20px)} 85%{opacity:1} 100%{opacity:0;transform:translate(-320px,4px)}',
  },
  riseUp: {
    id: 'riseUp',
    label: 'Opstijgen',
    defaultDuration: 2.2,
    defaultIterations: 1,
    defaultDirection: 'normal',
    defaultEasing: 'ease-out',
    keyframesBody:
      '0%{opacity:0;transform:translateY(65px) scale(.85)} 25%{opacity:1} 100%{opacity:1;transform:translateY(-45px) scale(1)}',
  },
  fallDown: {
    id: 'fallDown',
    label: 'Neerkomen / Vallen',
    defaultDuration: 1.8,
    defaultIterations: 'infinite',
    defaultDirection: 'normal',
    defaultEasing: 'linear',
    keyframesBody:
      '0%{opacity:0;transform:translateY(-60px)} 20%{opacity:1} 85%{opacity:1} 100%{opacity:0;transform:translateY(90px)}',
  },
  swing: {
    id: 'swing',
    label: 'Slingeren',
    defaultDuration: 2.2,
    defaultIterations: 'infinite',
    defaultDirection: 'alternate',
    defaultEasing: 'ease-in-out',
    keyframesBody:
      '0%{transform:rotate(-10deg)} 100%{transform:rotate(10deg)}',
  },
  grow: {
    id: 'grow',
    label: 'Groeien',
    defaultDuration: 1.8,
    defaultIterations: 1,
    defaultDirection: 'normal',
    defaultEasing: 'cubic-bezier(.2,1.3,.4,1)',
    keyframesBody: '0%{transform:scale(.45);opacity:.2} 100%{transform:scale(1.12);opacity:1}',
  },
  flash: {
    id: 'flash',
    label: 'Bliksem / Flits',
    defaultDuration: 1.2,
    defaultIterations: 2,
    defaultDirection: 'normal',
    defaultEasing: 'ease-out',
    keyframesBody:
      '0%,100%{opacity:0} 10%{opacity:1} 24%{opacity:.15} 38%{opacity:.95} 62%{opacity:0}',
  },
  custom: {
    id: 'custom',
    label: 'Aangepaste keyframes',
    defaultDuration: 1.8,
    defaultIterations: 1,
    defaultDirection: 'normal',
    defaultEasing: 'ease-in-out',
    keyframesBody: '',
  },
};

export const DEFAULT_LAYER_TRANSFORM: LayerTransform = {
  x: 0,
  y: 0,
  scaleX: 1,
  scaleY: 1,
  rotation: 0,
};

export function createDefaultAnimation(preset: AnimationPresetId = 'none'): LayerAnimation {
  const meta = ANIMATION_PRESETS[preset];
  return {
    preset,
    duration: meta.defaultDuration,
    delay: 0,
    easing: meta.defaultEasing,
    iterations: meta.defaultIterations,
    direction: meta.defaultDirection,
    fillMode: 'both',
    customFrom: { x: 0, y: 20, scale: 0.9, rotation: 0, opacity: 0 },
    customTo: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
  };
}

const SUPPORTED_TAGS = new Set<SvgTagName>([
  'rect',
  'circle',
  'ellipse',
  'polygon',
  'polyline',
  'line',
  'path',
  'text',
  'g',
]);

const STYLE_ATTR_EXCLUDE = new Set([
  'id',
  'class',
  'style',
  'transform',
  'fill',
  'stroke',
  'stroke-width',
  'opacity',
  'data-name',
]);

export function sanitizeId(raw: string, fallback = 'laag'): string {
  const clean = raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || fallback;
}

export function friendlyLayerName(idOrTag: string, index: number): string {
  const cleaned = idOrTag
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
  return cleaned || `Laag ${index + 1}`;
}

export function parseTransformString(str: string | null): LayerTransform {
  const out: LayerTransform = { ...DEFAULT_LAYER_TRANSFORM };
  if (!str) return out;

  const translateMatch = str.match(/translate\(\s*([-\d.]+)(?:[\s,]+([-\d.]+))?\s*\)/i);
  if (translateMatch) {
    out.x = Number.parseFloat(translateMatch[1]) || 0;
    out.y = Number.parseFloat(translateMatch[2] ?? '0') || 0;
  }

  const rotateMatch = str.match(/rotate\(\s*([-\d.]+)/i);
  if (rotateMatch) {
    out.rotation = Number.parseFloat(rotateMatch[1]) || 0;
  }

  const scaleMatch = str.match(/scale\(\s*([-\d.]+)(?:[\s,]+([-\d.]+))?\s*\)/i);
  if (scaleMatch) {
    const sx = Number.parseFloat(scaleMatch[1]);
    const sy = scaleMatch[2] !== undefined ? Number.parseFloat(scaleMatch[2]) : sx;
    out.scaleX = Number.isFinite(sx) ? sx : 1;
    out.scaleY = Number.isFinite(sy) ? sy : 1;
  }

  return out;
}

export function formatTransformString(t: LayerTransform): string {
  const parts: string[] = [];
  if (t.x !== 0 || t.y !== 0) {
    parts.push(`translate(${round2(t.x)}, ${round2(t.y)})`);
  }
  if (t.rotation !== 0) {
    parts.push(`rotate(${round2(t.rotation)})`);
  }
  if (t.scaleX !== 1 || t.scaleY !== 1) {
    if (t.scaleX === t.scaleY) {
      parts.push(`scale(${round2(t.scaleX)})`);
    } else {
      parts.push(`scale(${round2(t.scaleX)}, ${round2(t.scaleY)})`);
    }
  }
  return parts.join(' ');
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function parseStyleDeclarations(styleAttr: string | null): Record<string, string> {
  const map: Record<string, string> = {};
  if (!styleAttr) return map;
  for (const decl of styleAttr.split(';')) {
    const idx = decl.indexOf(':');
    if (idx === -1) continue;
    const key = decl.slice(0, idx).trim().toLowerCase();
    const val = decl.slice(idx + 1).trim();
    if (key && val) map[key] = val;
  }
  return map;
}

function stripUnsafeFromElement(el: Element) {
  const dangerous = el.querySelectorAll('script, foreignObject, iframe, object, embed');
  dangerous.forEach((node) => node.remove());

  const walk = [el, ...Array.from(el.querySelectorAll('*'))];
  for (const node of walk) {
    for (const attr of Array.from(node.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim();
      if (name.startsWith('on')) {
        node.removeAttribute(attr.name);
        continue;
      }
      if ((name === 'href' || name === 'xlink:href') && !val.startsWith('#')) {
        node.removeAttribute(attr.name);
      }
      if (val.toLowerCase().includes('javascript:')) {
        node.removeAttribute(attr.name);
      }
    }
  }
}

export function sanitizeSvgString(rawSvg: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawSvg, 'image/svg+xml');
  const svg = doc.querySelector('svg');
  if (!svg) return '';
  stripUnsafeFromElement(svg);
  return new XMLSerializer().serializeToString(svg);
}

/**
 * Zet een ruwe SVG-string om naar een bewerkbaar SvgSceneData-model.
 */
export function parseSvgToScene(
  rawSvg: string,
  presetHints?: Record<string, Partial<LayerAnimation>>,
): SvgSceneData {
  const emptyScene: SvgSceneData = { viewBox: '0 0 1000 420', defsSvg: '', layers: [] };
  if (!rawSvg || !rawSvg.trim()) return emptyScene;

  const parser = new DOMParser();
  const doc = parser.parseFromString(rawSvg, 'image/svg+xml');
  const parserError = doc.querySelector('parsererror');
  const svg = doc.querySelector('svg');
  if (parserError || !svg) {
    return emptyScene;
  }

  stripUnsafeFromElement(svg);
  const viewBox = svg.getAttribute('viewBox') || '0 0 1000 420';

  const defsNodes = Array.from(svg.children).filter((c) => c.tagName.toLowerCase() === 'defs');
  const serializer = new XMLSerializer();
  const defsSvg = defsNodes.map((d) => d.innerHTML).join('\n').trim();

  const usedIds = new Set<string>();
  const layers: SvgLayer[] = [];

  Array.from(svg.children).forEach((child, index) => {
    const tag = child.tagName.toLowerCase() as SvgTagName;
    if (!SUPPORTED_TAGS.has(tag)) return;

    const rawId = child.getAttribute('id') || `${tag}-${index + 1}`;
    let id = sanitizeId(rawId, `laag-${index + 1}`);
    while (usedIds.has(id)) {
      id = `${id}-${layers.length + 1}`;
    }
    usedIds.add(id);

    const styleMap = parseStyleDeclarations(child.getAttribute('style'));
    const fill = child.getAttribute('fill') ?? styleMap.fill ?? (tag === 'g' || tag === 'line' ? 'none' : '#0069B4');
    const stroke = child.getAttribute('stroke') ?? styleMap.stroke ?? 'none';
    const strokeWidthRaw = child.getAttribute('stroke-width') ?? styleMap['stroke-width'] ?? '0';
    const opacityRaw = child.getAttribute('opacity') ?? styleMap.opacity ?? '1';
    const dataName = child.getAttribute('data-name') ?? child.getAttribute('id') ?? '';

    const attrs: Record<string, string> = {};
    for (const attr of Array.from(child.attributes)) {
      const lower = attr.name.toLowerCase();
      if (!STYLE_ATTR_EXCLUDE.has(lower)) {
        attrs[attr.name] = attr.value;
      }
    }

    const hint = presetHints?.[id] ?? presetHints?.[rawId];
    const animation: LayerAnimation = {
      ...createDefaultAnimation((hint?.preset as AnimationPresetId) || 'none'),
      ...hint,
    };

    const layer: SvgLayer = {
      id,
      name: friendlyLayerName(dataName || rawId, index),
      tag,
      attrs,
      fill,
      stroke,
      strokeWidth: Number.parseFloat(strokeWidthRaw) || 0,
      opacity: Number.isFinite(Number.parseFloat(opacityRaw)) ? Number.parseFloat(opacityRaw) : 1,
      transform: parseTransformString(child.getAttribute('transform')),
      visible: styleMap.display !== 'none',
      locked: false,
      animation,
    };

    if (tag === 'text') {
      layer.textContent = child.textContent ?? '';
    } else if (tag === 'g') {
      layer.innerSvg = Array.from(child.childNodes)
        .map((n) => (n.nodeType === 1 ? serializer.serializeToString(n) : n.textContent ?? ''))
        .join('')
        .trim();
    }

    layers.push(layer);
  });

  return { viewBox, defsSvg, layers };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str: string): string {
  return escapeXml(str);
}

export function buildLayerKeyframeName(scopePrefix: string, layerId: string): string {
  return `${scopePrefix}_kf_${sanitizeId(layerId, 'layer')}`;
}

export function buildAnimationCss(layers: SvgLayer[], scopePrefix = 'lt'): string {
  const rules: string[] = [];

  for (const layer of layers) {
    const anim = layer.animation;
    if (!anim || anim.preset === 'none') continue;

    const kfName = buildLayerKeyframeName(scopePrefix, layer.id);
    const className = `${scopePrefix}-anim-${sanitizeId(layer.id, 'layer')}`;
    let kfBody = ANIMATION_PRESETS[anim.preset]?.keyframesBody ?? '';

    if (anim.preset === 'custom') {
      const from = anim.customFrom ?? { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 };
      const to = anim.customTo ?? { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 };
      kfBody =
        `0%{opacity:${from.opacity};transform:translate(${from.x}px,${from.y}px) rotate(${from.rotation}deg) scale(${from.scale})} ` +
        `100%{opacity:${to.opacity};transform:translate(${to.x}px,${to.y}px) rotate(${to.rotation}deg) scale(${to.scale})}`;
    }

    if (!kfBody) continue;

    rules.push(`@keyframes ${kfName}{${kfBody}}`);
    const iter = anim.iterations === 'infinite' ? 'infinite' : String(anim.iterations);
    rules.push(
      `.${className}{transform-box:fill-box;transform-origin:center;animation:${kfName} ${anim.duration}s ${anim.easing} ${anim.delay}s ${iter} ${anim.direction} ${anim.fillMode};}`,
    );
  }

  return rules.join('\n');
}

export interface SerializeSvgOptions {
  scopePrefix?: string;
  includeStyle?: boolean;
  includeXmlns?: boolean;
  scrubTime?: number | null;
  playing?: boolean;
  includeHidden?: boolean;
}

/**
 * Serialiseert SvgSceneData naar een schone, zelfstandig werkende SVG.
 * Elke laag krijgt een buitenste <g> voor vaste canvas-transform en een binnenste <g> voor CSS-animatie,
 * zodat handmatig positioneren en keyframes nooit met elkaar botsen.
 */
export function serializeSceneToSvg(scene: SvgSceneData, opts: SerializeSvgOptions = {}): string {
  const scopePrefix = opts.scopePrefix ?? 'lt';
  const includeStyle = opts.includeStyle ?? true;
  const includeXmlns = opts.includeXmlns ?? true;
  const playing = opts.playing ?? true;
  const scrubTime = opts.scrubTime ?? null;

  const css = includeStyle ? buildAnimationCss(scene.layers, scopePrefix) : '';
  const defsBlock = scene.defsSvg?.trim() ? `<defs>\n${scene.defsSvg.trim()}\n</defs>` : '';
  const styleBlock = css ? `<style>\n${css}\n</style>` : '';

  const layerBlocks = scene.layers
    .filter((l) => opts.includeHidden || l.visible)
    .map((layer) => {
      const transformStr = formatTransformString(layer.transform);
      const outerAttrs = [
        `data-layer-id="${escapeAttr(layer.id)}"`,
        `data-name="${escapeAttr(layer.name)}"`,
        layer.visible ? '' : 'style="display:none"',
        transformStr ? `transform="${escapeAttr(transformStr)}"` : '',
      ]
        .filter(Boolean)
        .join(' ');

      const hasAnim = layer.animation.preset !== 'none';
      const animClass = hasAnim ? `${scopePrefix}-anim-${sanitizeId(layer.id, 'layer')}` : '';

      let animInlineStyle = '';
      if (hasAnim) {
        if (scrubTime !== null) {
          const effectiveDelay = layer.animation.delay - scrubTime;
          animInlineStyle = `animation-delay:${round2(effectiveDelay)}s;animation-play-state:paused;`;
        } else if (!playing) {
          animInlineStyle = 'animation-play-state:paused;';
        }
      }

      const shapeAttrs: string[] = [`id="${escapeAttr(layer.id)}"`];
      if (layer.fill && !(layer.tag === 'g' && layer.fill === 'none')) {
        shapeAttrs.push(`fill="${escapeAttr(layer.fill)}"`);
      } else if (layer.tag !== 'g') {
        shapeAttrs.push('fill="none"');
      }
      if (layer.stroke && layer.stroke !== 'none') {
        shapeAttrs.push(`stroke="${escapeAttr(layer.stroke)}"`);
      }
      if (layer.strokeWidth > 0) {
        shapeAttrs.push(`stroke-width="${layer.strokeWidth}"`);
      }
      if (layer.opacity < 1) {
        shapeAttrs.push(`opacity="${round2(layer.opacity)}"`);
      }

      for (const [key, val] of Object.entries(layer.attrs)) {
        if (val !== undefined && val !== '') {
          shapeAttrs.push(`${key}="${escapeAttr(val)}"`);
        }
      }

      let elementMarkup = '';
      if (layer.tag === 'text') {
        elementMarkup = `<text ${shapeAttrs.join(' ')}>${escapeXml(layer.textContent ?? '')}</text>`;
      } else if (layer.tag === 'g') {
        elementMarkup = `<g ${shapeAttrs.join(' ')}>${layer.innerSvg ?? ''}</g>`;
      } else {
        elementMarkup = `<${layer.tag} ${shapeAttrs.join(' ')} />`;
      }

      const innerOpen = hasAnim
        ? `<g class="${escapeAttr(animClass)}"${animInlineStyle ? ` style="${animInlineStyle}"` : ''}>`
        : '<g>';

      return `  <g ${outerAttrs}>\n    ${innerOpen}${elementMarkup}</g>\n  </g>`;
    })
    .join('\n');

  const xmlnsAttr = includeXmlns ? ' xmlns="http://www.w3.org/2000/svg"' : '';
  return `<svg${xmlnsAttr} viewBox="${escapeAttr(scene.viewBox || '0 0 1000 420')}" preserveAspectRatio="xMidYMid meet">\n${defsBlock}\n${styleBlock}\n${layerBlocks}\n</svg>`;
}

export function getLayerApproxBBox(layer: SvgLayer): { x: number; y: number; width: number; height: number } {
  const a = layer.attrs;
  const num = (k: string, fb: number) => {
    const v = Number.parseFloat(a[k] ?? '');
    return Number.isFinite(v) ? v : fb;
  };

  if (layer.tag === 'rect') {
    return { x: num('x', 420), y: num('y', 150), width: num('width', 140), height: num('height', 100) };
  }
  if (layer.tag === 'circle') {
    const cx = num('cx', 500);
    const cy = num('cy', 210);
    const r = num('r', 50);
    return { x: cx - r, y: cy - r, width: r * 2, height: r * 2 };
  }
  if (layer.tag === 'ellipse') {
    const cx = num('cx', 500);
    const cy = num('cy', 210);
    const rx = num('rx', 80);
    const ry = num('ry', 40);
    return { x: cx - rx, y: cy - ry, width: rx * 2, height: ry * 2 };
  }
  if (layer.tag === 'line') {
    const x1 = num('x1', 400);
    const y1 = num('y1', 210);
    const x2 = num('x2', 600);
    const y2 = num('y2', 210);
    return {
      x: Math.min(x1, x2),
      y: Math.min(y1, y2) - 8,
      width: Math.max(20, Math.abs(x2 - x1)),
      height: Math.max(16, Math.abs(y2 - y1) + 16),
    };
  }
  if (layer.tag === 'text') {
    const x = num('x', 500);
    const y = num('y', 210);
    const fs = num('font-size', 36);
    const w = Math.max(80, (layer.textContent?.length ?? 5) * fs * 0.58);
    return { x: x - w / 2, y: y - fs, width: w, height: fs * 1.25 };
  }
  return { x: 350, y: 120, width: 300, height: 180 };
}

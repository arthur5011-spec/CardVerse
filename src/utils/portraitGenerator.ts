import { Character, Gender, PortraitStyle } from '../types';

const PORTRAIT_SIZE = 400;
const PIXEL_GRID_SIZE = 48;

// Cache em memória para geração instantânea (0ms)
const portraitCache = new Map<string, string>();

export function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRng(seed: number) {
  let state = seed || 1;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Palette {
  bgTop: string;
  bgBottom: string;
  neon: string;
  neonSoft: string;
  accent: string;
  outfitMain: string;
  outfitTrim: string;
}

function pickPalette(character: Character, rand: () => number): Palette {
  const text = `${character.role} ${character.guild || ''} ${character.traits
    .map((t) => t.label)
    .join(' ')}`.toLowerCase();

  if (/fogo|solar|chama|luz|paladin|ouro|sol/.test(text)) {
    return {
      bgTop: '#1f1008',
      bgBottom: '#09090d',
      neon: '#f59e0b',
      neonSoft: 'rgba(245, 158, 11, 0.35)',
      accent: '#fde047',
      outfitMain: '#271710',
      outfitTrim: '#fbbf24',
    };
  }
  if (/alquim|cura|natureza|maré|verde|bio|elixir/.test(text)) {
    return {
      bgTop: '#06201a',
      bgBottom: '#09090d',
      neon: '#10b981',
      neonSoft: 'rgba(16, 185, 129, 0.35)',
      accent: '#5eead4',
      outfitMain: '#0f2622',
      outfitTrim: '#34d399',
    };
  }
  if (/caçador|astral|cyber|hack|plasma|gelo|estrela|vanguard/.test(text)) {
    return {
      bgTop: '#08182b',
      bgBottom: '#09090d',
      neon: '#38bdf8',
      neonSoft: 'rgba(56, 189, 248, 0.35)',
      accent: '#a5f3fc',
      outfitMain: '#111c2d',
      outfitTrim: '#38bdf8',
    };
  }
  if (/sangue|guerreir|fúria|demôn|crimson|fenda/.test(text)) {
    return {
      bgTop: '#260812',
      bgBottom: '#09090d',
      neon: '#f43f5e',
      neonSoft: 'rgba(244, 63, 94, 0.35)',
      accent: '#fda4af',
      outfitMain: '#231018',
      outfitTrim: '#fb7185',
    };
  }

  const fallbacks: Palette[] = [
    {
      bgTop: '#1a0b2e',
      bgBottom: '#09090d',
      neon: '#a855f7',
      neonSoft: 'rgba(168, 85, 247, 0.38)',
      accent: '#e879f9',
      outfitMain: '#181426',
      outfitTrim: '#c084fc',
    },
    {
      bgTop: '#0b182e',
      bgBottom: '#09090d',
      neon: '#6366f1',
      neonSoft: 'rgba(99, 102, 241, 0.38)',
      accent: '#7dd3fc',
      outfitMain: '#141729',
      outfitTrim: '#818cf8',
    },
  ];
  return fallbacks[Math.floor(rand() * fallbacks.length)];
}

const SKIN_TONES = [
  { base: '#f5d7c4', shadow: '#d6a98e' },
  { base: '#eac0a2', shadow: '#c5906e' },
  { base: '#d49a73', shadow: '#aa6f4b' },
  { base: '#a56b4c', shadow: '#7d4b31' },
  { base: '#e2d8e8', shadow: '#b3a3c2' }, // astral pale
];

const HAIR_COLORS = [
  { main: '#161622', hi: '#3a3a58' },
  { main: '#e2e8f0', hi: '#ffffff' },
  { main: '#3b1c54', hi: '#9333ea' },
  { main: '#0f2d4a', hi: '#38bdf8' },
  { main: '#4a1525', hi: '#f43f5e' },
  { main: '#18362e', hi: '#34d399' },
  { main: '#422918', hi: '#d97706' },
];

function drawAnimePortrait(
  canvas: HTMLCanvasElement,
  character: Character,
  seedValue: string | number
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = PORTRAIT_SIZE;
  const h = PORTRAIT_SIZE;
  canvas.width = w;
  canvas.height = h;

  const traitKey = (character.traits || []).map((t) => t.label).join(',');
  const numericSeed = hashString(`${seedValue}|${character.gender || 'other'}|${character.role}|${traitKey}`);
  const rand = createRng(numericSeed);

  const palette = pickPalette(character, rand);
  const gender: Gender = character.gender || 'other';
  const skin = SKIN_TONES[Math.floor(rand() * SKIN_TONES.length)];
  const hair = HAIR_COLORS[Math.floor(rand() * HAIR_COLORS.length)];
  const eyeColors = ['#c084fc', '#38bdf8', '#34d399', '#fb7185', '#fbbf24'];
  const eyeColor = eyeColors[Math.floor(rand() * eyeColors.length)];

  // 1. Fundo atmosférico com degradê neon
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, palette.bgTop);
  bgGrad.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Halo dramático atrás da cabeça
  const radial = ctx.createRadialGradient(w / 2, h * 0.42, 15, w / 2, h * 0.42, 195);
  radial.addColorStop(0, palette.neonSoft);
  radial.addColorStop(0.55, 'rgba(88, 28, 135, 0.14)');
  radial.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, w, h);

  // Círculo mágico / anel cyber atrás do personagem
  ctx.save();
  ctx.strokeStyle = palette.neon;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.42, 128, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.42, 144, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Partículas de energia no fundo
  for (let i = 0; i < 24; i++) {
    const px = rand() * w;
    const py = rand() * h;
    const pr = 1 + rand() * 2.8;
    ctx.save();
    ctx.fillStyle = i % 2 === 0 ? palette.accent : palette.neon;
    ctx.globalAlpha = 0.25 + rand() * 0.55;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Camada de cabelo traseiro (especialmente longo para feminino / neutro)
  const hairVariant = Math.floor(rand() * 4);
  ctx.fillStyle = hair.main;
  if (gender === 'female' || (gender === 'other' && hairVariant % 2 === 0)) {
    ctx.beginPath();
    ctx.moveTo(w * 0.27, h * 0.36);
    ctx.quadraticCurveTo(w * 0.22, h * 0.68, w * 0.26, h * 0.92);
    ctx.lineTo(w * 0.74, h * 0.92);
    ctx.quadraticCurveTo(w * 0.78, h * 0.68, w * 0.73, h * 0.36);
    ctx.closePath();
    ctx.fill();
  }

  // 3. Ombros, roupas / armadura / capuz
  const shoulderW = gender === 'male' ? 128 : gender === 'female' ? 104 : 114;
  const outfitStyle = Math.floor(rand() * 3); // 0: gola alta, 1: armadura/ombreira, 2: capuz/manto

  // Pescoço
  const neckW = gender === 'male' ? 28 : 22;
  ctx.fillStyle = skin.shadow;
  ctx.fillRect(w / 2 - neckW / 2, h * 0.57, neckW, 48);

  // Torso
  ctx.fillStyle = palette.outfitMain;
  ctx.beginPath();
  ctx.moveTo(w / 2 - shoulderW, h);
  ctx.quadraticCurveTo(w / 2 - shoulderW * 0.9, h * 0.69, w / 2 - 30, h * 0.66);
  ctx.lineTo(w / 2 + 30, h * 0.66);
  ctx.quadraticCurveTo(w / 2 + shoulderW * 0.9, h * 0.69, w / 2 + shoulderW, h);
  ctx.closePath();
  ctx.fill();

  // Detalhes da roupa conforme variante
  ctx.strokeStyle = palette.outfitTrim;
  ctx.lineWidth = 3;
  if (outfitStyle === 0) {
    // Gola alta cyber/mago
    ctx.fillStyle = '#12121a';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 42, h * 0.64);
    ctx.lineTo(w / 2 - 54, h * 0.78);
    ctx.lineTo(w / 2, h * 0.85);
    ctx.lineTo(w / 2 + 54, h * 0.78);
    ctx.lineTo(w / 2 + 42, h * 0.64);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (outfitStyle === 1) {
    // Ombreiras de armadura
    ctx.fillStyle = '#1e1e2b';
    ctx.beginPath();
    ctx.ellipse(w / 2 - shoulderW * 0.68, h * 0.75, 36, 22, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(w / 2 + shoulderW * 0.68, h * 0.75, 36, 22, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Cachecol / manto cruzado
    ctx.fillStyle = '#1a1625';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 55, h * 0.66);
    ctx.quadraticCurveTo(w / 2, h * 0.76, w / 2 + 55, h * 0.66);
    ctx.lineTo(w / 2 + 65, h * 0.84);
    ctx.quadraticCurveTo(w / 2, h * 0.92, w / 2 - 65, h * 0.84);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Núcleo brilhante no peito
  ctx.save();
  ctx.shadowColor = palette.neon;
  ctx.shadowBlur = 14;
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.83, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Rosto (proporções Anime/RPG)
  const jawWidth = gender === 'male' ? 60 : gender === 'female' ? 54 : 57;
  ctx.fillStyle = skin.base;
  ctx.beginPath();
  ctx.moveTo(w / 2 - jawWidth, h * 0.37);
  ctx.quadraticCurveTo(w / 2 - jawWidth, h * 0.54, w / 2 - 14, h * 0.61);
  ctx.quadraticCurveTo(w / 2, h * 0.635, w / 2 + 14, h * 0.61);
  ctx.quadraticCurveTo(w / 2 + jawWidth, h * 0.54, w / 2 + jawWidth, h * 0.37);
  ctx.quadraticCurveTo(w / 2 + jawWidth, h * 0.22, w / 2, h * 0.22);
  ctx.quadraticCurveTo(w / 2 - jawWidth, h * 0.22, w / 2 - jawWidth, h * 0.37);
  ctx.closePath();
  ctx.fill();

  // Sombra suave no queixo/lateral
  ctx.fillStyle = skin.shadow;
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.59, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // 5. Olhos brilhantes
  const eyeY = h * 0.435;
  const eyeOffsetX = 24;
  const eyeH = gender === 'female' ? 11 : 9;

  for (const dir of [-1, 1]) {
    const ex = w / 2 + dir * eyeOffsetX;

    // Esclera / contorno
    ctx.fillStyle = '#0f0f16';
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, 14, eyeH + 2, dir * -0.08, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(ex, eyeY + 1, 12, eyeH, dir * -0.08, 0, Math.PI * 2);
    ctx.fill();

    // Íris neon brilhante
    ctx.save();
    ctx.shadowColor = eyeColor;
    ctx.shadowBlur = 10;
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.arc(ex, eyeY + 1, eyeH - 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Pupila e brilho
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(ex, eyeY + 1, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 2.5, eyeY - 2, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Sobrancelha
    ctx.strokeStyle = hair.main;
    ctx.lineWidth = gender === 'male' ? 3.5 : 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - 12 * dir, eyeY - 14);
    ctx.lineTo(ex + 11 * dir, eyeY - 11);
    ctx.stroke();
  }

  // Nariz sutil e boca
  ctx.strokeStyle = skin.shadow;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 2, h * 0.49);
  ctx.lineTo(w / 2 - 2, h * 0.52);
  ctx.stroke();

  ctx.strokeStyle = '#7c4d4d';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 10, h * 0.56);
  ctx.quadraticCurveTo(w / 2, h * 0.575, w / 2 + 10, h * 0.56);
  ctx.stroke();

  // 6. Acessórios / cicatriz / runa determinísticos
  const accType = Math.floor(rand() * 4);
  if (accType === 0) {
    // Cicatriz diagonal
    ctx.strokeStyle = '#9f4a54';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w / 2 + 16, eyeY - 12);
    ctx.lineTo(w / 2 + 30, eyeY + 16);
    ctx.stroke();
  } else if (accType === 1) {
    // Runa brilhante na testa
    ctx.save();
    ctx.shadowColor = palette.neon;
    ctx.shadowBlur = 10;
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w / 2, h * 0.31);
    ctx.lineTo(w / 2 + 6, h * 0.34);
    ctx.lineTo(w / 2, h * 0.37);
    ctx.lineTo(w / 2 - 6, h * 0.34);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  } else if (accType === 2) {
    // Visor cyber translúcido sobre um olho
    ctx.save();
    ctx.fillStyle = palette.neonSoft;
    ctx.strokeStyle = palette.neon;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(w / 2 + 6, eyeY - 10, 38, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 7. Cabelo frontal (franja e topo)
  ctx.fillStyle = hair.main;
  ctx.beginPath();
  ctx.moveTo(w / 2 - jawWidth - 8, h * 0.38);
  ctx.quadraticCurveTo(w / 2 - jawWidth - 10, h * 0.16, w / 2, h * 0.15);
  ctx.quadraticCurveTo(w / 2 + jawWidth + 10, h * 0.16, w / 2 + jawWidth + 8, h * 0.38);

  // Franja em pontas estilizadas
  const spikes = 5 + (hairVariant % 3);
  for (let i = spikes; i >= 0; i--) {
    const t = i / spikes;
    const sx = w / 2 - jawWidth - 4 + t * (jawWidth * 2 + 8);
    const tipY = h * (0.31 + (i % 2 === 0 ? 0.08 : 0.03) + rand() * 0.03);
    ctx.lineTo(sx, tipY);
  }
  ctx.closePath();
  ctx.fill();

  // Brilho no cabelo
  ctx.strokeStyle = hair.hi;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.27, 46, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 8. Vinheta sutil de carta colecionável
  const vignette = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.72);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
}

/**
 * Converte qualquer canvas de alta resolução em uma grade real de 48x48 pixels
 * ampliada sem suavização (Pixel Art autêntica).
 */
export function pixelateCanvas(sourceCanvas: HTMLCanvasElement): HTMLCanvasElement {
  const tiny = document.createElement('canvas');
  tiny.width = PIXEL_GRID_SIZE;
  tiny.height = PIXEL_GRID_SIZE;
  const tinyCtx = tiny.getContext('2d');
  if (tinyCtx) {
    tinyCtx.imageSmoothingEnabled = true;
    tinyCtx.drawImage(sourceCanvas, 0, 0, PIXEL_GRID_SIZE, PIXEL_GRID_SIZE);
  }

  const out = document.createElement('canvas');
  out.width = PORTRAIT_SIZE;
  out.height = PORTRAIT_SIZE;
  const outCtx = out.getContext('2d');
  if (outCtx) {
    outCtx.imageSmoothingEnabled = false;
    outCtx.drawImage(tiny, 0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
  }

  return out;
}

/**
 * Pixeliza uma imagem carregada (upload local ou URL com CORS) para grade 48x48.
 */
export function pixelateImageElementToDataUrl(img: HTMLImageElement): string | null {
  try {
    const size = Math.min(img.naturalWidth || PORTRAIT_SIZE, img.naturalHeight || PORTRAIT_SIZE);
    const sx = ((img.naturalWidth || PORTRAIT_SIZE) - size) / 2;
    const sy = ((img.naturalHeight || PORTRAIT_SIZE) - size) / 2;

    const tiny = document.createElement('canvas');
    tiny.width = PIXEL_GRID_SIZE;
    tiny.height = PIXEL_GRID_SIZE;
    const tinyCtx = tiny.getContext('2d');
    if (!tinyCtx) return null;
    tinyCtx.drawImage(img, sx, sy, size, size, 0, 0, PIXEL_GRID_SIZE, PIXEL_GRID_SIZE);

    const out = document.createElement('canvas');
    out.width = PORTRAIT_SIZE;
    out.height = PORTRAIT_SIZE;
    const outCtx = out.getContext('2d');
    if (!outCtx) return null;
    outCtx.imageSmoothingEnabled = false;
    outCtx.drawImage(tiny, 0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);

    return out.toDataURL('image/png');
  } catch {
    return null;
  }
}

/**
 * Gera instantaneamente (0ms) o retrato do personagem em Canvas e retorna um dataURL.
 * Mantém cache em memória e seeds independentes para Ilustração vs. Pixel Art.
 */
export function generateCharacterPortraitDataUrl(
  character: Character,
  style: PortraitStyle = 'adventurer'
): string {
  const activeSeed =
    style === 'pixel-art'
      ? character.pixelSeed || `${character.id}-px`
      : character.realisticSeed || `${character.id}-real`;

  const traitKey = (character.traits || [])
    .slice(0, 3)
    .map((t) => t.label)
    .join('|');

  const cacheKey = `${style}::${activeSeed}::${character.gender || 'other'}::${character.role}::${character.guild || ''}::${traitKey}`;

  const cached = portraitCache.get(cacheKey);
  if (cached) return cached;

  const baseCanvas = document.createElement('canvas');
  drawAnimePortrait(baseCanvas, character, activeSeed);

  const finalCanvas =
    style === 'pixel-art' ? pixelateCanvas(baseCanvas) : baseCanvas;

  const dataUrl = finalCanvas.toDataURL('image/png');
  portraitCache.set(cacheKey, dataUrl);
  return dataUrl;
}

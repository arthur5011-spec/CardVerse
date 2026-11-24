import { Character, Gender, PortraitStyle, Trait } from '../types';

export function hashStringToSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % 1000000;
}

export function buildCharacterPromptEnglish(
  name: string,
  role: string,
  gender: Gender = 'other',
  traits: Trait[] = []
): string {
  const genderTerm =
    gender === 'female' ? 'female' : gender === 'male' ? 'male' : 'mystic androgynous cyber';

  const lowerRole = role.toLowerCase();
  let roleTerm = lowerRole;
  if (lowerRole.includes('mago') || lowerRole.includes('maga') || lowerRole.includes('feiticeir')) {
    roleTerm = 'shadow arcane mage sorcerer';
  } else if (lowerRole.includes('caçador') || lowerRole.includes('caçadora')) {
    roleTerm = 'astral ranger archer hunter';
  } else if (lowerRole.includes('alquimist')) {
    roleTerm = 'ancient celestial alchemist';
  } else if (lowerRole.includes('infiltr') || lowerRole.includes('espi') || lowerRole.includes('ghost')) {
    roleTerm = 'cyberpunk stealth infiltrator assassin';
  } else if (lowerRole.includes('paladin') || lowerRole.includes('cavaleir')) {
    roleTerm = 'heavy armored titanium paladin guardian';
  } else if (lowerRole.includes('guerreir')) {
    roleTerm = 'elite neon warrior champion';
  } else if (lowerRole.includes('brux')) {
    roleTerm = 'dark occult storm warlock';
  } else if (lowerRole.includes('biohack')) {
    roleTerm = 'renegade biohacker scientist';
  }

  const visualTraits: string[] = [];
  for (const t of traits.slice(0, 3)) {
    const l = t.label.toLowerCase();
    if (l.includes('magia') || l.includes('arcano')) visualTraits.push('glowing purple arcane magic aura');
    else if (l.includes('estratég') || l.includes('mente')) visualTraits.push('intense glowing eyes, sharp focus');
    else if (l.includes('arco') || l.includes('flecha')) visualTraits.push('ethereal glowing energy bow');
    else if (l.includes('lâmina') || l.includes('espada')) visualTraits.push('wielding plasma katana blade');
    else if (l.includes('escudo') || l.includes('barreira')) visualTraits.push('titanium energy barrier');
    else if (l.includes('hack') || l.includes('neural') || l.includes('cyber')) visualTraits.push('cybernetic neural head implants');
    else if (l.includes('alquimia') || l.includes('elixir') || l.includes('transmuta')) visualTraits.push('floating glowing alchemical vials');
    else if (l.includes('sombra') || l.includes('camuflagem')) visualTraits.push('shadow smoke cloak');
    else if (l.includes('fogo') || l.includes('chama')) visualTraits.push('burning solar flame sparks');
    else if (l.includes('gelo') || l.includes('frio')) visualTraits.push('frost crystal aura');
    else if (l.includes('cura') || l.includes('vida')) visualTraits.push('emerald celestial restoration glow');
    else visualTraits.push(l);
  }

  const traitsString = visualTraits.length > 0 ? visualTraits.join(', ') : 'glowing energy aura';

  return `dark fantasy RPG character portrait, ${genderTerm} ${roleTerm}, ${traitsString}, detailed digital painting, dramatic neon lighting, dark moody background, high resolution game card art, masterpiece`;
}

/**
 * Returns the exact image URL corresponding to the current style (Pixel Art vs Realistic).
 * Uses realisticSeed when in adventurer mode, and pixelSeed when in pixel-art mode.
 */
export function getCharacterArtworkUrl(
  character: Character,
  style: PortraitStyle = 'adventurer'
): string {
  // Manual override if user set a custom URL in drawer
  if (character.customAvatarUrl && character.customAvatarUrl.trim().length > 0) {
    return character.customAvatarUrl.trim();
  }

  // 1. Pixel Art Mode (True Pixel Grid)
  if (style === 'pixel-art') {
    if (character.pixelImageUrl && character.pixelImageUrl.trim().length > 0) {
      return character.pixelImageUrl.trim();
    }

    const pixelSeed = encodeURIComponent(String(character.pixelSeed || `${character.id}-px`));
    const params = new URLSearchParams();
    params.set('seed', pixelSeed);
    params.set('backgroundColor', '18181b');

    if (character.gender === 'female') {
      params.set('beardProbability', '0');
      params.set(
        'hair',
        'long01,long02,long03,long04,long05,long06,long07,long08,long09,long10,long11,long12,long13,long14,long15,long16,long17,long18,long19,long20,long21'
      );
    } else if (character.gender === 'male') {
      params.set(
        'hair',
        'short01,short02,short03,short04,short05,short06,short07,short08,short09,short10,short11,short12,short13,short14,short15,short16,short17,short18,short19,short20,short21,short22,short23,short24'
      );
    }

    return `https://api.dicebear.com/9.x/pixel-art/svg?${params.toString()}`;
  }

  // 2. Realistic / RPG Illustration Mode
  if (character.realisticImageUrl && character.realisticImageUrl.trim().length > 0) {
    return character.realisticImageUrl.trim();
  }

  const seed = encodeURIComponent(String(character.realisticSeed || `${character.id}-real`));
  const prompt = buildCharacterPromptEnglish(
    character.name,
    character.role,
    character.gender || 'other',
    character.traits || []
  );

  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=400&height=400&nologo=true&seed=${seed}`;
}

/**
 * Robust fallback if external image generation is delayed or blocked
 */
export function getCharacterFallbackArtwork(
  character: Character,
  style: PortraitStyle = 'adventurer'
): string {
  const seed = encodeURIComponent(String(style === 'pixel-art' ? character.pixelSeed : character.realisticSeed));

  if (style === 'pixel-art') {
    return `https://api.dicebear.com/9.x/pixel-art/svg?seed=${seed}&backgroundColor=18181b`;
  }

  const params = new URLSearchParams();
  params.set('seed', seed);
  params.set('backgroundType', 'gradientLinear');
  params.set('backgroundRotation', '135');
  params.set(
    'backgroundColor',
    character.gender === 'female' ? '09090b,3b0764' : '09090b,1e1b4b'
  );

  return `https://api.dicebear.com/9.x/adventurer/svg?${params.toString()}`;
}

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
  traits: Trait[] = [],
  style: PortraitStyle = 'adventurer'
): string {
  // Gender representation in English
  const genderTerm =
    gender === 'female' ? 'female' : gender === 'male' ? 'male' : 'mystic androgynous cyber';

  // Role translation & enrichment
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

  // Trait translation & visual elements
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

  if (style === 'pixel-art') {
    return `16-bit retro pixel art character portrait sprite, ${genderTerm} ${roleTerm}, ${traitsString}, dark background, sharp pixel contours, vibrant colors, classic 90s RPG video game sprite art`;
  }

  return `dark fantasy RPG character portrait, ${genderTerm} ${roleTerm}, ${traitsString}, detailed digital painting, dramatic neon lighting, dark moody background, high resolution game card art, masterpiece`;
}

export function getCharacterArtworkUrl(
  character: Character,
  style: PortraitStyle = 'adventurer'
): string {
  // If character has customAvatarUrl AND it's not a generic placeholder, AND style is adventurer:
  // But if style is 'pixel-art' or if user clicked reroll, we generate the proper styled artwork!
  if (style === 'adventurer' && character.customAvatarUrl && !character.imageSeed) {
    return character.customAvatarUrl.trim();
  }

  const seed =
    character.imageSeed !== undefined
      ? character.imageSeed
      : hashStringToSeed(`${character.id}-${character.name}-${character.gender || ''}-${style}`);

  const prompt = buildCharacterPromptEnglish(
    character.name,
    character.role,
    character.gender || 'other',
    character.traits || [],
    style
  );

  const encodedPrompt = encodeURIComponent(prompt);
  const versionParam = character.artVersion ? `&v=${character.artVersion}` : '';
  return `https://image.pollinations.ai/prompt/${encodedPrompt}?width=400&height=400&nologo=true&seed=${seed}${versionParam}`;
}

export function getCharacterFallbackAvatar(
  name: string,
  style: PortraitStyle,
  gender: Gender = 'other'
): string {
  const cleanSeed = encodeURIComponent(name.trim() || 'Hero');
  const params = new URLSearchParams();
  params.set('seed', cleanSeed);
  params.set('backgroundType', 'gradientLinear');
  params.set('backgroundRotation', '135');

  if (style === 'pixel-art') {
    params.set('backgroundColor', gender === 'female' ? '1e1b4b' : '18181b');
    return `https://api.dicebear.com/9.x/pixel-art/svg?${params.toString()}`;
  }

  params.set('backgroundColor', gender === 'female' ? '09090b,3b0764' : '09090b,1e1b4b');
  return `https://api.dicebear.com/9.x/adventurer/svg?${params.toString()}`;
}

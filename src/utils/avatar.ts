import { Character, PortraitStyle } from '../types';
import { generateCharacterPortraitDataUrl } from './portraitGenerator';

export function hashStringToSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % 1000000;
}

/**
 * Retorna a URL da arte do personagem (customizada se informada, ou gerada localmente em 0ms).
 */
export function getCharacterArtworkUrl(
  character: Character,
  style: PortraitStyle = 'adventurer'
): string {
  if (character.customAvatarUrl && character.customAvatarUrl.trim().length > 0) {
    return character.customAvatarUrl.trim();
  }
  if (style === 'pixel-art' && character.pixelImageUrl?.trim()) {
    return character.pixelImageUrl.trim();
  }
  if (style === 'adventurer' && character.realisticImageUrl?.trim()) {
    return character.realisticImageUrl.trim();
  }
  return generateCharacterPortraitDataUrl(character, style);
}

/**
 * Fallback local em Canvas caso qualquer URL externa falhe.
 */
export function getCharacterFallbackArtwork(
  character: Character,
  style: PortraitStyle = 'adventurer'
): string {
  return generateCharacterPortraitDataUrl(character, style);
}

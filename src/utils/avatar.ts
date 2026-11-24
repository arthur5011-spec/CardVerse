import { PortraitStyle } from '../types';

export function getCharacterAvatarUrl(name: string, style: PortraitStyle, customUrl?: string): string {
  if (customUrl && customUrl.trim().length > 0) {
    return customUrl;
  }
  const cleanSeed = encodeURIComponent(name.trim() || 'Hero');
  if (style === 'pixel-art') {
    return `https://api.dicebear.com/9.x/pixel-art/svg?seed=${cleanSeed}`;
  }
  // adventurer style for RPG illustration
  return `https://api.dicebear.com/9.x/adventurer/svg?seed=${cleanSeed}`;
}

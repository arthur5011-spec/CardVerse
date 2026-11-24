import { Gender, PortraitStyle } from '../types';

export function getCharacterAvatarUrl(
  name: string,
  style: PortraitStyle,
  customUrl?: string,
  gender: Gender = 'other'
): string {
  if (customUrl && customUrl.trim().length > 0) {
    return customUrl.trim();
  }

  const cleanSeed = encodeURIComponent(name.trim() || 'Hero');

  if (style === 'pixel-art') {
    const params = new URLSearchParams();
    params.set('seed', cleanSeed);

    if (gender === 'female') {
      params.set(
        'hair',
        'long01,long02,long03,long04,long05,long06,long07,long08,long09,long10,long11,long12,long13,long14,long15,long16,long17,long18,long19,long20,long21'
      );
      params.set('beardProbability', '0');
      params.set('backgroundColor', '1e1b4b');
    } else if (gender === 'male') {
      params.set(
        'hair',
        'short01,short02,short03,short04,short05,short06,short07,short08,short09,short10,short11,short12,short13,short14,short15,short16,short17,short18,short19,short20,short21,short22,short23,short24'
      );
      params.set('backgroundColor', '18181b');
    } else {
      params.set('backgroundColor', '18181b');
    }

    return `https://api.dicebear.com/9.x/pixel-art/svg?${params.toString()}`;
  }

  // RPG / Anime Illustration using DiceBear v9 adventurer with tailored parameters
  const params = new URLSearchParams();
  params.set('seed', cleanSeed);
  params.set('backgroundType', 'gradientLinear');
  params.set('backgroundRotation', '135');
  params.set('hairProbability', '100');

  if (gender === 'female') {
    params.set(
      'hair',
      'long01,long02,long03,long04,long05,long06,long07,long08,long09,long10,long11,long12,long13,long14,long15,long16,long17,long18,long19,long20,long21,long22,long23,long24,long25,long26'
    );
    params.set('backgroundColor', '09090b,3b0764');
    params.set('earringsProbability', '65');
    params.set('featuresProbability', '25');
  } else if (gender === 'male') {
    params.set(
      'hair',
      'short01,short02,short03,short04,short05,short06,short07,short08,short09,short10,short11,short12,short13,short14,short15,short16,short17,short18,short19'
    );
    params.set('backgroundColor', '09090b,1e1b4b');
    params.set('earringsProbability', '15');
    params.set('featuresProbability', '35');
  } else {
    params.set('backgroundColor', '09090b,2e1065');
    params.set('featuresProbability', '25');
  }

  return `https://api.dicebear.com/9.x/adventurer/svg?${params.toString()}`;
}

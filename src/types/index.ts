export type PortraitStyle = 'pixel-art' | 'adventurer';

export type ConnectionType = 'ally' | 'rival' | 'mentor' | 'other';

export type Gender = 'male' | 'female' | 'other';

export interface Trait {
  id: string;
  label: string;
  icon?: string;
}

export interface Character {
  id: string;
  name: string;
  role: string;
  summary: string;
  traits: Trait[];
  gender?: Gender;
  customAvatarUrl?: string;
  imageSeed?: number;
  isProtagonist?: boolean;
  x: number;
  y: number;
  faction?: string;
}

export interface Connection {
  id: string;
  fromId: string;
  toId: string;
  label: string;
  type: ConnectionType;
}

export type ConnectionFilter = 'all' | 'ally' | 'rival' | 'mentor';

export interface UniverseData {
  characters: Character[];
  connections: Connection[];
}

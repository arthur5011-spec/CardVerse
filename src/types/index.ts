export type PortraitStyle = 'pixel-art' | 'adventurer';

export type ConnectionType = 'ally' | 'rival' | 'mentor' | 'same_guild' | 'other';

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
  imageSeed?: number | string;
  artVersion?: number;
  isProtagonist?: boolean;
  x: number;
  y: number;
  guild?: string;
  faction?: string; // backwards compatibility
}

export interface Connection {
  id: string;
  fromId: string;
  toId: string;
  label: string;
  type: ConnectionType;
}

export type ConnectionFilter = 'all' | 'ally' | 'rival' | 'mentor' | 'same_guild';

export interface UniverseData {
  characters: Character[];
  connections: Connection[];
}

export interface RPGMessage {
  id: string;
  sender: 'dm' | 'player' | 'dice';
  text: string;
  diceRoll?: {
    d20: number;
    modifier: number;
    total: number;
    outcome: 'crit' | 'success' | 'partial' | 'fail';
  };
  timestamp: number;
}

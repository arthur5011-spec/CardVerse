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
  guild?: string;
  faction?: string; // backwards compatibility
  isProtagonist?: boolean;
  x: number;
  y: number;

  // Independent style seeds & URLs (Memória separada por estilo)
  realisticSeed: number | string;
  pixelSeed: number | string;
  realisticImageUrl?: string;
  pixelImageUrl?: string;
  customAvatarUrl?: string; // manual override if user enters custom URL in drawer
  artVersion?: number;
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
    testName?: string;
    d20: number;
    modifier: number;
    total: number;
    outcome: 'crit' | 'success' | 'partial' | 'fail' | 'crit_fail';
  };
  hpDelta?: number;
  suggestedActions?: string[];
  timestamp: number;
}

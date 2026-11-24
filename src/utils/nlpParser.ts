import { Character, Connection, ConnectionType, Trait } from '../types';

interface ParseResult {
  character: Character;
  relationships: Array<{
    targetName: string;
    label: string;
    type: ConnectionType;
  }>;
}

const TRAIT_ICON_RULES: Array<{ keywords: string[]; icon: string }> = [
  { keywords: ['magia', 'feitiço', 'arcano', 'raio', 'eletric', 'trovão', 'mana'], icon: '⚡' },
  { keywords: ['fogo', 'chama', 'incêndio', 'calor', 'combustão', 'solar', 'ardente'], icon: '🔥' },
  { keywords: ['gelo', 'frio', 'neve', 'glacial', 'congelar', 'ártico'], icon: '❄️' },
  { keywords: ['espada', 'lâmina', 'adaga', 'cortante', 'katana', 'combate', 'luta'], icon: '🗡️' },
  { keywords: ['escudo', 'armadura', 'defesa', 'resistência', 'tanque', 'titânio', 'bloqueio'], icon: '🛡️' },
  { keywords: ['arco', 'flecha', 'mira', 'precisão', 'sniper', 'tiro'], icon: '🏹' },
  { keywords: ['mente', 'estratégia', 'estratega', 'inteligente', 'cérebro', 'tático', 'cálculo'], icon: '🧠' },
  { keywords: ['alquimia', 'poção', 'elixir', 'veneno', 'química', 'mutação', 'ácido'], icon: '🧪' },
  { keywords: ['hack', 'cibernético', 'neural', 'rede', 'código', 'sistema', 'chip', 'cyber'], icon: '💾' },
  { keywords: ['sombra', 'furtivo', 'invisível', 'fantasma', 'silencioso', 'camuflagem'], icon: '👤' },
  { keywords: ['tempo', 'portal', 'dimensão', 'espaço', 'gravidade', 'astral', 'vácuo'], icon: '🌀' },
  { keywords: ['cura', 'vida', 'regeneração', 'saúde', 'sagrado', 'vital'], icon: '💚' },
  { keywords: ['luz', 'brilho', 'estelar', 'celeste', 'aurora', 'energia'], icon: '✨' },
];

function pickTraitIcon(text: string): string {
  const lower = text.toLowerCase();
  for (const rule of TRAIT_ICON_RULES) {
    if (rule.keywords.some((k) => lower.includes(k))) {
      return rule.icon;
    }
  }
  return '✦';
}

function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function parsePromptTextLocally(
  prompt: string,
  existingCharacters: Character[],
  canvasCenter = { x: 500, y: 300 }
): ParseResult {
  const cleanPrompt = prompt.trim();
  const lowerPrompt = cleanPrompt.toLowerCase();

  // 1. Identify relationships from known characters or patterns
  const relationships: Array<{
    targetName: string;
    label: string;
    type: ConnectionType;
  }> = [];

  // Patterns for relation detection:
  // e.g. "rival de Lyra", "inimigo de Thorne", "aliado de Kael", "mentor de Zephyr"
  const relationRegex = /(rival|inimig[oa]|adversári[oa]|oponente|contra|aliad[oa]|amig[oa]|irmã[oa]|parceir[oa]|companheir[oa]|mentor|mestre|discípul[oa]|aprendiz|protegid[oa])\s+(?:de|da|do|com)?\s+([A-ZÁÉÍÓÚÂÊÔÃÕÇa-záéíóúâêôãõç0-9_\-\s]+?)(?:[,.]|$|\be\b|\bmas\b)/gi;

  let match: RegExpExecArray | null;
  while ((match = relationRegex.exec(cleanPrompt)) !== null) {
    const rawRel = match[1].toLowerCase();
    let target = match[2].trim();

    // Clean target from trailing words like "e", "com", etc.
    target = target.replace(/^(de|da|do|a|o)\s+/i, '').trim();

    // Determine type
    let type: ConnectionType = 'other';
    let label = 'Conexão';

    if (rawRel.includes('rival') || rawRel.includes('inimig') || rawRel.includes('advers') || rawRel.includes('opon') || rawRel.includes('contra')) {
      type = 'rival';
      label = 'Rival Jurado(a)';
    } else if (rawRel.includes('aliad') || rawRel.includes('amig') || rawRel.includes('parceir') || rawRel.includes('companheir') || rawRel.includes('irmã')) {
      type = 'ally';
      label = 'Aliado(a)';
    } else if (rawRel.includes('mentor') || rawRel.includes('mestre') || rawRel.includes('discíp') || rawRel.includes('aprend')) {
      type = 'mentor';
      label = rawRel.includes('discíp') || rawRel.includes('aprend') ? 'Aprendiz' : 'Mestre / Mentor';
    }

    if (target.length > 1) {
      relationships.push({
        targetName: target,
        label,
        type,
      });
    }
  }

  // Also check if any existing character name is explicitly mentioned along with context
  for (const char of existingCharacters) {
    const charNameLower = char.name.toLowerCase();
    const charFirstNameLower = char.name.split(' ')[0].toLowerCase();
    if (
      (lowerPrompt.includes(charNameLower) || lowerPrompt.includes(charFirstNameLower)) &&
      !relationships.some((r) => r.targetName.toLowerCase() === charNameLower || r.targetName.toLowerCase() === charFirstNameLower)
    ) {
      // Find relation keywords near the character name
      if (lowerPrompt.includes('rival') || lowerPrompt.includes('inimig') || lowerPrompt.includes('contra')) {
        relationships.push({
          targetName: char.name,
          label: 'Rivalidade',
          type: 'rival',
        });
      } else if (lowerPrompt.includes('aliad') || lowerPrompt.includes('amig') || lowerPrompt.includes('parceir')) {
        relationships.push({
          targetName: char.name,
          label: 'Aliados',
          type: 'ally',
        });
      } else if (lowerPrompt.includes('mentor') || lowerPrompt.includes('mestre') || lowerPrompt.includes('treina')) {
        relationships.push({
          targetName: char.name,
          label: 'Tutela / Mestrado',
          type: 'mentor',
        });
      }
    }
  }

  // 2. Extract Character Name
  // Split by comma or colon or sentence
  let rawName = '';
  let restText = cleanPrompt;

  // If starts with "Kael, ..." or "Nome: Kael" or "Kael - ..."
  const colonMatch = cleanPrompt.match(/^([^,:\-–]+)[,:\-–](.*)$/);
  if (colonMatch) {
    rawName = colonMatch[1].trim();
    restText = colonMatch[2].trim();
  } else {
    // If no comma or colon, take first 2-3 words
    const words = cleanPrompt.split(/\s+/);
    if (words.length > 2) {
      rawName = words.slice(0, 2).join(' ');
      restText = words.slice(2).join(' ');
    } else {
      rawName = cleanPrompt;
      restText = '';
    }
  }

  // Clean rawName if it has filler like "Criar", "Adicione", "O personagem"
  rawName = rawName.replace(/^(criar|adicione|novo|nova|o|a|um|uma|personagem)\s+/i, '').trim();
  if (!rawName) rawName = 'Guerreiro Desconhecido';

  // 3. Extract Role / Title
  let role = 'Aventureiro(a)';
  const clauses = restText
    .split(/[,;.]/)
    .map((c) => c.trim())
    .filter((c) => c.length > 0);

  let remainingClauses = [...clauses];

  if (clauses.length > 0) {
    const candidateRole = clauses[0]
      .replace(/^(é\s+um|é\s+uma|um|uma)\s+/i, '')
      .replace(/\s+(que|e|usa|possui|tem)\s+.*$/i, '')
      .trim();

    if (candidateRole.length > 2 && candidateRole.length < 35 && !candidateRole.toLowerCase().includes('rival') && !candidateRole.toLowerCase().includes('aliad')) {
      role = capitalize(candidateRole);
      remainingClauses.shift();
    }
  }

  // 4. Extract Traits (up to 3)
  const traits: Trait[] = [];
  const candidateTraitPool: string[] = [];

  for (const clause of remainingClauses) {
    let cleanClause = clause
      .replace(/^(usa|usa\s+magia|possui|tem|habilidade:|especialidade:|perito\s+em|mestre\s+em)\s+/i, '')
      .replace(/\s*(?:e\s+é\s+rival|e\s+é\s+aliad|e\s+rival|e\s+aliad|rival\s+de|aliad\s+de).*$/i, '')
      .trim();

    if (
      cleanClause.length > 2 &&
      cleanClause.length < 35 &&
      !cleanClause.toLowerCase().startsWith('rival') &&
      !cleanClause.toLowerCase().startsWith('aliad') &&
      !cleanClause.toLowerCase().startsWith('mentor')
    ) {
      candidateTraitPool.push(cleanClause);
    }
  }

  // Default traits if none extracted
  if (candidateTraitPool.length === 0) {
    candidateTraitPool.push('Energia Arcano-Tecnológica');
    candidateTraitPool.push('Mente Estratégica');
  }

  for (let i = 0; i < Math.min(3, candidateTraitPool.length); i++) {
    const rawTrait = candidateTraitPool[i];
    const icon = pickTraitIcon(rawTrait);
    traits.push({
      id: `trait-${Date.now()}-${i}`,
      label: capitalize(rawTrait),
      icon,
    });
  }

  // 5. Generate Summary
  const summary = `${capitalize(rawName)} é um(a) ${role.toLowerCase()} focado(a) em ${traits.map((t) => t.label.toLowerCase()).join(' e ')}.`;

  // Compute organic coordinates around canvas center with slight random offset
  const randomAngle = Math.random() * Math.PI * 2;
  const distance = 160 + Math.random() * 120;
  const x = Math.round(canvasCenter.x + Math.cos(randomAngle) * distance);
  const y = Math.round(canvasCenter.y + Math.sin(randomAngle) * distance);

  const characterId = `char-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const character: Character = {
    id: characterId,
    name: capitalize(rawName),
    role,
    summary,
    traits,
    x: Math.max(80, Math.min(1200, x)),
    y: Math.max(80, Math.min(700, y)),
  };

  return {
    character,
    relationships,
  };
}

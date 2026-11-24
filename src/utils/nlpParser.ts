import { Character, Connection, ConnectionType, Gender, Trait } from '../types';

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

export function detectGenderFromText(text: string): Gender {
  const lower = ` ${text.toLowerCase()} `;

  // Female cues: words, pronouns, titles, adjectives
  const femalePatterns = [
    /\b(ela|dela|uma|a|maga|feiticeira|bruxa|rainha|princesa|dama|caçadora|guerreira|paladina|irmã|mestra|senhora|heroína|infiltradora|arqueira|monja|vilã|espiã|menina|mulher|garota|senhorita|sacerdotisa|ladra)\b/,
    /\b(sombria|antiga|fria|astral|estelar|renegada|destemida|mortal|lendária)\b/,
  ];

  // Male cues: words, pronouns, titles, adjectives
  const malePatterns = [
    /\b(ele|dele|um|o|mago|feiticeiro|bruxo|rei|príncipe|lorde|caçador|guerreiro|paladino|irmão|mestre|senhor|herói|infiltrador|arqueiro|monge|vilão|espião|menino|homem|rapaz|sacerdote|comandante|ladino|cavaleiro)\b/,
    /\b(sombrio|antigo|frio|renegado|destemido|lendário|ancestral)\b/,
  ];

  let femaleScore = 0;
  let maleScore = 0;

  for (const pat of femalePatterns) {
    const matches = lower.match(new RegExp(pat, 'g'));
    if (matches) femaleScore += matches.length * 2;
  }

  for (const pat of malePatterns) {
    const matches = lower.match(new RegExp(pat, 'g'));
    if (matches) maleScore += matches.length * 2;
  }

  if (femaleScore > maleScore) return 'female';
  if (maleScore > femaleScore) return 'male';
  return 'other';
}

export function parsePromptTextLocally(
  prompt: string,
  existingCharacters: Character[],
  canvasCenter = { x: 500, y: 300 },
  explicitGender?: Gender
): ParseResult {
  const cleanPrompt = prompt.trim();
  const lowerPrompt = cleanPrompt.toLowerCase();

  // 1. Detect gender (explicit or inferred from prompt)
  const gender: Gender =
    explicitGender && explicitGender !== 'other'
      ? explicitGender
      : detectGenderFromText(cleanPrompt);

  // 2. Identify relationships from known characters or patterns
  const relationships: Array<{
    targetName: string;
    label: string;
    type: ConnectionType;
  }> = [];

  const relationRegex = /(rival|inimig[oa]|adversári[oa]|oponente|contra|aliad[oa]|amig[oa]|irmã[oa]|parceir[oa]|companheir[oa]|mentor|mestre|discípul[oa]|aprendiz|protegid[oa])\s+(?:de|da|do|com)?\s+([A-ZÁÉÍÓÚÂÊÔÃÕÇa-záéíóúâêôãõç0-9_\-\s]+?)(?:[,.]|$|\be\b|\bmas\b)/gi;

  let match: RegExpExecArray | null;
  while ((match = relationRegex.exec(cleanPrompt)) !== null) {
    const rawRel = match[1].toLowerCase();
    let target = match[2].trim();
    target = target.replace(/^(de|da|do|a|o)\s+/i, '').trim();

    let type: ConnectionType = 'other';
    let label = 'Conexão';

    if (rawRel.includes('rival') || rawRel.includes('inimig') || rawRel.includes('advers') || rawRel.includes('opon') || rawRel.includes('contra')) {
      type = 'rival';
      label = 'Inimigo / Rival';
    } else if (rawRel.includes('guilda') || rawRel.includes('mesma guilda')) {
      type = 'same_guild';
      label = 'Mesma Guilda';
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

  for (const char of existingCharacters) {
    const charNameLower = char.name.toLowerCase();
    const charFirstNameLower = char.name.split(' ')[0].toLowerCase();
    if (
      (lowerPrompt.includes(charNameLower) || lowerPrompt.includes(charFirstNameLower)) &&
      !relationships.some((r) => r.targetName.toLowerCase() === charNameLower || r.targetName.toLowerCase() === charFirstNameLower)
    ) {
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

  // 3. Extract Character Name
  let rawName = '';
  let restText = cleanPrompt;

  const colonMatch = cleanPrompt.match(/^([^,:\-–]+)[,:\-–](.*)$/);
  if (colonMatch) {
    rawName = colonMatch[1].trim();
    restText = colonMatch[2].trim();
  } else {
    const words = cleanPrompt.split(/\s+/);
    if (words.length > 2) {
      rawName = words.slice(0, 2).join(' ');
      restText = words.slice(2).join(' ');
    } else {
      rawName = cleanPrompt;
      restText = '';
    }
  }

  rawName = rawName.replace(/^(criar|adicione|novo|nova|o|a|um|uma|personagem)\s+/i, '').trim();
  if (!rawName) rawName = 'Guerreiro Desconhecido';

  // 4. Extract Role / Title
  let role = gender === 'female' ? 'Aventureira' : 'Aventureiro';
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

  // 5. Extract Traits (up to 3)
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

  // 6. Generate Summary
  const article = gender === 'female' ? 'uma' : 'um';
  const summary = `${capitalize(rawName)} é ${article} ${role.toLowerCase()} focado(a) em ${traits.map((t) => t.label.toLowerCase()).join(' e ')}.`;

  const randomAngle = Math.random() * Math.PI * 2;
  const distance = 160 + Math.random() * 120;
  const x = Math.round(canvasCenter.x + Math.cos(randomAngle) * distance);
  const y = Math.round(canvasCenter.y + Math.sin(randomAngle) * distance);

  const characterId = `char-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  // Extract Guild if mentioned (e.g. "Guilda do Eclipse", "membro da Guilda X", "Guilda: Y")
  let guild: string | undefined;
  const guildMatch = cleanPrompt.match(/(?:guilda|clã|ordem)\s+(?:d[eao]s?\s+)?([A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç0-9_\-\s]+?)(?:[,.]|$|\be\b|\brival\b|\baliad\b)/i);
  if (guildMatch) {
    guild = `Guilda ${capitalize(guildMatch[1].trim())}`;
  }

  const character: Character = {
    id: characterId,
    name: capitalize(rawName),
    role,
    summary,
    traits,
    gender,
    guild,
    faction: guild,
    realisticSeed: `${characterId}-real-${Date.now()}`,
    pixelSeed: `${characterId}-px-${Date.now()}`,
    x: Math.max(80, Math.min(1200, x)),
    y: Math.max(80, Math.min(700, y)),
  };

  return {
    character,
    relationships,
  };
}

import { Character, Connection, ConnectionType, Gender, Trait } from '../types';
import { parsePromptTextLocally } from '../utils/nlpParser';

export interface AIServiceResponse {
  character: Character;
  newConnections: Connection[];
  source: 'ai' | 'local';
}

export async function processCharacterPrompt(
  prompt: string,
  existingCharacters: Character[],
  apiKey?: string,
  canvasCenter = { x: 500, y: 300 },
  explicitGender?: Gender
): Promise<AIServiceResponse> {
  // If an API key is provided, try calling the Gemini API
  if (apiKey && apiKey.trim().length > 10) {
    try {
      const response = await callGeminiAPI(prompt, existingCharacters, apiKey.trim(), canvasCenter, explicitGender);
      return response;
    } catch (err) {
      console.warn('Gemini API request failed or returned error, falling back to smart local parser:', err);
    }
  }

  // Instant local smart fallback (works 100% offline and immediately)
  const localResult = parsePromptTextLocally(prompt, existingCharacters, canvasCenter, explicitGender);
  const newConnections = resolveRelationships(localResult.character.id, localResult.relationships, existingCharacters);

  return {
    character: localResult.character,
    newConnections,
    source: 'local',
  };
}

async function callGeminiAPI(
  prompt: string,
  existingCharacters: Character[],
  apiKey: string,
  canvasCenter: { x: number; y: number },
  explicitGender?: Gender
): Promise<AIServiceResponse> {
  const existingNames = existingCharacters.map((c) => c.name).join(', ');

  const systemInstruction = `Você é o CardVerse AI, um arquiteto especialista de personagens de universos e RPG.
Extraia do texto do usuário as informações do personagem em JSON estrito.
Personagens já existentes no mapa: [${existingNames}].
Se o usuário citar relações com personagens existentes ou novos, inclua no array "relationships" com 'type': 'ally' | 'rival' | 'mentor' | 'other'.
Atributos-chave ("traits"): no máximo 3 tags curtas, cada uma com um emoji representativo (ex: "⚡ Magia Proibida").
Gênero ("gender"): 'male' (Masculino), 'female' (Feminino), ou 'other' (Neutro/Outro).
Resumo ("summary"): 1 frase impactante sintetizando quem é.

Retorne EXATAMENTE no formato JSON:
{
  "name": "Nome do Personagem",
  "role": "Papel/Título (ex: Mago Sombrio)",
  "gender": "male",
  "summary": "1 frase resumindo quem ele é",
  "traits": [
    { "label": "Nome da Habilidade", "icon": "⚡" },
    { "label": "Nome da Habilidade", "icon": "🧠" }
  ],
  "relationships": [
    { "targetName": "Nome do Alvo", "label": "Rival jurada", "type": "rival" }
  ]
}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  const payload = {
    contents: [
      {
        parts: [
          {
            text: `${systemInstruction}\n\nTexto do usuário: "${prompt}"${explicitGender ? `\nGênero preferido: ${explicitGender}` : ''}`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.3,
      responseMimeType: 'application/json',
    },
  };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`API error HTTP ${res.status}`);
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error('Empty response from AI');

  const parsed = JSON.parse(rawText);

  // Compute coordinates
  const randomAngle = Math.random() * Math.PI * 2;
  const distance = 160 + Math.random() * 120;
  const x = Math.max(80, Math.min(1200, Math.round(canvasCenter.x + Math.cos(randomAngle) * distance)));
  const y = Math.max(80, Math.min(700, Math.round(canvasCenter.y + Math.sin(randomAngle) * distance)));

  const charId = `char-${Date.now()}`;
  const traits: Trait[] = (parsed.traits || []).slice(0, 3).map((t: any, idx: number) => ({
    id: `trait-${Date.now()}-${idx}`,
    label: t.label || 'Habilidade Especial',
    icon: t.icon || '✦',
  }));

  const finalGender: Gender = explicitGender || (['male', 'female', 'other'].includes(parsed.gender) ? parsed.gender : 'other');

  const character: Character = {
    id: charId,
    name: parsed.name || 'Novo Personagem',
    role: parsed.role || 'Guerreiro',
    summary: parsed.summary || `${parsed.name} é um ${parsed.role}.`,
    traits: traits.length > 0 ? traits : [{ id: 't1', label: 'Especialista', icon: '✦' }],
    gender: finalGender,
    x,
    y,
    realisticSeed: Math.floor(Math.random() * 1000000),
    pixelSeed: Math.floor(Math.random() * 1000000),
  };

  const newConnections = resolveRelationships(charId, parsed.relationships || [], existingCharacters);

  return {
    character,
    newConnections,
    source: 'ai',
  };
}

function resolveRelationships(
  sourceCharId: string,
  relationships: Array<{ targetName: string; label: string; type: ConnectionType }>,
  existingCharacters: Character[]
): Connection[] {
  const connections: Connection[] = [];

  for (const rel of relationships) {
    if (!rel.targetName) continue;
    const cleanTarget = rel.targetName.toLowerCase().trim();

    const foundChar = existingCharacters.find((c) => {
      const cName = c.name.toLowerCase();
      const cFirstName = cName.split(' ')[0];
      return cName === cleanTarget || cName.includes(cleanTarget) || cleanTarget.includes(cFirstName);
    });

    if (foundChar && foundChar.id !== sourceCharId) {
      connections.push({
        id: `conn-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        fromId: sourceCharId,
        toId: foundChar.id,
        label: rel.label || 'Conectado',
        type: rel.type || 'other',
      });
    }
  }

  return connections;
}

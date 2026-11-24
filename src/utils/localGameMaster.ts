import { Character, Connection, RPGMessage } from '../types';

export function generateInitialScene(
  player: Character,
  characters: Character[],
  connections: Connection[]
): string {
  // Find related characters
  const relatedConns = connections.filter((c) => c.fromId === player.id || c.toId === player.id);
  const rivalConn = relatedConns.find((c) => c.type === 'rival');
  const allyConn = relatedConns.find((c) => c.type === 'ally' || c.type === 'same_guild');
  const mentorConn = relatedConns.find((c) => c.type === 'mentor');

  const getOtherChar = (conn: Connection) => {
    const otherId = conn.fromId === player.id ? conn.toId : conn.fromId;
    return characters.find((c) => c.id === otherId);
  };

  const rival = rivalConn ? getOtherChar(rivalConn) : null;
  const ally = allyConn ? getOtherChar(allyConn) : null;
  const mentor = mentorConn ? getOtherChar(mentorConn) : null;

  const playerTrait = player.traits[0]?.label || 'seus poderes arcanos';
  const guildName = player.guild || player.faction || 'uma facção independente';

  if (rival) {
    return `⚡ **Alerta de Perigo:** As fendas de energia roxa tremulam nos céus da cidade. Você, **${player.name}** (${player.role} da **${guildName}**), sente uma perturbação no fluxo de mana. Subitamente, seu jurado inimigo **${rival.name}** surge à sua frente, empunhando energias hostis! ${
      ally ? `Seu aliado **${ally.name}** grita ao fundo: *"Cuidado com a retaguarda, ${player.name}!"*` : ''
    }\n\nO que você faz?`;
  }

  if (mentor) {
    return `📜 **Prova de Mestrado:** Diante do portal da **${guildName}**, seu mentor **${mentor.name}** observa seus passos com severidade: *"O destino do nosso universo depende do equilíbrio de ${playerTrait}. Você está pronto para o teste final?"*\n\nUm tremor ecoa no horizonte e uma sombra se aproxima. Qual é a sua ação, **${player.name}**?`;
  }

  if (ally) {
    return `🛡️ **Missão da Guilda:** Você e **${ally.name}** estão patrulhando as ruínas neon em nome da **${guildName}**. Uma cápsula de energia instável começou a pulsar descontroladamente no centro da praça, ameaçando detonar.\n\nComo você utiliza suas habilidades para conter a anomalia?`;
  }

  return `🌌 **Despertar do Protagonista:** Você, **${player.name}** (${player.role}), chega ao epicentro da rede de universos. Os fios de energia roxa descem ao seu redor como chuva de plasma. Três caminhos se abrem diante de você: adentrar a fortaleza inimiga, investigar o templo arcanotecnológico ou convocar novos aliados.\n\nQual é a sua primeira ação?`;
}

export function generateLocalGMTurn(
  player: Character,
  playerAction: string,
  diceRoll: RPGMessage['diceRoll'] | undefined,
  characters: Character[],
  connections: Connection[],
  turnCount: number
): string {
  const trait = player.traits[Math.floor(Math.random() * player.traits.length)]?.label || 'sua perícia';
  const d20 = diceRoll ? diceRoll.d20 : 12;

  // Outcome based on roll
  if (d20 === 20) {
    return `🌟 **CRÍTICO LENDÁRIO (d20 = 20)!**\nSua ação (*"${playerAction}"*) foi executada com precisão absoluta! As correntes de energia roxa entram em ressonância com **${trait}**. Você supera completamente o obstáculo, subjuga a ameaça imediata e ganha a vantagem definitiva na cena!`;
  }

  if (d20 >= 15) {
    return `⚔️ **SUCESSO PLENO (d20 = ${d20})!**\nSua manobra foi certeira. Usando **${trait}**, você consegue executar sua intenção sem sofrer dano. O ambiente reage ao seu favor, abrindo brecha para o próximo passo estratégico da sua Guilda!`;
  }

  if (d20 >= 10) {
    return `⚖️ **SUCESSO COM COMPLICAÇÃO (d20 = ${d20})!**\nVocê consegue realizar a ação (*"${playerAction}"*), mas o custo foi alto: as linhas de força se sobrecarregam e um novo perigo surge nas redondezas!`;
  }

  return `💥 **COMPLICAÇÃO SEVERA (d20 = ${d20})!**\nA energia instável causou uma reviravolta dramática! O impacto da sua ação ricocheteia e você precisa de reflexos rápidos ou da intervenção urgente de um Aliado da sua Guilda para não sofrer as consequências!`;
}

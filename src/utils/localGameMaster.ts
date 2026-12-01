import { Character, Connection, RPGMessage } from '../types';

export type ActionIntent =
  | 'attack'
  | 'talk'
  | 'deceive'
  | 'stealth'
  | 'investigate'
  | 'flee'
  | 'protect'
  | 'item'
  | 'skill'
  | 'explore';

export type AutoRollResult = {
  diceRoll: NonNullable<RPGMessage['diceRoll']>;
  hpDelta: number;
  matchedTrait?: string;
  intent: ActionIntent;
};

export type GMOutput = {
  text: string;
  suggestedActions: string[];
};

const SCENES = [
  {
    name: 'Taverna do Eclipse',
    setting: 'entre mesas viradas e lanternas de néon violeta na Taverna do Eclipse',
    hazard: 'um candelabro arcano oscilando acima do salão',
  },
  {
    name: 'Portão da Cidadela',
    setting: 'diante dos portões blindados da Cidadela sob chuva fina',
    hazard: 'runas de alarme pulsando nas colunas de pedra',
  },
  {
    name: 'Arquivo Subterrâneo',
    setting: 'nos corredores silenciosos do Arquivo Subterrâneo cheio de hologramas antigos',
    hazard: 'feixes de contenção varrendo o piso de mármore',
  },
  {
    name: 'Ponte de Plasma',
    setting: 'sobre a estreita Ponte de Plasma suspensa acima do abismo da cidade',
    hazard: 'rajadas de vento elétrico sacudindo a estrutura',
  },
  {
    name: 'Mercado Clandestino',
    setting: 'entre barracas cobertas e becos estreitos do Mercado Clandestino',
    hazard: 'drones de patrulha cruzando os telhados logo acima',
  },
  {
    name: 'Santuário da Guilda',
    setting: 'no pátio interno do antigo Santuário da Guilda',
    hazard: 'uma fenda instável rachando o altar central',
  },
];

export function detectActionIntent(action: string): ActionIntent {
  const lower = action.toLowerCase();

  if (
    /engan|mentir|blef|disfar|distra|fingir|falsa|suborn/.test(lower)
  ) {
    return 'deceive';
  }
  if (
    /furtiv|escond|esgueir|sombra|silên|silen|infiltr|sem ser vist|sorrateir/.test(lower)
  ) {
    return 'stealth';
  }
  if (
    /atac|golp|lutar|enfrent|espada|lâmina|lamina|canhão|dispar|derrub|destru|ferir|nocaut/.test(lower)
  ) {
    return 'attack';
  }
  if (
    /convers|falar|pergunt|negoci|convenc|persuad|dialog|guarda|acordo|trégua|tregua/.test(lower)
  ) {
    return 'talk';
  }
  if (
    /invest|observ|procur|analis|ler|hack|decifr|inspec|rastrear|examin|pista|olhar/.test(lower)
  ) {
    return 'investigate';
  }
  if (
    /fugir|correr|recuar|escap|pular|saltar|esquiv|sair daqui/.test(lower)
  ) {
    return 'flee';
  }
  if (
    /proteg|defend|bloqu|escudo|barreira|salvar|curar|socorr|cobrir/.test(lower)
  ) {
    return 'protect';
  }
  if (
    /item|poção|pocao|elixir|frasco|artefato|chave|pergaminho|mapa|mochila|usar /.test(lower)
  ) {
    return 'item';
  }
  if (
    /habilidade|magia|conjur|poder|ritual|invocar|canaliz|guilda|reforço/.test(lower)
  ) {
    return 'skill';
  }

  return 'explore';
}

export function evaluateAutomaticRoll(
  player: Character,
  action: string
): AutoRollResult {
  const intent = detectActionIntent(action);
  const lower = action.toLowerCase();

  const intentConfig: Record<
    ActionIntent,
    { testName: string; keywords: string[] }
  > = {
    attack: {
      testName: 'Teste de Combate',
      keywords: ['lâmina', 'espada', 'arco', 'fogo', 'chama', 'plasma', 'guerreir', 'força'],
    },
    talk: {
      testName: 'Teste de Persuasão',
      keywords: ['estratég', 'mente', 'oráculo', 'visão', 'líder', 'nobre', 'diplom'],
    },
    deceive: {
      testName: 'Teste de Enganação',
      keywords: ['sombra', 'espi', 'ghost', 'mente', 'ilus', 'estratég'],
    },
    stealth: {
      testName: 'Teste de Furtividade',
      keywords: ['sombra', 'furtiv', 'infiltr', 'camufl', 'invis', 'ghost'],
    },
    investigate: {
      testName: 'Teste de Investigação',
      keywords: ['hack', 'neural', 'visão', 'clarivid', 'mente', 'arcano', 'alquimia'],
    },
    flee: {
      testName: 'Teste de Agilidade',
      keywords: ['veloc', 'salto', 'sombra', 'reflex', 'vento', 'invis'],
    },
    protect: {
      testName: 'Teste de Proteção',
      keywords: ['escudo', 'barreira', 'cura', 'vida', 'armadura', 'vontade'],
    },
    item: {
      testName: 'Teste de Uso de Item',
      keywords: ['alquimia', 'elixir', 'poção', 'artefato', 'tecno', 'nano'],
    },
    skill: {
      testName: 'Teste de Habilidade',
      keywords: ['magia', 'arcano', 'alquimia', 'raio', 'gelo', 'vazio', 'pacto'],
    },
    explore: {
      testName: 'Teste de Iniciativa',
      keywords: ['visão', 'estratég', 'instinto', 'vontade', 'viajante'],
    },
  };

  const { testName, keywords } = intentConfig[intent];

  let modifier = 1;
  let matchedTrait: string | undefined;

  for (const trait of player.traits || []) {
    const tLower = trait.label.toLowerCase();
    const hasMatch =
      keywords.some((k) => tLower.includes(k)) ||
      lower.split(/\s+/).some((w) => w.length > 3 && tLower.includes(w));

    if (hasMatch) {
      modifier += 2;
      matchedTrait = trait.label;
      break;
    }
  }

  if (!matchedTrait && player.traits?.length > 0) {
    matchedTrait = player.traits[0].label;
  }

  if ((player.guild || player.faction) && lower.includes('guilda')) {
    modifier += 1;
  }

  const d20 = Math.floor(Math.random() * 20) + 1;
  const total = d20 + modifier;

  // Faixas: 1-4 Falha Crítica, 5-10 Falha, 11-15 Sucesso Parcial, 16-20+ Sucesso Total / Crítico
  let outcome: NonNullable<RPGMessage['diceRoll']>['outcome'];
  if (d20 <= 2 || total <= 4) {
    outcome = 'crit_fail';
  } else if (total <= 10) {
    outcome = 'fail';
  } else if (total <= 15) {
    outcome = 'partial';
  } else if (d20 === 20 || total >= 20) {
    outcome = 'crit';
  } else {
    outcome = 'success';
  }

  const isHealing = /curar|poção|pocao|elixir|descans|recuper/.test(lower);
  let hpDelta = 0;

  if (outcome === 'crit_fail') hpDelta = -20;
  else if (outcome === 'fail') hpDelta = -10;
  else if (outcome === 'partial') hpDelta = isHealing ? 5 : -6;
  else if (outcome === 'success') hpDelta = isHealing ? 14 : 0;
  else hpDelta = isHealing ? 20 : 5;

  return {
    diceRoll: { testName, d20, modifier, total, outcome },
    hpDelta,
    matchedTrait,
    intent,
  };
}

function getMapRelations(
  player: Character,
  characters: Character[],
  connections: Connection[]
) {
  const relatedConns = connections.filter(
    (c) => c.fromId === player.id || c.toId === player.id
  );

  const getOtherChar = (conn: Connection) => {
    const otherId = conn.fromId === player.id ? conn.toId : conn.fromId;
    return characters.find((c) => c.id === otherId);
  };

  const rivals = relatedConns
    .filter((c) => c.type === 'rival')
    .map(getOtherChar)
    .filter(Boolean) as Character[];

  const allies = relatedConns
    .filter((c) => c.type === 'ally' || c.type === 'same_guild')
    .map(getOtherChar)
    .filter(Boolean) as Character[];

  const mentors = relatedConns
    .filter((c) => c.type === 'mentor')
    .map(getOtherChar)
    .filter(Boolean) as Character[];

  const others = characters.filter((c) => c.id !== player.id);
  const rival =
    rivals[0] || others.find((c) => c.guild && c.guild !== player.guild) || others[0] || null;
  const ally = allies[0] || others.find((c) => c.id !== rival?.id) || null;
  const mentor = mentors[0] || others.find((c) => c.id !== rival?.id && c.id !== ally?.id) || null;

  return {
    rival,
    ally,
    mentor,
    hasDirectRival: rivals.length > 0,
    hasDirectAlly: allies.length > 0,
    hasDirectMentor: mentors.length > 0,
  };
}

function pickUnused(options: string[], historyTexts: string[], seedIndex: number): string {
  const unused = options.filter(
    (opt) => !historyTexts.some((h) => h.includes(opt.slice(0, 36)))
  );
  const pool = unused.length > 0 ? unused : options;
  return pool[seedIndex % pool.length];
}

export function generateInitialScene(
  player: Character,
  characters: Character[],
  connections: Connection[]
): GMOutput {
  const { rival, ally, mentor, hasDirectRival } = getMapRelations(
    player,
    characters,
    connections
  );
  const guildName = player.guild || player.faction || 'sua Guilda';
  const trait = player.traits[0]?.label || 'suas habilidades';

  if (rival && hasDirectRival) {
    return {
      text: `Você empurra as portas da **Taverna do Eclipse** em busca de um informante da **${guildName}**, mas o salão silencia no mesmo instante. Do outro lado do balcão, **${rival.name}** (${rival.role}) gira uma lâmina entre os dedos com um sorriso frio: *"Sabia que você apareceria aqui, ${player.name}. Desta vez não há saída pelos fundos."*\n\n${
        ally
          ? `Perto da escada, seu aliado **${ally.name}** troca um olhar rápido com você, pronto para agir ao seu sinal.`
          : `Dois capangas bloqueiam a entrada principal enquanto um candelabro arcano balança sobre o salão.`
      } O que você faz?`,
      suggestedActions: [
        `Desafiar ${rival.name} e partir para o ataque`,
        `Tentar enganar ${rival.name} para criar uma distração`,
        ally
          ? `Fazer sinal para ${ally.name} flanquear pela direita`
          : `Usar ${trait} para derrubar o candelabro sobre os capangas`,
      ],
    };
  }

  if (mentor) {
    return {
      text: `Sob a chuva fina diante do **Portão da Cidadela**, seu mentor **${mentor.name}** (${mentor.role}) segura um pergaminho selado com o símbolo da **${guildName}**. *"Alguém vazou nossos códigos antes do amanhecer. Se entrarmos sem plano, os sentinelas vão nos cercar."*\n\nUm guarda da torre aponta a lanterna na direção de vocês e exige identificação. Como você reage?`,
      suggestedActions: [
        `Conversar com o guarda e tentar convencê-lo com um passe falso`,
        `Esgueirar-se pelas sombras do muro lateral`,
        `Perguntar a ${mentor.name} o que há dentro do pergaminho selado`,
      ],
    };
  }

  if (ally) {
    return {
      text: `Você e **${ally.name}** (${ally.role}) acabam de invadir o **Arquivo Subterrâneo** em nome da **${guildName}**. No centro da sala, um cofre de cristal guarda os registros secretos, mas feixes de contenção vermelhos varrem o piso a cada três segundos.\n\n**${ally.name}** aponta para um painel lateral trancado: *"Consigo segurar a energia por alguns segundos, mas você precisa decidir rápido."* Qual é a sua jogada?`,
      suggestedActions: [
        `Investigar o painel lateral para desativar os feixes`,
        `Usar ${trait} para atravessar direto até o cofre`,
        `Pedir para ${ally.name} dar cobertura enquanto você força a fechadura`,
      ],
    };
  }

  return {
    text: `Você chega ao **Mercado Clandestino** seguindo rumores sobre um artefato ligado à **${guildName}**. Entre barracas iluminadas por néon, um mercador encapuzado fecha apressado a maleta ao notar sua presença, enquanto drones de patrulha sobrevoam o beco.\n\nVocê sente **${trait}** pronto para ser usado. O que você faz primeiro?`,
    suggestedActions: [
      `Abordar o mercador e negociar pelo artefato`,
      `Seguir o mercador furtivamente pelos becos`,
      `Observar o padrão dos drones antes de agir`,
    ],
  };
}

export function generateLocalGMTurn(
  player: Character,
  playerAction: string,
  autoResult: AutoRollResult,
  characters: Character[],
  connections: Connection[],
  messages: RPGMessage[],
  nextHp: number
): GMOutput {
  const { diceRoll, hpDelta, matchedTrait, intent } = autoResult;
  const { rival, ally, mentor } = getMapRelations(player, characters, connections);
  const traitUsed = matchedTrait || player.traits[0]?.label || 'seu treinamento';
  const guildName = player.guild || player.faction || 'sua Guilda';

  const historyTexts = messages
    .filter((m) => m.sender === 'dm')
    .map((m) => m.text);
  const turnIdx = historyTexts.length;
  const scene = SCENES[turnIdx % SCENES.length];

  const rivalName = rival ? `**${rival.name}**` : 'o líder inimigo';
  const allyName = ally ? `**${ally.name}**` : 'um contato da guilda';
  const mentorName = mentor ? `**${mentor.name}**` : 'uma voz experiente';

  // Caso especial: Energia zerada
  if (nextHp <= 0) {
    const rescueText = ally
      ? `Seu fôlego acaba quando o último impacto atinge em cheio. Antes que o golpe final aconteça, **${ally.name}** rompe a linha inimiga com uma bomba de fumaça e arrasta você para um beco seguro.`
      : `A exaustão toma conta e você cai sobre um joelho. No último segundo, batedores da **${guildName}** disparam sinalizadores de cobertura, forçando os adversários a recuar.`;
    return {
      text: `${rescueText}\n\nVocê sobrevive por pouco (0/100 de Energia), mas o inimigo levou vantagem na fuga. O que você faz com suas últimas forças?`,
      suggestedActions: [
        `Usar uma poção ou descanso rápido para recuperar fôlego`,
        ally ? `Agradecer a ${ally.name} e planejar uma emboscada` : `Enviar sinal de emergência para a ${guildName}`,
        `Recuar pelos esgotos para se reorganizar`,
      ],
    };
  }

  const tier =
    diceRoll.outcome === 'crit' || diceRoll.outcome === 'success'
      ? 'high'
      : diceRoll.outcome === 'partial'
      ? 'mid'
      : diceRoll.outcome === 'fail'
      ? 'low'
      : 'crit_fail';

  // 1. Consequência específica por intenção + faixa de dado (sem frases genéricas)
  const outcomeBeats: Record<ActionIntent, Record<'crit_fail' | 'low' | 'mid' | 'high', string[]>> = {
    attack: {
      crit_fail: [
        `Ao avançar para o golpe, seu pé escorrega em óleo derramado e uma armadilha de choque dispara sob você (${hpDelta} Energia)! ${rivalName} aproveita a abertura para tomar a dianteira.`,
        `Seu ataque passa no vazio e acerta um duto de pressão: uma nuvem escaldante explode no rosto do grupo (${hpDelta} Energia), deixando ${allyName} cercado pela fumaça.`,
        `O impacto é bloqueado no último milésimo; a arma quase escapa da sua mão e o contragolpe atinge seu ombro (${hpDelta} Energia), enquanto o alarme do local começa a tocar.`,
      ],
      low: [
        `Você golpeia com força, mas o alvo desvia por centímetros e trava sua passagem atrás de uma mesa tombada (${hpDelta} Energia).`,
        `A investida falha porque uma trava magnética ativa a barreira do adversário bem na hora do impacto (${hpDelta} Energia).`,
        `Seu avanço é contido por um detalhe inesperado: o oponente antecipa o ângulo do ataque e recua para posição elevada (${hpDelta} Energia).`,
      ],
      mid: [
        `Você acerta o alvo em cheio e o força a recuar, mas o estrondo do combate atrai dois sentinelas pelo corredor (${hpDelta} Energia).`,
        `Seu golpe rompe a defesa inimiga e abre caminho, porém você recebe um arranhão profundo na troca de golpes (${hpDelta} Energia).`,
      ],
      high: [
        `Em um movimento cinematográfico, você canaliza **${traitUsed}** no instante exato do impacto, desarmando o oponente e deixando o caminho livre!`,
        `Você antecipa a reação inimiga, usa **${traitUsed}** para quebrar a guarda e assume o controle absoluto da zona de combate!`,
      ],
    },
    talk: {
      crit_fail: [
        `Você escolhe a palavra errada: o interlocutor reconhece um código antigo da **${guildName}** como ameaça e aciona o alarme silencioso (${hpDelta} Energia)!`,
        `Sua tentativa de diálogo irrita o guarda, que empurra você com o bastão de choque (${hpDelta} Energia) e chama reforços pelo comunicador.`,
      ],
      low: [
        `O guarda estreita os olhos — seu tom de voz hesitante entrega que você está escondendo algo, e ele recusa a passagem (${hpDelta} Energia).`,
        `A negociação trava quando o interlocutor exige uma senha da patrulha que você ainda não possui (${hpDelta} Energia).`,
      ],
      mid: [
        `Você convence o guarda a liberar a passagem, mas ele exige um favor arriscado em troca ou parte das suas reservas (${hpDelta} Energia).`,
        `O diálogo evita o combate direto e arranca uma informação útil, embora o alvo fique desconfiado e avise que voltará em dois minutos (${hpDelta} Energia).`,
      ],
      high: [
        `Com presença marcante e apoio de **${traitUsed}**, você lê perfeitamente a motivação do interlocutor, ganha sua confiança e ainda descobre uma rota secreta!`,
        `Suas palavras atingem o ponto exato: o guarda abaixa a arma, entrega a chave do setor e finge não ter visto você passar.`,
      ],
    },
    deceive: {
      crit_fail: [
        `A farsa desmorona na pior hora! Uma câmera térmica revela seu disfarce e dispara dardos atordoantes (${hpDelta} Energia), colocando ${allyName} em apuros.`,
        `Seu blefe esbarra em uma mentira que ${rivalName} já havia plantado antes — os guardas cercam vocês imediatamente (${hpDelta} Energia).`,
      ],
      low: [
        `O truque quase cola, mas um detalhe no selo do documento denuncia a falsificação e fecha a porta na sua cara (${hpDelta} Energia).`,
        `A distração dura pouco: um estalo no piso denuncia sua posição real antes que você cruze o corredor (${hpDelta} Energia).`,
      ],
      mid: [
        `Você engana a patrulha e desvia a atenção deles para o lado oposto, mas precisa se jogar por uma passagem estreita e rala o braço (${hpDelta} Energia).`,
        `O disfarce funciona por tempo suficiente para você passar, porém um vigia anota seu rosto para checar depois (${hpDelta} Energia).`,
      ],
      high: [
        `Um blefe digno de lenda! Usando **${traitUsed}**, você vira os próprios guardas uns contra os outros e atravessa o bloqueio sem levantar suspeita.`,
        `Você cria a ilusão perfeita na hora certa, fazendo o inimigo perseguir um fantasma enquanto você garante a vantagem.`,
      ],
    },
    stealth: {
      crit_fail: [
        `Ao tentar se esconder, você pisa em cacos de cristal arcano; o som ecoa pelo salão e uma torreta automática abre fogo (${hpDelta} Energia)!`,
        `Uma sombra se move antes da sua: era uma emboscada de ${rivalName}, que já esperava alguém pelos dutos (${hpDelta} Energia)!`,
      ],
      low: [
        `Você avança em silêncio, mas a porta de saída está trancada por dentro e um feixe de luz quase varre seu rosto (${hpDelta} Energia).`,
        `A cobertura acaba antes do previsto; um vigia nota movimento no canto do olho e caminha na sua direção (${hpDelta} Energia).`,
      ],
      mid: [
        `Você se infiltra sem ser visto até a metade do trajeto, mas precisa prender a respiração em um duto quente que drena suas forças (${hpDelta} Energia).`,
        `Você passa pelos vigias ileso, porém deixa cair um vestígio da **${guildName}** que logo será encontrado (${hpDelta} Energia).`,
      ],
      high: [
        `Como um fantasma, você usa **${traitUsed}** para deslizar pelos pontos cegos da vigilância e alcança uma posição privilegiada acima dos inimigos!`,
        `Silêncio absoluto: você cruza toda a área vigiada, ouve uma conversa secreta dos rivais e descobre o próximo passo deles.`,
      ],
    },
    investigate: {
      crit_fail: [
        `Ao tocar no terminal suspeito, uma contramedida elétrica frita os circuitos e dá um choque em você (${hpDelta} Energia) — a pista principal era falsa!`,
        `Enquanto você se concentra nos rastros, uma placa falsa cede sob seus pés, fazendo você cair em um fosso raso (${hpDelta} Energia).`,
      ],
      low: [
        `Os registros estão parcialmente corrompidos por criptografia antiga; você só consegue ler metade do código antes da tela travar (${hpDelta} Energia).`,
        `A fechadura e os rastros apontam para duas direções opostas, deixando você sem certeza de qual trilha seguir (${hpDelta} Energia).`,
      ],
      mid: [
        `Você decifra o segredo oculto nos registros, mas o esforço mental e a descarga do sistema consomem parte da sua energia (${hpDelta} Energia).`,
        `Você encontra a pista verdadeira escondida atrás do painel, porém o ruído do mecanismo alerta quem está no andar de cima (${hpDelta} Energia).`,
      ],
      high: [
        `Com olhar cirúrgico e **${traitUsed}**, você conecta todas as pistas em segundos, destrava um compartimento oculto e revela o ponto fraco do inimigo!`,
        `Você descobre exatamente quem sabotou a **${guildName}** e ainda recupera coordenadas valiosas antes que sejam apagadas.`,
      ],
    },
    flee: {
      crit_fail: [
        `Na corrida para escapar, você tropeça em um cabo solto e cai direto diante de uma grade fechada (${hpDelta} Energia)!`,
        `A rota de fuga estava minada: uma onda de choque explode atrás de você (${hpDelta} Energia) e bloqueia a saída.`,
      ],
      low: [
        `Você ganha distância, mas a porta de emergência emperra pela metade e você precisa buscar outro desvio (${hpDelta} Energia).`,
        `Os perseguidores conhecem os atalhos do bairro e fecham a esquina antes que você dobre a rua (${hpDelta} Energia).`,
      ],
      mid: [
        `Você consegue escapar do cerco saltando pela janela lateral, mas a queda cobra seu preço nos joelhos (${hpDelta} Energia).`,
        `Você despista a patrulha principal, porém precisa abandonar a cobertura e ficar exposto em área aberta (${hpDelta} Energia).`,
      ],
      high: [
        `Com reflexos impressionantes e **${traitUsed}**, você salta entre plataformas, fecha a comporta atrás de si e deixa os perseguidores para trás!`,
        `Você transforma a fuga em vantagem tática, encontrando uma passagem elevada que dá vista para todo o setor.`,
      ],
    },
    protect: {
      crit_fail: [
        `A barreira oscila e rompe no momento crítico; o impacto atravessa sua defesa e atinge você em cheio (${hpDelta} Energia)!`,
        `Ao tentar cobrir a retaguarda, um disparo lateral ricocheteia e deixa ${allyName} preso sob escombros (${hpDelta} Energia).`,
      ],
      low: [
        `Você ergue a defesa a tempo de evitar o pior, mas o recuo da explosão empurra você contra a parede (${hpDelta} Energia).`,
        `Sua postura defensiva segura a frente, porém o inimigo começa a contornar pelo flanco desprotegido (${hpDelta} Energia).`,
      ],
      mid: [
        `Você absorve o golpe que atingiria o grupo e mantém a posição firme, sentindo o peso do impacto (${hpDelta} Energia).`,
        `A proteção funciona e ganha tempo precioso, mas drena sua concentração para o próximo movimento (${hpDelta} Energia).`,
      ],
      high: [
        `Usando **${traitUsed}**, você cria uma defesa impenetrável que devolve a energia do ataque contra o próprio agressor!`,
        `Você protege todos ao redor sem um único arranhão e ainda restaura o ritmo da equipe (+${Math.max(0, hpDelta)} Energia).`,
      ],
    },
    item: {
      crit_fail: [
        `O frasco ou dispositivo estava adulterado! Ao ativá-lo, uma fumaça tóxica escapa na sua direção (${hpDelta} Energia).`,
        `O artefato entra em curto e queima na sua mão (${hpDelta} Energia), chamando atenção pelo clarão súbito.`,
      ],
      low: [
        `O item falha por falta de carga completa — solta apenas faíscas fracas e obriga você a improvisar (${hpDelta} Energia).`,
        `Você tenta usar o recurso na pressa, mas a trava de segurança não abre no primeiro segundo (${hpDelta} Energia).`,
      ],
      mid: [
        `O item cumpre seu papel no momento decisivo, mas a reação instável deixa um efeito colateral leve (${hpDelta} Energia).`,
        `Você ativa o equipamento com sucesso parcial: resolve o problema imediato, porém ele fica sem cargas para o resto da cena.`,
      ],
      high: [
        `Você combina o item com **${traitUsed}** de forma genial, multiplicando o efeito e virando o jogo a seu favor (+${Math.max(0, hpDelta)} Energia)!`,
        `O recurso funciona com eficiência máxima e revela uma função oculta que abre novas possibilidades na missão.`,
      ],
    },
    skill: {
      crit_fail: [
        `A canalização sai de sintonia e ricocheteia contra você (${hpDelta} Energia), apagando as luzes do setor por completo!`,
        `No instante em que você invoca seu poder, ${rivalName} interfere no fluxo e transforma a energia contra o seu lado (${hpDelta} Energia).`,
      ],
      low: [
        `A habilidade falha no segundo decisivo porque o campo magnético do local suga metade da sua energia (${hpDelta} Energia).`,
        `O poder ativa tarde demais: o alvo já saiu do alcance e você fica exposto por um instante (${hpDelta} Energia).`,
      ],
      mid: [
        `Você libera **${traitUsed}** e alcança seu objetivo, mas o desgaste da técnica pesa nos seus ombros (${hpDelta} Energia).`,
        `A habilidade rompe o obstáculo principal, porém a onda de choque rachou o teto e começou a soltar detritos (${hpDelta} Energia).`,
      ],
      high: [
        `Um espetáculo de precisão! **${traitUsed}** ressoa com o emblema da **${guildName}**, varrendo a ameaça e abrindo um portal de vantagem!`,
        `Você domina o fluxo de energia com maestria absoluta, impressionando até seus adversários e assumindo o controle da cena.`,
      ],
    },
    explore: {
      crit_fail: [
        `Ao avançar sem cobertura ${scene.setting}, você ativa ${scene.hazard} e sofre o impacto direto (${hpDelta} Energia)!`,
        `Um passo em falso revela que aquela área era uma armadilha montada para atrair membros da **${guildName}** (${hpDelta} Energia).`,
      ],
      low: [
        `Você tenta avançar por ali, mas encontra uma passagem bloqueada por dentro e sinais recentes de combate (${hpDelta} Energia).`,
        `A movimentação chama a atenção de um batedor escondido nas vigas acima de você (${hpDelta} Energia).`,
      ],
      mid: [
        `Você encontra uma nova rota ${scene.setting}, mas precisa atravessar uma zona perigosa que cobra parte da sua energia (${hpDelta} Energia).`,
        `Seu avanço revela um detalhe importante sobre o plano inimigo, embora o tempo esteja se esgotando (${hpDelta} Energia).`,
      ],
      high: [
        `Seu instinto guia você direto para uma vantagem escondida ${scene.setting}, usando **${traitUsed}** para surpreender qualquer vigia!`,
        `Você descobre um atalho estratégico que coloca toda a cena sob sua perspectiva.`,
      ],
    },
  };

  const primaryText = pickUnused(
    outcomeBeats[intent][tier],
    historyTexts,
    turnIdx + diceRoll.d20
  );

  // 2. Reação viva dos NPCs do mapa (Aliado, Rival, Mentor) sem repetir falas
  const npcReactions: string[] = [];
  if (rival && (turnIdx % 2 === 0 || tier === 'crit_fail' || tier === 'low')) {
    npcReactions.push(
      `**${rival.name}** (${rival.role}) observa a movimentação e já prepara uma manobra para cortar seu caminho.`,
      `Das sombras, **${rival.name}** solta uma risada seca: *"Vamos ver até onde essa sua sorte aguenta, ${player.name}."*`,
      `**${rival.name}** tenta sabotar a saída principal usando suas próprias técnicas de ${rival.role}.`
    );
  }
  if (ally) {
    npcReactions.push(
      `Ao seu lado, **${ally.name}** (${ally.role}) ajusta a posição: *"Estou com você — só me diga se vamos avançar ou segurar aqui!"*`,
      `**${ally.name}** aponta para uma abertura próxima a ${scene.hazard}: *"Se agirmos juntos agora, podemos virar essa mesa!"*`,
      `Mesmo tenso, **${ally.name}** cobre seu flanco e mantém os olhos atentos no movimento ao redor.`
    );
  }
  if (mentor) {
    npcReactions.push(
      `Você lembra do conselho de **${mentor.name}**: *"Quando o caos começar, olhe para o que ninguém está protegendo."*`,
      `**${mentor.name}** envia um sinal discreto pelo comunicador indicando que há algo valioso escondido ${scene.setting}.`
    );
  }
  if (npcReactions.length === 0) {
    npcReactions.push(
      `O ambiente muda rapidamente ${scene.setting}, e novas figuras começam a se aproximar da cena.`,
      `Entre as sombras, passos apressados indicam que você tem poucos segundos antes da próxima virada.`
    );
  }

  const npcBeat = pickUnused(npcReactions, historyTexts, turnIdx + 3);

  // 3. 3 sugestões novas e específicas para aquele exato momento
  const suggestedActions: string[] = [];

  if (tier === 'crit_fail' || tier === 'low') {
    suggestedActions.push(
      ally
        ? `Pedir cobertura a ${ally.name} para sair da zona de perigo`
        : `Usar ${traitUsed} para conter o contratempo imediatamente`,
      `Observar ${scene.hazard} e usar isso contra os inimigos`,
      rival
        ? `Mudar de tática e tentar enganar ${rival.name}`
        : `Recuar estrategicamente para uma passagem lateral`
    );
  } else if (tier === 'mid') {
    suggestedActions.push(
      `Aproveitar a brecha antes que os reforços cheguem`,
      mentor
        ? `Seguir a pista de ${mentor.name} e investigar o setor oculto`
        : `Negociar rapidamente antes que a situação piore`,
      `Usar um item ou habilidade para recuperar o controle`
    );
  } else {
    suggestedActions.push(
      rival
        ? `Pressionar ${rival.name} enquanto você tem a vantagem`
        : `Avançar para o objetivo principal da ${guildName}`,
      `Investigar os segredos escondidos ${scene.setting}`,
      ally
        ? `Coordenar um movimento final com ${ally.name}`
        : `Interrogar ou convencer quem ficou para trás`
    );
  }

  return {
    text: `${primaryText}\n\n${npcBeat} O que você faz agora?`,
    suggestedActions,
  };
}

import React, { useState, useEffect, useRef } from 'react';
import {
  Character,
  Connection,
  Gender,
  PortraitStyle,
  RPGMessage,
} from '../types';
import {
  evaluateAutomaticRoll,
  generateInitialScene,
  generateLocalGMTurn,
} from '../utils/localGameMaster';
import { CharacterPortraitCanvas } from './CharacterPortraitCanvas';
import {
  Dices,
  Heart,
  RotateCcw,
  Send,
  Sparkles,
  User,
  UserCheck,
  Users,
  Zap,
  ArrowLeft,
} from 'lucide-react';

interface RPGGamemasterDrawerProps {
  isOpen: boolean;
  onToggle: () => void;
  characters: Character[];
  connections: Connection[];
  portraitStyle: PortraitStyle;
  apiKey?: string;
}

const MAX_HP = 100;

export const RPGGamemasterDrawer: React.FC<RPGGamemasterDrawerProps> = ({
  isOpen,
  onToggle,
  characters,
  connections,
  portraitStyle,
  apiKey,
}) => {
  const [activePlayer, setActivePlayer] = useState<Character | null>(null);
  const [hp, setHp] = useState<number>(MAX_HP);
  const [messages, setMessages] = useState<RPGMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  // Opção A: Criar/jogar como você mesmo na hora
  const [customName, setCustomName] = useState('');
  const [customRole, setCustomRole] = useState('Viajante do Vazio');
  const [customGender, setCustomGender] = useState<Gender>('male');

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const existingProtagonist = characters.find((c) => c.isProtagonist) || null;

  // Keep activePlayer synced if user edits their card on the map
  useEffect(() => {
    if (!activePlayer) return;
    const updated = characters.find((c) => c.id === activePlayer.id);
    if (updated) {
      setActivePlayer(updated);
    }
  }, [characters, activePlayer]);

  // Scroll to bottom on new message
  useEffect(() => {
    if (isOpen && activePlayer) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, activePlayer]);

  if (!isOpen) return null;

  const startAdventureWith = (chosen: Character) => {
    setActivePlayer(chosen);
    setHp(MAX_HP);
    setInputText('');
    const initialScene = generateInitialScene(chosen, characters, connections);
    setMessages([
      {
        id: `msg-${Date.now()}`,
        sender: 'dm',
        text: initialScene.text,
        suggestedActions: initialScene.suggestedActions,
        timestamp: Date.now(),
      },
    ]);
  };

  const handleStartCustomPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;

    const seed = Math.floor(Math.random() * 1000000);
    const customChar: Character = {
      id: `session-player-${Date.now()}`,
      name: customName.trim(),
      role: customRole.trim() || 'Aventureiro(a)',
      gender: customGender,
      guild: 'Independente',
      isProtagonist: true,
      summary: `${customName.trim()} entrou na aventura como ${customRole.trim() || 'Aventureiro(a)'}.`,
      traits: [
        { id: 't-self-1', label: 'Vontade Indomável', icon: '✨' },
        { id: 't-self-2', label: 'Instinto Rápido', icon: '⚡' },
        { id: 't-self-3', label: 'Visão Estratégica', icon: '🧠' },
      ],
      x: 0,
      y: 0,
      realisticSeed: seed,
      pixelSeed: seed,
    };

    startAdventureWith(customChar);
  };

  const handleChangeCharacter = () => {
    setActivePlayer(null);
    setMessages([]);
    setHp(MAX_HP);
    setInputText('');
  };

  const handleRestartAdventure = () => {
    if (!activePlayer) return;
    startAdventureWith(activePlayer);
  };

  const handleSendAction = async (actionText: string) => {
    if (!actionText.trim() || isThinking || !activePlayer) return;

    const cleanAction = actionText.trim();

    // 1. Append player message (sem dado manual)
    const playerMsg: RPGMessage = {
      id: `msg-p-${Date.now()}`,
      sender: 'player',
      text: cleanAction,
      timestamp: Date.now(),
    };

    const nextHistory = [...messages, playerMsg];
    setMessages(nextHistory);
    setInputText('');
    setIsThinking(true);

    // 2. Mestre rola o d20 automaticamente nos bastidores com bônus das características/guilda
    const autoResult = evaluateAutomaticRoll(activePlayer, cleanAction);
    const nextHp = Math.max(0, Math.min(MAX_HP, hp + autoResult.hpDelta));

    try {
      if (apiKey && apiKey.trim().length > 10) {
        try {
          const gmResponse = await callGeminiGM(
            activePlayer,
            cleanAction,
            autoResult.diceRoll,
            autoResult.hpDelta,
            nextHp,
            characters,
            connections,
            nextHistory.slice(-6),
            apiKey
          );

          setHp(nextHp);
          setMessages((prev) => [
            ...prev,
            {
              id: `msg-dm-${Date.now()}`,
              sender: 'dm',
              text: gmResponse.text,
              diceRoll: autoResult.diceRoll,
              hpDelta: autoResult.hpDelta,
              suggestedActions: gmResponse.suggestedActions,
              timestamp: Date.now(),
            },
          ]);
          setIsThinking(false);
          return;
        } catch (e) {
          console.warn('Gemini GM failed, using local narrative engine:', e);
        }
      }

      // 3. Fallback local: Mestre narrativo em 2ª pessoa + badge do d20 automático
      setTimeout(() => {
        const localResponse = generateLocalGMTurn(
          activePlayer,
          cleanAction,
          autoResult,
          characters,
          connections,
          nextHistory,
          nextHp
        );
        setHp(nextHp);
        setMessages((prev) => [
          ...prev,
          {
            id: `msg-dm-${Date.now()}`,
            sender: 'dm',
            text: localResponse.text,
            diceRoll: autoResult.diceRoll,
            hpDelta: autoResult.hpDelta,
            suggestedActions: localResponse.suggestedActions,
            timestamp: Date.now(),
          },
        ]);
        setIsThinking(false);
      }, 450);
    } catch {
      setIsThinking(false);
    }
  };

  const hpBarColor =
    hp > 60
      ? 'bg-emerald-500'
      : hp > 30
      ? 'bg-amber-500'
      : 'bg-rose-500';

  const latestDmMessage = [...messages].reverse().find((m) => m.sender === 'dm');
  const dynamicSuggestions = latestDmMessage?.suggestedActions?.length
    ? latestDmMessage.suggestedActions
    : [
        'Observar os arredores com atenção',
        'Conversar com quem está próximo',
        'Preparar minha próxima habilidade',
      ];

  return (
    <div className="pointer-events-auto w-full mb-2 flex flex-col h-[470px] max-h-[75vh] rounded-2xl bg-[#121217]/95 backdrop-blur-xl border border-purple-500/40 shadow-[0_-10px_35px_rgba(0,0,0,0.85)] animate-slide-up text-slate-100 overflow-hidden">
      {/* Drawer Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#09090B]/90 border-b border-[#27272A] shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-[0_0_10px_rgba(168,85,247,0.4)]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-xs uppercase tracking-wider text-white">
                {activePlayer ? 'Mestre de RPG IA • Sessão Narrativa' : 'Jogar com IA • Escolha seu Personagem'}
              </h3>
              {apiKey ? (
                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                  Gemini AI
                </span>
              ) : (
                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-purple-500/15 border border-purple-500/30 text-purple-300">
                  Mestre Local
                </span>
              )}
            </div>
            <p className="text-[10px] text-zinc-400">
              {activePlayer
                ? 'Você descreve suas ações — o Mestre rola os dados e narra as consequências.'
                : 'Assuma o controle de um personagem antes de iniciar a aventura.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {activePlayer && (
            <>
              <button
                type="button"
                onClick={handleChangeCharacter}
                title="Voltar para escolha de personagem"
                className="flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-3 h-3 text-amber-400" />
                <span>Trocar</span>
              </button>
              <button
                type="button"
                onClick={handleRestartAdventure}
                title="Reiniciar Aventura / Gerar Nova Cena"
                className="flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
              >
                <RotateCcw className="w-3 h-3 text-purple-400" />
                <span>Nova Cena</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onToggle}
            className="text-xs font-semibold px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white"
          >
            Fechar
          </button>
        </div>
      </div>

      {/* TELA 1: SELETOR DE PERSONAGEM */}
      {!activePlayer ? (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Opção A — Jogar como Você Mesmo */}
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-950/30 via-[#181822] to-purple-950/30 border border-amber-500/30 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">
                    Opção A — Jogar como Você Mesmo
                  </h4>
                  <p className="text-[11px] text-zinc-400">
                    Use seu perfil de protagonista ou crie seu avatar na hora.
                  </p>
                </div>
              </div>

              {existingProtagonist && (
                <button
                  type="button"
                  onClick={() => startAdventureWith(existingProtagonist)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-[0_0_15px_rgba(251,191,36,0.35)] transition-all active:scale-95"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Usar "{existingProtagonist.name}"</span>
                </button>
              )}
            </div>

            <form onSubmit={handleStartCustomPlayer} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="text"
                placeholder="Seu Nome (ex: Arthur)..."
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="sm:col-span-4 px-3 py-1.5 rounded-xl bg-[#09090B] border border-[#27272A] text-xs text-white focus:outline-none focus:border-amber-400"
              />

              <input
                type="text"
                placeholder="Estilo / Classe (ex: Viajante)..."
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                className="sm:col-span-3 px-3 py-1.5 rounded-xl bg-[#09090B] border border-[#27272A] text-xs text-white focus:outline-none focus:border-amber-400"
              />

              <div className="sm:col-span-3 flex items-center p-0.5 rounded-xl bg-[#09090B] border border-[#27272A] text-[11px]">
                <button
                  type="button"
                  onClick={() => setCustomGender('male')}
                  className={`flex-1 py-1 rounded-lg font-semibold transition-all ${
                    customGender === 'male'
                      ? 'bg-sky-600/40 text-sky-200 border border-sky-500/40'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  ♂ Masc
                </button>
                <button
                  type="button"
                  onClick={() => setCustomGender('female')}
                  className={`flex-1 py-1 rounded-lg font-semibold transition-all ${
                    customGender === 'female'
                      ? 'bg-pink-600/40 text-pink-200 border border-pink-500/40'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  ♀ Fem
                </button>
                <button
                  type="button"
                  onClick={() => setCustomGender('other')}
                  className={`flex-1 py-1 rounded-lg font-semibold transition-all ${
                    customGender === 'other'
                      ? 'bg-purple-600/40 text-purple-200 border border-purple-500/40'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  ✦ Neutro
                </button>
              </div>

              <button
                type="submit"
                disabled={!customName.trim()}
                className="sm:col-span-2 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs disabled:opacity-40 transition-all active:scale-95"
              >
                Começar
              </button>
            </form>
          </div>

          {/* Opção B — Escolher um Personagem do Mapa */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-400" />
              <h4 className="text-xs font-bold text-white">
                Opção B — Escolher um Personagem do Mapa ({characters.length})
              </h4>
            </div>
            <p className="text-[11px] text-zinc-400">
              Clique em qualquer carta abaixo para assumir o papel dela. Os demais personagens do mapa serão controlados pelo Mestre como aliados, mentores ou inimigos.
            </p>

            {characters.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#181822] border border-[#27272A] text-center text-xs text-zinc-400">
                Nenhum personagem no mapa ainda. Crie um na Opção A acima ou adicione cartas no universo.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {characters.map((char) => (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => startAdventureWith(char)}
                    className="group flex items-center gap-3 p-2.5 rounded-xl bg-[#181822] hover:bg-purple-950/35 border border-[#27272A] hover:border-purple-500/50 text-left transition-all active:scale-[0.99]"
                  >
                    <CharacterPortraitCanvas
                      character={char}
                      portraitStyle={portraitStyle}
                      alt={char.name}
                      className="w-12 h-12 rounded-xl object-cover border border-purple-500/30 bg-[#09090B] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-white truncate group-hover:text-purple-200">
                          {char.name}
                        </span>
                        {char.isProtagonist && (
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                            Você
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-purple-300/90 truncate">{char.role}</p>
                      <p className="text-[10px] text-zinc-400 truncate">
                        Guilda: {char.guild || char.faction || 'Independente'}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* TELA 2: CHAT NARRATIVO COM BARRA DE STATUS DO JOGADOR */
        <>
          {/* Barra Discreta de Status do Jogador */}
          <div className="px-4 py-2 bg-[#16161F] border-b border-[#27272A] flex items-center justify-between gap-3 flex-wrap shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <CharacterPortraitCanvas
                character={activePlayer}
                portraitStyle={portraitStyle}
                alt={activePlayer.name}
                className="w-9 h-9 rounded-lg object-cover border border-purple-500/40 bg-[#09090B] shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white truncate">
                    {activePlayer.name}
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-500/15 border border-purple-500/30 text-purple-300 truncate">
                    {activePlayer.guild || activePlayer.faction || 'Independente'}
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                  {(activePlayer.traits || []).slice(0, 3).map((t) => (
                    <span
                      key={t.id}
                      className="text-[10px] px-1.5 py-0.2 rounded bg-[#09090B] border border-[#27272A] text-zinc-300"
                    >
                      {t.icon || '✦'} {t.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Marcador de Vida / Energia */}
            <div className="flex items-center gap-2 shrink-0">
              <Heart className={`w-3.5 h-3.5 ${hp > 30 ? 'text-rose-400' : 'text-rose-500 animate-pulse'}`} />
              <div className="w-28">
                <div className="flex items-center justify-between text-[10px] font-mono mb-0.5">
                  <span className="text-zinc-400">Energia</span>
                  <span className="font-bold text-white">{hp}/{MAX_HP}</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#09090B] border border-[#27272A] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${hpBarColor}`}
                    style={{ width: `${hp}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Área de Mensagens */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 font-sans text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'player' ? 'items-end' : 'items-start'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  {msg.sender === 'player' ? (
                    <>
                      <span className="text-[10px] font-bold text-purple-300">
                        Você ({activePlayer.name})
                      </span>
                      <User className="w-3 h-3 text-purple-400" />
                    </>
                  ) : (
                    <>
                      <Zap className="w-3 h-3 text-amber-400" />
                      <span className="text-[10px] font-bold text-amber-300">
                        Mestre da Aventura
                      </span>
                    </>
                  )}
                </div>

                <div
                  className={`p-3 rounded-2xl max-w-[88%] leading-relaxed ${
                    msg.sender === 'player'
                      ? 'bg-purple-950/50 border border-purple-500/40 text-purple-100 rounded-tr-none'
                      : 'bg-[#181822] border border-[#27272A] text-zinc-200 rounded-tl-none shadow-md'
                  }`}
                >
                  {/* Badge visual do d20 rolado automaticamente pelo Mestre */}
                  {msg.sender === 'dm' && msg.diceRoll && (
                    <div className="mb-2.5 pb-2 border-b border-[#27272A] flex items-center flex-wrap gap-1.5 text-[10px] font-mono">
                      <span className="px-2 py-0.5 rounded-md bg-black/60 border border-purple-500/40 text-purple-200 font-bold flex items-center gap-1">
                        <Dices className="w-3 h-3 text-amber-400" />
                        {msg.diceRoll.testName || 'Teste'} (d20): {msg.diceRoll.d20} + {msg.diceRoll.modifier} = {msg.diceRoll.total}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded font-bold ${
                          msg.diceRoll.outcome === 'crit'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : msg.diceRoll.outcome === 'success'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : msg.diceRoll.outcome === 'partial'
                            ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                            : msg.diceRoll.outcome === 'fail'
                            ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                            : 'bg-rose-500/25 text-rose-300 border border-rose-500/50'
                        }`}
                      >
                        {msg.diceRoll.outcome === 'crit'
                          ? 'Sucesso Crítico!'
                          : msg.diceRoll.outcome === 'success'
                          ? 'Sucesso!'
                          : msg.diceRoll.outcome === 'partial'
                          ? 'Sucesso Parcial'
                          : msg.diceRoll.outcome === 'fail'
                          ? 'Falha'
                          : 'Falha Crítica!'}
                      </span>
                    </div>
                  )}

                  {msg.text.split('\n').map((line, idx) => (
                    <p key={idx} className={idx > 0 ? 'mt-1.5' : ''}>
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="flex items-center gap-2 text-zinc-400 text-xs py-1">
                <div className="w-3.5 h-3.5 border-2 border-purple-500/30 border-t-purple-400 rounded-full animate-spin" />
                <span className="font-mono text-[11px]">
                  O Mestre está avaliando sua ação e rolando os dados...
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Rodapé: Sugestões Dinâmicas de Ação + Input Livre (Sem Botão Manual de Dado) */}
          <div className="p-3 bg-[#09090B] border-t border-[#27272A] space-y-2 shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {dynamicSuggestions.map((suggestion, idx) => (
                <button
                  key={`${idx}-${suggestion.slice(0, 16)}`}
                  type="button"
                  onClick={() => handleSendAction(suggestion)}
                  disabled={isThinking}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-500/10 hover:bg-purple-500/25 border border-purple-500/30 text-purple-200 text-[11px] font-semibold transition-all active:scale-95 shrink-0"
                >
                  <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>{suggestion}</span>
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendAction(inputText);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Descreva o que você quer fazer (ex: Esgueiro-me pelas sombras para surpreender o rival)..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#121217] border border-[#27272A] text-xs text-white focus:outline-none focus:border-purple-500 font-sans"
                disabled={isThinking}
              />

              <button
                type="submit"
                disabled={!inputText.trim() || isThinking}
                className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs shadow-[0_0_12px_rgba(168,85,247,0.4)] disabled:opacity-40 transition-all active:scale-95"
              >
                <span>Agir</span>
                <Send className="w-3 h-3" />
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
};

async function callGeminiGM(
  player: Character,
  action: string,
  roll: NonNullable<RPGMessage['diceRoll']>,
  hpDelta: number,
  nextHp: number,
  characters: Character[],
  connections: Connection[],
  recentHistory: RPGMessage[],
  apiKey: string
): Promise<{ text: string; suggestedActions: string[] }> {
  const charDescriptions = characters
    .filter((c) => c.id !== player.id)
    .map(
      (c) =>
        `- ${c.name} (${c.role}, Guilda: ${c.guild || c.faction || 'Independente'}, Atributos: ${c.traits
          .map((t) => t.label)
          .join(', ')})`
    )
    .join('\n');

  const connDescriptions = connections
    .map((conn) => {
      const from = characters.find((c) => c.id === conn.fromId)?.name;
      const to = characters.find((c) => c.id === conn.toId)?.name;
      if (!from || !to) return null;
      return `- ${from} e ${to}: ${conn.label} (${conn.type})`;
    })
    .filter(Boolean)
    .join('\n');

  const historyText = recentHistory
    .map((m) => `${m.sender === 'player' ? 'Jogador' : 'Mestre'}: ${m.text}`)
    .join('\n');

  const systemPrompt = `Você é um Mestre de RPG experiente, descritivo, imprevisível e cinematográfico.
Regras obrigatórias:
1. Narre SEMPRE em segunda pessoa ("Você entra...", "Seu rival bloqueia...", "Seu aliado avisa...").
2. É PROIBIDO repetir estruturas de frase, cenários, obstáculos ou falas já usadas nos turnos anteriores.
3. Reaja diretamente à intenção exata do jogador e ao resultado do dado:
   - Falha Crítica (1–4): algo inesperado sai do controle (armadilha, emboscada, pista falsa, aliado em apuros).
   - Falha (5–10): o plano falha por um detalhe concreto (guarda desconfia, magia oscila, porta trancada por dentro).
   - Sucesso Parcial (11–15): consegue o que queria, mas com custo ou dilema.
   - Sucesso / Crítico (16–20+): execução cinematográfica usando características/guilda e abrindo nova oportunidade.
4. Use ativamente os NPCs reais do mapa pelo nome, papel e relação (aliados apoiam ou discordam, mentores dão pistas, inimigos sabotam).
5. Nunca escreva o número do dado na narrativa (ele já aparece em um badge visual acima da sua fala).
6. Termine com uma situação aberta e envolvente, seguida EXATAMENTE pelo bloco:
[SUGESTÕES]
- Ação específica 1 para este momento
- Ação específica 2 para este momento
- Ação específica 3 para este momento`;

  const userPrompt = `Jogador Atual: ${player.name} (${player.role}, Guilda: ${player.guild || player.faction || 'Independente'})
Características: ${player.traits.map((t) => t.label).join(', ')}
Energia após o turno: ${nextHp}/100 (${hpDelta >= 0 ? `+${hpDelta}` : hpDelta})

NPCs do Mapa:
${charDescriptions || 'Nenhum outro personagem cadastrado.'}

Relações do Mapa:
${connDescriptions || 'Sem conexões registradas.'}

Histórico recente da aventura (NÃO repita situações já narradas):
${historyText}

Ação do Jogador: "${action}"
Resultado do ${roll.testName || 'Teste'}: ${roll.outcome} (Total ${roll.total})`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ parts: [{ text: userPrompt }] }],
    }),
  });

  if (!res.ok) throw new Error('API failed');
  const data = await res.json();
  const rawText: string =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ||
    'Você executa sua ação e o ambiente reage imediatamente. O que você faz agora?';

  const parts = rawText.split(/\[SUGEST[ÕO]ES\]/i);
  const narrativeText = parts[0].trim();
  const parsedSuggestions = parts[1]
    ? parts[1]
        .split('\n')
        .map((line) => line.replace(/^[-*•\d.)\s]+/, '').trim())
        .filter((line) => line.length > 3)
        .slice(0, 3)
    : [];

  return {
    text: narrativeText,
    suggestedActions:
      parsedSuggestions.length > 0
        ? parsedSuggestions
        : [
            'Investigar a consequência imediata',
            'Reagir ao movimento do adversário',
            'Coordenar o próximo passo com aliados',
          ],
  };
}

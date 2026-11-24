import React, { useState, useEffect, useRef } from 'react';
import {
  Character,
  Connection,
  RPGMessage,
} from '../types';
import { generateInitialScene, generateLocalGMTurn } from '../utils/localGameMaster';
import {
  Dices,
  Swords,
  Shield,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  User,
  Zap,
} from 'lucide-react';

interface RPGGamemasterDrawerProps {
  isOpen: boolean;
  onToggle: () => void;
  characters: Character[];
  connections: Connection[];
  apiKey?: string;
}

type DiceRollType = NonNullable<RPGMessage['diceRoll']>;

export const RPGGamemasterDrawer: React.FC<RPGGamemasterDrawerProps> = ({
  isOpen,
  onToggle,
  characters,
  connections,
  apiKey,
}) => {
  const [messages, setMessages] = useState<RPGMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [lastRoll, setLastRoll] = useState<DiceRollType | null>(null);
  const [isRolling, setIsRolling] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Identify active protagonist / player character
  const player =
    characters.find((c) => c.isProtagonist) || characters[0] || null;

  // Initialize Scene when opened or when player changes
  useEffect(() => {
    if (!player) return;
    if (messages.length === 0) {
      const initialSceneText = generateInitialScene(player, characters, connections);
      setMessages([
        {
          id: `msg-${Date.now()}`,
          sender: 'dm',
          text: initialSceneText,
          timestamp: Date.now(),
        },
      ]);
    }
  }, [player, characters, connections]);

  // Scroll to bottom on new message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleRollD20 = (): DiceRollType => {
    setIsRolling(true);
    const d20 = Math.floor(Math.random() * 20) + 1;
    const modifier = 2; // Basic trait proficiency bonus
    const total = d20 + modifier;

    let outcome: DiceRollType['outcome'] = 'partial';
    if (d20 === 20) outcome = 'crit';
    else if (d20 >= 15) outcome = 'success';
    else if (d20 >= 10) outcome = 'partial';
    else outcome = 'fail';

    const rollData: DiceRollType = { d20, modifier, total, outcome };
    setLastRoll(rollData);

    setTimeout(() => {
      setIsRolling(false);
    }, 600);

    return rollData;
  };

  const handleSendAction = async (actionText: string, forcedRoll?: RPGMessage['diceRoll']) => {
    if (!actionText.trim() || isThinking || !player) return;

    const roll = forcedRoll || lastRoll || handleRollD20();

    // 1. Append player message
    const playerMsg: RPGMessage = {
      id: `msg-p-${Date.now()}`,
      sender: 'player',
      text: actionText.trim(),
      diceRoll: roll,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, playerMsg]);
    setInputText('');
    setIsThinking(true);

    try {
      // If Gemini API Key exists, we can use Gemini for deep storytelling
      if (apiKey && apiKey.trim().length > 10) {
        try {
          const gmResponse = await callGeminiGM(
            player,
            actionText,
            roll,
            characters,
            connections,
            apiKey
          );
          setMessages((prev) => [
            ...prev,
            {
              id: `msg-dm-${Date.now()}`,
              sender: 'dm',
              text: gmResponse,
              timestamp: Date.now(),
            },
          ]);
          setIsThinking(false);
          return;
        } catch (e) {
          console.warn('Gemini GM failed, using local narrative engine:', e);
        }
      }

      // Local smart game master
      setTimeout(() => {
        const localResponse = generateLocalGMTurn(
          player,
          actionText,
          roll,
          characters,
          connections,
          messages.length
        );
        setMessages((prev) => [
          ...prev,
          {
            id: `msg-dm-${Date.now()}`,
            sender: 'dm',
            text: localResponse,
            timestamp: Date.now(),
          },
        ]);
        setIsThinking(false);
      }, 500);
    } catch {
      setIsThinking(false);
    }
  };

  const handleRestartAdventure = () => {
    if (!player) return;
    const initialSceneText = generateInitialScene(player, characters, connections);
    setMessages([
      {
        id: `msg-${Date.now()}`,
        sender: 'dm',
        text: initialSceneText,
        timestamp: Date.now(),
      },
    ]);
    setLastRoll(null);
  };

  return (
    <div className="pointer-events-auto w-full mb-2 flex flex-col h-[440px] max-h-[70vh] rounded-2xl bg-[#121217]/95 backdrop-blur-xl border border-purple-500/40 shadow-[0_-10px_35px_rgba(0,0,0,0.85)] animate-slide-up text-slate-100 overflow-hidden">
      {/* Drawer Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#09090B]/80 border-b border-[#27272A]">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-[0_0_10px_rgba(168,85,247,0.4)]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-xs uppercase tracking-wider text-white">
                Mestre de RPG IA • Aventura Integrada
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
            {player && (
              <p className="text-[10px] text-zinc-400">
                Jogando como: <strong className="text-purple-300">{player.name}</strong> ({player.role} da {player.guild || player.faction || 'Guilda'})
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRestartAdventure}
            title="Reiniciar Aventura / Gerar Nova Cena"
            className="flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3 h-3 text-purple-400" />
            <span>Nova Cena</span>
          </button>

          <button
            type="button"
            onClick={onToggle}
            className="text-xs font-semibold px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white"
          >
            Fechar
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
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
                  <span className="text-[10px] font-bold text-purple-300">Você ({player?.name})</span>
                  <User className="w-3 h-3 text-purple-400" />
                </>
              ) : (
                <>
                  <Zap className="w-3 h-3 text-amber-400" />
                  <span className="text-[10px] font-bold text-amber-300">Mestre da Aventura</span>
                </>
              )}
            </div>

            <div
              className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                msg.sender === 'player'
                  ? 'bg-purple-950/50 border border-purple-500/40 text-purple-100 rounded-tr-none'
                  : 'bg-[#181822] border border-[#27272A] text-zinc-200 rounded-tl-none shadow-md'
              }`}
            >
              {msg.text.split('\n').map((line, idx) => (
                <p key={idx} className={idx > 0 ? 'mt-1.5' : ''}>
                  {line}
                </p>
              ))}

              {/* Dice roll badge if present */}
              {msg.diceRoll && (
                <div className="mt-2 pt-2 border-t border-purple-500/30 flex items-center gap-2 text-[10px] font-mono">
                  <span className="px-1.5 py-0.5 rounded bg-black/60 border border-purple-500/40 text-purple-300 font-bold flex items-center gap-1">
                    <Dices className="w-3 h-3 text-amber-400" />
                    d20 = {msg.diceRoll.d20}
                  </span>
                  <span>+ {msg.diceRoll.modifier} (Bônus) = <strong>{msg.diceRoll.total}</strong></span>
                  <span
                    className={`px-1.5 py-0.2 rounded font-bold ${
                      msg.diceRoll.outcome === 'crit'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : msg.diceRoll.outcome === 'success'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : msg.diceRoll.outcome === 'partial'
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    {msg.diceRoll.outcome === 'crit'
                      ? 'CRÍTICO!'
                      : msg.diceRoll.outcome === 'success'
                      ? 'SUCESSO'
                      : msg.diceRoll.outcome === 'partial'
                      ? 'PARCIAL'
                      : 'FALHA'}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}

        {isThinking && (
          <div className="flex items-center gap-2 text-zinc-400 text-xs py-1">
            <div className="w-3.5 h-3.5 border-2 border-purple-500/30 border-t-purple-400 rounded-full animate-spin" />
            <span className="font-mono text-[11px]">O Mestre está tecendo o próximo turno...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Footer Controls: Quick Actions + d20 Roll + Free Input */}
      <div className="p-3 bg-[#09090B] border-t border-[#27272A] space-y-2">
        {/* Row 1: Quick Action Chips + Roll d20 button */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 scrollbar-none">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleSendAction(`Ataco o perigo imediato com minhas habilidades de ${player?.role}!`)}
              disabled={isThinking}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 border border-rose-500/30 text-rose-300 text-xs font-semibold transition-all active:scale-95"
            >
              <Swords className="w-3 h-3 text-rose-400" />
              <span>Atacar / Agir</span>
            </button>

            <button
              type="button"
              onClick={() => handleSendAction(`Defendo a posição e ativo minha habilidade de ${player?.traits[0]?.label || 'defesa'}!`)}
              disabled={isThinking}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-300 text-xs font-semibold transition-all active:scale-95"
            >
              <Shield className="w-3 h-3 text-emerald-400" />
              <span>Defender</span>
            </button>

            <button
              type="button"
              onClick={() => handleSendAction(`Tento negociar ou peço auxílio estratégico aos aliados da minha Guilda!`)}
              disabled={isThinking}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/30 border border-sky-500/30 text-sky-300 text-xs font-semibold transition-all active:scale-95"
            >
              <MessageSquare className="w-3 h-3 text-sky-400" />
              <span>Falar / Pedir Ajuda</span>
            </button>
          </div>

          {/* Dedicated d20 Roll button */}
          <button
            type="button"
            onClick={() => handleRollD20()}
            disabled={isRolling || isThinking}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition-all active:scale-95 shrink-0 shadow-sm ${
              isRolling ? 'animate-bounce' : ''
            }`}
          >
            <Dices className={`w-3.5 h-3.5 text-amber-400 ${isRolling ? 'animate-spin' : ''}`} />
            <span>{isRolling ? 'Rolando...' : '🎲 Rolar d20'}</span>
            {lastRoll && !isRolling && (
              <span className="font-mono text-[10px] opacity-80">({lastRoll.d20})</span>
            )}
          </button>
        </div>

        {/* Row 2: Free text input */}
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
            placeholder="Digite o que seu personagem quer fazer (ex: Conjuro uma distração e salto para o telhado)..."
            className="flex-1 px-3 py-2 rounded-xl bg-[#121217] border border-[#27272A] text-xs text-white focus:outline-none focus:border-purple-500 font-sans"
            disabled={isThinking}
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isThinking}
            className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs shadow-[0_0_12px_rgba(168,85,247,0.4)] disabled:opacity-40 transition-all active:scale-95"
          >
            <span>Enviar</span>
            <Send className="w-3 h-3" />
          </button>
        </form>
      </div>
    </div>
  );
};

async function callGeminiGM(
  player: Character,
  action: string,
  roll: DiceRollType,
  characters: Character[],
  connections: Connection[],
  apiKey: string
): Promise<string> {
  const charDescriptions = characters
    .map((c) => `- ${c.name} (${c.role}, Guilda: ${c.guild || 'Independente'}, Atributos: ${c.traits.map((t) => t.label).join(', ')})`)
    .join('\n');

  const connDescriptions = connections
    .map((conn) => {
      const from = characters.find((c) => c.id === conn.fromId)?.name;
      const to = characters.find((c) => c.id === conn.toId)?.name;
      return `- ${from} e ${to}: ${conn.label} (${conn.type})`;
    })
    .join('\n');

  const prompt = `Você é o Mestre de Jogo de RPG do CardVerse AI.
Personagens do mundo:
${charDescriptions}

Conexões e Guildas:
${connDescriptions}

Protagonista: ${player.name} (${player.role}, Guilda: ${player.guild || 'Independente'})
Ação do Jogador: "${action}"
Resultado do Dado: d20 = ${roll.d20} + ${roll.modifier} (Total: ${roll.total}, Resultado: ${roll.outcome})

Escreva uma resposta curta (1 a 2 parágrafos imersivos), narrativa, direta e empolgante descrevendo a consequência da ação baseada no resultado do dado e mencionando outros personagens ou a Guilda se pertinente. Termine convidando o jogador para o próximo passo.`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });

  if (!res.ok) throw new Error('API failed');
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Ação concluída com sucesso.';
}

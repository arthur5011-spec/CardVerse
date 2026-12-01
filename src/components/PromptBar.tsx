import React, { useState } from 'react';
import {
  Send,
  Settings,
  Sparkles,
  Cpu,
  KeyRound,
  Check,
  X,
  ChevronUp,
  ChevronDown,
  UserCheck,
  Sparkle,
  BookOpen,
  Gamepad2,
} from 'lucide-react';
import { Character, Connection, Gender, PortraitStyle } from '../types';
import { detectGenderFromText } from '../utils/nlpParser';
import { TutorialDrawer } from './TutorialDrawer';
import { RPGGamemasterDrawer } from './RPGGamemasterDrawer';

interface PromptBarProps {
  onSubmit: (prompt: string, gender?: Gender) => Promise<void>;
  onCreateProtagonist: (name: string, gender: Gender, role: string) => Promise<void>;
  isLoading: boolean;
  apiKey: string;
  onSaveApiKey: (key: string) => void;
  characters: Character[];
  connections: Connection[];
  portraitStyle: PortraitStyle;
}

const SAMPLE_PROMPTS = [
  'Vesper, alquimista cibernética, usa nano-poções e transmutação digital, Guilda do Eclipse, aliada de Kaelen',
  'Aeron, sentinela das estrelas, empunha lâmina de plasma, visão holográfica, Vanguardas Astrais, rival de Nyx',
  'Morgana, bruxa da tempestade, conjura raios negros e barreira cósmica, mentora de Lyra',
  'Draven, caçador cósmico, empunha canhão de plasma e invisibilidade, rival de Thorne',
  'Serafina, oráculo solar, magia de luz restauradora e clarividência, aliada de Lyra',
];

export const PromptBar: React.FC<PromptBarProps> = ({
  onSubmit,
  onCreateProtagonist,
  isLoading,
  apiKey,
  onSaveApiKey,
  characters,
  connections,
  portraitStyle,
}) => {
  const [input, setInput] = useState('');
  const [selectedGenderMode, setSelectedGenderMode] = useState<'auto' | Gender>('auto');

  // Active drawer: 'none' | 'suggestions' | 'tutorial' | 'play'
  const [activeDrawer, setActiveDrawer] = useState<'none' | 'suggestions' | 'tutorial' | 'play'>('none');

  // Settings modal state
  const [showSettings, setShowSettings] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(apiKey);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Protagonist mini-form state
  const [protoName, setProtoName] = useState('');
  const [protoGender, setProtoGender] = useState<Gender>('male');
  const [protoRole, setProtoRole] = useState('Viajante do Vazio');
  const [protoCreated, setProtoCreated] = useState(false);

  const detectedGender: Gender =
    selectedGenderMode === 'auto' ? detectGenderFromText(input) : selectedGenderMode;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const text = input;
    const finalGender: Gender = selectedGenderMode === 'auto' ? detectedGender : selectedGenderMode;
    setInput('');
    await onSubmit(text, finalGender);
  };

  const handleSelectQuickPrompt = (prompt: string) => {
    setInput(prompt);
  };

  const handleProtagonistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!protoName.trim() || isLoading) return;
    await onCreateProtagonist(protoName.trim(), protoGender, protoRole.trim() || 'Aventureiro');
    setProtoCreated(true);
    setTimeout(() => {
      setProtoCreated(false);
      setActiveDrawer('none');
    }, 1500);
  };

  const handleSaveKey = () => {
    onSaveApiKey(tempApiKey);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      setShowSettings(false);
    }, 1200);
  };

  const toggleDrawer = (drawer: 'suggestions' | 'tutorial' | 'play') => {
    setActiveDrawer((prev) => (prev === drawer ? 'none' : drawer));
  };

  return (
    <>
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-3xl flex flex-col items-center pointer-events-none">
        {/* Abas Retráteis Compactas com Setas (▲ / ▼) */}
        <div className="pointer-events-auto flex items-center gap-1 mb-[-1px] z-10 select-none">
          {/* Aba Sugestões */}
          <button
            type="button"
            onClick={() => toggleDrawer('suggestions')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-t-xl text-xs font-semibold backdrop-blur-md transition-all duration-200 border-t border-x ${
              activeDrawer === 'suggestions'
                ? 'bg-[#121217] text-purple-200 border-purple-500/50 shadow-[0_-4px_16px_rgba(168,85,247,0.3)]'
                : 'bg-[#121217]/85 text-zinc-400 hover:text-white border-[#27272A]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>Sugestões</span>
            {activeDrawer === 'suggestions' ? (
              <ChevronDown className="w-3.5 h-3.5 text-purple-400" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 text-zinc-400" />
            )}
          </button>

          {/* Aba Tutorial RPG */}
          <button
            type="button"
            onClick={() => toggleDrawer('tutorial')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-t-xl text-xs font-semibold backdrop-blur-md transition-all duration-200 border-t border-x ${
              activeDrawer === 'tutorial'
                ? 'bg-[#121217] text-purple-200 border-purple-500/50 shadow-[0_-4px_16px_rgba(168,85,247,0.3)]'
                : 'bg-[#121217]/85 text-zinc-400 hover:text-white border-[#27272A]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-sky-400" />
            <span>Tutorial RPG</span>
            {activeDrawer === 'tutorial' ? (
              <ChevronDown className="w-3.5 h-3.5 text-sky-400" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 text-zinc-400" />
            )}
          </button>

          {/* Aba Jogar com IA */}
          <button
            type="button"
            onClick={() => toggleDrawer('play')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-t-xl text-xs font-semibold backdrop-blur-md transition-all duration-200 border-t border-x ${
              activeDrawer === 'play'
                ? 'bg-[#121217] text-amber-200 border-amber-500/50 shadow-[0_-4px_16px_rgba(251,191,36,0.3)]'
                : 'bg-[#121217]/85 text-amber-300 hover:text-white border-[#27272A]'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>Jogar com IA</span>
            {activeDrawer === 'play' ? (
              <ChevronDown className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 text-amber-400" />
            )}
          </button>
        </div>

        {/* 1. Gaveta de Sugestões & Protagonista */}
        {activeDrawer === 'suggestions' && (
          <div className="pointer-events-auto w-full mb-2 p-4 rounded-2xl bg-[#121217]/95 backdrop-blur-xl border border-purple-500/40 shadow-[0_-10px_35px_rgba(0,0,0,0.8)] animate-slide-up space-y-4">
            {/* Card Destaque: "Criar Meu Personagem (Você)" */}
            <div className="p-3.5 rounded-xl bg-gradient-to-r from-purple-950/40 via-[#181824] to-indigo-950/30 border border-purple-500/30 shadow-inner">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white tracking-wide flex items-center gap-1.5">
                      Criar Meu Personagem (Você)
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        Protagonista
                      </span>
                    </h4>
                    <p className="text-[11px] text-zinc-400">
                      Adiciona seu próprio perfil ao centro do universo com arte de alta qualidade.
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleProtagonistSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Seu Nome (ex: Arthur)..."
                  value={protoName}
                  onChange={(e) => setProtoName(e.target.value)}
                  className="sm:col-span-4 px-3 py-1.5 rounded-xl bg-[#09090B] border border-[#27272A] text-xs text-white focus:outline-none focus:border-amber-400"
                />

                <input
                  type="text"
                  placeholder="Classe (ex: Viajante do Vazio)..."
                  value={protoRole}
                  onChange={(e) => setProtoRole(e.target.value)}
                  className="sm:col-span-3 px-3 py-1.5 rounded-xl bg-[#09090B] border border-[#27272A] text-xs text-white focus:outline-none focus:border-amber-400"
                />

                <div className="sm:col-span-3 flex items-center p-0.5 rounded-xl bg-[#09090B] border border-[#27272A] text-xs">
                  <button
                    type="button"
                    onClick={() => setProtoGender('male')}
                    className={`flex-1 py-1 rounded-lg font-semibold transition-all ${
                      protoGender === 'male'
                        ? 'bg-sky-600/40 text-sky-200 border border-sky-500/40'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    ♂ Masc
                  </button>
                  <button
                    type="button"
                    onClick={() => setProtoGender('female')}
                    className={`flex-1 py-1 rounded-lg font-semibold transition-all ${
                      protoGender === 'female'
                        ? 'bg-pink-600/40 text-pink-200 border border-pink-500/40'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    ♀ Fem
                  </button>
                  <button
                    type="button"
                    onClick={() => setProtoGender('other')}
                    className={`flex-1 py-1 rounded-lg font-semibold transition-all ${
                      protoGender === 'other'
                        ? 'bg-purple-600/40 text-purple-200 border border-purple-500/40'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    ✦ Neutro
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!protoName.trim() || isLoading}
                  className="sm:col-span-2 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-black font-bold text-xs tracking-wide shadow-[0_0_15px_rgba(251,191,36,0.4)] disabled:opacity-40 transition-all active:scale-95"
                >
                  {protoCreated ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Criado!</span>
                    </>
                  ) : (
                    <>
                      <Sparkle className="w-3.5 h-3.5" />
                      <span>Criar</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Sugestões de Prompts Rápidos */}
            <div>
              <div className="text-[11px] font-mono text-zinc-400 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-purple-400" />
                Clique em uma sugestão para carregar no prompt:
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                {SAMPLE_PROMPTS.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectQuickPrompt(sample)}
                    className="text-left text-[11px] text-zinc-300 hover:text-white bg-[#09090B] hover:bg-purple-900/30 border border-[#27272A] hover:border-purple-500/50 px-3 py-1.5 rounded-xl transition-all shadow-sm"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2. Gaveta de Tutorial RPG */}
        <TutorialDrawer
          isOpen={activeDrawer === 'tutorial'}
          onToggle={() => setActiveDrawer('none')}
        />

        {/* 3. Gaveta de Jogar com IA */}
        <RPGGamemasterDrawer
          isOpen={activeDrawer === 'play'}
          onToggle={() => setActiveDrawer('none')}
          characters={characters}
          connections={connections}
          portraitStyle={portraitStyle}
          apiKey={apiKey}
        />

        {/* Barra de Prompt Principal Flutuante */}
        <form
          onSubmit={handleSubmit}
          className="pointer-events-auto w-full relative flex items-center rounded-2xl bg-[#121217]/95 backdrop-blur-xl border border-purple-500/60 shadow-[0_0_25px_rgba(168,85,247,0.35)] hover:shadow-[0_0_35px_rgba(168,85,247,0.5)] transition-shadow p-1.5 focus-within:border-purple-400 focus-within:ring-2 focus-within:ring-purple-500/30"
        >
          {/* Seletor de Gênero Compacto no Início da Barra */}
          <div className="flex items-center p-0.5 rounded-xl bg-[#09090B] border border-[#27272A] mr-1.5 shrink-0 text-xs">
            <button
              type="button"
              onClick={() => setSelectedGenderMode('auto')}
              className={`px-2 py-1 rounded-lg transition-all font-semibold flex items-center gap-1 ${
                selectedGenderMode === 'auto'
                  ? 'bg-purple-600/40 text-purple-200 border border-purple-500/40'
                  : 'text-zinc-400 hover:text-white'
              }`}
              title="Detectar automaticamente baseado no texto"
            >
              Auto
              {selectedGenderMode === 'auto' && input.trim().length > 2 && (
                <span className="text-[10px] font-bold">
                  {detectedGender === 'female' ? '♀' : detectedGender === 'male' ? '♂' : '✦'}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSelectedGenderMode('male')}
              className={`px-2 py-1 rounded-lg transition-all font-semibold ${
                selectedGenderMode === 'male'
                  ? 'bg-sky-600/40 text-sky-200 border border-sky-500/40'
                  : 'text-zinc-400 hover:text-sky-300'
              }`}
              title="Gênero Masculino"
            >
              ♂
            </button>

            <button
              type="button"
              onClick={() => setSelectedGenderMode('female')}
              className={`px-2 py-1 rounded-lg transition-all font-semibold ${
                selectedGenderMode === 'female'
                  ? 'bg-pink-600/40 text-pink-200 border border-pink-500/40'
                  : 'text-zinc-400 hover:text-pink-300'
              }`}
              title="Gênero Feminino"
            >
              ♀
            </button>

            <button
              type="button"
              onClick={() => setSelectedGenderMode('other')}
              className={`px-2 py-1 rounded-lg transition-all font-semibold ${
                selectedGenderMode === 'other'
                  ? 'bg-purple-600/40 text-purple-200 border border-purple-500/40'
                  : 'text-zinc-400 hover:text-purple-300'
              }`}
              title="Gênero Neutro"
            >
              ✦
            </button>
          </div>

          {/* Engine indicator (Local / AI) */}
          <div
            title={apiKey ? 'Modo Gemini AI ativo' : 'Modo Parser Local Inteligente (ativo sem chave)'}
            className="flex items-center gap-1 pl-1 pr-2 py-1 text-xs font-mono text-purple-300 select-none border-r border-[#27272A]/80 mr-1 shrink-0"
          >
            {apiKey ? (
              <span className="flex items-center gap-1 text-emerald-400 font-semibold text-[11px]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                AI
              </span>
            ) : (
              <span className="flex items-center gap-1 text-purple-300 font-semibold text-[11px]">
                <Cpu className="w-3.5 h-3.5 text-purple-400" />
                Local
              </span>
            )}
          </div>

          {/* Text Input */}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Descreva o personagem (ex: Kael, mago sombrio, usa magia proibida, Guilda do Eclipse, rival de Lyra)..."
            className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder-zinc-500 px-2 py-1.5 font-sans min-w-0"
            disabled={isLoading}
          />

          <div className="flex items-center gap-1 pr-1 shrink-0">
            {/* Gear Button for optional API key settings */}
            <button
              type="button"
              onClick={() => {
                setTempApiKey(apiKey);
                setShowSettings(true);
              }}
              title="Configurar Chave de API (Opcional)"
              className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-xs tracking-wide shadow-[0_0_15px_rgba(168,85,247,0.4)] disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Gerar</span>
                  <Send className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Settings Modal (API Key Configuration) */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md rounded-2xl bg-[#121217] border border-[#27272A] shadow-[0_0_40px_rgba(0,0,0,0.8)] p-6 relative">
            <button
              onClick={() => setShowSettings(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">Configuração de IA</h3>
                <p className="text-xs text-zinc-400">API Key opcional (Gemini 1.5)</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-[#181820] border border-purple-500/20 text-xs text-zinc-300 leading-relaxed">
                <p className="font-semibold text-purple-300 flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Funciona 100% sem chave!
                </p>
                O app já possui um <strong>parser local e mestre de RPG inteligente em JavaScript</strong> capaz de extrair
                nomes, títulos, guildas, atributos, pistas de gênero e narrar aventuras sem nenhuma chave externa.
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Chave Google Gemini API (Opcional):
                </label>
                <input
                  type="password"
                  value={tempApiKey}
                  onChange={(e) => setTempApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full px-3 py-2 rounded-xl bg-[#09090B] border border-[#27272A] text-sm text-white focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                {tempApiKey ? (
                  <button
                    type="button"
                    onClick={() => {
                      setTempApiKey('');
                      onSaveApiKey('');
                    }}
                    className="text-xs text-rose-400 hover:underline"
                  >
                    Remover chave
                  </button>
                ) : <span />}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/5"
                  >
                    Fechar
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveKey}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs shadow-[0_0_12px_rgba(168,85,247,0.4)]"
                  >
                    {savedSuccess ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                        Salvo!
                      </>
                    ) : (
                      'Salvar'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

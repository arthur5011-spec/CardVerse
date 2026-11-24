import React, { useState } from 'react';
import { Send, Settings, Sparkles, Cpu, KeyRound, Check, X } from 'lucide-react';
import { Gender } from '../types';
import { detectGenderFromText } from '../utils/nlpParser';

interface PromptBarProps {
  onSubmit: (prompt: string, gender?: Gender) => Promise<void>;
  isLoading: boolean;
  apiKey: string;
  onSaveApiKey: (key: string) => void;
}

const SAMPLE_PROMPTS = [
  'Vesper, alquimista cibernética, usa nano-poções e transmutação digital, e é aliada de Kaelen',
  'Aeron, sentinela das estrelas, empunha lâmina de plasma, visão holográfica, rival de Nyx',
  'Morgana, bruxa da tempestade, conjura raios negros e barreira cósmica, mentora de Lyra',
];

export const PromptBar: React.FC<PromptBarProps> = ({
  onSubmit,
  isLoading,
  apiKey,
  onSaveApiKey,
}) => {
  const [input, setInput] = useState('');
  const [selectedGenderMode, setSelectedGenderMode] = useState<'auto' | Gender>('auto');
  const [showSettings, setShowSettings] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(apiKey);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Dynamic detected gender if in 'auto' mode
  const detectedGender: Gender = selectedGenderMode === 'auto'
    ? detectGenderFromText(input)
    : selectedGenderMode;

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

  const handleSaveKey = () => {
    onSaveApiKey(tempApiKey);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      setShowSettings(false);
    }, 1200);
  };

  return (
    <>
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-3xl flex flex-col items-center gap-2 pointer-events-none">
        {/* Top Row: Quick prompt suggestions + Gender Selector Pills */}
        <div className="flex items-center justify-between w-full px-1 pointer-events-auto gap-2">
          {/* Quick prompt suggestions chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none flex-1 min-w-0">
            <span className="text-[11px] font-mono text-zinc-400 flex items-center gap-1 shrink-0">
              <Sparkles className="w-3 h-3 text-purple-400" />
              Sugestões:
            </span>
            {SAMPLE_PROMPTS.map((sample, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectQuickPrompt(sample)}
                className="shrink-0 text-[11px] text-zinc-300 hover:text-white bg-[#121217]/85 hover:bg-purple-900/30 border border-[#27272A] hover:border-purple-500/50 px-2.5 py-1 rounded-full transition-all truncate max-w-[240px] shadow-sm backdrop-blur-md"
              >
                {sample}
              </button>
            ))}
          </div>

          {/* Gender Selector Controls in Bottom Bar */}
          <div className="shrink-0 flex items-center p-0.5 rounded-xl bg-[#121217]/90 border border-[#27272A] backdrop-blur-md shadow-md text-[11px]">
            <button
              type="button"
              onClick={() => setSelectedGenderMode('auto')}
              className={`px-2 py-0.5 rounded-lg transition-all font-semibold flex items-center gap-1 ${
                selectedGenderMode === 'auto'
                  ? 'bg-purple-600/40 text-purple-200 border border-purple-500/50'
                  : 'text-zinc-400 hover:text-white'
              }`}
              title="Detectar automaticamente baseado no texto"
            >
              Auto
              {selectedGenderMode === 'auto' && input.trim().length > 2 && (
                <span className="text-[9.5px] opacity-80">
                  ({detectedGender === 'female' ? '♀' : detectedGender === 'male' ? '♂' : '✦'})
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSelectedGenderMode('male')}
              className={`px-2 py-0.5 rounded-lg transition-all font-semibold flex items-center gap-1 ${
                selectedGenderMode === 'male'
                  ? 'bg-sky-600/40 text-sky-200 border border-sky-500/50'
                  : 'text-zinc-400 hover:text-sky-300'
              }`}
              title="Forçar gênero Masculino (traços faciais e cabelos masculinos)"
            >
              <span>♂</span>
              <span className="hidden sm:inline">Masc</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedGenderMode('female')}
              className={`px-2 py-0.5 rounded-lg transition-all font-semibold flex items-center gap-1 ${
                selectedGenderMode === 'female'
                  ? 'bg-pink-600/40 text-pink-200 border border-pink-500/50'
                  : 'text-zinc-400 hover:text-pink-300'
              }`}
              title="Forçar gênero Feminino (traços faciais e cabelos femininos)"
            >
              <span>♀</span>
              <span className="hidden sm:inline">Fem</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedGenderMode('other')}
              className={`px-2 py-0.5 rounded-lg transition-all font-semibold flex items-center gap-1 ${
                selectedGenderMode === 'other'
                  ? 'bg-purple-600/40 text-purple-200 border border-purple-500/50'
                  : 'text-zinc-400 hover:text-purple-300'
              }`}
              title="Neutro / Outro"
            >
              <span>✦</span>
              <span className="hidden sm:inline">Neutro</span>
            </button>
          </div>
        </div>

        {/* Main Floating Input Bar with glowing neon purple border */}
        <form
          onSubmit={handleSubmit}
          className="pointer-events-auto w-full relative flex items-center rounded-2xl bg-[#121217]/95 backdrop-blur-xl border border-purple-500/60 shadow-[0_0_25px_rgba(168,85,247,0.35)] hover:shadow-[0_0_35px_rgba(168,85,247,0.5)] transition-shadow p-1.5 focus-within:border-purple-400 focus-within:ring-2 focus-within:ring-purple-500/30"
        >
          {/* Subtle indicator of current engine: Local vs AI */}
          <div
            title={apiKey ? 'Modo Gemini AI ativo' : 'Modo Parser Local Inteligente (ativo sem chave)'}
            className="flex items-center gap-1.5 pl-3 pr-2 py-1 text-xs font-mono text-purple-300 select-none border-r border-[#27272A]/80 mr-1 shrink-0"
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
            placeholder="Descreva o personagem (ex: Kael, mago sombrio, usa magia proibida, rival de Lyra)..."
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
                O app já possui um <strong>parser local inteligente em JavaScript</strong> capaz de extrair
                automaticamente nomes, títulos, atributos, pistas de gênero e conexões sem nenhuma chave ou requisição externa.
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

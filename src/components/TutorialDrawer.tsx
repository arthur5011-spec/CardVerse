import React from 'react';
import { BookOpen, Shield, Sparkles, Dices, Swords, MessageSquare, CheckCircle2 } from 'lucide-react';

interface TutorialDrawerProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const TutorialDrawer: React.FC<TutorialDrawerProps> = ({ isOpen, onToggle }) => {
  if (!isOpen) return null;

  return (
    <div className="pointer-events-auto w-full mb-2 p-5 rounded-2xl bg-[#121217]/95 backdrop-blur-xl border border-purple-500/40 shadow-[0_-10px_35px_rgba(0,0,0,0.85)] animate-slide-up text-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#27272A]">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm tracking-wide text-white flex items-center gap-2">
              Como Jogar RPG no CardVerse AI
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Guia Rápido em 3 Passos
              </span>
            </h3>
            <p className="text-xs text-zinc-400">
              Aprenda a criar sua história e jogar com as cartas do seu universo em poucos minutos.
            </p>
          </div>
        </div>

        <button
          onClick={onToggle}
          className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white"
        >
          Fechar
        </button>
      </div>

      {/* 3 Passos Visuais */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* Passo 1 */}
        <div className="p-4 rounded-xl bg-[#0e0e13] border border-[#27272A] hover:border-purple-500/40 transition-colors flex flex-col">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-lg bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-xs font-bold text-purple-300">
              1
            </div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Seu Personagem & Guilda
            </h4>
          </div>
          <div className="flex items-center gap-2 py-1 text-xs text-purple-300">
            <Shield className="w-3.5 h-3.5 text-purple-400" />
            <span>Ficha & Vínculos</span>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed mt-1">
            Você define seu <strong>nome</strong>, <strong>gênero</strong>, <strong>habilidades</strong> e a qual <strong>Guilda</strong> pertence. Seus Aliados oferecem apoio, Mentores dão conselhos e Inimigos criam conflitos vivos no mapa.
          </p>
        </div>

        {/* Passo 2 */}
        <div className="p-4 rounded-xl bg-[#0e0e13] border border-[#27272A] hover:border-sky-500/40 transition-colors flex flex-col">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-lg bg-sky-600/30 border border-sky-500/40 flex items-center justify-center text-xs font-bold text-sky-300">
              2
            </div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              A Cena e a Sua Ação
            </h4>
          </div>
          <div className="flex items-center gap-2 py-1 text-xs text-sky-300">
            <Swords className="w-3.5 h-3.5 text-sky-400" />
            <span>Narrativa & Escolhas</span>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed mt-1">
            O Mestre IA narra um evento ou perigo. Você responde com o que faz: <strong>atacar</strong>, <strong>defender</strong>, <strong>usar magia/habilidade</strong> ou <strong>chamar um Aliado ou Mentor</strong> que está conectado à sua carta.
          </p>
        </div>

        {/* Passo 3 */}
        <div className="p-4 rounded-xl bg-[#0e0e13] border border-[#27272A] hover:border-amber-500/40 transition-colors flex flex-col">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-lg bg-amber-600/30 border border-amber-500/40 flex items-center justify-center text-xs font-bold text-amber-300">
              3
            </div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Rolagem de Dado (d20)
            </h4>
          </div>
          <div className="flex items-center gap-2 py-1 text-xs text-amber-300">
            <Dices className="w-3.5 h-3.5 text-amber-400" />
            <span>Sorte + Habilidade</span>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed mt-1">
            Role o dado virtual <strong>d20</strong> com bônus dos seus atributos:
            <span className="block mt-1 text-[11px] font-mono text-zinc-300">
              • <strong>20:</strong> Crítico Lendário!
              <br />• <strong>15-19:</strong> Sucesso Pleno.
              <br />• <strong>10-14:</strong> Sucesso com Complicação.
              <br />• <strong>1-9:</strong> Falha dramática!
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { ConnectionFilter, PortraitStyle } from '../types';
import {
  Sparkles,
  Users,
  Swords,
  GraduationCap,
  RotateCcw,
  Trash2,
  Gamepad2,
  Palette,
  Shield,
} from 'lucide-react';

interface NavbarProps {
  filter: ConnectionFilter;
  onFilterChange: (filter: ConnectionFilter) => void;
  portraitStyle: PortraitStyle;
  onPortraitStyleChange: (style: PortraitStyle) => void;
  onLoadSample: () => void;
  onClearMap: () => void;
  totalCards: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  filter,
  onFilterChange,
  portraitStyle,
  onPortraitStyleChange,
  onLoadSample,
  onClearMap,
  totalCards,
}) => {
  return (
    <header className="fixed top-4 left-4 right-4 z-40 pointer-events-none flex items-center justify-between gap-4">
      {/* Logo & Marca à Esquerda */}
      <div className="pointer-events-auto flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#121217]/85 backdrop-blur-md border border-[#27272A] shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 via-pink-600 to-sky-400 p-0.5 flex items-center justify-center shadow-[0_0_12px_rgba(168,85,247,0.5)]">
          <div className="w-full h-full bg-[#09090B] rounded-[10px] flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-extrabold text-sm tracking-wider text-white">
              CardVerse <span className="text-purple-400">AI</span>
            </h1>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-purple-300">
              RPG
            </span>
          </div>
          <p className="text-[10px] text-zinc-400 font-medium">
            Grafo de Guildas • {totalCards} {totalCards === 1 ? 'carta' : 'cartas'}
          </p>
        </div>
      </div>

      {/* Filtros rápidos de conexão no centro */}
      <div className="pointer-events-auto hidden md:flex items-center gap-1 p-1 rounded-2xl bg-[#121217]/85 backdrop-blur-md border border-[#27272A] shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
        <button
          onClick={() => onFilterChange('all')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === 'all'
              ? 'bg-purple-600/30 text-purple-200 border border-purple-500/50 shadow-[0_0_12px_rgba(168,85,247,0.3)]'
              : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Todos
        </button>

        <button
          onClick={() => onFilterChange('ally')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === 'ally'
              ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/50 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
              : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          Aliados
        </button>

        <button
          onClick={() => onFilterChange('rival')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === 'rival'
              ? 'bg-rose-600/30 text-rose-300 border border-rose-500/50 shadow-[0_0_12px_rgba(244,63,94,0.3)]'
              : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
          }`}
        >
          <Swords className="w-3.5 h-3.5 text-rose-400" />
          Inimigos
        </button>

        <button
          onClick={() => onFilterChange('mentor')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === 'mentor'
              ? 'bg-sky-600/30 text-sky-300 border border-sky-500/50 shadow-[0_0_12px_rgba(56,189,248,0.3)]'
              : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5 text-sky-400" />
          Mentores
        </button>

        <button
          onClick={() => onFilterChange('same_guild')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === 'same_guild'
              ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/50 shadow-[0_0_12px_rgba(129,140,248,0.3)]'
              : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
          }`}
        >
          <Shield className="w-3.5 h-3.5 text-indigo-400" />
          Mesma Guilda
        </button>
      </div>

      {/* Controles à Direita: Seletor de Estilo + Botões de Apoio */}
      <div className="pointer-events-auto flex items-center gap-2">
        {/* Seletor de Estilo de Retrato: Pixel Art vs Ilustração RPG */}
        <div className="flex items-center p-1 rounded-2xl bg-[#121217]/85 backdrop-blur-md border border-[#27272A] shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
          <button
            onClick={() => onPortraitStyleChange('pixel-art')}
            title="Mudar todas as cartas para Estilo Pixel Art"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              portraitStyle === 'pixel-art'
                ? 'bg-purple-600 text-white shadow-[0_0_14px_rgba(168,85,247,0.5)]'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Pixel Art</span>
          </button>

          <button
            onClick={() => onPortraitStyleChange('adventurer')}
            title="Mudar todas as cartas para Estilo Ilustração RPG"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              portraitStyle === 'adventurer'
                ? 'bg-purple-600 text-white shadow-[0_0_14px_rgba(168,85,247,0.5)]'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ilustração RPG</span>
          </button>
        </div>

        {/* Botão Carregar Exemplo */}
        <button
          onClick={onLoadSample}
          title="Carregar universo de exemplo completo"
          className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#121217]/85 backdrop-blur-md border border-[#27272A] text-xs font-semibold text-zinc-300 hover:text-white hover:border-purple-500/50 hover:bg-purple-500/10 transition-all shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
        >
          <RotateCcw className="w-3.5 h-3.5 text-purple-400" />
          <span className="hidden lg:inline">Exemplo</span>
        </button>

        {/* Botão Limpar Mapa */}
        <button
          onClick={onClearMap}
          title="Limpar todos os cards do mapa"
          className="p-2 rounded-2xl bg-[#121217]/85 backdrop-blur-md border border-[#27272A] text-zinc-400 hover:text-rose-400 hover:border-rose-500/40 hover:bg-rose-500/10 transition-all shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

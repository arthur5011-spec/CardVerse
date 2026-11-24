import React, { useRef, useState } from 'react';
import { Character, PortraitStyle } from '../types';
import { getCharacterAvatarUrl } from '../utils/avatar';
import { CARD_WIDTH, CARD_HEIGHT } from './ConnectionLines';
import { Sparkles, Edit3 } from 'lucide-react';

interface CharacterCardProps {
  character: Character;
  portraitStyle: PortraitStyle;
  isSelected: boolean;
  isConnectedToSelected: boolean;
  hasSelection: boolean;
  onSelect: (id: string) => void;
  onDragStart: (id: string, startX: number, startY: number) => void;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({
  character,
  portraitStyle,
  isSelected,
  isConnectedToSelected,
  hasSelection,
  onSelect,
  onDragStart,
}) => {
  const avatarUrl = getCharacterAvatarUrl(character.name, portraitStyle, character.customAvatarUrl);
  const dragStartPos = useRef<{ x: number; y: number } | null>(null);
  const [isDraggingLocal, setIsDraggingLocal] = useState(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    // Left click only
    if (e.button !== 0) return;
    e.stopPropagation();

    dragStartPos.current = { x: e.clientX, y: e.clientY };
    setIsDraggingLocal(false);
    onDragStart(character.id, e.clientX, e.clientY);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(character.id);
  };

  // Determine dimming effect when another card is selected
  const isDimmed = hasSelection && !isSelected && !isConnectedToSelected;

  // Neon glowing border color based on selection / connection
  let borderClass = 'border-[#27272A] hover:border-purple-500/60 hover:shadow-[0_0_20px_rgba(168,85,247,0.25)]';
  if (isSelected) {
    borderClass = 'border-purple-500 ring-2 ring-purple-500/50 shadow-[0_0_30px_rgba(168,85,247,0.45)] scale-[1.02]';
  } else if (isConnectedToSelected) {
    borderClass = 'border-sky-400/80 ring-1 ring-sky-400/40 shadow-[0_0_20px_rgba(56,189,248,0.3)]';
  }

  return (
    <div
      style={{
        transform: `translate3d(${character.x}px, ${character.y}px, 0)`,
        width: `${CARD_WIDTH}px`,
        minHeight: `${CARD_HEIGHT}px`,
      }}
      className={`absolute top-0 left-0 z-20 cursor-grab active:cursor-grabbing transition-opacity duration-300 ${
        isDimmed ? 'opacity-35 blur-[0.4px] pointer-events-none' : 'opacity-100'
      }`}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      <div
        className={`group relative flex flex-col rounded-2xl bg-[#121217]/90 backdrop-blur-md border ${borderClass} overflow-hidden transition-all duration-200 select-none`}
      >
        {/* Subtle Cyber Corner Accents */}
        <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-purple-400/70 rounded-tl" />
        <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-purple-400/70 rounded-tr" />
        <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-purple-400/70 rounded-bl" />
        <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-purple-400/70 rounded-br" />

        {/* Retrato no Topo com Borda Neon e Gradiente */}
        <div className="relative w-full h-36 bg-gradient-to-b from-[#1c182c] via-[#15141f] to-[#121217] flex items-center justify-center p-2 overflow-hidden border-b border-[#27272A]/70">
          {/* Cyber scanline texture */}
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,0,0,0.3)_51%)] bg-[length:100%_4px] pointer-events-none opacity-40" />

          {/* Avatar Container with Neon Ring */}
          <div className="relative w-24 h-24 rounded-xl p-1 bg-gradient-to-tr from-purple-600 via-pink-500 to-sky-400 shadow-[0_0_15px_rgba(168,85,247,0.35)] group-hover:shadow-[0_0_22px_rgba(168,85,247,0.55)] transition-shadow">
            <div className="w-full h-full rounded-[10px] bg-[#0c0c11] overflow-hidden flex items-center justify-center">
              <img
                src={avatarUrl}
                alt={character.name}
                loading="lazy"
                className="w-full h-full object-cover select-none pointer-events-none transition-transform duration-300 group-hover:scale-110"
              />
            </div>
          </div>

          {/* Quick Edit Indicator on Hover */}
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 backdrop-blur-sm p-1.5 rounded-lg border border-purple-500/30 text-purple-300 hover:text-white">
            <Edit3 className="w-3.5 h-3.5" />
          </div>

          {/* Faction tag if any */}
          {character.faction && (
            <div className="absolute bottom-1.5 left-2 px-2 py-0.5 rounded-full bg-black/70 border border-purple-500/30 text-[10px] font-mono text-purple-300 backdrop-blur-xs flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
              <span className="truncate max-w-[150px]">{character.faction}</span>
            </div>
          )}
        </div>

        {/* Informações da Carta */}
        <div className="p-3.5 flex flex-col flex-1 gap-2.5">
          {/* Cabeçalho: Nome e Badge do Papel/Título */}
          <div>
            <div className="flex items-start justify-between gap-1">
              <h3 className="font-bold text-sm tracking-wide text-white group-hover:text-purple-200 transition-colors line-clamp-1">
                {character.name}
              </h3>
            </div>
            <div className="mt-1">
              <span className="inline-block px-2 py-0.5 rounded-md bg-purple-500/15 border border-purple-500/30 text-[11px] font-semibold text-purple-300 tracking-wide">
                {character.role}
              </span>
            </div>
          </div>

          {/* Características Principais (Destaque: 2 a 3 tags) */}
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {character.traits.slice(0, 3).map((trait) => (
              <span
                key={trait.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#181822] border border-[#2e2e38] text-[10.5px] font-medium text-slate-200 hover:border-emerald-500/40 hover:text-emerald-300 transition-colors"
              >
                <span>{trait.icon || '✦'}</span>
                <span className="truncate max-w-[150px]">{trait.label}</span>
              </span>
            ))}
          </div>

          {/* Resumo curto: 1 frase */}
          <p className="text-[11.5px] text-zinc-400 leading-snug line-clamp-2 border-t border-[#1f1f28] pt-2 mt-auto">
            {character.summary}
          </p>
        </div>
      </div>
    </div>
  );
};

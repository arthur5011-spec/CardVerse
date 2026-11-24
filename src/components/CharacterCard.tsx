import React, { useRef } from 'react';
import { Character, PortraitStyle } from '../types';
import { getCharacterAvatarUrl } from '../utils/avatar';
import { CARD_WIDTH, CARD_HEIGHT } from './ConnectionLines';
import { Edit3 } from 'lucide-react';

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
  const avatarUrl = getCharacterAvatarUrl(
    character.name,
    portraitStyle,
    character.customAvatarUrl,
    character.gender
  );
  const dragStartPos = useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    onDragStart(character.id, e.clientX, e.clientY);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(character.id);
  };

  const isDimmed = hasSelection && !isSelected && !isConnectedToSelected;

  let borderClass =
    'border-[#27272A] hover:border-purple-500/60 hover:shadow-[0_0_24px_rgba(168,85,247,0.3)]';
  if (isSelected) {
    borderClass =
      'border-purple-500 ring-2 ring-purple-500/50 shadow-[0_0_32px_rgba(168,85,247,0.5)] scale-[1.02]';
  } else if (isConnectedToSelected) {
    borderClass =
      'border-sky-400/80 ring-1 ring-sky-400/40 shadow-[0_0_20px_rgba(56,189,248,0.35)]';
  }

  // Dynamic back-glow color for the portrait frame
  const glowGradient =
    character.gender === 'female'
      ? 'from-purple-900/40 via-fuchsia-950/20 to-[#0c0c11]'
      : character.gender === 'male'
      ? 'from-indigo-900/40 via-blue-950/20 to-[#0c0c11]'
      : 'from-purple-950/40 via-zinc-900/30 to-[#0c0c11]';

  const radialCenterGlow =
    character.gender === 'female'
      ? 'rgba(217, 70, 239, 0.28)'
      : character.gender === 'male'
      ? 'rgba(56, 189, 248, 0.25)'
      : 'rgba(168, 85, 247, 0.25)';

  const genderSymbol =
    character.gender === 'female' ? '♀' : character.gender === 'male' ? '♂' : '✦';
  const genderColor =
    character.gender === 'female'
      ? 'text-pink-400 border-pink-500/30 bg-pink-500/10'
      : character.gender === 'male'
      ? 'text-sky-400 border-sky-500/30 bg-sky-500/10'
      : 'text-purple-300 border-purple-500/30 bg-purple-500/10';

  return (
    <div
      style={{
        transform: `translate3d(${character.x}px, ${character.y}px, 0)`,
        width: `${CARD_WIDTH}px`,
        minHeight: `${CARD_HEIGHT}px`,
      }}
      className={`absolute top-0 left-0 z-20 cursor-grab active:cursor-grabbing transition-opacity duration-300 ${
        isDimmed ? 'opacity-30 blur-[0.5px] pointer-events-none' : 'opacity-100'
      }`}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      <div
        className={`group relative flex flex-col rounded-2xl bg-[#121217]/95 backdrop-blur-md border ${borderClass} overflow-hidden transition-all duration-200 select-none shadow-xl`}
      >
        {/* Subtle Cyber Corner Accents */}
        <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-purple-400/80 rounded-tl pointer-events-none z-30" />
        <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-purple-400/80 rounded-tr pointer-events-none z-30" />
        <div className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-purple-400/80 rounded-bl pointer-events-none z-30" />
        <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-purple-400/80 rounded-br pointer-events-none z-30" />

        {/* Retrato no Topo: Moldura de Arte Colecionável Profissional */}
        <div className="relative p-2.5 pb-1">
          <div
            className={`relative w-full h-44 rounded-xl overflow-hidden border border-purple-500/30 group-hover:border-purple-400/60 bg-gradient-to-b ${glowGradient} transition-all duration-300 shadow-md`}
          >
            {/* Efeito de iluminação radial atrás do personagem */}
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-300"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${radialCenterGlow} 0%, rgba(12, 12, 17, 0.4) 60%, rgba(9, 9, 11, 0.95) 100%)`,
              }}
            />

            {/* Micro scanline texture */}
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,0,0,0.35)_51%)] bg-[length:100%_4px] pointer-events-none opacity-30" />

            {/* Imagem do Retrato (DiceBear v9 / Custom) com iluminação e proporção ideal */}
            <div className="absolute inset-0 flex items-center justify-center p-1">
              <img
                src={avatarUrl}
                alt={character.name}
                loading="lazy"
                className="w-full h-full object-contain filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.7)] group-hover:scale-105 transition-transform duration-300 pointer-events-none select-none"
              />
            </div>

            {/* Vinheta interna profunda (shadow-inner effect) */}
            <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_24px_rgba(0,0,0,0.85),inset_0_0_6px_rgba(168,85,247,0.25)]" />

            {/* Moldura técnica: cantos internos do visor */}
            <div className="absolute top-1.5 left-1.5 w-1.5 h-1.5 border-t border-l border-white/40 pointer-events-none" />
            <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 border-t border-r border-white/40 pointer-events-none" />
            <div className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 border-b border-l border-white/40 pointer-events-none" />
            <div className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 border-b border-r border-white/40 pointer-events-none" />

            {/* Gender Badge no Topo Esquerdo */}
            <div
              className={`absolute top-2 left-2 px-1.5 py-0.5 rounded-md border text-[10px] font-bold backdrop-blur-md flex items-center gap-1 shadow-sm ${genderColor}`}
              title={`Gênero: ${
                character.gender === 'female'
                  ? 'Feminino'
                  : character.gender === 'male'
                  ? 'Masculino'
                  : 'Neutro / Outro'
              }`}
            >
              <span>{genderSymbol}</span>
            </div>

            {/* Quick Edit Icon no Topo Direito (Hover) */}
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/70 backdrop-blur-sm p-1.5 rounded-lg border border-purple-500/40 text-purple-300 hover:text-white shadow-lg">
              <Edit3 className="w-3.5 h-3.5" />
            </div>

            {/* Faction tag se houver */}
            {character.faction && (
              <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-black/80 border border-purple-500/40 text-[9.5px] font-mono text-purple-300 backdrop-blur-md flex items-center gap-1 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                <span className="truncate max-w-[140px]">{character.faction}</span>
              </div>
            )}
          </div>
        </div>

        {/* Informações da Carta */}
        <div className="p-3 pt-1.5 flex flex-col flex-1 gap-2">
          {/* Cabeçalho: Nome e Papel/Título */}
          <div>
            <h3 className="font-bold text-sm tracking-wide text-white group-hover:text-purple-200 transition-colors line-clamp-1">
              {character.name}
            </h3>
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

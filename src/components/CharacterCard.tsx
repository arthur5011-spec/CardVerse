import React, { useState, useRef, useEffect } from 'react';
import { Character, PortraitStyle } from '../types';
import { getCharacterArtworkUrl, getCharacterFallbackAvatar } from '../utils/avatar';
import { fetchAndCacheArtwork, removeImageFromCache } from '../utils/imageCache';
import { CARD_WIDTH, CARD_HEIGHT } from './ConnectionLines';
import { Edit3, RefreshCw, UserCheck, Shield } from 'lucide-react';

interface CharacterCardProps {
  character: Character;
  portraitStyle: PortraitStyle;
  isSelected: boolean;
  isConnectedToSelected: boolean;
  hasSelection: boolean;
  onSelect: (id: string) => void;
  onDragStart: (id: string, startX: number, startY: number) => void;
  onRerollArtwork?: (id: string) => void;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({
  character,
  portraitStyle,
  isSelected,
  isConnectedToSelected,
  hasSelection,
  onSelect,
  onDragStart,
  onRerollArtwork,
}) => {
  const [displaySrc, setDisplaySrc] = useState<string>('');
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isRerolling, setIsRerolling] = useState(false);

  const fallbackUrl = getCharacterFallbackAvatar(character.name, portraitStyle, character.gender);
  const rawArtworkUrl = getCharacterArtworkUrl(character, portraitStyle);
  const cacheKey = `char_art_${character.id}_${portraitStyle}_${character.imageSeed || 'init'}_${character.artVersion || 0}`;

  const dragStartPos = useRef<{ x: number; y: number } | null>(null);

  // Load image with IndexedDB Cache & Fallback
  useEffect(() => {
    let isMounted = true;
    setImageLoaded(false);

    // 1. If adventurer style and pre-rendered default customAvatarUrl is present and not rerolled
    if (portraitStyle === 'adventurer' && character.customAvatarUrl && !character.imageSeed) {
      setDisplaySrc(character.customAvatarUrl);
      return;
    }

    // 2. Otherwise load styled artwork (Pixel Art or RPG Painting) through IndexedDB cache
    fetchAndCacheArtwork(cacheKey, rawArtworkUrl)
      .then((cachedUrl) => {
        if (isMounted) {
          setDisplaySrc(cachedUrl);
        }
      })
      .catch((err) => {
        console.warn('Artwork load error, using graceful fallback:', err);
        if (isMounted) {
          setDisplaySrc(fallbackUrl);
          setImageLoaded(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [cacheKey, character.customAvatarUrl, character.imageSeed, rawArtworkUrl, fallbackUrl, portraitStyle]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.stopPropagation();
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    onDragStart(character.id, e.clientX, e.clientY);
  };

  const handleClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.stopPropagation();
    onSelect(character.id);
  };

  const handleRerollClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsRerolling(true);
    setImageLoaded(false);

    // Clear existing cached image for this specific character & style
    await removeImageFromCache(cacheKey);

    if (onRerollArtwork) {
      onRerollArtwork(character.id);
    }
    setTimeout(() => setIsRerolling(false), 800);
  };

  const isDimmed = hasSelection && !isSelected && !isConnectedToSelected;

  let borderClass = 'border-[#27272A] hover:border-purple-500/60 hover:shadow-[0_0_24px_rgba(168,85,247,0.3)]';
  if (character.isProtagonist) {
    borderClass =
      'border-amber-400/90 ring-1 ring-amber-400/50 shadow-[0_0_28px_rgba(251,191,36,0.4)] hover:shadow-[0_0_36px_rgba(251,191,36,0.6)]';
  } else if (isSelected) {
    borderClass =
      'border-purple-500 ring-2 ring-purple-500/50 shadow-[0_0_32px_rgba(168,85,247,0.5)] scale-[1.02]';
  } else if (isConnectedToSelected) {
    borderClass =
      'border-sky-400/80 ring-1 ring-sky-400/40 shadow-[0_0_20px_rgba(56,189,248,0.35)]';
  }

  const glowGradient =
    character.gender === 'female'
      ? 'from-purple-900/40 via-fuchsia-950/20 to-[#0c0c11]'
      : character.gender === 'male'
      ? 'from-indigo-900/40 via-blue-950/20 to-[#0c0c11]'
      : 'from-purple-950/40 via-zinc-900/30 to-[#0c0c11]';

  const genderSymbol =
    character.gender === 'female' ? '♀' : character.gender === 'male' ? '♂' : '✦';
  const genderColor =
    character.gender === 'female'
      ? 'text-pink-400 border-pink-500/40 bg-pink-500/20'
      : character.gender === 'male'
      ? 'text-sky-400 border-sky-500/40 bg-sky-500/20'
      : 'text-purple-300 border-purple-500/40 bg-purple-500/20';

  const guildName = character.guild || character.faction;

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

        {/* Retrato no Topo: Moldura Estilizada de Alta Qualidade */}
        <div className="relative p-2.5 pb-1">
          <div
            className={`relative w-full h-44 rounded-xl overflow-hidden border border-purple-500/30 group-hover:border-purple-400/60 bg-gradient-to-b ${glowGradient} transition-all duration-300 shadow-md`}
          >
            {/* Shimmer / Skeleton Loader while image generates or loads */}
            {!imageLoaded && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#0d0d12] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-purple-500/20 to-transparent animate-pulse" />
                <div className="w-8 h-8 rounded-full border-2 border-purple-500/30 border-t-purple-400 animate-spin mb-2" />
                <span className="text-[10px] font-mono text-purple-300/80 tracking-wider">
                  Carregando {portraitStyle === 'pixel-art' ? 'Pixel Art...' : 'Arte RPG...'}
                </span>
              </div>
            )}

            {/* Micro scanline texture */}
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,0,0,0.35)_51%)] bg-[length:100%_4px] pointer-events-none opacity-25 z-10" />

            {/* Imagem do Retrato (Cached / High Res) */}
            {displaySrc && (
              <img
                src={displaySrc}
                alt={character.name}
                loading="lazy"
                onLoad={() => setImageLoaded(true)}
                onError={() => {
                  setDisplaySrc(fallbackUrl);
                  setImageLoaded(true);
                }}
                className={`w-full h-full object-cover filter transition-all duration-500 pointer-events-none select-none group-hover:scale-105 ${
                  imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                }`}
              />
            )}

            {/* Vinheta interna profunda para fundir a arte à carta */}
            <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_24px_rgba(0,0,0,0.85),inset_0_0_6px_rgba(168,85,247,0.3)] z-10" />

            {/* Gender Badge no Topo Esquerdo */}
            <div
              className={`absolute top-2 left-2 z-20 px-1.5 py-0.5 rounded-md border text-[10px] font-bold backdrop-blur-md flex items-center gap-1 shadow-md ${genderColor}`}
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

            {/* Botão Discreto de "Nova Arte" (Reroll) no Topo Direito */}
            <button
              type="button"
              onClick={handleRerollClick}
              title="Gerar nova variação de arte (Reroll)"
              className="absolute top-2 right-2 z-20 flex items-center gap-1 px-2 py-1 rounded-lg bg-black/75 hover:bg-purple-900/80 border border-purple-500/40 text-[10px] font-semibold text-purple-200 hover:text-white backdrop-blur-md transition-all shadow-md active:scale-95 group/btn"
            >
              <RefreshCw
                className={`w-3 h-3 text-purple-300 transition-transform ${
                  isRerolling ? 'animate-spin' : 'group-hover/btn:rotate-180 duration-500'
                }`}
              />
              <span className="opacity-0 group-hover:opacity-100 transition-opacity">Nova Arte</span>
            </button>

            {/* Botão de Editar no Canto Inferior Direito da Arte */}
            <div className="absolute bottom-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity bg-black/70 backdrop-blur-sm p-1.5 rounded-lg border border-purple-500/40 text-purple-300 hover:text-white shadow-lg pointer-events-none">
              <Edit3 className="w-3.5 h-3.5" />
            </div>

            {/* Protagonist Badge se for você */}
            {character.isProtagonist ? (
              <div className="absolute bottom-2 left-2 z-20 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500/90 to-yellow-600/90 border border-yellow-300/60 text-[9.5px] font-bold text-black backdrop-blur-md flex items-center gap-1 shadow-[0_0_12px_rgba(251,191,36,0.5)]">
                <UserCheck className="w-3 h-3" />
                <span>VOCÊ (PROTAGONISTA)</span>
              </div>
            ) : (
              guildName && (
                <div className="absolute bottom-2 left-2 z-20 px-2 py-0.5 rounded-full bg-black/80 border border-purple-500/40 text-[9.5px] font-mono text-purple-300 backdrop-blur-md flex items-center gap-1 shadow-sm">
                  <Shield className="w-2.5 h-2.5 text-purple-400" />
                  <span className="truncate max-w-[130px]">{guildName}</span>
                </div>
              )
            )}
          </div>
        </div>

        {/* Informações da Carta */}
        <div className="p-3 pt-1.5 flex flex-col flex-1 gap-2">
          {/* Cabeçalho: Nome e Papel/Título */}
          <div>
            <div className="flex items-center justify-between gap-1">
              <h3 className="font-bold text-sm tracking-wide text-white group-hover:text-purple-200 transition-colors line-clamp-1">
                {character.name}
              </h3>
            </div>
            <div className="mt-1 flex items-center gap-1.5">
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

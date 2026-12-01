import React, { useEffect, useMemo, useState } from 'react';
import { Character, PortraitStyle } from '../types';
import {
  generateCharacterPortraitDataUrl,
  pixelateImageElementToDataUrl,
} from '../utils/portraitGenerator';

interface CharacterPortraitCanvasProps {
  character: Character;
  portraitStyle: PortraitStyle;
  alt?: string;
  className?: string;
}

export const CharacterPortraitCanvas: React.FC<CharacterPortraitCanvasProps> = ({
  character,
  portraitStyle,
  alt,
  className = 'w-full h-full object-cover',
}) => {
  // Retrato local determinístico gerado em 0ms (sempre disponível como base e fallback)
  const localDataUrl = useMemo(
    () => generateCharacterPortraitDataUrl(character, portraitStyle),
    [
      character.id,
      character.realisticSeed,
      character.pixelSeed,
      character.gender,
      character.role,
      character.guild,
      character.traits,
      portraitStyle,
    ]
  );

  // URL opcional fornecida pelo usuário (upload Base64 ou URL externa)
  const customSource = useMemo(() => {
    if (character.customAvatarUrl && character.customAvatarUrl.trim().length > 0) {
      return character.customAvatarUrl.trim();
    }
    if (portraitStyle === 'pixel-art' && character.pixelImageUrl?.trim()) {
      return character.pixelImageUrl.trim();
    }
    if (portraitStyle === 'adventurer' && character.realisticImageUrl?.trim()) {
      return character.realisticImageUrl.trim();
    }
    return null;
  }, [
    character.customAvatarUrl,
    character.pixelImageUrl,
    character.realisticImageUrl,
    portraitStyle,
  ]);

  const [resolvedSrc, setResolvedSrc] = useState<string>(customSource || localDataUrl);
  const [failedExternal, setFailedExternal] = useState(false);

  useEffect(() => {
    setFailedExternal(false);

    if (!customSource) {
      setResolvedSrc(localDataUrl);
      return;
    }

    if (portraitStyle !== 'pixel-art') {
      setResolvedSrc(customSource);
      return;
    }

    // No modo Pixel Art, aplica pixelização real (48x48) em uploads ou URLs compatíveis com CORS
    let cancelled = false;
    const img = new Image();
    if (!customSource.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (cancelled) return;
      const pixelated = pixelateImageElementToDataUrl(img);
      setResolvedSrc(pixelated || customSource);
    };
    img.onerror = () => {
      if (cancelled) return;
      setFailedExternal(true);
      setResolvedSrc(localDataUrl);
    };
    img.src = customSource;

    return () => {
      cancelled = true;
    };
  }, [customSource, localDataUrl, portraitStyle]);

  return (
    <img
      src={failedExternal ? localDataUrl : resolvedSrc}
      alt={alt || character.name}
      style={
        portraitStyle === 'pixel-art'
          ? { imageRendering: 'pixelated' }
          : undefined
      }
      onError={() => {
        if (!failedExternal) {
          setFailedExternal(true);
          setResolvedSrc(localDataUrl);
        }
      }}
      className={className}
    />
  );
};

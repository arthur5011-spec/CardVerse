import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Character,
  Connection,
  ConnectionFilter,
  Gender,
  PortraitStyle,
} from './types';
import { INITIAL_UNIVERSE } from './data/sampleUniverse';
import { BackgroundEnergyThreads } from './components/BackgroundEnergyThreads';
import { Navbar } from './components/Navbar';
import { ConnectionLines } from './components/ConnectionLines';
import { CharacterCard } from './components/CharacterCard';
import { PromptBar } from './components/PromptBar';
import { CharacterDrawer } from './components/CharacterDrawer';
import { CanvasControls } from './components/CanvasControls';
import { processCharacterPrompt } from './services/aiService';

const STORAGE_KEY_CHARACTERS = 'cardverse_characters_v2';
const STORAGE_KEY_CONNECTIONS = 'cardverse_connections_v2';
const STORAGE_KEY_STYLE = 'cardverse_portrait_style_v1';
const STORAGE_KEY_APIKEY = 'cardverse_gemini_api_key_v1';

export const App: React.FC = () => {
  // Universe State (load from localStorage if available, or default to initial universe)
  const [characters, setCharacters] = useState<Character[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CHARACTERS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_UNIVERSE.characters;
  });

  const [connections, setConnections] = useState<Connection[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONNECTIONS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_UNIVERSE.connections;
  });

  // Portrait style state: only 'pixel-art' or 'adventurer'
  const [portraitStyle, setPortraitStyle] = useState<PortraitStyle>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STYLE);
      if (saved === 'pixel-art' || saved === 'adventurer') return saved;
    } catch (e) {
      console.error(e);
    }
    return 'pixel-art';
  });

  // Connection filter: 'all' | 'ally' | 'rival' | 'mentor'
  const [filter, setFilter] = useState<ConnectionFilter>('all');

  // Selected character for highlight and side drawer
  const [selectedCharId, setSelectedCharId] = useState<string | null>(null);

  // Gemini API key state
  const [apiKey, setApiKey] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_APIKEY) || '';
    } catch {
      return '';
    }
  });

  // Loading state for prompt processing
  const [isProcessing, setIsProcessing] = useState(false);

  // Canvas Viewport transformation state: pan (x, y) and zoom
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // Dragging states
  const isDraggingCanvas = useRef(false);
  const canvasDragStart = useRef({ x: 0, y: 0 });

  const draggingCharId = useRef<string | null>(null);
  const charDragStartPos = useRef({ charX: 0, charY: 0, mouseX: 0, mouseY: 0 });

  // Save to localStorage whenever universe changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CHARACTERS, JSON.stringify(characters));
    } catch (e) {
      console.error(e);
    }
  }, [characters]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CONNECTIONS, JSON.stringify(connections));
    } catch (e) {
      console.error(e);
    }
  }, [connections]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STYLE, portraitStyle);
    } catch (e) {
      console.error(e);
    }
  }, [portraitStyle]);

  const handleSaveApiKey = (key: string) => {
    setApiKey(key);
    try {
      localStorage.setItem(STORAGE_KEY_APIKEY, key);
    } catch (e) {
      console.error(e);
    }
  };

  // Connected character IDs when a card is selected
  const connectedCharIds = React.useMemo(() => {
    if (!selectedCharId) return new Set<string>();
    const ids = new Set<string>();
    for (const conn of connections) {
      if (conn.fromId === selectedCharId) ids.add(conn.toId);
      if (conn.toId === selectedCharId) ids.add(conn.fromId);
    }
    return ids;
  }, [selectedCharId, connections]);

  // Selected character object
  const selectedCharacter = characters.find((c) => c.id === selectedCharId) || null;

  // Zoom helpers
  const handleZoomIn = () => setZoom((z) => Math.min(2.0, Number((z + 0.15).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.4, Number((z - 0.15).toFixed(2))));
  const handleResetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    // Only zoom when scrolling
    const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;
    setZoom((prevZoom) => {
      const nextZoom = Math.min(2.0, Math.max(0.4, prevZoom * zoomFactor));
      return Number(nextZoom.toFixed(2));
    });
  };

  // Card Dragging
  const handleCardDragStart = (id: string, clientX: number, clientY: number) => {
    const char = characters.find((c) => c.id === id);
    if (!char) return;

    draggingCharId.current = id;
    charDragStartPos.current = {
      charX: char.x,
      charY: char.y,
      mouseX: clientX,
      mouseY: clientY,
    };
  };

  // Canvas Pan Start
  const handleCanvasPointerDown = (e: React.PointerEvent) => {
    // Only main mouse button or touch
    if (e.button !== 0) return;
    // If clicked on empty space, deselect
    if (e.target === e.currentTarget || (e.target as HTMLElement).tagName === 'svg') {
      setSelectedCharId(null);
    }
    isDraggingCanvas.current = true;
    canvasDragStart.current = {
      x: e.clientX - pan.x,
      y: e.clientY - pan.y,
    };
  };

  // Global Pointer Move for Dragging (Character or Canvas)
  const handleGlobalPointerMove = useCallback(
    (e: PointerEvent) => {
      // 1. Moving a character card
      if (draggingCharId.current) {
        const id = draggingCharId.current;
        const dx = (e.clientX - charDragStartPos.current.mouseX) / zoom;
        const dy = (e.clientY - charDragStartPos.current.mouseY) / zoom;

        setCharacters((prev) =>
          prev.map((c) => {
            if (c.id === id) {
              return {
                ...c,
                x: Math.round(charDragStartPos.current.charX + dx),
                y: Math.round(charDragStartPos.current.charY + dy),
              };
            }
            return c;
          })
        );
        return;
      }

      // 2. Panning the canvas
      if (isDraggingCanvas.current) {
        setPan({
          x: e.clientX - canvasDragStart.current.x,
          y: e.clientY - canvasDragStart.current.y,
        });
      }
    },
    [zoom]
  );

  // Global Pointer Up
  const handleGlobalPointerUp = useCallback(() => {
    draggingCharId.current = null;
    isDraggingCanvas.current = false;
  }, []);

  useEffect(() => {
    window.addEventListener('pointermove', handleGlobalPointerMove);
    window.addEventListener('pointerup', handleGlobalPointerUp);
    return () => {
      window.removeEventListener('pointermove', handleGlobalPointerMove);
      window.removeEventListener('pointerup', handleGlobalPointerUp);
    };
  }, [handleGlobalPointerMove, handleGlobalPointerUp]);

  // Keyboard shortcuts (Escape to deselect)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCharId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Process prompt input (via AI or smart local parser)
  const handlePromptSubmit = async (promptText: string, gender?: Gender) => {
    setIsProcessing(true);
    try {
      // Calculate center in canvas coordinates for placing new character
      const canvasCenterX = (-pan.x + window.innerWidth / 2) / zoom;
      const canvasCenterY = (-pan.y + window.innerHeight / 2) / zoom;

      const result = await processCharacterPrompt(
        promptText,
        characters,
        apiKey,
        { x: canvasCenterX, y: canvasCenterY },
        gender
      );

      // Add character to list
      setCharacters((prev) => [...prev, result.character]);

      // Add new connections if any
      if (result.newConnections.length > 0) {
        setConnections((prev) => [...prev, ...result.newConnections]);
      }

      // Automatically select and highlight the new card
      setSelectedCharId(result.character.id);
    } catch (err) {
      console.error('Failed to process prompt:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Create protagonist (You / Profile)
  const handleCreateProtagonist = async (name: string, gender: Gender, role: string) => {
    const canvasCenterX = (-pan.x + window.innerWidth / 2) / zoom;
    const canvasCenterY = (-pan.y + window.innerHeight / 2) / zoom;

    const protagonist: Character = {
      id: `char-proto-${Date.now()}`,
      name,
      role: role || 'Viajante do Vazio',
      gender,
      isProtagonist: true,
      summary: `${name} é o(a) protagonista central deste universo, forjando o destino dos mundos e facções.`,
      traits: [
        { id: `t-proto-1`, label: 'Vontade Indomável', icon: '✨' },
        { id: `t-proto-2`, label: 'Pacto Ancestral', icon: '⚡' },
        { id: `t-proto-3`, label: 'Visão Estratégica', icon: '🧠' },
      ],
      x: Math.round(canvasCenterX - 120),
      y: Math.round(canvasCenterY - 150),
      realisticSeed: Math.floor(Math.random() * 1000000),
      pixelSeed: Math.floor(Math.random() * 1000000),
    };

    setCharacters((prev) => [protagonist, ...prev]);
    setSelectedCharId(protagonist.id);
  };

  // Handle portrait style switch with immediate re-render and artVersion increment
  const handlePortraitStyleChange = (newStyle: PortraitStyle) => {
    setPortraitStyle(newStyle);
    setCharacters((prev) =>
      prev.map((c) => ({
        ...c,
        artVersion: (c.artVersion || 0) + 1,
      }))
    );
  };

  // Reroll AI artwork for a character - forces immediate new seed & artVersion increment
  const handleRerollArtwork = (id: string) => {
    setCharacters((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const newSeed = `${c.id}-${Date.now()}`;
          return {
            ...c,
            customAvatarUrl: undefined,
            ...(portraitStyle === 'pixel-art'
              ? { pixelSeed: newSeed, pixelImageUrl: undefined }
              : { realisticSeed: newSeed, realisticImageUrl: undefined }),
            artVersion: (c.artVersion || 0) + 1,
          };
        }
        return c;
      })
    );
  };

  // Load sample universe
  const handleLoadSample = () => {
    setCharacters(INITIAL_UNIVERSE.characters);
    setConnections(INITIAL_UNIVERSE.connections);
    setSelectedCharId(null);
    setPan({ x: 0, y: 0 });
    setZoom(1);
  };

  // Clear map
  const handleClearMap = () => {
    if (characters.length === 0) return;
    if (confirm('Deseja realmente limpar todo o mapa de personagens e conexões?')) {
      setCharacters([]);
      setConnections([]);
      setSelectedCharId(null);
    }
  };

  // Update character
  const handleUpdateCharacter = (updated: Character) => {
    setCharacters((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  // Delete character and its connections
  const handleDeleteCharacter = (id: string) => {
    setCharacters((prev) => prev.filter((c) => c.id !== id));
    setConnections((prev) => prev.filter((c) => c.fromId !== id && c.toId !== id));
    if (selectedCharId === id) setSelectedCharId(null);
  };

  // Add connection
  const handleAddConnection = (fromId: string, toId: string, label: string, type: any) => {
    const newConn: Connection = {
      id: `conn-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      fromId,
      toId,
      label: label || 'Ligação',
      type: type || 'other',
    };
    setConnections((prev) => [...prev, newConn]);
  };

  // Delete connection
  const handleDeleteConnection = (connId: string) => {
    setConnections((prev) => prev.filter((c) => c.id !== connId));
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#09090B] select-none text-slate-100">
      {/* 1. Background Layers: Fios de Energia Roxa + Technical Grid */}
      <BackgroundEnergyThreads />

      {/* 2. Barra Superior Minimalista (Flutuante) */}
      <Navbar
        filter={filter}
        onFilterChange={setFilter}
        portraitStyle={portraitStyle}
        onPortraitStyleChange={handlePortraitStyleChange}
        onLoadSample={handleLoadSample}
        onClearMap={handleClearMap}
        totalCards={characters.length}
      />

      {/* 3. Área Principal: Canvas Interativo 100% da Tela */}
      <main
        className="w-full h-full relative cursor-default overflow-hidden"
        onPointerDown={handleCanvasPointerDown}
        onWheel={handleWheel}
      >
        {/* Transformable Canvas Layer (Pan & Zoom) */}
        <div
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            transformOrigin: '0 0',
          }}
          className="absolute inset-0 w-[4000px] h-[3000px] will-change-transform"
        >
          {/* Connection Lines (Curved SVG with Labels) */}
          <ConnectionLines
            characters={characters}
            connections={connections}
            selectedCharId={selectedCharId}
            filter={filter}
            onSelectConnection={(conn) => {
              setSelectedCharId(conn.fromId);
            }}
          />

          {/* Character Cards */}
          {characters.map((char) => (
            <CharacterCard
              key={char.id}
              character={char}
              portraitStyle={portraitStyle}
              isSelected={char.id === selectedCharId}
              isConnectedToSelected={connectedCharIds.has(char.id)}
              hasSelection={selectedCharId !== null}
              onSelect={(id) => setSelectedCharId(id)}
              onDragStart={handleCardDragStart}
              onRerollArtwork={handleRerollArtwork}
            />
          ))}

          {/* Empty State Banner if no characters */}
          {characters.length === 0 && (
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center p-8 rounded-3xl bg-[#121217]/90 border border-[#27272A] shadow-2xl backdrop-blur-xl text-center max-w-md">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400 mb-4 shadow-[0_0_20px_rgba(168,85,247,0.3)]">
                ✦
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Seu universo está vazio</h3>
              <p className="text-xs text-zinc-400 mb-5 leading-relaxed">
                Digite um personagem na barra inferior ou clique no botão abaixo para carregar um universo de exemplo pronto.
              </p>
              <button
                onClick={handleLoadSample}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs shadow-[0_0_20px_rgba(168,85,247,0.5)] transition-all"
              >
                Carregar Universo de Exemplo
              </button>
            </div>
          )}
        </div>
      </main>

      {/* 4. Controles de Zoom no Canto Inferior Esquerdo */}
      <CanvasControls
        zoom={zoom}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetZoom={handleResetZoom}
      />

      {/* 5. Barra Inferior Flutuante (Prompt / Chat de IA) */}
      <PromptBar
        onSubmit={handlePromptSubmit}
        onCreateProtagonist={handleCreateProtagonist}
        isLoading={isProcessing}
        apiKey={apiKey}
        onSaveApiKey={handleSaveApiKey}
        characters={characters}
        connections={connections}
        portraitStyle={portraitStyle}
      />

      {/* 6. Painel Lateral Deslizante (Ficha / Edição de Personagem) */}
      <CharacterDrawer
        character={selectedCharacter}
        allCharacters={characters}
        connections={connections}
        portraitStyle={portraitStyle}
        onClose={() => setSelectedCharId(null)}
        onUpdateCharacter={handleUpdateCharacter}
        onDeleteCharacter={handleDeleteCharacter}
        onAddConnection={handleAddConnection}
        onDeleteConnection={handleDeleteConnection}
      />
    </div>
  );
};

export default App;

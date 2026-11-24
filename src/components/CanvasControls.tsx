import React from 'react';
import { ZoomIn, ZoomOut, Maximize2, Move } from 'lucide-react';

interface CanvasControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
}

export const CanvasControls: React.FC<CanvasControlsProps> = ({
  zoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
}) => {
  return (
    <div className="fixed bottom-6 left-6 z-30 flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#121217]/85 backdrop-blur-md border border-[#27272A] shadow-[0_8px_32px_rgba(0,0,0,0.5)] select-none">
      <button
        onClick={onZoomIn}
        title="Aproximar (+)"
        className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
      >
        <ZoomIn className="w-4 h-4" />
      </button>

      <span className="text-[11px] font-mono text-zinc-400 px-1 min-w-[42px] text-center font-semibold">
        {Math.round(zoom * 100)}%
      </span>

      <button
        onClick={onZoomOut}
        title="Afastar (-)"
        className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
      >
        <ZoomOut className="w-4 h-4" />
      </button>

      <div className="w-[1px] h-4 bg-[#27272A] mx-0.5" />

      <button
        onClick={onResetZoom}
        title="Resetar Zoom e Posição"
        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-purple-300 hover:bg-purple-500/10 transition-colors"
      >
        <Maximize2 className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Resetar</span>
      </button>
    </div>
  );
};

import React from 'react';
import { Character, Connection, ConnectionFilter, ConnectionType } from '../types';

interface ConnectionLinesProps {
  characters: Character[];
  connections: Connection[];
  selectedCharId: string | null;
  filter: ConnectionFilter;
  onSelectConnection?: (conn: Connection) => void;
}

export const CARD_WIDTH = 240;
export const CARD_HEIGHT = 310;

export const ConnectionLines: React.FC<ConnectionLinesProps> = ({
  characters,
  connections,
  selectedCharId,
  filter,
  onSelectConnection,
}) => {
  // Map of characters by id for quick lookup
  const charMap = React.useMemo(() => {
    const map = new Map<string, Character>();
    for (const c of characters) {
      map.set(c.id, c);
    }
    return map;
  }, [characters]);

  // Filter connections
  const visibleConnections = connections.filter((conn) => {
    if (filter === 'all') return true;
    if (filter === 'ally') return conn.type === 'ally';
    if (filter === 'rival') return conn.type === 'rival';
    if (filter === 'mentor') return conn.type === 'mentor' || conn.type === 'other';
    return true;
  });

  const getColorConfig = (type: ConnectionType, isHighlighted: boolean, isDimmed: boolean) => {
    let strokeColor = '#38bdf8'; // blue default
    let glowColor = 'rgba(56, 189, 248, 0.4)';
    let badgeBg = 'bg-sky-950/90 text-sky-300 border-sky-500/40';

    if (type === 'rival') {
      strokeColor = '#f43f5e'; // neon red/rose
      glowColor = 'rgba(244, 63, 94, 0.5)';
      badgeBg = 'bg-rose-950/90 text-rose-300 border-rose-500/50 shadow-rose-950/40';
    } else if (type === 'ally') {
      strokeColor = '#10b981'; // emerald green
      glowColor = 'rgba(16, 185, 129, 0.5)';
      badgeBg = 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50 shadow-emerald-950/40';
    } else if (type === 'mentor') {
      strokeColor = '#38bdf8'; // electric blue
      glowColor = 'rgba(56, 189, 248, 0.5)';
      badgeBg = 'bg-blue-950/90 text-blue-300 border-blue-500/50 shadow-blue-950/40';
    } else {
      strokeColor = '#a855f7'; // neon purple
      glowColor = 'rgba(168, 85, 247, 0.5)';
      badgeBg = 'bg-purple-950/90 text-purple-300 border-purple-500/50 shadow-purple-950/40';
    }

    let opacity = 0.8;
    let strokeWidth = 2;

    if (selectedCharId) {
      if (isHighlighted) {
        opacity = 1;
        strokeWidth = 3;
      } else {
        opacity = 0.15;
        strokeWidth = 1.2;
      }
    }

    return { strokeColor, glowColor, badgeBg, opacity, strokeWidth };
  };

  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible">
      <defs>
        <filter id="glow-neon" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        {/* Animated dashes pattern */}
        <linearGradient id="purpleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>

      {visibleConnections.map((conn) => {
        const from = charMap.get(conn.fromId);
        const to = charMap.get(conn.toId);
        if (!from || !to) return null;

        const x1 = from.x + CARD_WIDTH / 2;
        const y1 = from.y + CARD_HEIGHT / 2;
        const x2 = to.x + CARD_WIDTH / 2;
        const y2 = to.y + CARD_HEIGHT / 2;

        const isHighlighted = selectedCharId ? conn.fromId === selectedCharId || conn.toId === selectedCharId : false;
        const isDimmed = selectedCharId ? !isHighlighted : false;

        const { strokeColor, glowColor, badgeBg, opacity, strokeWidth } = getColorConfig(
          conn.type,
          isHighlighted,
          isDimmed
        );

        // Smooth cubic Bezier curve calculation
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Offset control points perpendicular to the straight line for a nice organic cyber arc
        const curvature = Math.min(60, dist * 0.15);
        const perpX = -dy / (dist || 1);
        const perpY = dx / (dist || 1);

        const cx1 = x1 + dx * 0.3 + perpX * curvature;
        const cy1 = y1 + dy * 0.3 + perpY * curvature;
        const cx2 = x1 + dx * 0.7 + perpX * curvature;
        const cy2 = y1 + dy * 0.7 + perpY * curvature;

        const pathData = `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;

        // Midpoint for relationship label pill
        // Cubic bezier at t = 0.5
        const midX = 0.125 * x1 + 0.375 * cx1 + 0.375 * cx2 + 0.125 * x2;
        const midY = 0.125 * y1 + 0.375 * cy1 + 0.375 * cy2 + 0.125 * y2;

        return (
          <g key={conn.id} style={{ opacity, transition: 'opacity 0.25s ease' }}>
            {/* Glowing outer shadow line */}
            <path
              d={pathData}
              fill="none"
              stroke={glowColor}
              strokeWidth={strokeWidth + 4}
              strokeLinecap="round"
            />

            {/* Main connecting line */}
            <path
              d={pathData}
              fill="none"
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={conn.type === 'rival' ? '6 4' : 'none'}
            />

            {/* Central connection badge pill */}
            <foreignObject
              x={midX - 75}
              y={midY - 14}
              width={150}
              height={28}
              className="overflow-visible pointer-events-auto cursor-pointer"
              onClick={() => onSelectConnection?.(conn)}
            >
              <div
                className={`flex items-center justify-center px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide border shadow-lg backdrop-blur-md transition-all duration-200 select-none hover:scale-105 ${badgeBg}`}
                title={`${from.name} ↔ ${to.name}: ${conn.label}`}
              >
                <span className="truncate max-w-[130px]">{conn.label}</span>
              </div>
            </foreignObject>
          </g>
        );
      })}
    </svg>
  );
};

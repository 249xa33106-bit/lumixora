import React from 'react';

/**
 * 360° Interactive SVG Spider / Radar Chart
 * Compares candidate's verified progress against industry benchmark.
 */
export default function SkillRadarGraph({ dimensions = [], userProgressPercent = 0 }) {
  const size = 320;
  const center = size / 2;
  const radius = center - 45;
  const angleStep = (Math.PI * 2) / Math.max(dimensions.length, 3);

  // Helper to calculate coordinates
  const getCoordinates = (value, index) => {
    const angle = index * angleStep - Math.PI / 2;
    const r = (value / 100) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle)
    };
  };

  // Concentric polygon background levels (25%, 50%, 75%, 100%)
  const levels = [25, 50, 75, 100];

  // Benchmark polygon points (Target: ~85-95%)
  const benchmarkPoints = dimensions.map((d, i) => {
    const { x, y } = getCoordinates(d.target || 90, i);
    return `${x},${y}`;
  }).join(' ');

  // User verified polygon points (calculated dynamically from userProgressPercent)
  const userPoints = dimensions.map((d, i) => {
    // Dynamic score scaled from userProgressPercent with dimensional affinity
    const baseScore = Math.min(100, Math.round(userProgressPercent * (d.currentOffset || 0.85) + (userProgressPercent > 0 ? 10 : 0)));
    const { x, y } = getCoordinates(baseScore, i);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="relative flex flex-col items-center justify-center p-4">
      <svg width={size} height={size} className="overflow-visible">
        <defs>
          <linearGradient id="userRadarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00f2fe" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#4facfe" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="benchmarkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0.05" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Concentric grid webs */}
        {levels.map((lvl) => {
          const pts = dimensions.map((_, i) => {
            const { x, y } = getCoordinates(lvl, i);
            return `${x},${y}`;
          }).join(' ');

          return (
            <polygon
              key={lvl}
              points={pts}
              fill="none"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1"
              strokeDasharray={lvl < 100 ? "3,3" : undefined}
            />
          );
        })}

        {/* Axes lines from center */}
        {dimensions.map((_, i) => {
          const { x, y } = getCoordinates(100, i);
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={x}
              y2={y}
              stroke="rgba(255, 255, 255, 0.12)"
              strokeWidth="1"
            />
          );
        })}

        {/* Industry Benchmark Polygon */}
        <polygon
          points={benchmarkPoints}
          fill="url(#benchmarkGrad)"
          stroke="#f59e0b"
          strokeWidth="1.5"
          strokeDasharray="4,4"
          opacity="0.8"
        />

        {/* User Verified Score Polygon */}
        <polygon
          points={userPoints}
          fill="url(#userRadarGrad)"
          stroke="#00f2fe"
          strokeWidth="2.5"
          filter="url(#glow)"
        />

        {/* User Vertex Dots */}
        {dimensions.map((d, i) => {
          const baseScore = Math.min(100, Math.round(userProgressPercent * (d.currentOffset || 0.85) + (userProgressPercent > 0 ? 10 : 0)));
          const { x, y } = getCoordinates(baseScore, i);
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="4"
              fill="#00f2fe"
              stroke="#0a0f1d"
              strokeWidth="2"
            />
          );
        })}

        {/* Dimensional Labels */}
        {dimensions.map((d, i) => {
          const labelDist = radius + 24;
          const angle = i * angleStep - Math.PI / 2;
          const lx = center + labelDist * Math.cos(angle);
          const ly = center + labelDist * Math.sin(angle);

          return (
            <text
              key={i}
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              className="text-[10px] font-bold fill-gray-300 select-none tracking-tight"
            >
              {d.dimension}
            </text>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-5 mt-4 text-[11px] font-semibold">
        <div className="flex items-center gap-1.5 text-cyan-300">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/50" />
          <span>Your Verified Skill</span>
        </div>
        <div className="flex items-center gap-1.5 text-amber-400">
          <span className="w-2.5 h-2.5 rounded-sm border border-amber-400/80 bg-amber-400/20" />
          <span>Tier-1 Target Benchmark</span>
        </div>
      </div>
    </div>
  );
}

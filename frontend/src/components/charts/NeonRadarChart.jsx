import React, { useState } from 'react';

export default function NeonRadarChart({
  models = [],
  activeModels = [],
  highlightedModel = null,
  onHoverModel = null,
  onToggleModel = null
}) {
  const [hoveredAxis, setHoveredAxis] = useState(null);

  // 6 Specified Axes
  const axes = [
    { key: 'age', label: 'Avg Age', unit: 'months', description: 'Average vehicle fleet age in months' },
    { key: 'cycles', label: 'Avg Cycles', unit: 'cycles', description: 'Accumulated battery charge/discharge cycles' },
    { key: 'temp', label: 'Avg Temp', unit: '°C', description: 'Mean operating battery pack temperature' },
    { key: 'fastRatio', label: 'Avg Fast Ratio', unit: '%', description: 'Proportion of DC fast charging sessions' },
    { key: 'resistance', label: 'Avg Resistance', unit: 'Ω', description: 'Internal cell impedance in Ohms' },
    { key: 'soh', label: 'Avg SoH', unit: '%', description: 'State-of-Health retention percentage' }
  ];

  // SVG Geometry
  const size = 520;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 175; // outer ring radius
  const levels = [0.2, 0.4, 0.6, 0.8, 1.0];
  const numAxes = axes.length;

  // Polar coordinate helper: angles start at top (-90 deg = -PI/2) and rotate clockwise
  const getCoordinates = (value, axisIndex) => {
    const angle = -Math.PI / 2 + (axisIndex * 2 * Math.PI) / numAxes;
    const r = radius * Math.max(0.08, Math.min(1.0, value));
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      angle
    };
  };

  // Generate polygon points string for a given model
  const getPolygonPoints = (model) => {
    return axes
      .map((axis, i) => {
        const val = model.normalized[axis.key] ?? 0.5;
        const pt = getCoordinates(val, i);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');
  };

  return (
    <div style={{ width: '100%', position: 'relative', userSelect: 'none' }}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        style={{
          width: '100%',
          height: 'auto',
          maxHeight: '520px',
          display: 'block',
          background: 'radial-gradient(circle at 50% 50%, #0d1527 0%, #080d19 65%, #04070e 100%)',
          borderRadius: '16px',
          border: '1px solid #1e293b'
        }}
      >
        <defs>
          {/* Neon Glow Filters for Each Model */}
          {models.map((model) => (
            <React.Fragment key={`glow-${model.id}`}>
              <filter id={`neon-radar-glow-${model.id}`} x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur1" />
                <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur2" />
                <feMerge>
                  <feMergeNode in="blur2" />
                  <feMergeNode in="blur1" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </React.Fragment>
          ))}

          {/* Central Radial Ambient Glow */}
          <radialGradient id="radar-core-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.18" />
            <stop offset="50%" stopColor="#0284c7" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient Center Glow */}
        <circle cx={cx} cy={cy} r={radius * 1.15} fill="url(#radar-core-glow)" />

        {/* Concentric Hexagon Web Rings */}
        {levels.map((level, lvlIdx) => {
          const hexPoints = axes
            .map((_, i) => {
              const pt = getCoordinates(level, i);
              return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
            })
            .join(' ');

          const isOuter = lvlIdx === levels.length - 1;
          return (
            <g key={`level-${level}`}>
              <polygon
                points={hexPoints}
                fill={isOuter ? 'rgba(15, 23, 42, 0.4)' : 'none'}
                stroke={isOuter ? '#38bdf8' : '#334155'}
                strokeWidth={isOuter ? 1.5 : 1}
                strokeDasharray={isOuter ? 'none' : '3 4'}
                opacity={isOuter ? 0.8 : 0.6}
              />
              {/* Level Value Label along the top vertical axis */}
              <text
                x={cx + 6}
                y={cy - radius * level + 4}
                fill="#64748b"
                fontSize="10"
                fontWeight="600"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {level.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Radial Spoke Lines from Center to Each Axis */}
        {axes.map((axis, i) => {
          const pt = getCoordinates(1.0, i);
          const isAxisHovered = hoveredAxis === axis.key;
          return (
            <g
              key={`spoke-${axis.key}`}
              onMouseEnter={() => setHoveredAxis(axis.key)}
              onMouseLeave={() => setHoveredAxis(null)}
              style={{ cursor: 'pointer' }}
            >
              <line
                x1={cx}
                y1={cy}
                x2={pt.x}
                y2={pt.y}
                stroke={isAxisHovered ? '#38bdf8' : '#334155'}
                strokeWidth={isAxisHovered ? 2 : 1.2}
                opacity={isAxisHovered ? 1 : 0.7}
                style={{ transition: 'all 0.2s ease' }}
              />

              {/* Axis Endpoint Dot */}
              <circle
                cx={pt.x}
                cy={pt.y}
                r="3.5"
                fill={isAxisHovered ? '#38bdf8' : '#475569'}
                stroke="#0f172a"
                strokeWidth="1.5"
              />
            </g>
          );
        })}

        {/* Neon Data Polygons for Active Models */}
        {models.map((model) => {
          const isActive = activeModels.includes(model.id);
          if (!isActive) return null;

          const isHighlighted = highlightedModel === model.id;
          const isFaded = highlightedModel && !isHighlighted;
          const points = getPolygonPoints(model);

          return (
            <g
              key={`poly-${model.id}`}
              style={{
                transition: 'opacity 0.25s ease, filter 0.25s ease',
                cursor: 'pointer'
              }}
              onMouseEnter={() => onHoverModel && onHoverModel(model.id)}
              onMouseLeave={() => onHoverModel && onHoverModel(null)}
              onClick={() => onToggleModel && onToggleModel(model.id)}
            >
              {/* Filled Neon Translucent Layer */}
              <polygon
                points={points}
                fill={model.neonColor}
                fillOpacity={isHighlighted ? 0.38 : (isFaded ? 0.08 : 0.22)}
                stroke="none"
                style={{ mixBlendMode: 'screen' }}
              />

              {/* Glowing Neon Outline */}
              <polygon
                points={points}
                fill="none"
                stroke={model.neonColor}
                strokeWidth={isHighlighted ? 3.5 : 2.2}
                filter={`url(#neon-radar-glow-${model.id})`}
                opacity={isFaded ? 0.25 : 1}
                strokeLinejoin="round"
              />

              {/* Crisp Core Stroke */}
              <polygon
                points={points}
                fill="none"
                stroke="#ffffff"
                strokeWidth={isHighlighted ? 1.5 : 0.8}
                opacity={isFaded ? 0.2 : 0.85}
                strokeLinejoin="round"
              />

              {/* Glowing Vertex Dots on Each Axis */}
              {axes.map((axis, i) => {
                const val = model.normalized[axis.key] ?? 0.5;
                const pt = getCoordinates(val, i);
                return (
                  <circle
                    key={`dot-${model.id}-${axis.key}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={isHighlighted ? 5 : 3.5}
                    fill={model.neonColor}
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    filter={`drop-shadow(0 0 6px ${model.neonColor})`}
                    opacity={isFaded ? 0.2 : 1}
                  />
                );
              })}
            </g>
          );
        })}

        {/* Outer Axis Labels */}
        {axes.map((axis, i) => {
          const pt = getCoordinates(1.18, i);
          const isAxisHovered = hoveredAxis === axis.key;
          let textAnchor = 'middle';
          let dy = '0.35em';

          // Position text anchor based on angle
          if (i === 1 || i === 2) textAnchor = 'start';
          else if (i === 4 || i === 5) textAnchor = 'end';
          if (i === 0) dy = '-0.5em';
          else if (i === 3) dy = '1.2em';

          return (
            <g
              key={`label-${axis.key}`}
              onMouseEnter={() => setHoveredAxis(axis.key)}
              onMouseLeave={() => setHoveredAxis(null)}
              style={{ cursor: 'pointer' }}
            >
              <text
                x={pt.x}
                y={pt.y}
                dy={dy}
                textAnchor={textAnchor}
                fill={isAxisHovered ? '#38bdf8' : '#e2e8f0'}
                fontSize="12.5"
                fontWeight={isAxisHovered ? '700' : '600'}
                style={{
                  letterSpacing: '0.02em',
                  filter: isAxisHovered ? 'drop-shadow(0 0 8px #38bdf8)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                {axis.label}
              </text>
              <text
                x={pt.x}
                y={pt.y + 14}
                dy={dy}
                textAnchor={textAnchor}
                fill="#94a3b8"
                fontSize="9.5"
                fontWeight="500"
              >
                (0–1 norm)
              </text>
            </g>
          );
        })}
      </svg>

      {/* Axis Hover Tooltip */}
      {hoveredAxis && (
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(8px)',
            border: '1px solid #38bdf8',
            borderRadius: '8px',
            padding: '6px 14px',
            fontSize: '0.82rem',
            color: '#f8fafc',
            boxShadow: '0 0 12px rgba(56, 189, 248, 0.4)',
            pointerEvents: 'none',
            whiteSpace: 'nowrap'
          }}
        >
          <strong style={{ color: '#38bdf8' }}>
            {axes.find((a) => a.key === hoveredAxis)?.label}
          </strong>
          : {axes.find((a) => a.key === hoveredAxis)?.description}
        </div>
      )}
    </div>
  );
}

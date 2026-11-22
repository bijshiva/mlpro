import React, { useState } from 'react';

export default function NeonBarChart({
  data,
  height = 360,
  activeStatus = 'All',
  onSelectStatus = null
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  // Default dataset matching the user's reference image colors & status categories
  const defaultData = [
    {
      id: 'flagged',
      status: 'Flagged',
      label: 'Flagged',
      value: 14,
      subtitle: 'Critical Alerts',
      // Neon Red / Coral (matches bar 1 of reference image)
      neonColor: '#ff2a5f',
      glowColor: 'rgba(255, 42, 95, 0.75)',
      gradientTop: '#ff4d79',
      gradientMid: '#ff2a5f',
      gradientBottom: '#590a20',
      description: 'Active telemetry anomalies requiring urgent intervention'
    },
    {
      id: 'investigating',
      status: 'Investigating',
      label: 'Under Investigation',
      value: 28,
      subtitle: 'In Diagnosis',
      // Neon Amber / Golden Orange (matches bar 3 of reference image)
      neonColor: '#ff9900',
      glowColor: 'rgba(255, 153, 0, 0.75)',
      gradientTop: '#ffbb33',
      gradientMid: '#ff9900',
      gradientBottom: '#5e3200',
      description: 'Telemetry streams currently assigned to engineering triage'
    },
    {
      id: 'resolved',
      status: 'Resolved',
      label: 'Resolved',
      value: 65,
      subtitle: 'Cleared & Stable',
      // Neon Cyan / Mint Blue (matches bar 4 of reference image)
      neonColor: '#00f0ff',
      glowColor: 'rgba(0, 240, 255, 0.75)',
      gradientTop: '#66f5ff',
      gradientMid: '#00c8e0',
      gradientBottom: '#004754',
      description: 'Anomalies cleared, rebalanced, or safely decommissioned'
    },
    {
      id: 'total',
      status: 'All',
      label: 'Total Incidents',
      value: 107,
      subtitle: 'Fleet Pipeline',
      // Neon Electric Purple / Magenta (matches bar 2 of reference image)
      neonColor: '#d946ef',
      glowColor: 'rgba(217, 70, 239, 0.75)',
      gradientTop: '#e879f9',
      gradientMid: '#c026d3',
      gradientBottom: '#4a044e',
      description: 'Cumulative battery telemetry incident tracking across all stations'
    }
  ];

  const bars = data && data.length > 0 ? data : defaultData;
  const maxValue = Math.max(...bars.map((b) => b.value), 1);
  const totalBatteries = bars
    .filter((b) => b.status !== 'All')
    .reduce((sum, b) => sum + b.value, 0);

  // Layout parameters for SVG
  const svgWidth = 680;
  const svgHeight = 350;
  const baseline = 225; // ground line where bars sit
  const maxBarHeight = 155; // maximum vertical bar stretch
  const barWidth = 68; // width of each neon bar matching reference image
  const barSpacing = svgWidth / (bars.length + 1);

  return (
    <div style={{ width: '100%', position: 'relative', userSelect: 'none' }}>
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        style={{
          width: '100%',
          height: 'auto',
          maxHeight: `${height}px`,
          display: 'block',
          background: 'radial-gradient(ellipse at 50% 30%, #111c33 0%, #090e1a 75%, #050810 100%)',
          borderRadius: '12px',
          border: '1px solid #1e293b'
        }}
      >
        <defs>
          {/* Neon Glow Filters */}
          {bars.map((item) => (
            <React.Fragment key={`defs-${item.id}`}>
              {/* Outer Neon Glow Filter */}
              <filter id={`neon-glow-${item.id}`} x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur1" />
                <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur2" />
                <feGaussianBlur in="SourceGraphic" stdDeviation="22" result="blur3" />
                <feMerge>
                  <feMergeNode in="blur3" />
                  <feMergeNode in="blur2" />
                  <feMergeNode in="blur1" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Bar Fill Linear Gradient */}
              <linearGradient id={`bar-grad-${item.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={item.gradientTop} stopOpacity="0.95" />
                <stop offset="40%" stopColor={item.gradientMid} stopOpacity="0.85" />
                <stop offset="100%" stopColor={item.gradientBottom} stopOpacity="0.5" />
              </linearGradient>

              {/* Floor Reflection Gradient (fades to transparent downwards) */}
              <linearGradient id={`refl-grad-${item.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={item.neonColor} stopOpacity="0.45" />
                <stop offset="35%" stopColor={item.gradientMid} stopOpacity="0.2" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </linearGradient>
            </React.Fragment>
          ))}

          {/* Floor Gloss Linear Gradient */}
          <linearGradient id="floor-line-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#334155" stopOpacity="0" />
            <stop offset="25%" stopColor="#475569" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#94a3b8" stopOpacity="0.9" />
            <stop offset="75%" stopColor="#475569" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#334155" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ambient Dark Grid / Cyber Horizon Lines */}
        <g opacity="0.15">
          <line x1="20" y1="70" x2={svgWidth - 20} y2="70" stroke="#38bdf8" strokeDasharray="4 6" />
          <line x1="20" y1="120" x2={svgWidth - 20} y2="120" stroke="#38bdf8" strokeDasharray="4 6" />
          <line x1="20" y1="170" x2={svgWidth - 20} y2="170" stroke="#38bdf8" strokeDasharray="4 6" />
        </g>

        {/* Floor Reflection Baseline & Horizontal Neon Glow Strip */}
        <line
          x1="30"
          y1={baseline}
          x2={svgWidth - 30}
          y2={baseline}
          stroke="url(#floor-line-grad)"
          strokeWidth="1.5"
        />

        {/* Render Each Bar and its Floor Reflection */}
        {bars.map((item, index) => {
          const isHovered = hoveredIndex === index;
          const isSelected = activeStatus === item.status;
          const barHeight = Math.max(30, (item.value / maxValue) * maxBarHeight);
          const x = (index + 1) * barSpacing - barWidth / 2;
          const y = baseline - barHeight;
          const reflectionHeight = Math.min(barHeight * 0.45, 55);

          return (
            <g
              key={item.id}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => onSelectStatus && onSelectStatus(item.status)}
            >
              {/* Floor Light Pool (Radial Reflection beneath the bar) */}
              <ellipse
                cx={x + barWidth / 2}
                cy={baseline + 3}
                rx={barWidth * 0.75}
                ry={6}
                fill={item.neonColor}
                opacity={isHovered || isSelected ? 0.7 : 0.4}
                style={{
                  filter: `blur(4px)`,
                  transition: 'opacity 0.25s ease'
                }}
              />

              {/* Inverted Floor Reflection matching reference image */}
              <rect
                x={x}
                y={baseline + 4}
                width={barWidth}
                height={reflectionHeight}
                rx="10"
                ry="10"
                fill={`url(#refl-grad-${item.id})`}
                opacity={isHovered || isSelected ? 0.55 : 0.35}
                style={{
                  filter: 'blur(1.5px)',
                  transition: 'opacity 0.25s ease'
                }}
              />

              {/* Glowing Outer Neon Halo (Behind the bar) */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="11"
                ry="11"
                fill="none"
                stroke={item.neonColor}
                strokeWidth={isHovered || isSelected ? 3.5 : 2}
                filter={`url(#neon-glow-${item.id})`}
                opacity={isHovered || isSelected ? 1 : 0.85}
                style={{
                  transition: 'stroke-width 0.2s ease, opacity 0.2s ease'
                }}
              />

              {/* Solid Glassy Gradient Body of the Bar */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="11"
                ry="11"
                fill={`url(#bar-grad-${item.id})`}
                stroke={item.neonColor}
                strokeWidth="2"
                style={{
                  transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                  transform: isHovered ? 'translateY(-4px)' : 'none',
                  transformOrigin: `${x + barWidth / 2}px ${baseline}px`
                }}
              />

              {/* Bright Neon Inner Accent / Top Highlight */}
              <path
                d={`M ${x + 6} ${y + 4} Q ${x + barWidth / 2} ${y + 2} ${x + barWidth - 6} ${y + 4}`}
                stroke="#ffffff"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.9"
              />

              {/* Glowing Value Counter above the bar */}
              <g
                style={{
                  transition: 'transform 0.25s ease',
                  transform: isHovered ? 'translateY(-6px)' : 'none'
                }}
              >
                {/* Glow layer */}
                <text
                  x={x + barWidth / 2}
                  y={y - 12}
                  fill={item.neonColor}
                  textAnchor="middle"
                  fontWeight="900"
                  fontSize="21"
                  filter={`drop-shadow(0 0 8px ${item.neonColor})`}
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {item.value}
                </text>
                {/* Crisp foreground text */}
                <text
                  x={x + barWidth / 2}
                  y={y - 12}
                  fill="#ffffff"
                  textAnchor="middle"
                  fontWeight="900"
                  fontSize="21"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {item.value}
                </text>
              </g>

              {/* Status Title & Category Badge Below Reflection */}
              <text
                x={x + barWidth / 2}
                y={baseline + 75}
                fill={isSelected ? '#ffffff' : '#e2e8f0'}
                textAnchor="middle"
                fontWeight={isSelected ? '700' : '600'}
                fontSize="12.5"
                style={{ letterSpacing: '0.02em' }}
              >
                {item.label}
              </text>

              <text
                x={x + barWidth / 2}
                y={baseline + 93}
                fill={item.neonColor}
                textAnchor="middle"
                fontWeight="600"
                fontSize="11"
                style={{ letterSpacing: '0.04em' }}
              >
                {item.subtitle}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Floating Hover Info Pill */}
      {hoveredIndex !== null && (
        <div
          style={{
            position: 'absolute',
            top: '14px',
            right: '18px',
            background: 'rgba(15, 23, 42, 0.92)',
            backdropFilter: 'blur(8px)',
            border: `1px solid ${bars[hoveredIndex].neonColor}`,
            boxShadow: `0 0 16px ${bars[hoveredIndex].glowColor}`,
            padding: '8px 14px',
            borderRadius: '8px',
            fontSize: '0.85rem',
            color: '#f8fafc',
            pointerEvents: 'none',
            zIndex: 10
          }}
        >
          <span style={{ fontWeight: 700, color: bars[hoveredIndex].neonColor }}>
            {bars[hoveredIndex].label}
          </span>
          : <strong>{bars[hoveredIndex].value} batteries</strong> (
          {((bars[hoveredIndex].value / (totalBatteries || 1)) * 100).toFixed(0)}% of tracked fleet)
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>
            {bars[hoveredIndex].description}
          </div>
        </div>
      )}
    </div>
  );
}

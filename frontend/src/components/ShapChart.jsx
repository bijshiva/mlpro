import React from 'react';

export default function ShapChart({ contributions = [] }) {
  const defaultContribs = [
    { feature: 'cycle', value: -4.2 },
    { feature: 'temperature', value: -2.1 },
    { feature: 'internal_resistance', value: -1.8 },
    { feature: 'voltage', value: 1.2 },
    { feature: 'dq_dv_peak', value: 0.9 }
  ];
  const list = contributions.length > 0 ? contributions : defaultContribs;

  return (
    <div>
      {list.map((c) => {
        const isPos = c.value >= 0;
        const width = Math.min(Math.abs(c.value) * 15, 100);
        return (
          <div key={c.feature} style={{ marginBottom: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#cbd5e1' }}>
              <span>{c.feature}</span>
              <span style={{ color: isPos ? '#34d399' : '#f87171' }}>{c.value > 0 ? `+${c.value}` : c.value}</span>
            </div>
            <div style={{ height: '8px', background: '#334155', borderRadius: '4px', marginTop: '4px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${width}%`,
                background: isPos ? '#10b981' : '#ef4444',
                borderRadius: '4px'
              }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

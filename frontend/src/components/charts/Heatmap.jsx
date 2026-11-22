import React from 'react';

export default function Heatmap({ data }) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hours = [0, 4, 8, 12, 16, 20];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
      {days.map((d, i) => (
        <div key={d} style={{ textAlign: 'center' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '4px' }}>{d}</div>
          {hours.map((h, j) => {
            const intensity = (i + j) % 5;
            const colors = ['#0f172a', '#1e3a8a', '#1d4ed8', '#2563eb', '#38bdf8'];
            return (
              <div
                key={h}
                title={`${d} at ${h}:00`}
                style={{
                  height: '24px',
                  backgroundColor: colors[intensity],
                  borderRadius: '4px',
                  marginBottom: '4px'
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

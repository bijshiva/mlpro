import React from 'react';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

export default function PieChart({
  data,
  height = 320,
  innerRadius = 55,
  outerRadius = 105,
  dataKey = 'value',
  nameKey = 'name'
}) {
  const defaultData = [
    { name: 'Optimal Health (>90% SOH)', value: 395, color: '#10b981' },
    { name: 'Normal / Good (85%–90% SOH)', value: 165, color: '#38bdf8' },
    { name: 'Moderate Aging (80%–85% SOH)', value: 36, color: '#f59e0b' },
    { name: 'Critical / Near EOL (<80% SOH)', value: 3, color: '#ef4444' }
  ];

  const chartData = data && data.length > 0 ? data : defaultData;
  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  const customTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0];
      const percent = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;
      return (
        <div style={{
          backgroundColor: '#1e293b',
          border: '1px solid #475569',
          borderRadius: '8px',
          padding: '10px 14px',
          color: '#f8fafc',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)'
        }}>
          <p style={{ fontWeight: 600, color: item.payload.color || '#38bdf8', marginBottom: '4px' }}>
            {item.name}
          </p>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#cbd5e1' }}>
            Count: <strong style={{ color: '#f8fafc' }}>{item.value.toLocaleString()} packs</strong>
          </p>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#94a3b8' }}>
            Share: <strong style={{ color: '#38bdf8' }}>{percent}%</strong>
          </p>
        </div>
      );
    }
    return null;
  };

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    if (percent < 0.04) return null;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="#ffffff"
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontSize: '12px', fontWeight: 700, pointerEvents: 'none', textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <RechartsPieChart>
          <Tooltip content={customTooltip} />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value) => <span style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>{value}</span>}
          />
          <Pie
            data={chartData}
            cx="50%"
            cy="46%"
            labelLine={false}
            label={renderCustomizedLabel}
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={3}
            dataKey={dataKey}
            nameKey={nameKey}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color || '#38bdf8'} stroke="#1e293b" strokeWidth={2} />
            ))}
          </Pie>
        </RechartsPieChart>
      </ResponsiveContainer>
    </div>
  );
}

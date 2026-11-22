import React from 'react';
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';

export default function ScatterPlot({
  data,
  xKey = 'cycle',
  yKey = 'soh',
  height = 320,
  domain = [60, 100],
  ticks = [60, 70, 80, 90, 100],
  showLine = true
}) {
  const defaultData = [
    { cycle: 50, soh: 98.2 },
    { cycle: 100, soh: 95.4 },
    { cycle: 150, soh: 92.1 },
    { cycle: 200, soh: 88.5 },
    { cycle: 250, soh: 85.0 }
  ];
  const chartData = data && data.length > 0 ? data : defaultData;

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <ScatterChart margin={{ top: 15, right: 25, bottom: 15, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            type="number"
            dataKey={xKey}
            name="Cycle"
            stroke="#94a3b8"
            unit=""
            ticks={[50, 100, 150, 200, 250]}
          />
          <YAxis
            type="number"
            dataKey={yKey}
            name="SOH %"
            stroke="#94a3b8"
            unit="%"
            domain={domain}
            ticks={ticks}
          />
          <Tooltip
            cursor={{ strokeDasharray: '3 3' }}
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', borderRadius: '8px', color: '#f8fafc' }}
            formatter={(value, name) => [`${value}%`, name === 'soh' ? 'State of Health' : name]}
            labelFormatter={(label) => `Cycle ${label}`}
          />
          <ReferenceLine
            y={80}
            stroke="#ef4444"
            strokeDasharray="4 4"
            label={{ value: '80% EOL Threshold', fill: '#f87171', position: 'insideBottomRight', fontSize: 12 }}
          />
          <Scatter
            name="Battery Degradation"
            data={chartData}
            fill="#38bdf8"
            line={showLine ? { stroke: '#0284c7', strokeWidth: 2 } : false}
            shape="circle"
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

import React from 'react';
import {
  LineChart as RechartsLineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

export default function LineChart({ data, xKey, series = [], height = 300 }) {
  const defaultData = [
    { name: '00:00', actual: 12, predicted: 14 },
    { name: '04:00', actual: 8, predicted: 9 },
    { name: '08:00', actual: 32, predicted: 30 },
    { name: '12:00', actual: 45, predicted: 43 },
    { name: '16:00', actual: 48, predicted: 50 },
    { name: '20:00', actual: 38, predicted: 36 }
  ];
  const chartData = data && data.length > 0 ? data : defaultData;

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <RechartsLineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey={xKey || 'name'} stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" />
          <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f8fafc' }} />
          <Legend />
          {series.length > 0 ? (
            series.map((s, idx) => (
              <Line key={s.key} type="monotone" dataKey={s.key} stroke={s.color || '#38bdf8'} strokeWidth={2} name={s.name} />
            ))
          ) : (
            <>
              <Line type="monotone" dataKey="actual" stroke="#38bdf8" strokeWidth={2} name="Actual" />
              <Line type="monotone" dataKey="predicted" stroke="#10b981" strokeDasharray="4 4" strokeWidth={2} name="Forecast" />
            </>
          )}
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}

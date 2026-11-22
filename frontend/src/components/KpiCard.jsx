import React from 'react';

export default function KpiCard({ title, value, subtitle, trend }) {
  return (
    <div className="kpi-card">
      <h3>{title}</h3>
      <div className="value">{value}</div>
      {subtitle && <div className="subtitle">{subtitle}</div>}
    </div>
  );
}

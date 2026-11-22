import React, { useState } from 'react';
import ScatterPlot from '../components/charts/ScatterPlot';
import PieChart from '../components/charts/PieChart';
import BatterySoHHeatmap from '../components/charts/BatterySoHHeatmap';
import KpiCard from '../components/KpiCard';

export default function BatteryHealth() {
  const [activeDistribution, setActiveDistribution] = useState('soh');

  // Distribution based on EV Battery Fleet Dataset (599 vehicles)
  const healthStatusData = [
    { name: 'Optimal (>90% SOH)', value: 395, color: '#10b981' },
    { name: 'Normal / Good (85%–90% SOH)', value: 165, color: '#38bdf8' },
    { name: 'Moderate Aging (80%–85% SOH)', value: 36, color: '#f59e0b' },
    { name: 'Critical / Near EOL (<80% SOH)', value: 3, color: '#ef4444' }
  ];

  const chemistryData = [
    { name: 'NMC (Lithium Nickel Manganese Cobalt)', value: 364, color: '#38bdf8' },
    { name: 'LFP (Lithium Iron Phosphate)', value: 235, color: '#10b981' }
  ];

  const currentData = activeDistribution === 'soh' ? healthStatusData : chemistryData;
  const totalPacks = currentData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <h2>Battery State-of-Health (SOH) &amp; RUL Diagnostics</h2>
        <p>Capacity fade tracking based on NASA B0005/B0006 and CALCE battery cycling models.</p>
      </div>

      {/* KPI Overview Grid */}
      <div className="kpi-grid">
        <KpiCard title="Nominal Cell Capacity" value="2.0 Ah" subtitle="Lithium Nickel Cobalt Oxide" />
        <KpiCard title="End-of-Life Threshold" value="80.0%" subtitle="Standard decommission criteria" />
        <KpiCard title="Mean Cycles Remaining" value="145 cycles" subtitle="Estimated RUL" />
      </div>

      {/* 1. Degradation Curve (starts from 60% and ends at 100%) */}
      <div className="chart-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h3 style={{ margin: 0 }}>Degradation Curve: Capacity Fade Over Cycling History</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '4px' }}>
              Observed capacity retention over extended charge/discharge cycles (Y-Axis scaled 60% – 100%)
            </p>
          </div>
          <span style={{ fontSize: '0.8rem', padding: '4px 10px', background: '#0f172a', border: '1px solid #334155', borderRadius: '6px', color: '#38bdf8' }}>
            Domain: 60% – 100% SOH
          </span>
        </div>
        <ScatterPlot />
      </div>

      {/* 2. 2D Heatmap — Avg SoH by Age Bucket × Temperature Bucket (Added under Battery section) */}
      <div className="chart-card">
        <BatterySoHHeatmap />
      </div>

      {/* 3. Fleet Distribution Pie Chart Card */}
      <div className="chart-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ margin: 0 }}>Battery Fleet Distribution</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '4px' }}>
              {activeDistribution === 'soh'
                ? 'Fleet State-of-Health (SOH) degradation condition breakdown'
                : 'Fleet battery chemistry portfolio breakdown (NMC vs LFP)'}
            </p>
          </div>

          {/* Toggle buttons */}
          <div style={{ display: 'flex', gap: '8px', background: '#0f172a', padding: '4px', borderRadius: '8px', border: '1px solid #334155' }}>
            <button
              type="button"
              onClick={() => setActiveDistribution('soh')}
              style={{
                padding: '6px 14px',
                fontSize: '0.82rem',
                borderRadius: '6px',
                background: activeDistribution === 'soh' ? '#0284c7' : 'transparent',
                color: activeDistribution === 'soh' ? '#ffffff' : '#94a3b8',
                border: 'none',
                cursor: 'pointer',
                fontWeight: activeDistribution === 'soh' ? '600' : '400',
                transition: 'all 0.2s'
              }}
            >
              SOH Health Status
            </button>
            <button
              type="button"
              onClick={() => setActiveDistribution('chemistry')}
              style={{
                padding: '6px 14px',
                fontSize: '0.82rem',
                borderRadius: '6px',
                background: activeDistribution === 'chemistry' ? '#0284c7' : 'transparent',
                color: activeDistribution === 'chemistry' ? '#ffffff' : '#94a3b8',
                border: 'none',
                cursor: 'pointer',
                fontWeight: activeDistribution === 'chemistry' ? '600' : '400',
                transition: 'all 0.2s'
              }}
            >
              Battery Chemistry
            </button>
          </div>
        </div>

        {/* Chart Content Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1.2fr) minmax(240px, 0.8fr)', gap: '24px', alignItems: 'center' }}>
          <div>
            <PieChart data={currentData} height={320} />
          </div>

          {/* Quick Metrics / Breakdown Table */}
          <div style={{ background: '#0f172a', padding: '18px', borderRadius: '10px', border: '1px solid #334155' }}>
            <h4 style={{ fontSize: '0.9rem', color: '#e2e8f0', marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Fleet Summary ({totalPacks} Packs)
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {currentData.map((item) => {
                const percent = ((item.value / totalPacks) * 100).toFixed(1);
                return (
                  <div
                    key={item.name}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 12px',
                      background: '#1e293b',
                      borderRadius: '8px',
                      borderLeft: `4px solid ${item.color}`
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.85rem', color: '#f1f5f9', fontWeight: 500 }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        {item.value} units
                      </div>
                    </div>
                    <span style={{ fontSize: '0.95rem', fontWeight: 700, color: item.color }}>
                      {percent}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

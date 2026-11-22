import React, { useState } from 'react';
import LineChart from '../components/charts/LineChart';
import Heatmap from '../components/charts/Heatmap';
import KpiCard from '../components/KpiCard';
import NeonRadarChart from '../components/charts/NeonRadarChart';

export default function ChargingAnalytics() {
  // 5 EV Car Models from dataset: ev_battery_degradation_1.xlsx (599 vehicles total)
  const carModelsData = [
    {
      id: 'tesla_model_3',
      name: 'Tesla Model 3',
      shortName: 'Tesla M3',
      batteryType: 'NMC',
      count: 136,
      neonColor: '#00f0ff',
      tagColor: '#00e5ff',
      summary: 'High-mileage commuter with peak cycles and heavy highway usage.',
      raw: {
        age: 51.4,
        cycles: 495,
        temp: 25.4,
        fastRatio: 47.1,
        resistance: 0.0362,
        soh: 94.62
      },
      normalized: {
        age: 0.950,
        cycles: 0.938,
        temp: 0.617,
        fastRatio: 0.200,
        resistance: 0.933,
        soh: 0.205
      }
    },
    {
      id: 'ford_mach_e',
      name: 'Ford Mustang Mach-E',
      shortName: 'Mach-E',
      batteryType: 'NMC',
      count: 123,
      neonColor: '#ff2a5f',
      tagColor: '#ff3b69',
      summary: 'High fast-charging intensity (54.6%) with highest cycle wear and cell impedance.',
      raw: {
        age: 49.3,
        cycles: 496,
        temp: 24.9,
        fastRatio: 54.6,
        resistance: 0.0364,
        soh: 94.60
      },
      normalized: {
        age: 0.757,
        cycles: 0.950,
        temp: 0.311,
        fastRatio: 0.950,
        resistance: 0.950,
        soh: 0.200
      }
    },
    {
      id: 'hyundai_ioniq_5',
      name: 'Hyundai Ioniq 5',
      shortName: 'Ioniq 5',
      batteryType: 'NMC',
      count: 105,
      neonColor: '#d946ef',
      tagColor: '#e879f9',
      summary: '800V fast-charge architecture with balanced cycle wear and intermediate SOH fade.',
      raw: {
        age: 47.0,
        cycles: 440,
        temp: 25.3,
        fastRatio: 50.7,
        resistance: 0.0344,
        soh: 95.24
      },
      normalized: {
        age: 0.534,
        cycles: 0.510,
        temp: 0.518,
        fastRatio: 0.559,
        resistance: 0.814,
        soh: 0.371
      }
    },
    {
      id: 'byd_atto_3',
      name: 'BYD Atto 3',
      shortName: 'BYD Atto',
      batteryType: 'LFP',
      count: 119,
      neonColor: '#10b981',
      tagColor: '#34d399',
      summary: 'Blade LFP chemistry with excellent thermal tolerance (26°C) and superior 97.2% SOH.',
      raw: {
        age: 46.1,
        cycles: 426,
        temp: 26.0,
        fastRatio: 47.5,
        resistance: 0.0257,
        soh: 97.17
      },
      normalized: {
        age: 0.449,
        cycles: 0.393,
        temp: 0.950,
        fastRatio: 0.248,
        resistance: 0.235,
        soh: 0.882
      }
    },
    {
      id: 'wuling_air_ev',
      name: 'Wuling Air EV',
      shortName: 'Wuling Air',
      batteryType: 'LFP',
      count: 116,
      neonColor: '#ffb703',
      tagColor: '#fbbf24',
      summary: 'Urban micro-fleet with lowest cycle stress, lowest impedance, and highest 97.4% SOH.',
      raw: {
        age: 43.4,
        cycles: 401,
        temp: 24.7,
        fastRatio: 48.6,
        resistance: 0.0252,
        soh: 97.43
      },
      normalized: {
        age: 0.200,
        cycles: 0.200,
        temp: 0.200,
        fastRatio: 0.358,
        resistance: 0.200,
        soh: 0.950
      }
    }
  ];

  // Active models shown on radar
  const [activeModelIds, setActiveModelIds] = useState([
    'tesla_model_3',
    'ford_mach_e',
    'byd_atto_3'
  ]);
  const [highlightedModelId, setHighlightedModelId] = useState(null);

  const toggleModel = (id) => {
    setActiveModelIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev; // keep at least one
        return prev.filter((m) => m !== id);
      }
      return [...prev, id];
    });
  };

  const selectAll = () => setActiveModelIds(carModelsData.map((m) => m.id));
  const selectTopSoh = () => setActiveModelIds(['wuling_air_ev', 'byd_atto_3']);
  const selectNmcVsLfp = () => setActiveModelIds(['ford_mach_e', 'byd_atto_3']);

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <h2>Charging Demand Analytics</h2>
        <p>Granular station-level load curves, multi-horizon forecasts, and fleet operating profiles.</p>
      </div>

      {/* KPI Overview Grid */}
      <div className="kpi-grid">
        <KpiCard title="Tracked EV Models" value="5 Models" subtitle="599 total fleet vehicles" />
        <KpiCard title="Peak Retained SOH" value="97.4%" subtitle="Wuling Air EV (LFP Leader)" />
        <KpiCard title="Highest Cycle Usage" value="496 cycles" subtitle="Ford Mach-E & Tesla M3" />
        <KpiCard title="Mean Fast Ratio" value="49.7%" subtitle="Fleet-wide DC charging" />
      </div>

      {/* NEON RADAR CHART SECTION (Matches Reference Image) */}
      <div className="chart-card">
        {/* Header with Title & Quick Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span>Radar Chart — Average Operating Profile per Car_Model</span>
              <span style={{ fontSize: '0.75rem', padding: '3px 10px', borderRadius: '999px', background: '#0284c7', color: '#ffffff', fontWeight: 600 }}>
                Neon Hexagon
              </span>
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '4px' }}>
              6 Normalized Axes (0–1): <strong>Avg Age, Avg Cycles, Avg Temp, Avg Fast Ratio, Avg Resistance, Avg SoH</strong>
            </p>
          </div>

          {/* Quick Preset Buttons */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={selectAll}
              style={{ padding: '6px 12px', fontSize: '0.78rem', background: '#1e293b', border: '1px solid #334155', color: '#f8fafc' }}
            >
              All 5 Models
            </button>
            <button
              type="button"
              onClick={selectNmcVsLfp}
              style={{ padding: '6px 12px', fontSize: '0.78rem', background: '#1e293b', border: '1px solid #334155', color: '#f8fafc' }}
            >
              NMC vs LFP
            </button>
            <button
              type="button"
              onClick={selectTopSoh}
              style={{ padding: '6px 12px', fontSize: '0.78rem', background: '#1e293b', border: '1px solid #334155', color: '#f8fafc' }}
            >
              Top SOH Leaders
            </button>
          </div>
        </div>

        {/* 2-Column Layout matching Reference Image (Left: Neon Radar, Right: Model Profile Cards) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 1.25fr) minmax(300px, 1fr)',
          gap: '24px',
          alignItems: 'start'
        }}>
          {/* Left: The Neon Radar Diagram */}
          <div>
            <NeonRadarChart
              models={carModelsData}
              activeModels={activeModelIds}
              highlightedModel={highlightedModelId}
              onHoverModel={setHighlightedModelId}
              onToggleModel={toggleModel}
            />

            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '14px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                💡 Click any model on the right or the legend below to toggle. Hover to inspect.
              </span>
            </div>
          </div>

          {/* Right: Operating Profile Inspector Cards (Matching Reference Image) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {carModelsData.map((model) => {
              const isActive = activeModelIds.includes(model.id);
              const isHighlighted = highlightedModelId === model.id;

              return (
                <div
                  key={model.id}
                  onClick={() => toggleModel(model.id)}
                  onMouseEnter={() => setHighlightedModelId(model.id)}
                  onMouseLeave={() => setHighlightedModelId(null)}
                  style={{
                    background: isHighlighted ? '#1e293b' : '#0f172a',
                    border: `1.5px solid ${isActive ? model.neonColor : '#334155'}`,
                    borderRadius: '12px',
                    padding: '14px 16px',
                    cursor: 'pointer',
                    opacity: isActive ? 1 : 0.45,
                    boxShadow: isActive && isHighlighted ? `0 0 16px ${model.neonColor}66` : 'none',
                    transition: 'all 0.25s ease'
                  }}
                >
                  {/* Model Header with Neon Badge */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        background: model.neonColor,
                        boxShadow: `0 0 8px ${model.neonColor}`
                      }} />
                      <h4 style={{ margin: 0, fontSize: '0.98rem', color: '#f8fafc', fontWeight: 700 }}>
                        {model.name}
                      </h4>
                    </div>

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <span style={{
                        fontSize: '0.72rem',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        background: model.batteryType === 'LFP' ? '#064e3b' : '#1e3a8a',
                        color: model.batteryType === 'LFP' ? '#6ee7b7' : '#93c5fd',
                        fontWeight: 600
                      }}>
                        {model.batteryType}
                      </span>
                      <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: '6px', background: '#334155', color: '#cbd5e1' }}>
                        {model.count} EVs
                      </span>
                    </div>
                  </div>

                  {/* Summary / Operating Profile Diagnosis */}
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '0 0 10px 0', lineHeight: 1.4 }}>
                    {model.summary}
                  </p>

                  {/* 6-Axis Real & Normalized Value Matrix */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '6px',
                    background: '#141d2e',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    fontSize: '0.75rem'
                  }}>
                    <div>
                      <span style={{ color: '#94a3b8' }}>Age: </span>
                      <strong style={{ color: '#f1f5f9' }}>{model.raw.age} mo</strong>{' '}
                      <span style={{ color: model.neonColor }}>({model.normalized.age})</span>
                    </div>
                    <div>
                      <span style={{ color: '#94a3b8' }}>Cycles: </span>
                      <strong style={{ color: '#f1f5f9' }}>{model.raw.cycles}</strong>{' '}
                      <span style={{ color: model.neonColor }}>({model.normalized.cycles})</span>
                    </div>
                    <div>
                      <span style={{ color: '#94a3b8' }}>Temp: </span>
                      <strong style={{ color: '#f1f5f9' }}>{model.raw.temp}°C</strong>{' '}
                      <span style={{ color: model.neonColor }}>({model.normalized.temp})</span>
                    </div>
                    <div>
                      <span style={{ color: '#94a3b8' }}>Fast: </span>
                      <strong style={{ color: '#f1f5f9' }}>{model.raw.fastRatio}%</strong>{' '}
                      <span style={{ color: model.neonColor }}>({model.normalized.fastRatio})</span>
                    </div>
                    <div>
                      <span style={{ color: '#94a3b8' }}>Resist: </span>
                      <strong style={{ color: '#f1f5f9' }}>{model.raw.resistance}Ω</strong>{' '}
                      <span style={{ color: model.neonColor }}>({model.normalized.resistance})</span>
                    </div>
                    <div>
                      <span style={{ color: '#94a3b8' }}>SoH: </span>
                      <strong style={{ color: '#f1f5f9' }}>{model.raw.soh}%</strong>{' '}
                      <span style={{ color: model.neonColor }}>({model.normalized.soh})</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Hourly Forecast vs Ground Truth */}
      <div className="chart-card">
        <h3>Hourly Forecast vs Ground Truth (Station S01)</h3>
        <LineChart />
      </div>

      {/* Weekly Charging Congestion Heatmap */}
      <div className="chart-card">
        <h3>Weekly Charging Congestion Heatmap</h3>
        <Heatmap />
      </div>
    </div>
  );
}

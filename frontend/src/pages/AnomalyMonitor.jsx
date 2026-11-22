import React, { useState } from 'react';
import ModelBadge from '../components/ModelBadge';
import KpiCard from '../components/KpiCard';
import NeonBarChart from '../components/charts/NeonBarChart';

export default function AnomalyMonitor() {
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [barMode, setBarMode] = useState('4-bar'); // '4-bar' (matches reference image) or '3-bar'

  // Comprehensive telemetry incident records
  const allIncidents = [
    { id: 'EV-BAT-092', station: 'S01', time: '14:22:10', type: 'Voltage Drop Spurt', score: 0.88, status: 'Flagged' },
    { id: 'EV-BAT-118', station: 'S04', time: '13:45:30', type: 'Thermal Spike (>52°C)', score: 0.92, status: 'Flagged' },
    { id: 'EV-BAT-203', station: 'S06', time: '12:18:15', type: 'Micro Short-Circuit Signature', score: 0.86, status: 'Flagged' },
    { id: 'EV-BAT-079', station: 'S02', time: '10:04:42', type: 'Severe Impedance Rise', score: 0.84, status: 'Flagged' },
    { id: 'EV-BAT-104', station: 'S03', time: '11:05:40', type: 'Thermal Spike', score: 0.74, status: 'Investigating' },
    { id: 'EV-BAT-045', station: 'S01', time: '09:32:18', type: 'Rapid Discharge Rate Surge', score: 0.71, status: 'Investigating' },
    { id: 'EV-BAT-167', station: 'S05', time: '08:50:04', type: 'Overvoltage During Fast Charge', score: 0.68, status: 'Investigating' },
    { id: 'EV-BAT-088', station: 'S03', time: '07:22:19', type: 'Cell Delta-V Discrepancy', score: 0.77, status: 'Investigating' },
    { id: 'EV-BAT-012', station: 'S02', time: '09:12:00', type: 'Current Oscillation', score: 0.65, status: 'Resolved' },
    { id: 'EV-BAT-031', station: 'S05', time: '08:30:19', type: 'Temp Sensor Calibration Drift', score: 0.58, status: 'Resolved' },
    { id: 'EV-BAT-155', station: 'S03', time: '06:15:44', type: 'Pack Balancing Recalibrated', score: 0.52, status: 'Resolved' },
    { id: 'EV-BAT-220', station: 'S01', time: '05:40:02', type: 'Transient Isolation Fluctuation', score: 0.49, status: 'Resolved' }
  ];

  // Neon Bar Chart Datasets matching user's reference image
  const fourBarData = [
    {
      id: 'flagged',
      status: 'Flagged',
      label: 'Flagged',
      value: 14,
      subtitle: '14 Batteries',
      neonColor: '#ff2a5f',
      glowColor: 'rgba(255, 42, 95, 0.75)',
      gradientTop: '#ff4d79',
      gradientMid: '#ff2a5f',
      gradientBottom: '#590a20',
      description: 'Active critical telemetry anomalies requiring immediate action'
    },
    {
      id: 'investigating',
      status: 'Investigating',
      label: 'Under Investigation',
      value: 28,
      subtitle: '28 Batteries',
      neonColor: '#ff9900',
      glowColor: 'rgba(255, 153, 0, 0.75)',
      gradientTop: '#ffbb33',
      gradientMid: '#ff9900',
      gradientBottom: '#5e3200',
      description: 'Telemetry streams actively being inspected by diagnostic engineers'
    },
    {
      id: 'resolved',
      status: 'Resolved',
      label: 'Resolved',
      value: 65,
      subtitle: '65 Batteries',
      neonColor: '#00f0ff',
      glowColor: 'rgba(0, 240, 255, 0.75)',
      gradientTop: '#66f5ff',
      gradientMid: '#00c8e0',
      gradientBottom: '#004754',
      description: 'Anomalies cleared, rebalanced, or verified back in safe operating limits'
    },
    {
      id: 'total',
      status: 'All',
      label: 'Total Monitored',
      value: 107,
      subtitle: '107 Total',
      neonColor: '#d946ef',
      glowColor: 'rgba(217, 70, 239, 0.75)',
      gradientTop: '#e879f9',
      gradientMid: '#c026d3',
      gradientBottom: '#4a044e',
      description: 'Cumulative battery anomaly incidents triaged across all charging hubs'
    }
  ];

  const threeBarData = fourBarData.filter((b) => b.id !== 'total');
  const activeNeonData = barMode === '4-bar' ? fourBarData : threeBarData;

  // Filtered incidents for table
  const displayedIncidents = selectedFilter === 'All'
    ? allIncidents
    : allIncidents.filter((inc) => inc.status.toLowerCase() === selectedFilter.toLowerCase());

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <h2>Real-Time Anomaly Monitor</h2>
        <p>Telemetry stream monitored continuously by Isolation Forest &amp; One-Class SVM models.</p>
      </div>

      {/* KPI Summary Cards */}
      <div className="kpi-grid">
        <KpiCard title="Flagged Batteries" value="14" subtitle="Active anomalies requiring action" />
        <KpiCard title="Under Investigation" value="28" subtitle="Assigned to engineering review" />
        <KpiCard title="Resolved Batteries" value="65" subtitle="Cleared & operational" />
        <KpiCard title="Anomaly Rate" value="1.8%" subtitle="Across 142 charging bays" />
      </div>

      {/* Neon Bar Graph Representation Card */}
      <div className="chart-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span>Battery Anomaly Incident Pipeline</span>
              <span style={{ fontSize: '0.75rem', padding: '3px 9px', borderRadius: '999px', background: '#0284c7', color: '#ffffff', fontWeight: 600 }}>
                Neon Visualization
              </span>
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '4px' }}>
              Numbers of batteries Flagged, Under Investigation, or Resolved with illuminated telemetry indicators
            </p>
          </div>

          {/* Mode & Filter Controls */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* View Mode Toggle */}
            <div style={{ display: 'flex', background: '#0f172a', padding: '4px', borderRadius: '8px', border: '1px solid #334155' }}>
              <button
                type="button"
                onClick={() => setBarMode('4-bar')}
                style={{
                  padding: '5px 12px',
                  fontSize: '0.78rem',
                  borderRadius: '6px',
                  background: barMode === '4-bar' ? '#0284c7' : 'transparent',
                  color: barMode === '4-bar' ? '#ffffff' : '#94a3b8',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: barMode === '4-bar' ? '600' : '400'
                }}
              >
                4-Bar Spectrum
              </button>
              <button
                type="button"
                onClick={() => setBarMode('3-bar')}
                style={{
                  padding: '5px 12px',
                  fontSize: '0.78rem',
                  borderRadius: '6px',
                  background: barMode === '3-bar' ? '#0284c7' : 'transparent',
                  color: barMode === '3-bar' ? '#ffffff' : '#94a3b8',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: barMode === '3-bar' ? '600' : '400'
                }}
              >
                3-Status Pipeline
              </button>
            </div>

            {/* Quick Status Buttons */}
            <div style={{ display: 'flex', gap: '6px' }}>
              {['All', 'Flagged', 'Investigating', 'Resolved'].map((st) => {
                const isActive = selectedFilter === st;
                let activeBorder = '#38bdf8';
                if (st === 'Flagged') activeBorder = '#ff2a5f';
                else if (st === 'Investigating') activeBorder = '#ff9900';
                else if (st === 'Resolved') activeBorder = '#00f0ff';

                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSelectedFilter(st)}
                    style={{
                      padding: '5px 12px',
                      fontSize: '0.78rem',
                      borderRadius: '6px',
                      background: isActive ? '#1e293b' : '#0f172a',
                      color: isActive ? '#ffffff' : '#94a3b8',
                      border: `1px solid ${isActive ? activeBorder : '#334155'}`,
                      cursor: 'pointer',
                      fontWeight: isActive ? '700' : '500',
                      boxShadow: isActive ? `0 0 10px ${activeBorder}44` : 'none',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* The Neon Bar Graph */}
        <NeonBarChart
          data={activeNeonData}
          height={350}
          activeStatus={selectedFilter}
          onSelectStatus={(status) => setSelectedFilter(status)}
        />

        {/* Legend / Quick stats strip */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '14px',
          marginTop: '18px',
          paddingTop: '16px',
          borderTop: '1px solid #334155'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ff2a5f', boxShadow: '0 0 8px #ff2a5f' }} />
            <div>
              <div style={{ fontSize: '0.82rem', color: '#f1f5f9', fontWeight: 600 }}>14 Flagged</div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>High voltage / thermal risk</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ff9900', boxShadow: '0 0 8px #ff9900' }} />
            <div>
              <div style={{ fontSize: '0.82rem', color: '#f1f5f9', fontWeight: 600 }}>28 Investigating</div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Active engineer triage</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#00f0ff', boxShadow: '0 0 8px #00f0ff' }} />
            <div>
              <div style={{ fontSize: '0.82rem', color: '#f1f5f9', fontWeight: 600 }}>65 Resolved</div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Restored &amp; validated</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#d946ef', boxShadow: '0 0 8px #d946ef' }} />
            <div>
              <div style={{ fontSize: '0.82rem', color: '#f1f5f9', fontWeight: 600 }}>107 Cumulative</div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Total logged incidents</div>
            </div>
          </div>
        </div>
      </div>

      {/* Incidents Table */}
      <div className="chart-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h3 style={{ margin: 0 }}>Recent Telemetry Incidents</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '4px' }}>
              Detailed telemetry event stream (Filtered by:{' '}
              <span style={{ color: '#38bdf8', fontWeight: 600 }}>{selectedFilter}</span>, showing{' '}
              {displayedIncidents.length} of {allIncidents.length} incidents)
            </p>
          </div>
          {selectedFilter !== 'All' && (
            <button
              type="button"
              onClick={() => setSelectedFilter('All')}
              style={{ padding: '6px 12px', fontSize: '0.78rem', background: '#334155', color: '#e2e8f0' }}
            >
              Reset Filter
            </button>
          )}
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Battery ID</th>
                <th>Station</th>
                <th>Timestamp</th>
                <th>Anomaly Type</th>
                <th>Severity Score</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {displayedIncidents.map((a) => (
                <tr key={a.id}>
                  <td style={{ fontWeight: 600, color: '#f8fafc' }}>{a.id}</td>
                  <td>{a.station}</td>
                  <td style={{ color: '#94a3b8' }}>{a.time}</td>
                  <td>{a.type}</td>
                  <td>
                    <span style={{
                      fontWeight: 600,
                      color: a.score >= 0.8 ? '#f87171' : (a.score >= 0.65 ? '#fbbf24' : '#34d399')
                    }}>
                      {a.score.toFixed(2)}
                    </span>
                  </td>
                  <td>
                    <ModelBadge name={a.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

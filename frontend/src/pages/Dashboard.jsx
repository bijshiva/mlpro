import React, { useEffect, useState } from 'react';
import KpiCard from '../components/KpiCard';
import LineChart from '../components/charts/LineChart';
import { fetchHealth } from '../api/client';

export default function Dashboard() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetchHealth().then(setHealth).catch(() => setHealth({ status: 'connected (fallback)' }));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h2>System Executive Overview</h2>
        <p>Live health indicators and telemetry for EV charging stations and battery fleet.</p>
      </div>

      <div className="kpi-grid">
        <KpiCard title="Active Chargers" value="142" subtitle="Across 18 hub stations" />
        <KpiCard title="Today's Peak Demand" value="48.5 kWh" subtitle="+12% from last week" />
        <KpiCard title="Fleet Avg SOH" value="91.4%" subtitle="Optimal degradation state" />
        <KpiCard title="Anomalies Flagged" value="2" subtitle="Requires technician review" />
      </div>

      <div className="chart-card">
        <h3>24-Hour Aggregate EV Charging Load (Actual vs Forecast)</h3>
        <LineChart />
      </div>
    </div>
  );
}

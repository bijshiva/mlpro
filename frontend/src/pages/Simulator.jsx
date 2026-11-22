import React, { useState } from 'react';
import {
  predictDemand,
  predictSoH,
  fetchShapExplanation,
  predictBatteryDataset,
  predictPastedBatteryDataset,
  simulateBattery
} from '../api/client';
import ShapChart from '../components/ShapChart';
import LineChart from '../components/charts/LineChart';

function BatchPredictionResults({ result, onDownload }) {
  if (!result) return null;

  const predictions = result.predictions || result.results || [];
  const summary = result.summary || {};
  const hasInputSoH = predictions.some(
    (row) => (row.Input_SoH_Percent !== null && row.Input_SoH_Percent !== undefined) ||
             (row.observed_soh_percent !== null && row.observed_soh_percent !== undefined)
  );

  const bestVehicle = summary.best_vehicle;
  const worstVehicle = summary.worst_vehicle;
  const batteryTypeCounts = summary.count_by_battery_type || {};
  const batteryStatusCounts = summary.count_by_battery_status || {};

  return (
    <div className="chart-card" style={{ marginTop: '24px' }}>
      {/* Clear Success State Banner */}
      <div
        className="success-state"
        style={{
          background: '#064e3b',
          border: '1px solid #10b981',
          borderRadius: '8px',
          padding: '12px 18px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}
      >
        <span style={{ fontSize: '1.25rem' }}>✅</span>
        <div>
          <strong style={{ color: '#ecfdf5', fontSize: '1.05rem' }}>
            {result.message || `Parsed ${result.parsed_rows || result.record_count} rows, simulated ${result.simulated_vehicles || result.record_count} vehicles.`}
          </strong>
          <div style={{ color: '#a7f3d0', fontSize: '0.85rem' }}>
            Source: {result.source_name || 'Uploaded workbook'}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3>Simulation Results & Fleet Summary</h3>
        <button type="button" onClick={onDownload} style={{ padding: '8px 16px', background: '#0284c7' }}>
          ⬇ Download Results CSV
        </button>
      </div>

      {/* Aggregate KPI Grid */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <h3>Fleet Mean SOH</h3>
          <p className="value" style={{ color: '#38bdf8' }}>
            {summary.fleet_mean_soh ?? summary.mean_predicted_soh_percent}%
          </p>
          <p className="subtitle">Average health across simulated fleet</p>
        </div>

        <div className="kpi-card">
          <h3>Median Degradation</h3>
          <p className="value" style={{ color: '#f59e0b' }}>
            {summary.median_degradation ?? '—'}%
          </p>
          <p className="subtitle">Median capacity loss from nominal</p>
        </div>

        <div className="kpi-card">
          <h3>Best Vehicle</h3>
          <p className="value" style={{ fontSize: '1.2rem', color: '#10b981' }}>
            {bestVehicle?.Vehicle_ID || bestVehicle?.vehicle_id || '—'}
          </p>
          <p className="subtitle">
            SOH: {bestVehicle?.Predicted_SoH_Percent}% · {bestVehicle?.Car_Model || ''}
          </p>
        </div>

        <div className="kpi-card">
          <h3>Worst Vehicle</h3>
          <p className="value" style={{ fontSize: '1.2rem', color: '#f87171' }}>
            {worstVehicle?.Vehicle_ID || worstVehicle?.vehicle_id || '—'}
          </p>
          <p className="subtitle">
            SOH: {worstVehicle?.Predicted_SoH_Percent}% · {worstVehicle?.Car_Model || ''}
          </p>
        </div>
      </div>

      {/* Chemistry & Status Distributions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', margin: '20px 0' }}>
        <div style={{ background: '#1e293b', padding: '14px', borderRadius: '8px', border: '1px solid #334155' }}>
          <h4 style={{ margin: '0 0 10px', fontSize: '0.9rem', color: '#94a3b8', textTransform: 'uppercase' }}>
            Count by Battery Chemistry
          </h4>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {Object.entries(batteryTypeCounts).map(([type, count]) => (
              <span
                key={type}
                style={{
                  background: '#0f172a',
                  border: '1px solid #475569',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '0.9rem',
                  color: '#e2e8f0'
                }}
              >
                {type}: <strong style={{ color: '#38bdf8' }}>{count}</strong>
              </span>
            ))}
          </div>
        </div>

        <div style={{ background: '#1e293b', padding: '14px', borderRadius: '8px', border: '1px solid #334155' }}>
          <h4 style={{ margin: '0 0 10px', fontSize: '0.9rem', color: '#94a3b8', textTransform: 'uppercase' }}>
            Count by Battery Status
          </h4>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {Object.entries(batteryStatusCounts).map(([status, count]) => (
              <span
                key={status}
                style={{
                  background: '#0f172a',
                  border: '1px solid #475569',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '0.9rem',
                  color: '#e2e8f0'
                }}
              >
                {status}: <strong style={{ color: '#10b981' }}>{count}</strong>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Rendered Per-Vehicle Results Table */}
      <div style={{ margin: '16px 0 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
          Showing up to 50 vehicles ({predictions.length} simulated total). Download CSV for complete dataset.
        </span>
      </div>

      <div className="table-container" style={{ maxHeight: '480px', overflowY: 'auto' }}>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Vehicle ID</th>
              <th>Car Model</th>
              <th>Chemistry</th>
              {hasInputSoH && <th>Input SOH (%)</th>}
              <th>Predicted SOH (%)</th>
              <th>Degradation Delta</th>
              <th>Battery Status</th>
            </tr>
          </thead>
          <tbody>
            {predictions.slice(0, 50).map((row) => {
              const vid = row.Vehicle_ID ?? row.vehicle_id ?? '—';
              const model = row.Car_Model ?? row.car_model ?? '—';
              const btype = row.Battery_Type ?? row.battery_type ?? '—';
              const inSoH = row.Input_SoH_Percent ?? row.observed_soh_percent;
              const predSoH = row.Predicted_SoH_Percent ?? row.predicted_soh_percent;
              const delta = row.Degradation_Delta ?? row.degradation_delta;
              const status = row.Battery_Status ?? row.battery_status ?? row.health_status ?? '—';

              return (
                <tr key={row.row_number}>
                  <td>{row.row_number}</td>
                  <td style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{vid}</td>
                  <td>{model}</td>
                  <td>{btype}</td>
                  {hasInputSoH && <td>{inSoH !== null && inSoH !== undefined ? `${inSoH}%` : '—'}</td>}
                  <td style={{ color: predSoH >= 95 ? '#10b981' : predSoH >= 90 ? '#38bdf8' : '#f87171', fontWeight: 'bold' }}>
                    {predSoH}%
                  </td>
                  <td>{delta !== null && delta !== undefined ? `${delta}%` : '—'}</td>
                  <td>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '0.85rem',
                        background: status.toLowerCase().includes('healthy') ? '#064e3b' : '#334155',
                        color: status.toLowerCase().includes('healthy') ? '#a7f3d0' : '#cbd5e1'
                      }}
                    >
                      {status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '16px' }}>
        {result.limitation}
      </p>
    </div>
  );
}

export default function Simulator() {
  const [activeTab, setActiveTab] = useState('demand');
  const [demandResult, setDemandResult] = useState(null);
  const [sohResult, setSoHResult] = useState(null);
  const [shapData, setShapData] = useState(null);
  const [batteryResult, setBatteryResult] = useState(null);
  const [batteryError, setBatteryError] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [batchFile, setBatchFile] = useState(null);
  const [batchResult, setBatchResult] = useState(null);
  const [batchError, setBatchError] = useState('');
  const [isBatchPredicting, setIsBatchPredicting] = useState(false);
  const [pastedData, setPastedData] = useState('');
  const [batteryInputs, setBatteryInputs] = useState({
    car_model: 'Tesla Model 3',
    battery_type: 'NMC',
    battery_capacity_kwh: 75,
    vehicle_age_months: 41,
    charging_cycles: 390,
    average_temperature_c: 21.5,
    fast_charge_ratio: 0.51,
    average_discharge_rate_c: 2.22,
    internal_resistance_ohm: 0.0362,
    driving_style: 'Aggressive',
    additional_cycles: 100
  });

  // Demand inputs
  const [hour, setHour] = useState(14);
  const [dayOfWeek, setDayOfWeek] = useState(3);
  const [temperature, setTemperature] = useState(28.5);
  const [lag1h, setLag1h] = useState(12.4);

  // Battery inputs
  const [cycle, setCycle] = useState(210);
  const [voltage, setVoltage] = useState(3.82);
  const [current, setCurrent] = useState(-1.5);
  const [batteryTemp, setBatteryTemp] = useState(30.1);

  const handleDemandSubmit = async (e) => {
    e.preventDefault();
    const res = await predictDemand({
      hour: parseInt(hour),
      day_of_week: parseInt(dayOfWeek),
      temperature: parseFloat(temperature),
      lag_1h: parseFloat(lag1h),
      model: 'xgboost'
    });
    setDemandResult(res);
  };

  const handleSoHSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      cycle: parseInt(cycle),
      voltage: parseFloat(voltage),
      current: parseFloat(current),
      temperature: parseFloat(batteryTemp),
      model: 'xgboost'
    };
    const res = await predictSoH(payload);
    setSoHResult(res);
    const shap = await fetchShapExplanation({ module: 'soh', features: payload });
    setShapData(shap);
  };

  const handleBatterySimulation = async (e) => {
    e.preventDefault();
    setIsSimulating(true);
    setBatteryError('');
    try {
      const result = await simulateBattery({
        ...batteryInputs,
        battery_capacity_kwh: Number(batteryInputs.battery_capacity_kwh),
        vehicle_age_months: Number(batteryInputs.vehicle_age_months),
        charging_cycles: Number(batteryInputs.charging_cycles),
        average_temperature_c: Number(batteryInputs.average_temperature_c),
        fast_charge_ratio: Number(batteryInputs.fast_charge_ratio),
        average_discharge_rate_c: Number(batteryInputs.average_discharge_rate_c),
        internal_resistance_ohm: Number(batteryInputs.internal_resistance_ohm),
        additional_cycles: Number(batteryInputs.additional_cycles)
      });
      setBatteryResult(result);
    } catch (error) {
      setBatteryError(error.message);
      setBatteryResult(null);
    } finally {
      setIsSimulating(false);
    }
  };

  const updateBatteryInput = (name) => (e) => {
    setBatteryInputs((current) => ({ ...current, [name]: e.target.value }));
  };

  const handleBatchPrediction = async (e) => {
    e.preventDefault();
    if (!batchFile) {
      setBatchError('Choose an Excel (.xlsx/.xls) or CSV file first.');
      return;
    }

    setIsBatchPredicting(true);
    setBatchError('');
    setBatchResult(null);
    try {
      const result = await predictBatteryDataset(batchFile);
      setBatchResult(result);
    } catch (error) {
      setBatchError(error.message);
      setBatchResult(null);
    } finally {
      setIsBatchPredicting(false);
    }
  };

  const handlePastedDataPrediction = async (e) => {
    e.preventDefault();
    setIsBatchPredicting(true);
    setBatchError('');
    setBatchResult(null);
    try {
      const result = await predictPastedBatteryDataset(pastedData);
      setBatchResult(result);
    } catch (error) {
      setBatchError(error.message);
    } finally {
      setIsBatchPredicting(false);
    }
  };

  const downloadBatchResults = () => {
    if (!batchResult) return;
    const headers = [
      'row_number',
      'Vehicle_ID',
      'Car_Model',
      'Battery_Type',
      'Input_SoH_Percent',
      'Predicted_SoH_Percent',
      'Degradation_Delta',
      'Battery_Status'
    ];
    const escapeCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const rows = (batchResult.predictions || batchResult.results || []).map((row) => [
      row.row_number,
      row.Vehicle_ID ?? row.vehicle_id ?? '',
      row.Car_Model ?? row.car_model ?? '',
      row.Battery_Type ?? row.battery_type ?? '',
      row.Input_SoH_Percent ?? row.observed_soh_percent ?? '',
      row.Predicted_SoH_Percent ?? row.predicted_soh_percent ?? '',
      row.Degradation_Delta ?? row.degradation_delta ?? '',
      row.Battery_Status ?? row.battery_status ?? row.health_status ?? ''
    ].map(escapeCell));

    const csv = [headers.map(escapeCell), ...rows].map((row) => row.join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `battery_simulation_results_${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <h2>Interactive Prediction & Explainability Simulator</h2>
        <p>Run demand forecasts, battery health estimates, and dataset-backed degradation scenarios.</p>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <button
          onClick={() => setActiveTab('demand')}
          style={{ background: activeTab === 'demand' ? '#0284c7' : '#334155' }}
        >
          Demand Forecaster
        </button>
        <button
          onClick={() => setActiveTab('soh')}
          style={{ background: activeTab === 'soh' ? '#0284c7' : '#334155' }}
        >
          Battery SOH & SHAP
        </button>
        <button
          onClick={() => setActiveTab('battery')}
          style={{ background: activeTab === 'battery' ? '#0284c7' : '#334155' }}
        >
          Battery Degradation Simulation
        </button>
        <button
          onClick={() => setActiveTab('paste')}
          style={{ background: activeTab === 'paste' ? '#0284c7' : '#334155' }}
        >
          Paste Dataset
        </button>
      </div>

      {activeTab === 'demand' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div className="chart-card">
            <h3>Forecast Input Parameters</h3>
            <form onSubmit={handleDemandSubmit}>
              <div className="form-group">
                <label>Hour of Day (0 - 23):</label>
                <input type="number" min="0" max="23" value={hour} onChange={(e) => setHour(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Day of Week (0=Mon, 6=Sun):</label>
                <input type="number" min="0" max="6" value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Ambient Temperature (°C):</label>
                <input type="number" step="0.1" value={temperature} onChange={(e) => setTemperature(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Demand Lag 1 Hour Ago (kWh):</label>
                <input type="number" step="0.1" value={lag1h} onChange={(e) => setLag1h(e.target.value)} />
              </div>
              <button type="submit">Run Demand Inference</button>
            </form>
          </div>

          <div className="chart-card">
            <h3>Prediction Output</h3>
            {demandResult ? (
              <div>
                <p style={{ fontSize: '1.1rem', marginBottom: '8px' }}>
                  Forecasted Load: <strong style={{ color: '#38bdf8' }}>{demandResult.forecast_kwh} kWh</strong>
                </p>
                <p style={{ marginBottom: '8px' }}>
                  Peak Flag: <strong>{demandResult.peak_flag ? '⚠️ Yes (Peak Window)' : '✅ Normal'}</strong>
                </p>
                <p style={{ marginBottom: '8px' }}>Model: <code>{demandResult.model}</code></p>
                <p>Confidence: <strong>{(demandResult.confidence * 100).toFixed(0)}%</strong></p>
              </div>
            ) : (
              <p style={{ color: '#94a3b8' }}>Submit the form to compute forecast.</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'soh' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div className="chart-card">
            <h3>Battery Telemetry Input</h3>
            <form onSubmit={handleSoHSubmit}>
              <div className="form-group">
                <label>Cycle Number:</label>
                <input type="number" value={cycle} onChange={(e) => setCycle(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Voltage (V):</label>
                <input type="number" step="0.01" value={voltage} onChange={(e) => setVoltage(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Current (A):</label>
                <input type="number" step="0.1" value={current} onChange={(e) => setCurrent(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Cell Temperature (°C):</label>
                <input type="number" step="0.1" value={batteryTemp} onChange={(e) => setBatteryTemp(e.target.value)} />
              </div>
              <button type="submit">Predict SOH & Compute SHAP</button>
            </form>
          </div>

          <div className="chart-card">
            <h3>SOH & Interpretability Output</h3>
            {sohResult ? (
              <div>
                <p style={{ fontSize: '1.1rem', marginBottom: '8px' }}>
                  Predicted SOH: <strong style={{ color: '#10b981' }}>{sohResult.soh_percent}%</strong>
                </p>
                <p style={{ marginBottom: '8px' }}>
                  Remaining Useful Life: <strong>{sohResult.rul_cycles} cycles</strong>
                </p>
                <p style={{ marginBottom: '16px' }}>
                  Trend: <strong>{sohResult.degradation_trend}</strong>
                </p>
                <h4 style={{ fontSize: '0.95rem', marginBottom: '8px', color: '#38bdf8' }}>SHAP Feature Attributions</h4>
                <ShapChart contributions={shapData?.contributions || []} />
              </div>
            ) : (
              <p style={{ color: '#94a3b8' }}>Submit the telemetry form to compute SOH and SHAP contributions.</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'paste' && (
        <div>
          <div className="chart-card">
            <h3>Paste a whole battery dataset</h3>
            <p style={{ color: '#94a3b8', marginBottom: '16px' }}>
              Copy the header row and as many vehicle rows as you need from Excel,
              then paste them here. Tab-separated spreadsheet data and comma-separated
              CSV text are both supported.
            </p>
            <details style={{ color: '#94a3b8', marginBottom: '16px' }}>
              <summary style={{ cursor: 'pointer' }}>Required columns and example</summary>
              <p style={{ marginTop: '8px' }}>
                Required columns: Vehicle_ID, Car_Model, Battery_Type, Battery_Capacity_kWh,
                Vehicle_Age_Months, Total_Charging_Cycles, Avg_Temperature_C,
                Fast_Charge_Ratio, Avg_Discharge_Rate_C, Driving_Style,
                Internal_Resistance_Ohm, SoH_Percent, Battery_Status.
              </p>
              <pre style={{ whiteSpace: 'pre-wrap', color: '#cbd5e1', marginTop: '8px' }}>
                {`Vehicle_ID,Car_Model,Battery_Type,Battery_Capacity_kWh,Vehicle_Age_Months,Total_Charging_Cycles,Avg_Temperature_C,Fast_Charge_Ratio,Avg_Discharge_Rate_C,Driving_Style,Internal_Resistance_Ohm,SoH_Percent,Battery_Status
1fb46ae8,Tesla Model 3,NMC,75,41,390,21.5,0.51,2.22,Aggressive,0.0362,94.6,Healthy
d5f95b58,Hyundai Ioniq 5,NMC,72.6,27,225,20,0.35,2.5,Moderate,0.0265,98.07,Healthy`}
              </pre>
            </details>
            <form onSubmit={handlePastedDataPrediction}>
              <div className="form-group">
                <label htmlFor="pasted-battery-data">Paste table including the header row</label>
                <textarea
                  id="pasted-battery-data"
                  rows="12"
                  value={pastedData}
                  onChange={(e) => {
                    setPastedData(e.target.value);
                    setBatchResult(null);
                    setBatchError('');
                  }}
                  placeholder="Paste the header row and all battery records here..."
                  required
                  style={{
                    width: '100%',
                    resize: 'vertical',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid #475569',
                    background: '#0f172a',
                    color: '#f8fafc',
                    fontFamily: 'monospace'
                  }}
                />
              </div>
              <button type="submit" disabled={isBatchPredicting}>
                {isBatchPredicting ? 'Simulating degradation…' : 'Run Degradation Simulation for Pasted Rows'}
              </button>
            </form>
            {batchError && (
              <div role="alert" style={{ background: '#7f1d1d', border: '1px solid #ef4444', color: '#fee2e2', padding: '12px 16px', borderRadius: '8px', marginTop: '16px' }}>
                <strong>Validation Error:</strong> {batchError}
              </div>
            )}
          </div>
          <BatchPredictionResults result={batchResult} onDownload={downloadBatchResults} />
        </div>
      )}

      {activeTab === 'battery' && (
        <div>
          <div className="chart-card">
            <h3>EV Battery Degradation Simulation (Workbook Ingestion)</h3>
            <p style={{ color: '#94a3b8', marginBottom: '16px' }}>
              Upload your EV battery dataset Excel workbook (.xlsx / .xls) to simulate per-vehicle degradation,
              compute State-of-Health (SOH), and assess fleet health metrics.
            </p>
            <details style={{ color: '#94a3b8', marginBottom: '16px' }}>
              <summary style={{ cursor: 'pointer' }}>Expected Excel format & Schema specifications</summary>
              <div style={{ marginTop: '8px', color: '#cbd5e1', lineHeight: '1.6' }}>
                <p><strong>Sheet name:</strong> <code>ev_battery_degradation_v1</code> (falls back to sheet index 1 if absent)</p>
                <p><strong>Required 13 Columns:</strong></p>
                <ol style={{ paddingLeft: '20px' }}>
                  <li><code>Vehicle_ID</code> (alphanumeric string, preserved without scientific corruption)</li>
                  <li><code>Car_Model</code> (Tesla Model 3, Ford Mustang Mach-E, Hyundai Ioniq 5, Wuling Air EV, BYD Atto 3)</li>
                  <li><code>Battery_Type</code> (NMC | LFP)</li>
                  <li><code>Battery_Capacity_kWh</code> (numeric)</li>
                  <li><code>Vehicle_Age_Months</code> (integer)</li>
                  <li><code>Total_Charging_Cycles</code> (integer)</li>
                  <li><code>Avg_Temperature_C</code> (numeric, accepts negative and high values)</li>
                  <li><code>Fast_Charge_Ratio</code> (0.0 – 1.0, 0 and 1 accepted)</li>
                  <li><code>Avg_Discharge_Rate_C</code> (numeric)</li>
                  <li><code>Driving_Style</code> (Aggressive | Moderate | Conservative)</li>
                  <li><code>Internal_Resistance_Ohm</code> (numeric)</li>
                  <li><code>SoH_Percent</code> (numeric 0–100, exactly 100 accepted)</li>
                  <li><code>Battery_Status</code> (string; e.g. "Healthy")</li>
                </ol>
              </div>
            </details>

            <form onSubmit={handleBatchPrediction}>
              <div className="form-group">
                <label htmlFor="battery-dataset">Choose Excel Workbook (.xlsx / .xls) or CSV</label>
                <input
                  id="battery-dataset"
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => {
                    setBatchFile(e.target.files?.[0] || null);
                    setBatchResult(null);
                    setBatchError('');
                  }}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isBatchPredicting}
                style={{
                  background: isBatchPredicting ? '#64748b' : '#0284c7',
                  cursor: isBatchPredicting ? 'not-allowed' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                {isBatchPredicting ? (
                  <>
                    <span className="spinner" style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                    Parsing workbook & simulating degradation…
                  </>
                ) : (
                  'Ingest Workbook & Run Simulation'
                )}
              </button>
            </form>

            {batchError && (
              <div
                role="alert"
                style={{
                  background: '#7f1d1d',
                  border: '1px solid #ef4444',
                  color: '#fee2e2',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  marginTop: '16px'
                }}
              >
                <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Validation / Ingestion Error</div>
                <div>{batchError}</div>
              </div>
            )}
          </div>

          <BatchPredictionResults result={batchResult} onDownload={downloadBatchResults} />

          <div className="chart-card" style={{ marginTop: '24px' }}>
            <h3>Manual Scenario Simulation</h3>
            <p style={{ color: '#94a3b8', marginBottom: '18px' }}>
              Simulate battery degradation trajectory for a single vehicle across additional charge cycles.
            </p>
            <form onSubmit={handleBatterySimulation}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px' }}>
                <div className="form-group">
                  <label htmlFor="car-model">Vehicle model</label>
                  <select id="car-model" value={batteryInputs.car_model} onChange={updateBatteryInput('car_model')}>
                    {['BYD Atto 3', 'Ford Mustang Mach-E', 'Hyundai Ioniq 5', 'Tesla Model 3', 'Wuling Air EV'].map((option) => <option key={option}>{option}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="battery-type">Battery chemistry</label>
                  <select id="battery-type" value={batteryInputs.battery_type} onChange={updateBatteryInput('battery_type')}>
                    <option>NMC</option>
                    <option>LFP</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="capacity">Battery capacity (kWh)</label>
                  <input id="capacity" type="number" min="26" max="88" step="0.1" value={batteryInputs.battery_capacity_kwh} onChange={updateBatteryInput('battery_capacity_kwh')} required />
                </div>
                <div className="form-group">
                  <label htmlFor="age">Vehicle age (months)</label>
                  <input id="age" type="number" min="1" max="96" value={batteryInputs.vehicle_age_months} onChange={updateBatteryInput('vehicle_age_months')} required />
                </div>
                <div className="form-group">
                  <label htmlFor="cycles">Current charge cycles</label>
                  <input id="cycles" type="number" min="6" max="1436" value={batteryInputs.charging_cycles} onChange={updateBatteryInput('charging_cycles')} required />
                </div>
                <div className="form-group">
                  <label htmlFor="temperature">Average temperature (°C)</label>
                  <input id="temperature" type="number" min="-12.9" max="51.4" step="0.1" value={batteryInputs.average_temperature_c} onChange={updateBatteryInput('average_temperature_c')} required />
                </div>
                <div className="form-group">
                  <label htmlFor="fast-charge">Fast-charge ratio (0–1)</label>
                  <input id="fast-charge" type="number" min="0" max="1" step="0.01" value={batteryInputs.fast_charge_ratio} onChange={updateBatteryInput('fast_charge_ratio')} required />
                </div>
                <div className="form-group">
                  <label htmlFor="discharge-rate">Average discharge rate (C)</label>
                  <input id="discharge-rate" type="number" min="0.5" max="2.5" step="0.01" value={batteryInputs.average_discharge_rate_c} onChange={updateBatteryInput('average_discharge_rate_c')} required />
                </div>
                <div className="form-group">
                  <label htmlFor="resistance">Internal resistance (Ω)</label>
                  <input id="resistance" type="number" min="0.02" max="0.08" step="0.0001" value={batteryInputs.internal_resistance_ohm} onChange={updateBatteryInput('internal_resistance_ohm')} required />
                </div>
                <div className="form-group">
                  <label htmlFor="driving-style">Driving style</label>
                  <select id="driving-style" value={batteryInputs.driving_style} onChange={updateBatteryInput('driving_style')}>
                    <option>Aggressive</option>
                    <option>Moderate</option>
                    <option>Conservative</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="additional-cycles">Additional cycles to simulate</label>
                  <input id="additional-cycles" type="number" min="1" max="1430" value={batteryInputs.additional_cycles} onChange={updateBatteryInput('additional_cycles')} required />
                </div>
              </div>
              <button type="submit" disabled={isSimulating}>
                {isSimulating ? 'Simulating…' : 'Run Battery Simulation'}
              </button>
            </form>
            {batteryError && <p role="alert" style={{ color: '#fca5a5', marginTop: '16px' }}>{batteryError}</p>}
          </div>

          {batteryResult && (
            <>
              <div className="kpi-grid">
                <div className="kpi-card">
                  <h3>Estimated current SOH</h3>
                  <p className="value">{batteryResult.starting_soh_percent}%</p>
                </div>
                <div className="kpi-card">
                  <h3>Estimated SOH after {batteryResult.additional_cycles} cycles</h3>
                  <p className="value">{batteryResult.projected_soh_percent}%</p>
                </div>
                <div className="kpi-card">
                  <h3>Estimated SOH change</h3>
                  <p className="value">{batteryResult.soh_change_percent_points} pts</p>
                </div>
                <div className="kpi-card">
                  <h3>Data-backed conclusion</h3>
                  <p className="value" style={{ fontSize: '1.2rem' }}>{batteryResult.conclusion.status}</p>
                  <p className="subtitle">{batteryResult.conclusion.message}</p>
                </div>
              </div>
              <div className="chart-card">
                <h3>Estimated SOH by charge cycles</h3>
                <LineChart
                  data={batteryResult.trajectory}
                  xKey="cycle"
                  series={[{ key: 'soh_percent', name: 'Estimated SOH (%)', color: '#38bdf8' }]}
                />
                <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '12px' }}>
                  Based on {batteryResult.dataset_records} workbook records. Training SOH range:
                  {' '}{batteryResult.training_data_range.min_soh_percent}–{batteryResult.training_data_range.max_soh_percent}%.
                  {' '}{batteryResult.limitation}
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

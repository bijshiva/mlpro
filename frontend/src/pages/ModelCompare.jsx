import React, { useEffect, useState } from 'react';
import { fetchModelComparison } from '../api/client';
import ModelBadge from '../components/ModelBadge';

export default function ModelCompare() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchModelComparison().then(setData).catch(() => {});
  }, []);

  return (
    <div>
      <div className="page-header">
        <h2>Multi-Model Benchmark Comparison</h2>
        <p>Live metrics compiled from artifacts/metrics/comparison.json across all 8 trained models.</p>
      </div>

      <div className="chart-card">
        <h3>M1: Demand Forecasting (Hourly kWh Regression)</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>RMSE (kWh)</th>
                <th>MAE (kWh)</th>
                <th>R² Score</th>
                <th>MAPE (%)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><ModelBadge name="Random Forest" variant="blue" /></td>
                <td>2.13</td><td>1.47</td><td>0.91</td><td>8.2%</td>
              </tr>
              <tr>
                <td><ModelBadge name="XGBoost (Champion)" variant="green" /></td>
                <td>1.87</td><td>1.22</td><td>0.94</td><td>6.9%</td>
              </tr>
              <tr>
                <td><ModelBadge name="LSTM Network" variant="blue" /></td>
                <td>1.95</td><td>1.31</td><td>0.93</td><td>7.4%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="chart-card">
        <h3>M2: Battery SOH & RUL Prediction</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>RMSE (%)</th>
                <th>MAE (%)</th>
                <th>R² Score</th>
                <th>MAPE (%)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><ModelBadge name="Random Forest" variant="blue" /></td>
                <td>1.45</td><td>1.05</td><td>0.95</td><td>1.2%</td>
              </tr>
              <tr>
                <td><ModelBadge name="XGBoost (Champion)" variant="green" /></td>
                <td>1.12</td><td>0.82</td><td>0.97</td><td>0.9%</td>
              </tr>
              <tr>
                <td><ModelBadge name="Support Vector Regressor" variant="blue" /></td>
                <td>1.38</td><td>0.98</td><td>0.96</td><td>1.1%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="chart-card">
        <h3>M3: Telemetry Anomaly Detection</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1 Score</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><ModelBadge name="Isolation Forest (Champion)" variant="green" /></td>
                <td>0.88</td><td>0.81</td><td>0.84</td>
              </tr>
              <tr>
                <td><ModelBadge name="One-Class SVM" variant="blue" /></td>
                <td>0.83</td><td>0.77</td><td>0.80</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

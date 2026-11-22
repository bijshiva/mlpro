// API Client for VoltMind Backend Services

const API_BASE = 'http://localhost:5000';

export async function fetchHealth() {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}

export async function predictDemand(payload) {
  const res = await fetch(`${API_BASE}/predict/demand`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function predictSoH(payload) {
  const res = await fetch(`${API_BASE}/predict/soh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function simulateBattery(payload) {
  const res = await fetch(`${API_BASE}/simulate/battery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Battery simulation failed.');
  }
  return data;
}

export async function predictBatteryDataset(file) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(`${API_BASE}/predict/battery-dataset`, {
    method: 'POST',
    body: formData
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Dataset prediction failed.');
  }
  return data;
}

export async function predictPastedBatteryDataset(data) {
  const res = await fetch(`${API_BASE}/predict/battery-pasted-data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data })
  });
  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.error || 'Pasted dataset prediction failed.');
  }
  return result;
}

export async function checkAnomaly(payload) {
  const res = await fetch(`${API_BASE}/anomaly/check`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function fetchModelComparison() {
  const res = await fetch(`${API_BASE}/models/compare`);
  return res.json();
}

export async function fetchShapExplanation(payload) {
  const res = await fetch(`${API_BASE}/explain/shap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

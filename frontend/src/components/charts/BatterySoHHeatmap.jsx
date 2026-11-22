import React, { useState } from 'react';

export default function BatterySoHHeatmap() {
  const [activeChemistry, setActiveChemistry] = useState('all'); // 'all', 'nmc', 'lfp'
  const [colorPalette, setColorPalette] = useState('thermal'); // 'thermal' (matches uploaded image) or 'health'
  const [selectedCell, setSelectedCell] = useState(null); // { age, temp, data }

  // 5 Age Buckets (Rows) & 5 Temperature Buckets (Columns) as specified
  const ageBuckets = ['0–12', '13–24', '25–48', '49–72', '73–96'];
  const tempBuckets = ['<0', '0–15', '15–25', '25–35', '>35'];

  // Real dataset calculated from data/raw/ev_battery_degradation_1.xlsx (599 vehicles)
  const heatmapData = {
    all: [
      {
        age: '0–12',
        cells: {
          '<0': null,
          '0–15': { soh: 99.40, count: 5, min: 98.97, max: 100.0, models: { 'Hyundai Ioniq 5': 2, 'Wuling Air EV': 2, 'BYD Atto 3': 1 } },
          '15–25': { soh: 99.39, count: 30, min: 98.34, max: 100.0, models: { 'Wuling Air EV': 11, 'BYD Atto 3': 9, 'Ford Mustang Mach-E': 5, 'Tesla Model 3': 4, 'Hyundai Ioniq 5': 1 } },
          '25–35': { soh: 99.45, count: 31, min: 98.13, max: 100.0, models: { 'Tesla Model 3': 11, 'Wuling Air EV': 9, 'BYD Atto 3': 6, 'Ford Mustang Mach-E': 3, 'Hyundai Ioniq 5': 2 } },
          '>35': { soh: 99.16, count: 8, min: 98.35, max: 100.0, models: { 'BYD Atto 3': 2, 'Ford Mustang Mach-E': 2, 'Wuling Air EV': 2, 'Tesla Model 3': 1, 'Hyundai Ioniq 5': 1 } }
        }
      },
      {
        age: '13–24',
        cells: {
          '<0': null,
          '0–15': { soh: 98.91, count: 8, min: 97.70, max: 99.78, models: { 'BYD Atto 3': 2, 'Wuling Air EV': 2, 'Tesla Model 3': 2, 'Hyundai Ioniq 5': 1, 'Ford Mustang Mach-E': 1 } },
          '15–25': { soh: 98.37, count: 29, min: 96.69, max: 99.92, models: { 'Ford Mustang Mach-E': 9, 'Hyundai Ioniq 5': 8, 'Wuling Air EV': 7, 'Tesla Model 3': 3, 'BYD Atto 3': 2 } },
          '25–35': { soh: 98.34, count: 29, min: 95.50, max: 100.0, models: { 'BYD Atto 3': 8, 'Ford Mustang Mach-E': 8, 'Hyundai Ioniq 5': 5, 'Wuling Air EV': 4, 'Tesla Model 3': 4 } },
          '>35': { soh: 97.57, count: 7, min: 95.64, max: 99.06, models: { 'Ford Mustang Mach-E': 2, 'Tesla Model 3': 2, 'Hyundai Ioniq 5': 1, 'Wuling Air EV': 1, 'BYD Atto 3': 1 } }
        }
      },
      {
        age: '25–48',
        cells: {
          '<0': null,
          '0–15': { soh: 96.57, count: 19, min: 92.69, max: 99.63, models: { 'Tesla Model 3': 6, 'Hyundai Ioniq 5': 5, 'Wuling Air EV': 4, 'Ford Mustang Mach-E': 2, 'BYD Atto 3': 2 } },
          '15–25': { soh: 96.93, count: 53, min: 91.96, max: 98.88, models: { 'Hyundai Ioniq 5': 12, 'BYD Atto 3': 12, 'Ford Mustang Mach-E': 10, 'Wuling Air EV': 10, 'Tesla Model 3': 9 } },
          '25–35': { soh: 96.82, count: 65, min: 91.95, max: 99.96, models: { 'Hyundai Ioniq 5': 17, 'BYD Atto 3': 15, 'Ford Mustang Mach-E': 12, 'Wuling Air EV': 11, 'Tesla Model 3': 10 } },
          '>35': { soh: 96.09, count: 18, min: 91.12, max: 98.65, models: { 'Wuling Air EV': 6, 'Tesla Model 3': 4, 'Ford Mustang Mach-E': 4, 'BYD Atto 3': 3, 'Hyundai Ioniq 5': 1 } }
        }
      },
      {
        age: '49–72',
        cells: {
          '<0': { soh: 91.20, count: 1, min: 91.20, max: 91.20, models: { 'Tesla Model 3': 1 } },
          '0–15': { soh: 96.16, count: 13, min: 92.93, max: 98.15, models: { 'Ford Mustang Mach-E': 6, 'BYD Atto 3': 3, 'Wuling Air EV': 2, 'Hyundai Ioniq 5': 1, 'Tesla Model 3': 1 } },
          '15–25': { soh: 94.80, count: 77, min: 87.84, max: 98.28, models: { 'Tesla Model 3': 22, 'Ford Mustang Mach-E': 18, 'Hyundai Ioniq 5': 15, 'BYD Atto 3': 14, 'Wuling Air EV': 8 } },
          '25–35': { soh: 94.81, count: 66, min: 84.69, max: 99.12, models: { 'BYD Atto 3': 15, 'Tesla Model 3': 14, 'Hyundai Ioniq 5': 14, 'Ford Mustang Mach-E': 13, 'Wuling Air EV': 10 } },
          '>35': { soh: 91.32, count: 19, min: 85.61, max: 97.65, models: { 'Tesla Model 3': 8, 'Ford Mustang Mach-E': 4, 'Hyundai Ioniq 5': 3, 'Wuling Air EV': 2, 'BYD Atto 3': 2 } }
        }
      },
      {
        age: '73–96',
        cells: {
          '<0': null,
          '0–15': { soh: 92.12, count: 13, min: 83.17, max: 97.52, models: { 'Ford Mustang Mach-E': 4, 'Wuling Air EV': 4, 'Tesla Model 3': 3, 'Hyundai Ioniq 5': 1, 'BYD Atto 3': 1 } },
          '15–25': { soh: 92.91, count: 50, min: 85.18, max: 98.79, models: { 'Tesla Model 3': 13, 'Ford Mustang Mach-E': 11, 'Wuling Air EV': 11, 'BYD Atto 3': 9, 'Hyundai Ioniq 5': 6 } },
          '25–35': { soh: 92.96, count: 44, min: 85.47, max: 98.31, models: { 'Tesla Model 3': 14, 'BYD Atto 3': 11, 'Wuling Air EV': 8, 'Hyundai Ioniq 5': 6, 'Ford Mustang Mach-E': 5 } },
          '>35': { soh: 90.91, count: 14, min: 81.43, max: 95.88, models: { 'Ford Mustang Mach-E': 4, 'Tesla Model 3': 4, 'Hyundai Ioniq 5': 3, 'Wuling Air EV': 2, 'BYD Atto 3': 1 } }
        }
      }
    ],
    nmc: [
      {
        age: '0–12',
        cells: {
          '<0': null,
          '0–15': { soh: 99.44, count: 2, min: 99.15, max: 99.74, models: { 'Hyundai Ioniq 5': 2 } },
          '15–25': { soh: 99.12, count: 10, min: 98.34, max: 100.0, models: { 'Ford Mustang Mach-E': 5, 'Tesla Model 3': 4, 'Hyundai Ioniq 5': 1 } },
          '25–35': { soh: 99.26, count: 16, min: 98.13, max: 100.0, models: { 'Tesla Model 3': 11, 'Ford Mustang Mach-E': 3, 'Hyundai Ioniq 5': 2 } },
          '>35': { soh: 98.86, count: 4, min: 98.35, max: 100.0, models: { 'Ford Mustang Mach-E': 2, 'Tesla Model 3': 1, 'Hyundai Ioniq 5': 1 } }
        }
      },
      {
        age: '13–24',
        cells: {
          '<0': null,
          '0–15': { soh: 98.66, count: 4, min: 97.70, max: 99.78, models: { 'Tesla Model 3': 2, 'Hyundai Ioniq 5': 1, 'Ford Mustang Mach-E': 1 } },
          '15–25': { soh: 98.21, count: 20, min: 96.69, max: 99.92, models: { 'Ford Mustang Mach-E': 9, 'Hyundai Ioniq 5': 8, 'Tesla Model 3': 3 } },
          '25–35': { soh: 97.97, count: 17, min: 95.50, max: 99.42, models: { 'Ford Mustang Mach-E': 8, 'Hyundai Ioniq 5': 5, 'Tesla Model 3': 4 } },
          '>35': { soh: 97.30, count: 5, min: 95.64, max: 99.05, models: { 'Ford Mustang Mach-E': 2, 'Tesla Model 3': 2, 'Hyundai Ioniq 5': 1 } }
        }
      },
      {
        age: '25–48',
        cells: {
          '<0': null,
          '0–15': { soh: 95.80, count: 13, min: 92.69, max: 97.86, models: { 'Tesla Model 3': 6, 'Hyundai Ioniq 5': 5, 'Ford Mustang Mach-E': 2 } },
          '15–25': { soh: 96.40, count: 31, min: 91.96, max: 98.88, models: { 'Hyundai Ioniq 5': 12, 'Ford Mustang Mach-E': 10, 'Tesla Model 3': 9 } },
          '25–35': { soh: 96.39, count: 39, min: 91.95, max: 98.92, models: { 'Hyundai Ioniq 5': 17, 'Ford Mustang Mach-E': 12, 'Tesla Model 3': 10 } },
          '>35': { soh: 94.42, count: 9, min: 91.12, max: 97.77, models: { 'Ford Mustang Mach-E': 4, 'Tesla Model 3': 4, 'Hyundai Ioniq 5': 1 } }
        }
      },
      {
        age: '49–72',
        cells: {
          '<0': { soh: 91.20, count: 1, min: 91.20, max: 91.20, models: { 'Tesla Model 3': 1 } },
          '0–15': { soh: 95.34, count: 8, min: 92.93, max: 97.09, models: { 'Ford Mustang Mach-E': 6, 'Hyundai Ioniq 5': 1, 'Tesla Model 3': 1 } },
          '15–25': { soh: 94.15, count: 55, min: 87.84, max: 97.53, models: { 'Tesla Model 3': 22, 'Ford Mustang Mach-E': 18, 'Hyundai Ioniq 5': 15 } },
          '25–35': { soh: 93.50, count: 41, min: 84.69, max: 97.37, models: { 'Tesla Model 3': 14, 'Hyundai Ioniq 5': 14, 'Ford Mustang Mach-E': 13 } },
          '>35': { soh: 90.49, count: 15, min: 85.61, max: 95.00, models: { 'Tesla Model 3': 8, 'Ford Mustang Mach-E': 4, 'Hyundai Ioniq 5': 3 } }
        }
      },
      {
        age: '73–96',
        cells: {
          '<0': null,
          '0–15': { soh: 90.33, count: 8, min: 83.17, max: 97.52, models: { 'Ford Mustang Mach-E': 4, 'Tesla Model 3': 3, 'Hyundai Ioniq 5': 1 } },
          '15–25': { soh: 91.58, count: 30, min: 85.18, max: 97.28, models: { 'Tesla Model 3': 13, 'Ford Mustang Mach-E': 11, 'Hyundai Ioniq 5': 6 } },
          '25–35': { soh: 91.84, count: 25, min: 85.47, max: 96.58, models: { 'Tesla Model 3': 14, 'Hyundai Ioniq 5': 6, 'Ford Mustang Mach-E': 5 } },
          '>35': { soh: 89.82, count: 11, min: 81.43, max: 94.00, models: { 'Ford Mustang Mach-E': 4, 'Tesla Model 3': 4, 'Hyundai Ioniq 5': 3 } }
        }
      }
    ],
    lfp: [
      {
        age: '0–12',
        cells: {
          '<0': null,
          '0–15': { soh: 99.38, count: 3, min: 98.97, max: 100.0, models: { 'Wuling Air EV': 2, 'BYD Atto 3': 1 } },
          '15–25': { soh: 99.53, count: 20, min: 98.90, max: 100.0, models: { 'Wuling Air EV': 11, 'BYD Atto 3': 9 } },
          '25–35': { soh: 99.66, count: 15, min: 98.95, max: 100.0, models: { 'Wuling Air EV': 9, 'BYD Atto 3': 6 } },
          '>35': { soh: 99.46, count: 4, min: 98.45, max: 100.0, models: { 'BYD Atto 3': 2, 'Wuling Air EV': 2 } }
        }
      },
      {
        age: '13–24',
        cells: {
          '<0': null,
          '0–15': { soh: 99.17, count: 4, min: 98.92, max: 99.68, models: { 'BYD Atto 3': 2, 'Wuling Air EV': 2 } },
          '15–25': { soh: 98.72, count: 9, min: 98.36, max: 99.63, models: { 'Wuling Air EV': 7, 'BYD Atto 3': 2 } },
          '25–35': { soh: 98.86, count: 12, min: 98.23, max: 100.0, models: { 'BYD Atto 3': 8, 'Wuling Air EV': 4 } },
          '>35': { soh: 98.26, count: 2, min: 97.46, max: 99.06, models: { 'Wuling Air EV': 1, 'BYD Atto 3': 1 } }
        }
      },
      {
        age: '25–48',
        cells: {
          '<0': null,
          '0–15': { soh: 98.25, count: 6, min: 97.38, max: 99.63, models: { 'Wuling Air EV': 4, 'BYD Atto 3': 2 } },
          '15–25': { soh: 97.69, count: 22, min: 96.00, max: 98.47, models: { 'BYD Atto 3': 12, 'Wuling Air EV': 10 } },
          '25–35': { soh: 97.47, count: 26, min: 95.08, max: 99.96, models: { 'BYD Atto 3': 15, 'Wuling Air EV': 11 } },
          '>35': { soh: 97.76, count: 9, min: 96.40, max: 98.65, models: { 'Wuling Air EV': 6, 'BYD Atto 3': 3 } }
        }
      },
      {
        age: '49–72',
        cells: {
          '<0': null,
          '0–15': { soh: 97.46, count: 5, min: 96.70, max: 98.15, models: { 'BYD Atto 3': 3, 'Wuling Air EV': 2 } },
          '15–25': { soh: 96.43, count: 22, min: 92.31, max: 98.28, models: { 'BYD Atto 3': 14, 'Wuling Air EV': 8 } },
          '25–35': { soh: 96.96, count: 25, min: 93.68, max: 99.12, models: { 'BYD Atto 3': 15, 'Wuling Air EV': 10 } },
          '>35': { soh: 94.43, count: 4, min: 90.45, max: 97.65, models: { 'Wuling Air EV': 2, 'BYD Atto 3': 2 } }
        }
      },
      {
        age: '73–96',
        cells: {
          '<0': null,
          '0–15': { soh: 94.99, count: 5, min: 91.94, max: 96.90, models: { 'Wuling Air EV': 4, 'BYD Atto 3': 1 } },
          '15–25': { soh: 94.91, count: 20, min: 89.40, max: 98.79, models: { 'Wuling Air EV': 11, 'BYD Atto 3': 9 } },
          '25–35': { soh: 94.42, count: 19, min: 90.75, max: 98.31, models: { 'BYD Atto 3': 11, 'Wuling Air EV': 8 } },
          '>35': { soh: 94.93, count: 3, min: 93.75, max: 95.88, models: { 'Wuling Air EV': 2, 'BYD Atto 3': 1 } }
        }
      }
    ]
  };

  const currentGrid = heatmapData[activeChemistry] || heatmapData.all;

  // Min and Max SoH across valid cells for continuous normalization
  const minSoH = 89.5;
  const maxSoH = 100.0;

  // Color mapping functions
  const getThermalColor = (soh) => {
    if (soh === null || soh === undefined) return '#1e293b'; // empty cell
    // Normalization t in [0, 1] where 1 is 100% and 0 is 89.5%
    const t = Math.max(0, Math.min(1, (soh - minSoH) / (maxSoH - minSoH)));

    // Thermal colormap matching user's uploaded reference image (Red = high SoH, Blue = low SoH)
    if (t >= 0.8) {
      // Warm Red / Crimson
      return '#b91c1c';
    } else if (t >= 0.6) {
      // Coral / Red-Orange
      return '#e0533c';
    } else if (t >= 0.45) {
      // Peach / Warm Sand
      return '#e89f88';
    } else if (t >= 0.3) {
      // Light Periwinkle / Soft Blue
      return '#8ea9e8';
    } else if (t >= 0.15) {
      // Medium Royal Blue
      return '#4361ee';
    } else {
      // Deep Blue
      return '#2535a5';
    }
  };

  const getHealthColor = (soh) => {
    if (soh === null || soh === undefined) return '#1e293b';
    if (soh >= 98.0) return '#059669'; // Emerald
    if (soh >= 95.5) return '#0284c7'; // Cyan / Sky
    if (soh >= 93.0) return '#d97706'; // Amber
    return '#dc2626'; // Red
  };

  const getCellColor = (soh) => {
    return colorPalette === 'thermal' ? getThermalColor(soh) : getHealthColor(soh);
  };

  const getTextColor = (soh) => {
    if (soh === null || soh === undefined) return '#64748b';
    if (colorPalette === 'thermal') {
      const t = Math.max(0, Math.min(1, (soh - minSoH) / (maxSoH - minSoH)));
      if (t >= 0.45 && t <= 0.6) return '#0f172a'; // dark text on light peach
      return '#ffffff';
    }
    return '#ffffff';
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Controls & Filter Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span>2D Heatmap — Avg SoH by Age Bucket × Temperature Bucket</span>
            <span style={{ fontSize: '0.75rem', padding: '3px 10px', borderRadius: '999px', background: '#0284c7', color: '#ffffff', fontWeight: 600 }}>
              Fleet Analytics
            </span>
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '4px' }}>
            Cell value represents <strong>Average SoH_Percent</strong> across 599 real EV battery cycles
          </p>
        </div>

        {/* Action Toggles */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Chemistry Selector */}
          <div style={{ display: 'flex', background: '#0f172a', padding: '4px', borderRadius: '8px', border: '1px solid #334155' }}>
            <button
              type="button"
              onClick={() => { setActiveChemistry('all'); setSelectedCell(null); }}
              style={{
                padding: '5px 12px',
                fontSize: '0.78rem',
                borderRadius: '6px',
                background: activeChemistry === 'all' ? '#0284c7' : 'transparent',
                color: activeChemistry === 'all' ? '#ffffff' : '#94a3b8',
                border: 'none',
                cursor: 'pointer',
                fontWeight: activeChemistry === 'all' ? '600' : '400'
              }}
            >
              All Chemistry (599)
            </button>
            <button
              type="button"
              onClick={() => { setActiveChemistry('nmc'); setSelectedCell(null); }}
              style={{
                padding: '5px 12px',
                fontSize: '0.78rem',
                borderRadius: '6px',
                background: activeChemistry === 'nmc' ? '#0284c7' : 'transparent',
                color: activeChemistry === 'nmc' ? '#ffffff' : '#94a3b8',
                border: 'none',
                cursor: 'pointer',
                fontWeight: activeChemistry === 'nmc' ? '600' : '400'
              }}
            >
              NMC (364)
            </button>
            <button
              type="button"
              onClick={() => { setActiveChemistry('lfp'); setSelectedCell(null); }}
              style={{
                padding: '5px 12px',
                fontSize: '0.78rem',
                borderRadius: '6px',
                background: activeChemistry === 'lfp' ? '#0284c7' : 'transparent',
                color: activeChemistry === 'lfp' ? '#ffffff' : '#94a3b8',
                border: 'none',
                cursor: 'pointer',
                fontWeight: activeChemistry === 'lfp' ? '600' : '400'
              }}
            >
              LFP (235)
            </button>
          </div>

          {/* Color Palette Toggle */}
          <div style={{ display: 'flex', background: '#0f172a', padding: '4px', borderRadius: '8px', border: '1px solid #334155' }}>
            <button
              type="button"
              onClick={() => setColorPalette('thermal')}
              style={{
                padding: '5px 12px',
                fontSize: '0.78rem',
                borderRadius: '6px',
                background: colorPalette === 'thermal' ? '#0284c7' : 'transparent',
                color: colorPalette === 'thermal' ? '#ffffff' : '#94a3b8',
                border: 'none',
                cursor: 'pointer',
                fontWeight: colorPalette === 'thermal' ? '600' : '400'
              }}
            >
              Thermal Scale
            </button>
            <button
              type="button"
              onClick={() => setColorPalette('health')}
              style={{
                padding: '5px 12px',
                fontSize: '0.78rem',
                borderRadius: '6px',
                background: colorPalette === 'health' ? '#0284c7' : 'transparent',
                color: colorPalette === 'health' ? '#ffffff' : '#94a3b8',
                border: 'none',
                cursor: 'pointer',
                fontWeight: colorPalette === 'health' ? '600' : '400'
              }}
            >
              Health Scale
            </button>
          </div>
        </div>
      </div>

      {/* Main Heatmap Container + Colorbar (Mirrors Reference Image Layout) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(420px, 1fr) 70px',
        gap: '24px',
        alignItems: 'center',
        background: '#090e1a',
        padding: '24px',
        borderRadius: '14px',
        border: '1px solid #1e293b'
      }}>
        {/* Left: The 2D Grid with Axis Labels */}
        <div>
          {/* Top Column Labels (Temperature Buckets) */}
          <div style={{ textAlign: 'center', marginBottom: '8px', color: '#38bdf8', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.05em' }}>
            OPERATING TEMPERATURE BUCKET (°C)
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '110px repeat(5, 1fr)', gap: '8px', marginBottom: '8px', textAlign: 'center' }}>
            {/* Empty corner */}
            <div style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              Age \ Temp
            </div>
            {tempBuckets.map((temp) => (
              <div key={temp} style={{ fontSize: '0.85rem', color: '#e2e8f0', fontWeight: 600, padding: '4px' }}>
                {temp} °C
              </div>
            ))}
          </div>

          {/* Grid Rows (Age Buckets) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {currentGrid.map((row) => (
              <div key={row.age} style={{ display: 'grid', gridTemplateColumns: '110px repeat(5, 1fr)', gap: '8px', alignItems: 'center' }}>
                {/* Row Label (Age Bucket) */}
                <div style={{
                  fontSize: '0.82rem',
                  color: '#e2e8f0',
                  fontWeight: 600,
                  textAlign: 'right',
                  paddingRight: '12px'
                }}>
                  {row.age} mo
                </div>

                {/* The 5 Cells in this Row */}
                {tempBuckets.map((temp) => {
                  const cell = row.cells[temp];
                  const hasData = cell !== null;
                  const isSelected = selectedCell && selectedCell.age === row.age && selectedCell.temp === temp;

                  return (
                    <div
                      key={temp}
                      onClick={() => hasData && setSelectedCell({ age: row.age, temp, data: cell })}
                      style={{
                        height: '62px',
                        backgroundColor: getCellColor(cell?.soh),
                        borderRadius: '8px',
                        border: isSelected ? '2.5px solid #ffffff' : '1px solid rgba(255, 255, 255, 0.15)',
                        boxShadow: isSelected ? '0 0 14px rgba(255, 255, 255, 0.6)' : 'none',
                        cursor: hasData ? 'pointer' : 'default',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s ease',
                        position: 'relative'
                      }}
                      title={hasData
                        ? `${row.age} months × ${temp}°C\nAvg SoH: ${cell.soh}%\nCohort: ${cell.count} EVs`
                        : `${row.age} months × ${temp}°C (No recorded fleet data)`
                      }
                    >
                      {hasData ? (
                        <>
                          <span style={{
                            fontSize: '1.02rem',
                            fontWeight: 800,
                            color: getTextColor(cell.soh),
                            letterSpacing: '-0.02em',
                            textShadow: '0 1px 2px rgba(0,0,0,0.5)'
                          }}>
                            {cell.soh.toFixed(1)}%
                          </span>
                          <span style={{
                            fontSize: '0.68rem',
                            fontWeight: 600,
                            color: getTextColor(cell.soh),
                            opacity: 0.9
                          }}>
                            {cell.count} {cell.count === 1 ? 'EV' : 'EVs'}
                          </span>
                        </>
                      ) : (
                        <span style={{ fontSize: '0.78rem', color: '#475569', fontStyle: 'italic' }}>
                          —
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Vertical Colorbar Legend (Matching Reference Image) */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '320px', justifyContent: 'center' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '6px' }}>
            SoH %
          </div>

          <div style={{ display: 'flex', alignItems: 'stretch', gap: '6px', height: '240px' }}>
            {/* The Gradient Bar */}
            <div
              style={{
                width: '18px',
                borderRadius: '6px',
                background: colorPalette === 'thermal'
                  ? 'linear-gradient(to bottom, #b91c1c 0%, #e0533c 20%, #e89f88 40%, #8ea9e8 65%, #4361ee 85%, #2535a5 100%)'
                  : 'linear-gradient(to bottom, #059669 0%, #0284c7 35%, #d97706 70%, #dc2626 100%)',
                border: '1px solid #334155',
                boxShadow: '0 0 10px rgba(0,0,0,0.5)'
              }}
            />

            {/* Ticks along the color bar */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: '0.72rem', color: '#94a3b8', fontWeight: 600 }}>
              <span>100%</span>
              <span>98%</span>
              <span>96%</span>
              <span>94%</span>
              <span>92%</span>
              <span>90%</span>
            </div>
          </div>

          <div style={{ fontSize: '0.68rem', color: '#64748b', marginTop: '6px', textAlign: 'center' }}>
            {colorPalette === 'thermal' ? 'Thermal' : 'Health'}
          </div>
        </div>
      </div>

      {/* Cohort Drilldown Inspection Panel (When user clicks a cell) */}
      <div style={{
        marginTop: '16px',
        padding: '14px 18px',
        background: '#0f172a',
        borderRadius: '10px',
        border: '1px solid #334155'
      }}>
        {selectedCell ? (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{
                  display: 'inline-block',
                  width: '12px',
                  height: '12px',
                  borderRadius: '3px',
                  backgroundColor: getCellColor(selectedCell.data.soh)
                }} />
                <h4 style={{ margin: 0, color: '#f8fafc', fontSize: '0.92rem' }}>
                  Selected Cohort: {selectedCell.age} Months Age × {selectedCell.temp} °C Operating Temp
                </h4>
              </div>
              <span style={{ fontSize: '0.78rem', color: '#38bdf8', background: '#1e293b', padding: '3px 10px', borderRadius: '6px' }}>
                {selectedCell.data.count} Batteries in Group
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px', fontSize: '0.8rem' }}>
              <div style={{ background: '#1e293b', padding: '8px 12px', borderRadius: '6px' }}>
                <div style={{ color: '#94a3b8', fontSize: '0.72rem' }}>Mean SOH</div>
                <div style={{ color: '#38bdf8', fontSize: '1.1rem', fontWeight: 700 }}>
                  {selectedCell.data.soh.toFixed(2)}%
                </div>
              </div>
              <div style={{ background: '#1e293b', padding: '8px 12px', borderRadius: '6px' }}>
                <div style={{ color: '#94a3b8', fontSize: '0.72rem' }}>Observed Range</div>
                <div style={{ color: '#f8fafc', fontWeight: 600 }}>
                  {selectedCell.data.min}% – {selectedCell.data.max}%
                </div>
              </div>
              <div style={{ background: '#1e293b', padding: '8px 12px', borderRadius: '6px' }}>
                <div style={{ color: '#94a3b8', fontSize: '0.72rem' }}>Degradation Delta</div>
                <div style={{ color: selectedCell.data.soh >= 95 ? '#10b981' : '#f59e0b', fontWeight: 600 }}>
                  -{(100 - selectedCell.data.soh).toFixed(2)}% fade
                </div>
              </div>
              <div style={{ background: '#1e293b', padding: '8px 12px', borderRadius: '6px' }}>
                <div style={{ color: '#94a3b8', fontSize: '0.72rem' }}>Top Model in Cohort</div>
                <div style={{ color: '#f8fafc', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {Object.entries(selectedCell.data.models).sort((a, b) => b[1] - a[1])[0]
                    ? `${Object.entries(selectedCell.data.models).sort((a, b) => b[1] - a[1])[0][0]} (${Object.entries(selectedCell.data.models).sort((a, b) => b[1] - a[1])[0][1]})`
                    : '—'}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ color: '#94a3b8', fontSize: '0.82rem' }}>
              💡 <strong>Interactive Heatmap:</strong> Click any cell to inspect cohort metrics, model counts, and degradation ranges.
            </div>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
              Combined Age × Heat Stress finding: Vehicles &gt;48 months in &gt;35°C sustain highest capacity fade (90.9% SOH).
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

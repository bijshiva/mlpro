# VoltMind Datasets Specification

## 1. EV Charging Station (EVCS) Data
- **Source**: Caltech ACN-Data / Public EVCS Transaction logs
- **Granularity**: Hourly / Session level
- **Key Fields**: `timestamp`, `station_id`, `kwh_demand`, `temperature`, `is_weekend`, `hour`, `day_of_week`.

## 2. NASA Battery Prognostics Data
- **Source**: NASA Ames Prognostics Center of Excellence (PCoE)
- **Cells**: B0005, B0006, B0007, B0018 (Li-ion 18650 cells, nominal 2.0 Ah)
- **Protocols**: Repeated charge, discharge, and impedance cycles at room temperature ($24^\circ\text{C}$).
- **Target**: State-of-Health (SOH %) = $(\text{Capacity}_{\text{cycle}} / 2.0) \times 100\%$. End of life at 80% (1.6 Ah).

## 3. CALCE Battery Research Data
- **Source**: Center for Advanced Life Cycle Engineering (University of Maryland)
- **Cells**: CS2_35, CS2_36, CS2_37
- **Usage**: Cross-validation of degradation curve generalizability.

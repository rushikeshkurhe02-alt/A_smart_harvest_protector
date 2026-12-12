# Smart Harvest Protector

Mobile-first storage spoilage monitoring web application for ESP32 post-harvest sensor units. Built with React, Vite, custom SVG visualizations, and Firebase Realtime Database (with an automatic zero-config browser Demo Mode when Firebase environment variables are empty).

## Overview

Smart Harvest Protector monitors **two completely separate storage categories** with isolated hardware modules, Firebase paths, state containers, thresholds, charts, CSV exports, and demo simulators:

1. **Onion & Potato (`onion_potato`)** — Gas-based spoilage monitoring.
2. **Grain Storage (`grain`)** — Acoustic + Gas cross-validation fusion ("Ear + Nose").

---

## Hardware Per Category

### 1. Onion & Potato Unit
- **Controller:** ESP32
- **Sensors:**
  - `DHT22` — Temperature (°C) & Relative Humidity (%RH)
  - `HC-SR04` — Ultrasonic distance & bin fill percentage
  - `MQ-135` — Volatile spoilage gas sensor (relative index vs clean-air baseline)
- **Outputs:** Red LED, Green LED, alert buzzer, relay-switched ventilation fan
- **Note:** This module has **no microphone** and performs no acoustic monitoring.

### 2. Grain Storage Unit
- **Controller:** ESP32
- **Sensors:**
  - `DHT22` — Temperature (°C) & Relative Humidity (%RH)
  - `HC-SR04` — Ultrasonic distance & silo fill percentage
  - `MQ-135` — Fungal / musty gas sensor (relative index vs clean-air baseline)
  - `INMP441` — Digital I2S microphone for insect chewing and movement sounds (dBFS relative to quiet baseline)
- **Outputs:** Red LED, Green LED, alert buzzer, relay-switched ventilation fan
- **Cross-Validation Logic:** One elevated sensor triggers `EARLY WARNING`; **both** gas and sound agreeing for 10 s triggers `CONFIRMED ALERT` and runs the ventilation fan for at least 30 s.

---

## Firebase Realtime Database Structure

> **Recommendation:** Create a **new Firebase project** for Smart Harvest Protector. If you must share an existing project, this app reads and writes **only** under `/onion_potato` and `/grain` and never touches root `/latest`, `/alerts`, or `/readings`.

### Paths (for `S` in `{ onion_potato, grain }`)
- `/<S>/latest` — `PUT` by ESP32 every ~5 seconds
- `/<S>/alerts` — `POST` by ESP32 when `lvl` increases
- `/<S>/readings` — `POST` by ESP32 every 5 minutes for historical charts & CSV export

### Example JSON Payloads

**Onion & Potato `/onion_potato/latest`:**
```json
{
  "t": 1794477973195,
  "temp": 28.4,
  "hum": 64,
  "dist": 18.4,
  "fill": 72,
  "gasRaw": 1850,
  "gasIdx": 1.08,
  "gasHi": 0,
  "lvl": 0,
  "fan": 0,
  "warm": 0
}
```

**Grain `/grain/latest`:**
```json
{
  "t": 1794477973195,
  "temp": 28.4,
  "hum": 64,
  "dist": 18.4,
  "fill": 72,
  "gasRaw": 1850,
  "gasIdx": 1.08,
  "snd": -52.3,
  "sndBase": -58.0,
  "sndHits": 0,
  "gasHi": 0,
  "sndHi": 0,
  "lvl": 0,
  "fan": 0,
  "warm": 0
}
```

**Alert record (`/S/alerts`):**
```json
{
  "t": 1794477973195,
  "lvl": 2,
  "gasIdx": 1.42,
  "snd": -31.2,
  "temp": 29.8,
  "hum": 67,
  "why": "gas+sound"
}
```
*(Onion & Potato alerts omit `snd` and use `"why": "gas"`.)*

---

## Firebase Security Rules (Hackathon / Testing Only)

> **Security Warning:** The rules below allow open read/write access for rapid hackathon and bench testing. **Before deploying to a real field pilot or production environment, add Firebase Authentication or per-device auth tokens to restrict `.write` and `.read` access.**

```json
{
  "rules": {
    ".read": true,
    ".write": true,
    "onion_potato": {
      "readings": { ".indexOn": ["t"] },
      "alerts": { ".indexOn": ["t"] }
    },
    "grain": {
      "readings": { ".indexOn": ["t"] },
      "alerts": { ".indexOn": ["t"] }
    }
  }
}
```

---

## Environment Variables

Copy `.env.example` to `.env`:

```env
VITE_FIREBASE_API_KEY=""
VITE_FIREBASE_DATABASE_URL=""
VITE_FIREBASE_PROJECT_ID=""
```

- Leave all three empty to run in **DEMO DATA** mode with independent simulated units.
- Optional Phase 2 server-side advisory: set `GEMINI_API_KEY` in Vercel Environment Variables (never prefix with `VITE_`).

---

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

---

## Deploy to Vercel

1. Push the repository to GitHub and import it in Vercel.
2. **Framework Preset:** `Vite`
3. **Build Command:** `npm run build`
4. **Output Directory:** `dist`
5. Add Environment Variables:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_DATABASE_URL`
   - `VITE_FIREBASE_PROJECT_ID`
   - *(Optional)* `GEMINI_API_KEY` for `/api/advice`
6. Deploy.

---

## Testing with `curl`

Replace `<db>` with your Firebase Realtime Database host name.

**Onion & Potato test write:**
```bash
curl -X PUT \
  -d '{"t":1794477973195,"temp":28.4,"hum":64,"dist":18.4,"fill":72,"gasRaw":1850,"gasIdx":1.08,"gasHi":0,"lvl":0,"fan":0,"warm":0}' \
  https://<db>.firebasedatabase.app/onion_potato/latest.json
```

**Grain test write:**
```bash
curl -X PUT \
  -d '{"t":1794477973195,"temp":28.4,"hum":64,"dist":18.4,"fill":72,"gasRaw":1850,"gasIdx":1.08,"snd":-52.3,"sndBase":-58.0,"sndHits":0,"gasHi":0,"sndHi":0,"lvl":0,"fan":0,"warm":0}' \
  https://<db>.firebasedatabase.app/grain/latest.json
```

---

## Limitations

- **Relative Indicators Only:** `gasIdx` (MQ-135) and `snd` (INMP441 dBFS) are relative measurements compared against clean-air and quiet baselines, **not** calibrated ppm or dB SPL values.
- **Provisional Thresholds:** All thresholds (`1.25` gas index, `+15 dB` sound delta, `3` consecutive readings, `>= 30°C`, `>= 65% RH`) are provisional prototype defaults in `src/config.ts` until validated on real stored produce.
- **Statistical Forecast:** The Insights linear trend ETA is an ordinary least-squares projection over recent gas readings and does not account for ambient temperature shifts or biological spoilage acceleration.

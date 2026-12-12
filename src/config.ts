import type { RouteSection, SectionId } from './types';

/**
 * PROVISIONAL DEVICE & DISPLAY THRESHOLDS
 * Stored centrally and editable here. These are provisional values for prototype
 * telemetry highlighting and the demo simulator — NOT laboratory-calibrated limits.
 */
export const THRESHOLDS = {
  offlineTimeoutMs: 20_000,
  gasEarlyWarningIdx: 1.25,
  gasHysteresisIdx: 1.15,
  gasConsecutiveConfirm: 3,
  soundDeltaDb: 15,
  soundHitsRequired: 3,
  soundWindowSize: 10,
  confirmedHoldMs: 10_000,
  fanMinRunMs: 30_000,
  tempInfoC: 30,
  humInfoPct: 65,
  fillLowPct: 15,
  fillFullPct: 90,
} as const;

export interface MetricSeriesConfig {
  key: string;
  labelKey: string;
  unit: string;
  color: string;
  threshold?: number;
  thresholdLabel?: string;
  defaultVisible: boolean;
}

export interface SectionConfig {
  id: SectionId;
  routeSlug: RouteSection;
  firebasePath: SectionId;
  accentColor: string;
  accentSoft: string;
  csvPrefix: string;
  csvColumns: readonly string[];
  hasAcoustic: boolean;
  series: readonly MetricSeriesConfig[];
  unreadStorageKey: string;
  sampleLatestPayload: Record<string, number>;
}

/**
 * Per-section configuration map.
 * ISOLATION ENFORCEMENT: Each section defines only its own path, sensors, CSV columns,
 * and localStorage keys. Onion & Potato strictly omits all acoustic/insect fields.
 */
export const SECTION_CONFIG: Record<SectionId, SectionConfig> = {
  onion_potato: {
    id: 'onion_potato',
    routeSlug: 'onion-potato',
    firebasePath: 'onion_potato',
    accentColor: '#B5483A',
    accentSoft: 'rgba(181, 72, 58, 0.12)',
    csvPrefix: 'smart_harvest_protector_onion_potato',
    csvColumns: [
      'timestamp_iso',
      'temp_c',
      'humidity_pct',
      'distance_cm',
      'fill_pct',
      'gas_raw',
      'gas_index',
      'level',
    ],
    hasAcoustic: false,
    series: [
      {
        key: 'gasIdx',
        labelKey: 'metric_gas_index',
        unit: 'x',
        color: '#B5483A',
        threshold: THRESHOLDS.gasEarlyWarningIdx,
        thresholdLabel: '1.25',
        defaultVisible: true,
      },
      {
        key: 'temp',
        labelKey: 'metric_temp',
        unit: '°C',
        color: '#0E8A96',
        threshold: THRESHOLDS.tempInfoC,
        thresholdLabel: '30°C',
        defaultVisible: true,
      },
      {
        key: 'hum',
        labelKey: 'metric_hum',
        unit: '%RH',
        color: '#3B6E8C',
        threshold: THRESHOLDS.humInfoPct,
        thresholdLabel: '65%',
        defaultVisible: false,
      },
      {
        key: 'fill',
        labelKey: 'metric_fill',
        unit: '%',
        color: '#64748B',
        defaultVisible: false,
      },
    ],
    unreadStorageKey: 'sgg_last_read_alert_onion_potato',
    sampleLatestPayload: {
      t: 1794477973195,
      temp: 26.4,
      hum: 62,
      dist: 18.4,
      fill: 72,
      gasRaw: 1850,
      gasIdx: 1.08,
      gasHi: 0,
      lvl: 0,
      fan: 0,
      warm: 0,
    },
  },
  grain: {
    id: 'grain',
    routeSlug: 'grain',
    firebasePath: 'grain',
    accentColor: '#D9A21B',
    accentSoft: 'rgba(217, 162, 27, 0.14)',
    csvPrefix: 'smart_harvest_protector_grain',
    csvColumns: [
      'timestamp_iso',
      'temp_c',
      'humidity_pct',
      'distance_cm',
      'fill_pct',
      'gas_raw',
      'gas_index',
      'sound_dbfs',
      'sound_baseline_dbfs',
      'level',
    ],
    hasAcoustic: true,
    series: [
      {
        key: 'gasIdx',
        labelKey: 'metric_gas_index',
        unit: 'x',
        color: '#D9A21B',
        threshold: THRESHOLDS.gasEarlyWarningIdx,
        thresholdLabel: '1.25',
        defaultVisible: true,
      },
      {
        key: 'snd',
        labelKey: 'metric_sound',
        unit: 'dBFS',
        color: '#0E8A96',
        defaultVisible: true,
      },
      {
        key: 'temp',
        labelKey: 'metric_temp',
        unit: '°C',
        color: '#B5483A',
        threshold: THRESHOLDS.tempInfoC,
        thresholdLabel: '30°C',
        defaultVisible: false,
      },
      {
        key: 'hum',
        labelKey: 'metric_hum',
        unit: '%RH',
        color: '#3B6E8C',
        threshold: THRESHOLDS.humInfoPct,
        thresholdLabel: '65%',
        defaultVisible: false,
      },
      {
        key: 'fill',
        labelKey: 'metric_fill',
        unit: '%',
        color: '#64748B',
        defaultVisible: false,
      },
    ],
    unreadStorageKey: 'sgg_last_read_alert_grain',
    sampleLatestPayload: {
      t: 1794477973195,
      temp: 27.1,
      hum: 58,
      dist: 16.2,
      fill: 78,
      gasRaw: 1790,
      gasIdx: 1.06,
      snd: -54.2,
      sndBase: -58.0,
      sndHits: 0,
      gasHi: 0,
      sndHi: 0,
      lvl: 0,
      fan: 0,
      warm: 0,
    },
  },
};

export function routeSlugToSectionId(slug: string): SectionId | null {
  if (slug === 'onion-potato') return 'onion_potato';
  if (slug === 'grain') return 'grain';
  return null;
}

export function sectionIdToRouteSlug(id: SectionId): RouteSection {
  return SECTION_CONFIG[id].routeSlug;
}

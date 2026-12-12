export type SectionId = 'onion_potato' | 'grain';
export type RouteSection = 'onion-potato' | 'grain';
export type SectionTab = 'live' | 'alerts' | 'history' | 'insights' | 'device' | 'about';
export type LanguageCode = 'en' | 'hi' | 'mr';
export type ThemeMode = 'light' | 'dark';

export type OverallStatus =
  | 'NORMAL'
  | 'EARLY_WARNING'
  | 'CONFIRMED_ALERT'
  | 'CALIBRATING'
  | 'OFFLINE';

/**
 * Onion & Potato unit payload (/onion_potato/latest).
 * Hardware has NO acoustic sensor; only gas, temp, humidity, and fill level.
 */
export interface OnionPotatoLatest {
  t: number;
  temp: number;
  hum: number;
  dist: number;
  fill: number;
  gasRaw: number;
  gasIdx: number;
  gasHi: 0 | 1;
  lvl: 0 | 1 | 2;
  fan: 0 | 1;
  warm: number;
  _test?: boolean;
}

/**
 * Grain unit payload (/grain/latest).
 * Combines gas (MQ-135) and digital acoustic sensing (INMP441) for cross-validation.
 */
export interface GrainLatest {
  t: number;
  temp: number;
  hum: number;
  dist: number;
  fill: number;
  gasRaw: number;
  gasIdx: number;
  snd: number;
  sndBase: number;
  sndHits: number;
  gasHi: 0 | 1;
  sndHi: 0 | 1;
  lvl: 0 | 1 | 2;
  fan: 0 | 1;
  warm: number;
  _test?: boolean;
}

export type SectionLatest<S extends SectionId> = S extends 'onion_potato'
  ? OnionPotatoLatest
  : GrainLatest;

export interface OnionPotatoReading {
  t: number;
  temp: number;
  hum: number;
  dist: number;
  fill: number;
  gasRaw: number;
  gasIdx: number;
  lvl: 0 | 1 | 2;
}

export interface GrainReading {
  t: number;
  temp: number;
  hum: number;
  dist: number;
  fill: number;
  gasRaw: number;
  gasIdx: number;
  snd: number;
  sndBase: number;
  lvl: 0 | 1 | 2;
}

export type SectionReading<S extends SectionId> = S extends 'onion_potato'
  ? OnionPotatoReading
  : GrainReading;

export interface OnionPotatoAlert {
  id: string;
  t: number;
  lvl: 1 | 2;
  gasIdx: number;
  temp: number;
  hum: number;
  why: 'gas';
}

export interface GrainAlert {
  id: string;
  t: number;
  lvl: 1 | 2;
  gasIdx: number;
  snd: number;
  temp: number;
  hum: number;
  why: 'gas+sound' | 'gas' | 'sound';
}

export type SectionAlert<S extends SectionId> = S extends 'onion_potato'
  ? OnionPotatoAlert
  : GrainAlert;

export interface SectionLandingSummary {
  status: OverallStatus;
  lastUpdated: number | null;
  loading: boolean;
}

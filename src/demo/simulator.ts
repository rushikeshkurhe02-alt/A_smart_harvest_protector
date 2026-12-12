import { THRESHOLDS } from '../config';
import type {
  GrainAlert,
  GrainLatest,
  GrainReading,
  OnionPotatoAlert,
  OnionPotatoLatest,
  OnionPotatoReading,
  SectionId,
} from '../types';

export type OnionScenario = 'normal' | 'humidity' | 'gas' | 'confirmed';
export type GrainScenario = 'normal' | 'humidity' | 'gas' | 'sound' | 'confirmed';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

function jitter(amp: number): number {
  return (Math.random() - 0.5) * 2 * amp;
}

/**
 * ISOLATION ENFORCEMENT:
 * Completely independent Onion & Potato simulator instance.
 * Holds zero acoustic state and zero references to the Grain simulator.
 */
class OnionPotatoSimulator {
  private scenario: OnionScenario = 'normal';
  private scenarioStartedAt = Date.now();
  private latest: OnionPotatoLatest;
  private readings: OnionPotatoReading[] = [];
  private alerts: OnionPotatoAlert[] = [];
  private listeners = new Set<() => void>();
  private timer: number | null = null;

  private gasHi: 0 | 1 = 0;
  private gasStreak = 0;
  private fanHoldUntil = 0;
  private prevLvl: 0 | 1 | 2 = 0;
  private lastLoggedReadingAt = 0;
  private tickCount = 0;

  constructor() {
    const now = Date.now();
    this.seedHistory(now);
    this.latest = {
      t: now,
      temp: 25.4,
      hum: 58,
      dist: 18.4,
      fill: 72,
      gasRaw: 1790,
      gasIdx: 1.04,
      gasHi: 0,
      lvl: 0,
      fan: 0,
      warm: 0,
    };
    this.lastLoggedReadingAt = now;
  }

  private seedHistory(now: number): void {
    const start30d = now - 30 * 24 * 60 * 60 * 1000;
    const twoHoursAgo = now - 2 * 60 * 60 * 1000;
    // Older 30d points at 2-hour step for fast lightweight querying
    for (let ts = start30d; ts < twoHoursAgo; ts += 2 * 60 * 60 * 1000) {
      const hourOfDay = new Date(ts).getHours();
      const wave = Math.sin((hourOfDay / 24) * Math.PI * 2);
      const temp = round1(24.8 + wave * 2.1 + jitter(0.3));
      const hum = Math.round(clamp(57 - wave * 4 + jitter(2), 45, 72));
      const gasIdx = round2(clamp(1.03 + jitter(0.05), 0.94, 1.14));
      this.readings.push({
        t: ts,
        temp,
        hum,
        dist: 18.4,
        fill: 72,
        gasRaw: Math.round(1720 * gasIdx),
        gasIdx,
        lvl: 0,
      });
    }
    // Last 2 hours at 5-minute intervals
    for (let ts = twoHoursAgo; ts <= now; ts += 5 * 60 * 1000) {
      const temp = round1(25.3 + jitter(0.25));
      const hum = Math.round(clamp(58 + jitter(1.5), 50, 64));
      const gasIdx = round2(clamp(1.04 + jitter(0.03), 0.96, 1.1));
      this.readings.push({
        t: ts,
        temp,
        hum,
        dist: 18.4,
        fill: 72,
        gasRaw: Math.round(1720 * gasIdx),
        gasIdx,
        lvl: 0,
      });
    }

    this.alerts = [
      {
        id: 'op_seed_1',
        t: now - 14 * 60 * 60 * 1000,
        lvl: 1,
        gasIdx: 1.28,
        temp: 27.6,
        hum: 66,
        why: 'gas',
      },
    ];
  }

  private ensureRunning(): void {
    if (this.timer !== null) return;
    this.timer = window.setInterval(() => this.step(), 2000);
  }

  private stopIfIdle(): void {
    if (this.listeners.size === 0 && this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  subscribe(cb: () => void): () => void {
    this.listeners.add(cb);
    this.ensureRunning();
    return () => {
      this.listeners.delete(cb);
      this.stopIfIdle();
    };
  }

  private emit(): void {
    for (const cb of this.listeners) cb();
  }

  setScenario(next: OnionScenario): void {
    this.scenario = next;
    this.scenarioStartedAt = Date.now();
    this.tickCount = 0;
    this.step();
  }

  getScenario(): OnionScenario {
    return this.scenario;
  }

  getLatest(): OnionPotatoLatest {
    return this.latest;
  }

  getRecentReadings(hours = 2): OnionPotatoReading[] {
    const cutoff = Date.now() - hours * 60 * 60 * 1000;
    return this.readings.filter((r) => r.t >= cutoff);
  }

  getReadingsRange(startMs: number, endMs: number): OnionPotatoReading[] {
    return this.readings.filter((r) => r.t >= startMs && r.t <= endMs);
  }

  getAlerts(): OnionPotatoAlert[] {
    return this.alerts;
  }

  private step(): void {
    const now = Date.now();
    this.tickCount += 1;
    const elapsed = (now - this.scenarioStartedAt) / 1000;
    // Smooth 20-second ramp factor
    const ramp = clamp(elapsed / 20, 0.08, 1);

    let targetTemp = 25.4;
    let targetHum = 58;
    let targetGasIdx = 1.04;

    if (this.scenario === 'humidity') {
      targetTemp = 27.2;
      targetHum = 74;
      targetGasIdx = 1.08;
    } else if (this.scenario === 'gas') {
      targetTemp = 28.5;
      targetHum = 64;
      // Ramp across 1.25 to trigger Early Warning, then hold in 1.20 hysteresis band
      // so it demonstrates Early Warning cleanly without hitting 3 consecutive >=1.25.
      targetGasIdx = elapsed < 10 ? 1.28 : 1.21;
    } else if (this.scenario === 'confirmed') {
      targetTemp = 30.8;
      targetHum = 71;
      targetGasIdx = 1.66;
    }

    const alpha = clamp(0.18 + ramp * 0.14, 0.18, 0.35);
    const nextTemp = round1(
      this.latest.temp + (targetTemp - this.latest.temp) * alpha + jitter(0.12)
    );
    const nextHum = Math.round(
      clamp(this.latest.hum + (targetHum - this.latest.hum) * alpha + jitter(0.6), 35, 95)
    );
    const nextGasIdx = round2(
      clamp(
        this.latest.gasIdx + (targetGasIdx - this.latest.gasIdx) * alpha + jitter(0.015),
        0.92,
        2.4
      )
    );
    const nextGasRaw = Math.round(1720 * nextGasIdx);

    // Firmware gas hysteresis & consecutive count
    if (nextGasIdx >= THRESHOLDS.gasEarlyWarningIdx) {
      this.gasHi = 1;
      this.gasStreak += 1;
    } else if (nextGasIdx < THRESHOLDS.gasHysteresisIdx) {
      this.gasHi = 0;
      this.gasStreak = 0;
    } else {
      // Between 1.15 and 1.25: keep gasHi=1 if already set, reset consecutive confirm streak
      this.gasStreak = 0;
    }

    let nextLvl: 0 | 1 | 2 = 0;
    if (this.gasStreak >= THRESHOLDS.gasConsecutiveConfirm) {
      nextLvl = 2;
    } else if (this.gasHi === 1) {
      nextLvl = 1;
    }

    if (nextLvl === 2) {
      this.fanHoldUntil = Math.max(this.fanHoldUntil, now + THRESHOLDS.fanMinRunMs);
    }
    const fan: 0 | 1 = nextLvl === 2 || now < this.fanHoldUntil ? 1 : 0;

    if (nextLvl > this.prevLvl) {
      this.alerts = [
        {
          id: `op_${now}`,
          t: now,
          lvl: nextLvl as 1 | 2,
          gasIdx: nextGasIdx,
          temp: nextTemp,
          hum: nextHum,
          why: 'gas' as const,
        },
        ...this.alerts,
      ].slice(0, 50);
    }
    this.prevLvl = nextLvl;

    this.latest = {
      t: now,
      temp: nextTemp,
      hum: nextHum,
      dist: 18.4,
      fill: 72,
      gasRaw: nextGasRaw,
      gasIdx: nextGasIdx,
      gasHi: this.gasHi,
      lvl: nextLvl,
      fan,
      warm: 0,
    };

    // Append reading periodically so live chart & insights reflect smooth demo trajectory
    if (now - this.lastLoggedReadingAt >= 6000) {
      this.lastLoggedReadingAt = now;
      this.readings.push({
        t: now,
        temp: nextTemp,
        hum: nextHum,
        dist: 18.4,
        fill: 72,
        gasRaw: nextGasRaw,
        gasIdx: nextGasIdx,
        lvl: nextLvl,
      });
    }

    this.emit();
  }
}

/**
 * ISOLATION ENFORCEMENT:
 * Completely independent Grain simulator instance.
 * Models INMP441 sound window + MQ-135 gas fusion cross-validation.
 */
class GrainSimulator {
  private scenario: GrainScenario = 'normal';
  private scenarioStartedAt = Date.now();
  private latest: GrainLatest;
  private readings: GrainReading[] = [];
  private alerts: GrainAlert[] = [];
  private listeners = new Set<() => void>();
  private timer: number | null = null;

  private gasHi: 0 | 1 = 0;
  private gasStreak = 0;
  private soundWindow: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  private bothHighSince: number | null = null;
  private fanHoldUntil = 0;
  private prevLvl: 0 | 1 | 2 = 0;
  private lastLoggedReadingAt = 0;

  constructor() {
    const now = Date.now();
    this.seedHistory(now);
    this.latest = {
      t: now,
      temp: 26.8,
      hum: 56,
      dist: 16.2,
      fill: 78,
      gasRaw: 1760,
      gasIdx: 1.05,
      snd: -54.8,
      sndBase: -58.0,
      sndHits: 0,
      gasHi: 0,
      sndHi: 0,
      lvl: 0,
      fan: 0,
      warm: 0,
    };
    this.lastLoggedReadingAt = now;
  }

  private seedHistory(now: number): void {
    const start30d = now - 30 * 24 * 60 * 60 * 1000;
    const twoHoursAgo = now - 2 * 60 * 60 * 1000;
    for (let ts = start30d; ts < twoHoursAgo; ts += 2 * 60 * 60 * 1000) {
      const hourOfDay = new Date(ts).getHours();
      const wave = Math.sin((hourOfDay / 24) * Math.PI * 2);
      const temp = round1(26.4 + wave * 1.8 + jitter(0.25));
      const hum = Math.round(clamp(55 - wave * 3 + jitter(2), 42, 68));
      const gasIdx = round2(clamp(1.04 + jitter(0.04), 0.95, 1.14));
      const snd = round1(-55.2 + jitter(2.5));
      this.readings.push({
        t: ts,
        temp,
        hum,
        dist: 16.2,
        fill: 78,
        gasRaw: Math.round(1680 * gasIdx),
        gasIdx,
        snd,
        sndBase: -58.0,
        lvl: 0,
      });
    }
    for (let ts = twoHoursAgo; ts <= now; ts += 5 * 60 * 1000) {
      const temp = round1(26.7 + jitter(0.2));
      const hum = Math.round(clamp(56 + jitter(1.5), 48, 63));
      const gasIdx = round2(clamp(1.05 + jitter(0.03), 0.97, 1.11));
      const snd = round1(-54.6 + jitter(2.2));
      this.readings.push({
        t: ts,
        temp,
        hum,
        dist: 16.2,
        fill: 78,
        gasRaw: Math.round(1680 * gasIdx),
        gasIdx,
        snd,
        sndBase: -58.0,
        lvl: 0,
      });
    }

    this.alerts = [
      {
        id: 'gr_seed_1',
        t: now - 19 * 60 * 60 * 1000,
        lvl: 1,
        gasIdx: 1.07,
        snd: -38.4,
        temp: 27.9,
        hum: 59,
        why: 'sound',
      },
    ];
  }

  private ensureRunning(): void {
    if (this.timer !== null) return;
    this.timer = window.setInterval(() => this.step(), 2000);
  }

  private stopIfIdle(): void {
    if (this.listeners.size === 0 && this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  subscribe(cb: () => void): () => void {
    this.listeners.add(cb);
    this.ensureRunning();
    return () => {
      this.listeners.delete(cb);
      this.stopIfIdle();
    };
  }

  private emit(): void {
    for (const cb of this.listeners) cb();
  }

  setScenario(next: GrainScenario): void {
    this.scenario = next;
    this.scenarioStartedAt = Date.now();
    this.step();
  }

  getScenario(): GrainScenario {
    return this.scenario;
  }

  getLatest(): GrainLatest {
    return this.latest;
  }

  getRecentReadings(hours = 2): GrainReading[] {
    const cutoff = Date.now() - hours * 60 * 60 * 1000;
    return this.readings.filter((r) => r.t >= cutoff);
  }

  getReadingsRange(startMs: number, endMs: number): GrainReading[] {
    return this.readings.filter((r) => r.t >= startMs && r.t <= endMs);
  }

  getAlerts(): GrainAlert[] {
    return this.alerts;
  }

  private step(): void {
    const now = Date.now();
    const elapsed = (now - this.scenarioStartedAt) / 1000;
    const ramp = clamp(elapsed / 20, 0.1, 1);

    let targetTemp = 26.8;
    let targetHum = 56;
    let targetGasIdx = 1.05;
    let targetSnd = -54.8;

    if (this.scenario === 'humidity') {
      targetTemp = 28.0;
      targetHum = 73;
      targetGasIdx = 1.09;
      targetSnd = -54.2;
    } else if (this.scenario === 'gas') {
      targetTemp = 29.4;
      targetHum = 67;
      targetGasIdx = 1.52;
      targetSnd = -54.0;
    } else if (this.scenario === 'sound') {
      targetTemp = 28.2;
      targetHum = 58;
      targetGasIdx = 1.07;
      // Chewing / movement bursts >= 15 dB above -58 dBFS (-43 dBFS threshold)
      targetSnd = Math.random() < 0.78 ? -36.5 : -49.0;
    } else if (this.scenario === 'confirmed') {
      targetTemp = 31.2;
      targetHum = 71;
      targetGasIdx = 1.58;
      targetSnd = Math.random() < 0.85 ? -33.8 : -40.5;
    }

    const alpha = clamp(0.2 + ramp * 0.16, 0.2, 0.38);
    const nextTemp = round1(
      this.latest.temp + (targetTemp - this.latest.temp) * alpha + jitter(0.12)
    );
    const nextHum = Math.round(
      clamp(this.latest.hum + (targetHum - this.latest.hum) * alpha + jitter(0.6), 35, 95)
    );
    const nextGasIdx = round2(
      clamp(
        this.latest.gasIdx + (targetGasIdx - this.latest.gasIdx) * alpha + jitter(0.015),
        0.92,
        2.4
      )
    );
    const nextGasRaw = Math.round(1680 * nextGasIdx);
    const sndBase = -58.0;
    const nextSnd = round1(
      clamp(this.latest.snd + (targetSnd - this.latest.snd) * 0.45 + jitter(1.6), -65, -18)
    );

    // Firmware gas rule: >= 1.25 for 3 consecutive readings, hysteresis 1.15
    if (nextGasIdx >= THRESHOLDS.gasEarlyWarningIdx) {
      this.gasStreak += 1;
      if (this.gasStreak >= THRESHOLDS.gasConsecutiveConfirm) {
        this.gasHi = 1;
      }
    } else if (nextGasIdx < THRESHOLDS.gasHysteresisIdx) {
      this.gasStreak = 0;
      this.gasHi = 0;
    } else {
      // Hysteresis band 1.15..1.25: preserve current gasHi
      this.gasStreak = this.gasHi ? THRESHOLDS.gasConsecutiveConfirm : 0;
    }

    // Firmware sound rule: >= sndBase + 15 dB for >= 3 hits in last 10 readings
    const isSoundHit = nextSnd >= sndBase + THRESHOLDS.soundDeltaDb ? 1 : 0;
    this.soundWindow = [...this.soundWindow.slice(1), isSoundHit];
    const sndHits = this.soundWindow.reduce((sum, v) => sum + v, 0);
    const sndHi: 0 | 1 = sndHits >= THRESHOLDS.soundHitsRequired ? 1 : 0;

    // Cross-validation fusion rule
    let nextLvl: 0 | 1 | 2 = 0;
    if (this.gasHi === 1 && sndHi === 1) {
      if (this.bothHighSince === null) {
        this.bothHighSince = now;
      }
      if (now - this.bothHighSince >= THRESHOLDS.confirmedHoldMs) {
        nextLvl = 2;
      } else {
        nextLvl = 1;
      }
    } else {
      this.bothHighSince = null;
      if (this.gasHi === 1 || sndHi === 1) {
        nextLvl = 1;
      }
    }

    if (nextLvl === 2) {
      this.fanHoldUntil = Math.max(this.fanHoldUntil, now + THRESHOLDS.fanMinRunMs);
    }
    const fan: 0 | 1 = nextLvl === 2 || now < this.fanHoldUntil ? 1 : 0;

    if (nextLvl > this.prevLvl) {
      const why: GrainAlert['why'] =
        this.gasHi === 1 && sndHi === 1
          ? 'gas+sound'
          : this.gasHi === 1
            ? 'gas'
            : 'sound';
      this.alerts = [
        {
          id: `gr_${now}`,
          t: now,
          lvl: nextLvl as 1 | 2,
          gasIdx: nextGasIdx,
          snd: nextSnd,
          temp: nextTemp,
          hum: nextHum,
          why,
        },
        ...this.alerts,
      ].slice(0, 50);
    }
    this.prevLvl = nextLvl;

    this.latest = {
      t: now,
      temp: nextTemp,
      hum: nextHum,
      dist: 16.2,
      fill: 78,
      gasRaw: nextGasRaw,
      gasIdx: nextGasIdx,
      snd: nextSnd,
      sndBase,
      sndHits,
      gasHi: this.gasHi,
      sndHi,
      lvl: nextLvl,
      fan,
      warm: 0,
    };

    if (now - this.lastLoggedReadingAt >= 6000) {
      this.lastLoggedReadingAt = now;
      this.readings.push({
        t: now,
        temp: nextTemp,
        hum: nextHum,
        dist: 16.2,
        fill: 78,
        gasRaw: nextGasRaw,
        gasIdx: nextGasIdx,
        snd: nextSnd,
        sndBase,
        lvl: nextLvl,
      });
    }

    this.emit();
  }
}

export const onionPotatoSimulator = new OnionPotatoSimulator();
export const grainSimulator = new GrainSimulator();

export function getDemoSummary(section: SectionId): {
  lvl: 0 | 1 | 2;
  warm: number;
  t: number;
} {
  if (section === 'onion_potato') {
    const l = onionPotatoSimulator.getLatest();
    return { lvl: l.lvl, warm: l.warm, t: l.t };
  }
  const l = grainSimulator.getLatest();
  return { lvl: l.lvl, warm: l.warm, t: l.t };
}

import React from 'react';
import { THRESHOLDS } from '../config';
import type { LocaleBundle } from '../i18n';
import type { GrainLatest } from '../types';
import { EarIcon, NoseIcon } from './Icons';

interface EarNoseProps {
  latest: GrainLatest;
  dimmed?: boolean;
  t: LocaleBundle;
}

function SemiGauge({
  ratio,
  active,
  accent,
  label,
  valueText,
  subText,
  icon,
}: {
  ratio: number;
  active: boolean;
  accent: string;
  label: string;
  valueText: string;
  subText: string;
  icon: React.ReactNode;
}) {
  const clamped = Math.max(0, Math.min(1, ratio));
  const r = 36;
  const circumference = Math.PI * r;
  const dashOffset = circumference * (1 - clamped);
  const strokeColor = active ? 'var(--status-danger)' : accent;

  return (
    <div className="flex flex-col items-center text-center min-w-[120px]">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
        <span style={{ color: active ? 'var(--status-danger)' : accent }}>{icon}</span>
        <span>{label}</span>
      </div>

      <svg viewBox="0 0 100 62" className="w-28 h-[70px] mt-1" aria-hidden="true">
        <path
          d="M 14 52 A 36 36 0 0 1 86 52"
          fill="none"
          stroke="var(--bg-subtle)"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M 14 52 A 36 36 0 0 1 86 52"
          fill="none"
          stroke={strokeColor}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 280ms ease, stroke 200ms ease' }}
        />
      </svg>

      <div className="-mt-4 text-base font-bold font-mono-num text-[var(--text-primary)]">
        {valueText}
      </div>
      <div className="mt-0.5 text-xs text-[var(--text-muted)] font-mono-num">
        {subText}
      </div>
      <div
        className="mt-1.5 text-[11px] font-bold tracking-wide"
        style={{ color: active ? 'var(--status-danger)' : 'var(--status-safe)' }}
      >
        {active ? 'HIGH' : 'OK'}
      </div>
    </div>
  );
}

export function EarNose({ latest, dimmed = false, t }: EarNoseProps) {
  const deltaDb = Math.max(0, latest.snd - latest.sndBase);
  const soundRatio = deltaDb / 30;
  const gasRatio = Math.max(0, (latest.gasIdx - 0.85) / 1.0);
  const earActive = latest.sndHi === 1;
  const noseActive = latest.gasHi === 1;
  const bothAgree = earActive && noseActive;

  return (
    <section
      className={`sgg-card p-5 transition-opacity duration-200 ${
        dimmed ? 'opacity-50' : 'opacity-100'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          {t.live.earNoseTitle}
        </h2>
        <span
          className="text-xs font-semibold"
          style={{
            color: bothAgree
              ? 'var(--status-danger)'
              : earActive || noseActive
                ? 'var(--status-warn)'
                : 'var(--status-safe)',
          }}
        >
          {bothAgree ? t.live.fusionAgreed : t.live.fusionWaiting}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
        <SemiGauge
          ratio={soundRatio}
          active={earActive}
          accent="#0E8A96"
          label={t.live.earLabel}
          valueText={`+${deltaDb.toFixed(1)} dB`}
          subText={`${latest.sndHits}/${THRESHOLDS.soundHitsRequired} hits`}
          icon={<EarIcon className="w-4 h-4" />}
        />

        {/* Joining lines + central cross-validation check badge */}
        <div className="flex flex-col items-center justify-center px-1">
          <div className="flex items-center">
            <div
              className="w-4 sm:w-8 h-0.5 transition-colors duration-200"
              style={{
                backgroundColor: earActive
                  ? 'var(--status-danger)'
                  : 'var(--border-hairline)',
              }}
            />
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-200"
              style={{
                backgroundColor: bothAgree
                  ? 'var(--status-danger)'
                  : 'var(--bg-subtle)',
                borderColor: bothAgree
                  ? 'var(--status-danger)'
                  : earActive || noseActive
                    ? 'var(--status-warn)'
                    : 'var(--border-hairline)',
                color: bothAgree ? '#ffffff' : 'var(--text-muted)',
                boxShadow: bothAgree
                  ? '0 0 0 5px rgba(214, 40, 40, 0.16)'
                  : 'none',
              }}
              aria-label={bothAgree ? t.live.fusionAgreed : t.live.fusionWaiting}
            >
              <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
                <path
                  d="M5 12.5L9.5 17L19 7.5"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div
              className="w-4 sm:w-8 h-0.5 transition-colors duration-200"
              style={{
                backgroundColor: noseActive
                  ? 'var(--status-danger)'
                  : 'var(--border-hairline)',
              }}
            />
          </div>
          <span className="mt-2 text-[11px] font-mono-num text-[var(--text-muted)]">
            AND
          </span>
        </div>

        <SemiGauge
          ratio={gasRatio}
          active={noseActive}
          accent="#D9A21B"
          label={t.live.noseLabel}
          valueText={`${latest.gasIdx.toFixed(2)}x`}
          subText={`>= ${THRESHOLDS.gasEarlyWarningIdx.toFixed(2)}`}
          icon={<NoseIcon className="w-4 h-4" />}
        />
      </div>

      <p className="mt-4 pt-3 border-t border-[var(--border-hairline)] text-xs text-center text-[var(--text-secondary)]">
        {t.live.earNoseCaption}
      </p>
    </section>
  );
}

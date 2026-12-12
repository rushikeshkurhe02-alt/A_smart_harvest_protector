import React from 'react';
import type { LocaleBundle } from '../i18n';
import type { OverallStatus, SectionId } from '../types';

interface HeroProps {
  section: SectionId;
  status: OverallStatus;
  warmSeconds: number;
  updatedAt: number | null;
  t: LocaleBundle;
}

export function Hero({
  section,
  status,
  warmSeconds,
  updatedAt,
  t,
}: HeroProps) {
  const secCopy = t.sections[section];

  const getVisuals = () => {
    switch (status) {
      case 'CONFIRMED_ALERT':
        return {
          color: 'var(--status-danger)',
          softBg: 'var(--status-danger-bg)',
          label: t.statusLabels.CONFIRMED_ALERT,
          message: secCopy.statusMessages.confirmedAlert,
          activeLamp: 'red' as const,
          pulseClass: 'hero-pulse-danger',
        };
      case 'EARLY_WARNING':
        return {
          color: 'var(--status-warn)',
          softBg: 'var(--status-warn-bg)',
          label: t.statusLabels.EARLY_WARNING,
          message: secCopy.statusMessages.earlyWarning,
          activeLamp: 'amber' as const,
          pulseClass: '',
        };
      case 'CALIBRATING':
        return {
          color: 'var(--status-cal)',
          softBg: 'var(--status-cal-bg)',
          label: `${t.statusLabels.CALIBRATING} (${warmSeconds}${t.common.sec})`,
          message: secCopy.statusMessages.calibrating,
          activeLamp: 'cal' as const,
          pulseClass: '',
        };
      case 'OFFLINE':
        return {
          color: 'var(--status-offline)',
          softBg: 'var(--status-offline-bg)',
          label: t.statusLabels.OFFLINE,
          message: secCopy.statusMessages.offline,
          activeLamp: 'none' as const,
          pulseClass: '',
        };
      default:
        return {
          color: 'var(--status-safe)',
          softBg: 'var(--status-safe-bg)',
          label: t.statusLabels.NORMAL,
          message: secCopy.statusMessages.normal,
          activeLamp: 'green' as const,
          pulseClass: '',
        };
    }
  };

  const vis = getVisuals();
  const formattedTime = updatedAt
    ? new Date(updatedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : '—';

  return (
    <section
      className={`sgg-card p-5 sm:p-6 ${vis.pulseClass}`}
      style={{
        backgroundColor: vis.softBg,
        borderColor: vis.color,
      }}
      aria-live="assertive"
      role="status"
    >
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Vertical traffic-light signal */}
        <div
          className="shrink-0 flex flex-col items-center gap-2 px-2.5 py-3 rounded-2xl border"
          style={{
            backgroundColor: '#14202b',
            borderColor: 'rgba(255,255,255,0.12)',
          }}
          aria-hidden="true"
        >
          <span
            className="w-4 h-4 rounded-full transition-opacity duration-200"
            style={{
              backgroundColor: '#D62828',
              opacity: vis.activeLamp === 'red' ? 1 : 0.2,
              boxShadow:
                vis.activeLamp === 'red' ? '0 0 12px rgba(214,40,40,0.85)' : 'none',
            }}
          />
          <span
            className="w-4 h-4 rounded-full transition-opacity duration-200"
            style={{
              backgroundColor: '#E8A200',
              opacity: vis.activeLamp === 'amber' ? 1 : 0.2,
              boxShadow:
                vis.activeLamp === 'amber' ? '0 0 12px rgba(232,162,0,0.85)' : 'none',
            }}
          />
          <span
            className="w-4 h-4 rounded-full transition-opacity duration-200"
            style={{
              backgroundColor:
                vis.activeLamp === 'cal' ? '#3B6E8C' : '#1F9D55',
              opacity:
                vis.activeLamp === 'green' || vis.activeLamp === 'cal' ? 1 : 0.2,
              boxShadow:
                vis.activeLamp === 'green'
                  ? '0 0 12px rgba(31,157,85,0.85)'
                  : vis.activeLamp === 'cal'
                    ? '0 0 10px rgba(59,110,140,0.85)'
                    : 'none',
            }}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight"
              style={{ color: vis.color, textWrap: 'balance' }}
            >
              {vis.label}
            </h1>
            <span className="text-xs font-mono-num text-[var(--text-secondary)]">
              {t.live.updatedAt} {formattedTime}
            </span>
          </div>
          <p className="mt-1.5 text-sm sm:text-base font-medium text-[var(--text-primary)] leading-relaxed">
            {vis.message}
          </p>
        </div>
      </div>
    </section>
  );
}

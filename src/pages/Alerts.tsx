import React, { useMemo, useState } from 'react';
import { SECTION_CONFIG } from '../config';
import type { UseSectionResult } from '../hooks/useSection';
import type { LocaleBundle } from '../i18n';
import type { GrainAlert, SectionId } from '../types';

interface AlertsPageProps {
  sectionData: UseSectionResult<SectionId>;
  t: LocaleBundle;
}

export function AlertsPage({ sectionData, t }: AlertsPageProps) {
  const { section, alerts, unreadCount, markAlertsRead, loading } = sectionData;
  const [filter, setFilter] = useState<'all' | '1' | '2'>('all');
  const secCopy = t.sections[section];

  const lastReadTs = useMemo(() => {
    try {
      const raw = localStorage.getItem(SECTION_CONFIG[section].unreadStorageKey);
      return raw ? Number(raw) || 0 : 0;
    } catch {
      return 0;
    }
  }, [section, unreadCount]);

  const filtered = useMemo(() => {
    if (filter === 'all') return alerts;
    const lvlNum = Number(filter);
    return alerts.filter((a) => a.lvl === lvlNum);
  }, [alerts, filter]);

  if (loading) {
    return (
      <div className="space-y-3" aria-busy="true">
        {[1, 2, 3].map((i) => (
          <div key={i} className="sgg-skeleton h-24 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            {t.alerts.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {t.alerts.subtitle}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAlertsRead}
            className="sgg-btn bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--text-muted)]"
          >
            {t.alerts.markAllRead} ({unreadCount})
          </button>
        )}
      </div>

      {/* Filter bar */}
      <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
        {[
          { id: 'all' as const, label: t.alerts.filterAll },
          { id: '1' as const, label: t.alerts.filterWarning },
          { id: '2' as const, label: t.alerts.filterConfirmed },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              filter === item.id
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="sgg-card p-8 text-center">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            {t.alerts.emptyTitle}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {t.alerts.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((alert) => {
            const isConfirmed = alert.lvl === 2;
            const color = isConfirmed
              ? 'var(--status-danger)'
              : 'var(--status-warn)';
            const bg = isConfirmed
              ? 'var(--status-danger-bg)'
              : 'var(--status-warn-bg)';
            const isUnread = alert.t > lastReadTs;
            const causeText = secCopy.alertsCause[alert.why] ?? alert.why;
            const actionText = isConfirmed
              ? secCopy.alertsAction.confirmed
              : secCopy.alertsAction.warning;
            const grainAlert =
              section === 'grain' ? (alert as GrainAlert) : null;

            return (
              <article key={alert.id} className="sgg-card p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="px-2.5 py-1 rounded-lg text-xs font-bold"
                      style={{ color, backgroundColor: bg }}
                    >
                      {isConfirmed
                        ? t.statusLabels.CONFIRMED_ALERT
                        : t.statusLabels.EARLY_WARNING}
                    </span>
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      {causeText}
                    </span>
                    {isUnread && (
                      <span className="text-xs font-bold text-[var(--brand-teal)]">
                        · {t.alerts.unreadLabel}
                      </span>
                    )}
                  </div>
                  <time className="text-xs font-mono-num text-[var(--text-muted)]">
                    {new Date(alert.t).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs font-mono-num text-[var(--text-secondary)]">
                  <span>
                    {t.metrics.metric_gas_index}:{' '}
                    <strong>{alert.gasIdx.toFixed(2)}x</strong>
                  </span>
                  {grainAlert && typeof grainAlert.snd === 'number' && (
                    <span>
                      {t.metrics.metric_sound}:{' '}
                      <strong>{grainAlert.snd.toFixed(1)} dBFS</strong>
                    </span>
                  )}
                  <span>
                    {t.metrics.metric_temp}:{' '}
                    <strong>{alert.temp.toFixed(1)}°C</strong>
                  </span>
                  <span>
                    {t.metrics.metric_hum}: <strong>{alert.hum}%</strong>
                  </span>
                </div>

                <p className="mt-3 pt-3 border-t border-[var(--border-hairline)] text-xs sm:text-sm text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">
                    {t.alerts.recommendedAction}:
                  </strong>{' '}
                  {actionText}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { LineChart, type ChartDataPoint } from '../components/LineChart';
import { SECTION_CONFIG } from '../config';
import type { UseSectionResult } from '../hooks/useSection';
import type { LocaleBundle } from '../i18n';
import type { SectionId, SectionReading } from '../types';
import { exportAlertsCsv, exportReadingsCsv } from '../utils/csv';

interface HistoryPageProps {
  sectionData: UseSectionResult<SectionId>;
  t: LocaleBundle;
}

type RangePreset = '1d' | '7d' | '30d' | 'custom';

function toDateInputValue(ms: number): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function HistoryPage({ sectionData, t }: HistoryPageProps) {
  const { section, alerts, fetchHistoryRange } = sectionData;
  const cfg = SECTION_CONFIG[section];

  const [preset, setPreset] = useState<RangePreset>('1d');
  const [fromDate, setFromDate] = useState<string>(() =>
    toDateInputValue(Date.now() - 24 * 3600_000)
  );
  const [toDate, setToDate] = useState<string>(() => toDateInputValue(Date.now()));
  const [readings, setReadings] = useState<SectionReading<SectionId>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visibleKeys, setVisibleKeys] = useState<string[]>(() =>
    cfg.series.filter((s) => s.defaultVisible).map((s) => s.key)
  );

  useEffect(() => {
    setVisibleKeys(
      SECTION_CONFIG[section].series
        .filter((s) => s.defaultVisible)
        .map((s) => s.key)
    );
  }, [section]);

  const loadRange = async (startMs: number, endMs: number) => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchHistoryRange(startMs, endMs);
      setReadings(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (preset === 'custom') return;
    const now = Date.now();
    const days = preset === '1d' ? 1 : preset === '7d' ? 7 : 30;
    loadRange(now - days * 24 * 3600_000, now);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, section]);

  const applyCustomRange = () => {
    const startMs = new Date(`${fromDate}T00:00:00`).getTime();
    const endMs = new Date(`${toDate}T23:59:59`).getTime();
    if (Number.isFinite(startMs) && Number.isFinite(endMs) && startMs <= endMs) {
      loadRange(startMs, endMs);
    }
  };

  const toggleSeries = (key: string) => {
    setVisibleKeys((prev) =>
      prev.includes(key)
        ? prev.length > 1
          ? prev.filter((k) => k !== key)
          : prev
        : [...prev, key]
    );
  };

  const stats = useMemo(() => {
    if (readings.length === 0) {
      return {
        maxGas: null as number | null,
        avgTemp: null as number | null,
        avgHum: null as number | null,
        warnMin: 0,
        alertMin: 0,
      };
    }

    let maxGas = -Infinity;
    let sumTemp = 0;
    let sumHum = 0;
    let warnMin = 0;
    let alertMin = 0;

    for (let i = 0; i < readings.length; i++) {
      const r = readings[i];
      if (r.gasIdx > maxGas) maxGas = r.gasIdx;
      sumTemp += r.temp;
      sumHum += r.hum;
      const dtMin =
        i > 0
          ? Math.min(120, Math.max(1, (r.t - readings[i - 1].t) / 60_000))
          : 5;
      if (r.lvl === 1) warnMin += dtMin;
      if (r.lvl === 2) alertMin += dtMin;
    }

    return {
      maxGas,
      avgTemp: sumTemp / readings.length,
      avgHum: sumHum / readings.length,
      warnMin: Math.round(warnMin),
      alertMin: Math.round(alertMin),
    };
  }, [readings]);

  const chartData = useMemo<ChartDataPoint[]>(
    () => readings.map((r) => ({ ...r })),
    [readings]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            {t.history.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {t.history.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={readings.length === 0}
            onClick={() => exportReadingsCsv(section, readings)}
            className="sgg-btn text-white"
            style={{ backgroundColor: cfg.accentColor }}
          >
            {t.history.downloadCsv}
          </button>
          <button
            type="button"
            disabled={alerts.length === 0}
            onClick={() => exportAlertsCsv(section, alerts)}
            className="sgg-btn bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--text-muted)]"
          >
            {t.history.downloadAlertsCsv}
          </button>
        </div>
      </div>

      {/* Range controls */}
      <div className="sgg-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
          {(
            [
              { id: '1d', label: t.history.rangeDay },
              { id: '7d', label: t.history.range7d },
              { id: '30d', label: t.history.range30d },
              { id: 'custom', label: t.history.rangeCustom },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPreset(item.id)}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                preset === item.id
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {preset === 'custom' && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span>{t.history.fromDate}</span>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="min-h-[38px] px-2.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] font-mono-num"
              />
            </label>
            <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span>{t.history.toDate}</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="min-h-[38px] px-2.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] font-mono-num"
              />
            </label>
            <button
              type="button"
              onClick={applyCustomRange}
              className="sgg-btn bg-[var(--brand-teal)] text-white"
            >
              {t.history.applyRange}
            </button>
          </div>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          {
            label: t.history.highestGas,
            val: stats.maxGas !== null ? `${stats.maxGas.toFixed(2)}x` : '—',
          },
          {
            label: t.history.avgTemp,
            val: stats.avgTemp !== null ? `${stats.avgTemp.toFixed(1)}°C` : '—',
          },
          {
            label: t.history.avgHum,
            val: stats.avgHum !== null ? `${stats.avgHum.toFixed(0)}%` : '—',
          },
          {
            label: t.history.timeInWarning,
            val: `${stats.warnMin} ${t.history.minutesUnit}`,
          },
          {
            label: t.history.timeInAlert,
            val: `${stats.alertMin} ${t.history.minutesUnit}`,
          },
        ].map((card) => (
          <div key={card.label} className="sgg-card p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {card.label}
            </div>
            <div className="mt-1.5 text-lg sm:text-xl font-bold font-mono-num text-[var(--text-primary)]">
              {card.val}
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <section className="sgg-card p-5">
        {loading ? (
          <div className="h-56 flex items-center justify-center text-sm text-[var(--text-muted)]">
            {t.history.loadingHistory}
          </div>
        ) : error ? (
          <div className="h-44 flex items-center justify-center text-sm text-[var(--status-danger)]">
            {error}
          </div>
        ) : (
          <LineChart
            data={chartData}
            series={cfg.series}
            visibleKeys={visibleKeys}
            onToggleKey={toggleSeries}
            getSeriesLabel={(k) =>
              t.metrics[k as keyof typeof t.metrics] ?? k
            }
            emptyText={t.history.emptyChart}
            height={260}
          />
        )}
      </section>
    </div>
  );
}

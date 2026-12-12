import React, { useEffect, useMemo, useState } from 'react';
import { LineChart, type ChartDataPoint, type ForecastSegment } from '../components/LineChart';
import { SECTION_CONFIG, THRESHOLDS } from '../config';
import type { UseSectionResult } from '../hooks/useSection';
import type { LocaleBundle } from '../i18n';
import type { GrainLatest, SectionId } from '../types';

interface InsightsPageProps {
  sectionData: UseSectionResult<SectionId>;
  t: LocaleBundle;
}

interface LinearFit {
  slopePerMin: number;
  etaMinutes: number | null;
  status: 'already_high' | 'approaching' | 'stable';
  forecastPoints: Array<{ t: number; value: number }>;
}

function fitGasTrend(points: Array<{ t: number; gasIdx: number }>): LinearFit | null {
  const slice = points.slice(-60);
  if (slice.length < 3) return null;

  const t0 = slice[0].t;
  const xs = slice.map((p) => (p.t - t0) / 60_000); // minutes from start
  const ys = slice.map((p) => p.gasIdx);
  const n = xs.length;

  let sumX = 0;
  let sumY = 0;
  let sumXX = 0;
  let sumXY = 0;
  for (let i = 0; i < n; i++) {
    sumX += xs[i];
    sumY += ys[i];
    sumXX += xs[i] * xs[i];
    sumXY += xs[i] * ys[i];
  }

  const denom = n * sumXX - sumX * sumX;
  const slopePerMin = Math.abs(denom) < 1e-9 ? 0 : (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slopePerMin * sumX) / n;

  const lastX = xs[n - 1];
  const lastT = slice[n - 1].t;
  const currentFitted = intercept + slopePerMin * lastX;
  const currentActual = ys[n - 1];

  const horizonMin = 60;
  const forecastPoints: Array<{ t: number; value: number }> = [
    { t: lastT, value: currentActual },
    {
      t: lastT + (horizonMin / 2) * 60_000,
      value: Math.max(0.85, currentFitted + slopePerMin * (horizonMin / 2)),
    },
    {
      t: lastT + horizonMin * 60_000,
      value: Math.max(0.85, currentFitted + slopePerMin * horizonMin),
    },
  ];

  if (currentActual >= THRESHOLDS.gasEarlyWarningIdx) {
    return {
      slopePerMin,
      etaMinutes: 0,
      status: 'already_high',
      forecastPoints,
    };
  }

  if (slopePerMin > 0.0004) {
    const eta = (THRESHOLDS.gasEarlyWarningIdx - currentActual) / slopePerMin;
    if (eta > 0 && eta <= 72 * 60) {
      return {
        slopePerMin,
        etaMinutes: Math.round(eta),
        status: 'approaching',
        forecastPoints,
      };
    }
  }

  return {
    slopePerMin,
    etaMinutes: null,
    status: 'stable',
    forecastPoints,
  };
}

export function InsightsPage({ sectionData, t }: InsightsPageProps) {
  const { section, recentReadings, latest } = sectionData;
  const cfg = SECTION_CONFIG[section];
  const secCopy = t.sections[section];

  const [aiAvailable, setAiAvailable] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiText, setAiText] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Check if server-side /api/advice is configured; hide button if unavailable
  useEffect(() => {
    let active = true;
    fetch('/api/advice', { method: 'GET' })
      .then(async (res) => {
        if (!res.ok) return { configured: false };
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) return { configured: false };
        return res.json();
      })
      .then((data) => {
        if (active && data && data.configured === true) {
          setAiAvailable(true);
        } else if (active) {
          setAiAvailable(false);
        }
      })
      .catch(() => {
        if (active) setAiAvailable(false);
      });
    return () => {
      active = false;
    };
  }, [section]);

  // Clear stale AI note when switching sections
  useEffect(() => {
    setAiText(null);
    setAiError(null);
  }, [section]);

  const gasPoints = useMemo(() => {
    const pts = recentReadings.map((r) => ({ t: r.t, gasIdx: r.gasIdx }));
    if (latest && (pts.length === 0 || latest.t > pts[pts.length - 1].t)) {
      pts.push({ t: latest.t, gasIdx: latest.gasIdx });
    }
    return pts.slice(-60);
  }, [recentReadings, latest]);

  const fit = useMemo(() => fitGasTrend(gasPoints), [gasPoints]);

  const chartData = useMemo<ChartDataPoint[]>(
    () => gasPoints.map((p) => ({ t: p.t, gasIdx: p.gasIdx })),
    [gasPoints]
  );

  const forecastSegment = useMemo<ForecastSegment | null>(() => {
    if (!fit) return null;
    return {
      seriesKey: 'gasIdx',
      points: fit.forecastPoints,
      color: cfg.accentColor,
    };
  }, [fit, cfg.accentColor]);

  const gasOnlySeries = useMemo(
    () => cfg.series.filter((s) => s.key === 'gasIdx'),
    [cfg.series]
  );

  const etaDisplay = useMemo(() => {
    if (!fit) return '—';
    if (fit.status === 'already_high') return t.insights.etaAlreadyHigh;
    if (fit.status === 'stable' || fit.etaMinutes === null) {
      return t.insights.etaStable;
    }
    if (fit.etaMinutes >= 120) {
      return `~${(fit.etaMinutes / 60).toFixed(1)} ${t.insights.etaHours}`;
    }
    return `~${fit.etaMinutes} ${t.insights.etaMinutes}`;
  }, [fit, t]);

  const requestAdvice = async () => {
    if (!latest || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const payload =
        section === 'onion_potato'
          ? {
              section,
              metrics: {
                temp: latest.temp,
                hum: latest.hum,
                fill: latest.fill,
                gasIdx: latest.gasIdx,
                lvl: latest.lvl,
                fan: latest.fan,
              },
            }
          : {
              section,
              metrics: {
                temp: latest.temp,
                hum: latest.hum,
                fill: latest.fill,
                gasIdx: latest.gasIdx,
                snd: (latest as GrainLatest).snd,
                sndBase: (latest as GrainLatest).sndBase,
                sndHits: (latest as GrainLatest).sndHits,
                lvl: latest.lvl,
                fan: latest.fan,
              },
            };

      const res = await fetch('/api/advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(t.insights.aiError);
      const data = await res.json();
      setAiText(data.advice || t.insights.aiError);
    } catch {
      setAiError(t.insights.aiError);
    } finally {
      setAiLoading(false);
    }
  };

  const ruleAction =
    !latest || latest.lvl === 0
      ? secCopy.insights.normalAction
      : latest.lvl === 1
        ? secCopy.insights.warningAction
        : secCopy.insights.confirmedAction;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
          {t.insights.title}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {t.insights.subtitle}
        </p>
      </div>

      {/* Linear trend forecast card */}
      <section className="sgg-card p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              {t.insights.forecastTitle}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {t.insights.forecastDisclaimer}
            </p>
          </div>
          {fit && (
            <span className="text-xs font-mono-num text-[var(--text-secondary)]">
              {t.insights.slopeLabel}: {fit.slopePerMin >= 0 ? '+' : ''}
              {(fit.slopePerMin * 60).toFixed(3)} / hr
            </span>
          )}
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.insights.etaLabel}
          </div>
          <div className="mt-1 text-lg font-bold font-mono-num text-[var(--text-primary)]">
            {etaDisplay}
          </div>
        </div>

        <LineChart
          data={chartData}
          series={gasOnlySeries}
          visibleKeys={['gasIdx']}
          getSeriesLabel={(k) =>
            t.metrics[k as keyof typeof t.metrics] ?? k
          }
          forecast={forecastSegment}
          emptyText={t.history.emptyChart}
          height={230}
        />

        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-2">
            <span
              className="w-4 h-0.5 inline-block"
              style={{ backgroundColor: cfg.accentColor }}
            />
            {t.insights.actualSeries}
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="w-4 h-0.5 inline-block border-t-2 border-dashed"
              style={{ borderColor: cfg.accentColor }}
            />
            {t.insights.forecastSeries}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-0.5 inline-block border-t-2 border-dashed border-[#E8A200]" />
            {t.insights.thresholdSeries}
          </span>
        </div>
      </section>

      {/* Rule-based guidance */}
      <section className="sgg-card p-5 space-y-3">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          {secCopy.insights.ruleActionsTitle}
        </h2>
        <p className="text-sm text-[var(--text-primary)] leading-relaxed">
          {ruleAction}
        </p>
        {latest && latest.hum >= THRESHOLDS.humInfoPct && (
          <p className="text-xs sm:text-sm text-[var(--status-cal)] font-medium">
            · {secCopy.insights.humNote}
          </p>
        )}
        {latest && latest.temp >= THRESHOLDS.tempInfoC && (
          <p className="text-xs sm:text-sm text-[var(--status-cal)] font-medium">
            · {secCopy.insights.tempNote}
          </p>
        )}
      </section>

      {/* Optional server-side AI advisory (only shown when /api/advice is configured) */}
      {aiAvailable && (
        <section className="sgg-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                {t.insights.aiAdvisorTitle}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {t.insights.aiAdvisorDesc}
              </p>
            </div>
            <button
              type="button"
              disabled={!latest || aiLoading}
              onClick={requestAdvice}
              className="sgg-btn bg-[var(--brand-teal)] text-white"
            >
              {aiLoading ? t.insights.aiAdvisorLoading : t.insights.aiAdvisorBtn}
            </button>
          </div>

          {aiError && (
            <p className="text-xs text-[var(--status-danger)]">{aiError}</p>
          )}
          {aiText && (
            <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-2">
              <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                {aiText}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {t.insights.aiDisclaimer}
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { EarNose } from '../components/EarNose';
import { GasTrend } from '../components/GasTrend';
import { Hero } from '../components/Hero';
import { FanIcon } from '../components/Icons';
import { LineChart, type ChartDataPoint } from '../components/LineChart';
import { Tile } from '../components/Tile';
import { SECTION_CONFIG, THRESHOLDS } from '../config';
import type { GrainScenario, OnionScenario } from '../demo/simulator';
import { sendTestReading } from '../fb';
import type { UseSectionResult } from '../hooks/useSection';
import type { LocaleBundle } from '../i18n';
import type {
  GrainLatest,
  OnionPotatoLatest,
  OnionPotatoReading,
  SectionId,
} from '../types';

interface LivePageProps {
  sectionData: UseSectionResult<SectionId>;
  t: LocaleBundle;
}

export function LivePage({ sectionData, t }: LivePageProps) {
  const {
    section,
    isDemo,
    isCloudMode,
    loading,
    error,
    latest,
    recentReadings,
    status,
    isOffline,
    scenario,
    setScenario,
    retry,
  } = sectionData;
  const [initSending, setInitSending] = useState(false);

  const cfg = SECTION_CONFIG[section];
  const secCopy = t.sections[section];

  const [visibleKeys, setVisibleKeys] = useState<string[]>(() =>
    cfg.series.filter((s) => s.defaultVisible).map((s) => s.key)
  );
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(
    () =>
      typeof window !== 'undefined' && 'Notification' in window
        ? Notification.permission
        : 'unsupported'
  );

  // Sync default visible keys when section switches
  React.useEffect(() => {
    setVisibleKeys(
      SECTION_CONFIG[section].series
        .filter((s) => s.defaultVisible)
        .map((s) => s.key)
    );
  }, [section]);

  const toggleSeries = (key: string) => {
    setVisibleKeys((prev) =>
      prev.includes(key)
        ? prev.length > 1
          ? prev.filter((k) => k !== key)
          : prev
        : [...prev, key]
    );
  };

  const requestNotifPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const res = await Notification.requestPermission();
      setNotifPermission(res);
    } catch {
      // Ignore browser blocks
    }
  };

  const chartData = useMemo<ChartDataPoint[]>(() => {
    const pts: ChartDataPoint[] = recentReadings.map((r) => ({ ...r }));
    if (latest && (pts.length === 0 || latest.t > pts[pts.length - 1].t)) {
      if (section === 'onion_potato') {
        const l = latest as OnionPotatoLatest;
        pts.push({
          t: l.t,
          temp: l.temp,
          hum: l.hum,
          fill: l.fill,
          gasIdx: l.gasIdx,
        });
      } else {
        const l = latest as GrainLatest;
        pts.push({
          t: l.t,
          temp: l.temp,
          hum: l.hum,
          fill: l.fill,
          gasIdx: l.gasIdx,
          snd: l.snd,
        });
      }
    }
    return pts;
  }, [recentReadings, latest, section]);

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="sgg-skeleton h-28 w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="sgg-skeleton h-36 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="sgg-card p-6 text-center space-y-3">
        <h2 className="text-base font-bold text-[var(--status-danger)]">
          {t.common.errorTitle}
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">{error}</p>
        <button
          type="button"
          onClick={retry}
          className="sgg-btn bg-[var(--brand-teal)] text-white"
        >
          {t.common.retry}
        </button>
      </div>
    );
  }

  if (!latest) {
    return (
      <div className="space-y-5">
        <Hero
          section={section}
          status="OFFLINE"
          warmSeconds={0}
          updatedAt={null}
          t={t}
        />
        <div className="sgg-card p-6 text-center space-y-3">
          <p className="text-sm text-[var(--text-secondary)]">
            {t.live.noDataYet}
          </p>
          {isCloudMode && (
            <button
              type="button"
              disabled={initSending}
              onClick={async () => {
                setInitSending(true);
                try {
                  await sendTestReading(section);
                } finally {
                  setInitSending(false);
                }
              }}
              className="sgg-btn text-white"
              style={{ backgroundColor: cfg.accentColor }}
            >
              {initSending ? t.device.sendingTest : t.device.sendTestBtn}
            </button>
          )}
        </div>
      </div>
    );
  }

  const tempHigh = latest.temp >= THRESHOLDS.tempInfoC;
  const humHigh = latest.hum >= THRESHOLDS.humInfoPct;
  const gasWarn = latest.gasIdx >= THRESHOLDS.gasEarlyWarningIdx;
  const gasTone = latest.gasHi === 1 ? 'danger' : gasWarn ? 'warn' : 'normal';
  const fanOn = latest.fan === 1;
  const buzzerActive = latest.lvl === 2;

  const grainLatest = section === 'grain' ? (latest as GrainLatest) : null;
  const deltaDb = grainLatest
    ? Math.max(0, grainLatest.snd - grainLatest.sndBase)
    : 0;

  const scenarioOptions: Array<{ id: string; label: string }> =
    section === 'onion_potato'
      ? [
          { id: 'normal', label: secCopy.scenarios.normal },
          { id: 'humidity', label: secCopy.scenarios.humidity },
          { id: 'gas', label: secCopy.scenarios.gas },
          { id: 'confirmed', label: secCopy.scenarios.confirmed },
        ]
      : [
          { id: 'normal', label: secCopy.scenarios.normal },
          { id: 'humidity', label: secCopy.scenarios.humidity },
          { id: 'gas', label: secCopy.scenarios.gas },
          { id: 'sound', label: secCopy.scenarios.sound },
          { id: 'confirmed', label: secCopy.scenarios.confirmed },
        ];

  return (
    <div className="space-y-5">
      {/* 1. Status Hero */}
      <Hero
        section={section}
        status={status}
        warmSeconds={latest.warm}
        updatedAt={latest.t}
        t={t}
      />

      {isOffline && (
        <div
          className="sgg-card px-4 py-3 text-xs sm:text-sm font-medium text-[var(--text-secondary)] bg-[var(--status-offline-bg)]"
          role="alert"
        >
          {t.live.offlineNotice}
        </div>
      )}

      {/* Demo Simulator Panel (hidden in LIVE mode) */}
      {isDemo && (
        <section className="sgg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                {secCopy.scenariosTitle}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {t.live.demoBanner}
              </p>
            </div>
            {notifPermission === 'default' && (
              <button
                type="button"
                onClick={requestNotifPermission}
                className="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {t.live.enableNotifications}
              </button>
            )}
            {notifPermission === 'granted' && (
              <span className="text-xs font-medium text-[var(--status-safe)]">
                {t.live.notificationsEnabled}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {scenarioOptions.map((opt) => {
              const active = scenario === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setScenario(
                      opt.id as OnionScenario & GrainScenario
                    )
                  }
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'text-white border-transparent'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--text-muted)]'
                  }`}
                  style={
                    active ? { backgroundColor: cfg.accentColor } : undefined
                  }
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. Sensor Tiles */}
      <section aria-label="Sensor readings">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Tile
            label={t.metrics.metric_temp}
            value={latest.temp}
            decimals={1}
            unit="°C"
            statusText={tempHigh ? t.live.infoFlagTemp : t.live.normalFlag}
            tone={tempHigh ? 'info' : 'normal'}
            barPercent={((latest.temp - 10) / 35) * 100}
            tooltip={t.metrics.tempTooltip}
            dimmed={isOffline}
          />

          <Tile
            label={t.metrics.metric_hum}
            value={latest.hum}
            decimals={0}
            unit="%RH"
            statusText={humHigh ? t.live.infoFlagHum : t.live.normalFlag}
            tone={humHigh ? 'info' : 'normal'}
            barPercent={latest.hum}
            tooltip={t.metrics.humTooltip}
            dimmed={isOffline}
          />

          <Tile
            label={t.metrics.metric_fill}
            value={latest.fill}
            decimals={0}
            unit="%"
            subline={`${t.metrics.distanceUnder}: ${latest.dist.toFixed(1)} cm`}
            statusText={
              latest.fill >= THRESHOLDS.fillFullPct
                ? 'Near full'
                : latest.fill <= THRESHOLDS.fillLowPct
                  ? 'Low stock'
                  : t.live.normalFlag
            }
            tone="active"
            barPercent={latest.fill}
            tooltip={t.metrics.fillTooltip}
            dimmed={isOffline}
          />

          <Tile
            label={t.metrics.metric_gas_index}
            value={latest.gasIdx}
            decimals={2}
            unit="x"
            subline={`${t.metrics.rawAdc}: ${latest.gasRaw}`}
            statusText={
              latest.gasHi === 1 || gasWarn
                ? t.live.highFlag
                : t.live.normalFlag
            }
            tone={gasTone}
            barPercent={((latest.gasIdx - 0.8) / 1.2) * 100}
            tooltip={t.metrics.gasTooltip}
            dimmed={isOffline}
          />

          {/* Grain ONLY: Sound Level tile */}
          {grainLatest && (
            <Tile
              label={t.metrics.metric_sound}
              value={grainLatest.snd}
              decimals={1}
              unit="dBFS"
              subline={`+${deltaDb.toFixed(1)} dB ${t.live.aboveQuiet} · ${t.live.soundEvents}: ${grainLatest.sndHits}/3`}
              statusText={
                grainLatest.sndHi === 1 ? t.live.highFlag : t.live.normalFlag
              }
              tone={
                grainLatest.sndHi === 1
                  ? 'danger'
                  : deltaDb >= THRESHOLDS.soundDeltaDb
                    ? 'warn'
                    : 'normal'
              }
              barPercent={((grainLatest.snd + 70) / 50) * 100}
              tooltip={t.metrics.soundTooltip}
              dimmed={isOffline}
            />
          )}

          <Tile
            label={t.metrics.metric_fan}
            textValue={fanOn ? t.live.fanOn : t.live.fanOff}
            icon={<FanIcon active={fanOn && !isOffline} className="w-4 h-4" />}
            statusText={fanOn ? t.live.fanOn : t.live.fanOff}
            tone={fanOn ? 'active' : 'normal'}
            barPercent={fanOn ? 100 : 12}
            tooltip={t.metrics.fanTooltip}
            dimmed={isOffline}
          />
        </div>
      </section>

      {/* 3. Signature Section Visual: Grain Ear+Nose OR Onion/Potato Gas Trend */}
      {grainLatest ? (
        <EarNose latest={grainLatest} dimmed={isOffline} t={t} />
      ) : (
        <GasTrend
          readings={recentReadings as OnionPotatoReading[]}
          latest={latest as OnionPotatoLatest}
          dimmed={isOffline}
          t={t}
        />
      )}

      {/* 4. Live Multi-Series Line Chart */}
      <section className="sgg-card p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              {t.live.liveChartTitle}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {t.live.liveChartSub}
            </p>
          </div>
        </div>
        <LineChart
          data={chartData}
          series={cfg.series}
          visibleKeys={visibleKeys}
          onToggleKey={toggleSeries}
          getSeriesLabel={(k) =>
            t.metrics[k as keyof typeof t.metrics] ?? k
          }
          emptyText={t.history.emptyChart}
          height={230}
        />
      </section>

      {/* 5. Device Status Row */}
      <section className="sgg-card px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
        <div className="flex items-center gap-2.5">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              backgroundColor: isOffline
                ? 'var(--status-offline)'
                : 'var(--status-safe)',
            }}
          />
          <span className="font-semibold text-[var(--text-primary)]">
            {isOffline ? t.live.offline : t.live.online}
          </span>
          <span aria-hidden="true" className="text-[var(--text-muted)]">
            ·
          </span>
          <span className="font-mono-num text-[var(--text-secondary)]">
            {t.live.lastSeen}:{' '}
            {new Date(latest.t).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono-num">
          <span className="text-[var(--text-secondary)]">
            {t.live.fanLabel}:{' '}
            <strong
              style={{
                color: fanOn ? 'var(--brand-teal)' : 'var(--text-primary)',
              }}
            >
              {fanOn ? t.live.fanOn : t.live.fanOff}
            </strong>
          </span>
          <span className="text-[var(--text-secondary)]">
            {t.live.buzzerLabel}:{' '}
            <strong
              style={{
                color: buzzerActive
                  ? 'var(--status-danger)'
                  : 'var(--text-primary)',
              }}
            >
              {buzzerActive ? t.live.buzzerActive : t.live.buzzerQuiet}
            </strong>
          </span>
        </div>
      </section>
    </div>
  );
}

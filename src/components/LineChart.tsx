import React, { useMemo, useRef, useState } from 'react';
import type { MetricSeriesConfig } from '../config';

export interface ChartDataPoint {
  t: number;
  [key: string]: number | undefined;
}

export interface ForecastSegment {
  seriesKey: string;
  points: Array<{ t: number; value: number }>;
  color: string;
}

interface LineChartProps {
  data: ChartDataPoint[];
  series: readonly MetricSeriesConfig[];
  visibleKeys: string[];
  onToggleKey?: (key: string) => void;
  getSeriesLabel: (labelKey: string) => string;
  forecast?: ForecastSegment | null;
  emptyText: string;
  height?: number;
}

export function LineChart({
  data,
  series,
  visibleKeys,
  onToggleKey,
  getSeriesLabel,
  forecast = null,
  emptyText,
  height = 240,
}: LineChartProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const activeSeries = useMemo(
    () => series.filter((s) => visibleKeys.includes(s.key)),
    [series, visibleKeys]
  );

  const width = 680;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  // Normalize each visible series into [0..1] per-series min/max when multiple series have different scales
  const singleMode = activeSeries.length === 1;

  const { minT, spanT } = useMemo(() => {
    const allTs = [
      ...data.map((d) => d.t),
      ...(forecast ? forecast.points.map((p) => p.t) : []),
    ];
    if (allTs.length === 0) {
      const now = Date.now();
      return { minT: now - 3600_000, spanT: 3600_000 };
    }
    const min = Math.min(...allTs);
    const max = Math.max(...allTs);
    return { minT: min, spanT: Math.max(1, max - min) };
  }, [data, forecast]);

  const seriesBounds = useMemo(() => {
    const map: Record<string, { min: number; max: number }> = {};
    for (const s of activeSeries) {
      const vals: number[] = [];
      for (const d of data) {
        const v = d[s.key];
        if (typeof v === 'number' && Number.isFinite(v)) vals.push(v);
      }
      if (forecast && forecast.seriesKey === s.key) {
        for (const p of forecast.points) vals.push(p.value);
      }
      if (s.threshold !== undefined && singleMode) {
        vals.push(s.threshold);
      }
      if (vals.length === 0) {
        map[s.key] = { min: 0, max: 1 };
      } else {
        let min = Math.min(...vals);
        let max = Math.max(...vals);
        if (Math.abs(max - min) < 0.05) {
          min -= 0.2;
          max += 0.2;
        } else {
          const pad = (max - min) * 0.12;
          min -= pad;
          max += pad;
        }
        map[s.key] = { min, max };
      }
    }
    return map;
  }, [activeSeries, data, forecast, singleMode]);

  const toX = (t: number) => padL + ((t - minT) / spanT) * plotW;
  const toY = (key: string, val: number) => {
    const b = seriesBounds[key] ?? { min: 0, max: 1 };
    const ratio = (val - b.min) / Math.max(0.0001, b.max - b.min);
    return padT + (1 - Math.max(0, Math.min(1, ratio))) * plotH;
  };

  const handlePointer = (clientX: number) => {
    if (!svgRef.current || data.length === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((clientX - rect.left) / Math.max(1, rect.width)) * width;
    const ratio = Math.max(0, Math.min(1, (relX - padL) / plotW));
    const targetT = minT + ratio * spanT;

    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < data.length; i++) {
      const d = Math.abs(data[i].t - targetT);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    setHoverIdx(bestIdx);
  };

  const hoveredPoint = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div>
      {onToggleKey && (
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {series.map((s) => {
            const active = visibleKeys.includes(s.key);
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => onToggleKey(s.key)}
                className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--text-muted)]'
                    : 'bg-transparent text-[var(--text-muted)] border-[var(--border-hairline)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: active ? s.color : 'var(--border-hairline)',
                  }}
                />
                <span>{getSeriesLabel(s.labelKey)}</span>
              </button>
            );
          })}
        </div>
      )}

      {data.length === 0 ? (
        <div className="h-48 flex items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-sm text-[var(--text-muted)] px-4 text-center">
          {emptyText}
        </div>
      ) : (
        <div className="relative">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto touch-none select-none cursor-crosshair"
            onMouseMove={(e) => handlePointer(e.clientX)}
            onMouseLeave={() => setHoverIdx(null)}
            onTouchStart={(e) => {
              if (e.touches[0]) handlePointer(e.touches[0].clientX);
            }}
            onTouchMove={(e) => {
              if (e.touches[0]) handlePointer(e.touches[0].clientX);
            }}
          >
            {/* Gridlines */}
            {[0, 0.25, 0.5, 0.75, 1].map((step) => {
              const y = padT + step * plotH;
              const singleBounds = singleMode
                ? seriesBounds[activeSeries[0].key]
                : null;
              const labelVal = singleBounds
                ? singleBounds.max - step * (singleBounds.max - singleBounds.min)
                : null;
              return (
                <g key={step}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={width - padR}
                    y2={y}
                    stroke="var(--border-hairline)"
                    strokeWidth="1"
                  />
                  {labelVal !== null && (
                    <text
                      x={padL - 6}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10"
                      fill="var(--text-muted)"
                      className="font-mono-num"
                    >
                      {labelVal.toFixed(
                        Math.abs(labelVal) < 5 ? 2 : 0
                      )}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Threshold reference lines */}
            {activeSeries.map((s) => {
              if (s.threshold === undefined) return null;
              const b = seriesBounds[s.key];
              if (!b || s.threshold < b.min || s.threshold > b.max) return null;
              const y = toY(s.key, s.threshold);
              return (
                <g key={`th-${s.key}`}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={width - padR}
                    y2={y}
                    stroke={s.color}
                    strokeOpacity="0.65"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                  {s.thresholdLabel && (
                    <text
                      x={width - padR}
                      y={y - 4}
                      textAnchor="end"
                      fontSize="10"
                      fontWeight="600"
                      fill={s.color}
                      className="font-mono-num"
                    >
                      {s.thresholdLabel}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Series lines */}
            {activeSeries.map((s) => {
              const pts = data
                .filter((d) => typeof d[s.key] === 'number')
                .map((d) => `${toX(d.t).toFixed(1)},${toY(s.key, d[s.key] as number).toFixed(1)}`)
                .join(' ');
              if (!pts) return null;
              return (
                <polyline
                  key={s.key}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={pts}
                />
              );
            })}

            {/* Optional dashed forecast segment */}
            {forecast &&
              forecast.points.length > 1 &&
              visibleKeys.includes(forecast.seriesKey) && (
                <polyline
                  fill="none"
                  stroke={forecast.color}
                  strokeWidth="2"
                  strokeDasharray="6 5"
                  points={forecast.points
                    .map(
                      (p) =>
                        `${toX(p.t).toFixed(1)},${toY(forecast.seriesKey, p.value).toFixed(1)}`
                    )
                    .join(' ')}
                />
              )}

            {/* Hover crosshair */}
            {hoveredPoint && (
              <g>
                <line
                  x1={toX(hoveredPoint.t)}
                  y1={padT}
                  x2={toX(hoveredPoint.t)}
                  y2={height - padB}
                  stroke="var(--text-muted)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                {activeSeries.map((s) => {
                  const v = hoveredPoint[s.key];
                  if (typeof v !== 'number') return null;
                  return (
                    <circle
                      key={`dot-${s.key}`}
                      cx={toX(hoveredPoint.t)}
                      cy={toY(s.key, v)}
                      r="4"
                      fill={s.color}
                      stroke="var(--bg-surface)"
                      strokeWidth="1.5"
                    />
                  );
                })}
              </g>
            )}

            {/* X-axis start/mid/end time labels */}
            {[0, 0.5, 1].map((frac) => {
              const ts = minT + frac * spanT;
              const x = padL + frac * plotW;
              const anchor =
                frac === 0 ? 'start' : frac === 1 ? 'end' : 'middle';
              const spanHours = spanT / 3600_000;
              const label =
                spanHours > 30
                  ? new Date(ts).toLocaleDateString([], {
                      month: 'short',
                      day: 'numeric',
                    })
                  : new Date(ts).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    });
              return (
                <text
                  key={frac}
                  x={x}
                  y={height - 6}
                  textAnchor={anchor}
                  fontSize="10"
                  fill="var(--text-muted)"
                  className="font-mono-num"
                >
                  {label}
                </text>
              );
            })}
          </svg>

          {hoveredPoint && (
            <div className="mt-2 p-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono-num text-[var(--text-secondary)]">
                {new Date(hoveredPoint.t).toLocaleString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
              <div className="flex flex-wrap items-center gap-3">
                {activeSeries.map((s) => {
                  const v = hoveredPoint[s.key];
                  if (typeof v !== 'number') return null;
                  return (
                    <span
                      key={s.key}
                      className="font-mono-num font-semibold"
                      style={{ color: s.color }}
                    >
                      {getSeriesLabel(s.labelKey)}:{' '}
                      {s.key === 'gasIdx' ? v.toFixed(2) : v.toFixed(1)} {s.unit}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

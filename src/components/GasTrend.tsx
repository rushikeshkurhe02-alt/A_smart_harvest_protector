import React from 'react';
import { THRESHOLDS } from '../config';
import type { LocaleBundle } from '../i18n';
import type { OnionPotatoLatest, OnionPotatoReading } from '../types';

interface GasTrendProps {
  readings: OnionPotatoReading[];
  latest: OnionPotatoLatest | null;
  dimmed?: boolean;
  t: LocaleBundle;
}

export function GasTrend({ readings, latest, dimmed = false, t }: GasTrendProps) {
  const points = [...readings];
  if (
    latest &&
    (points.length === 0 || latest.t > points[points.length - 1].t)
  ) {
    points.push({
      t: latest.t,
      temp: latest.temp,
      hum: latest.hum,
      dist: latest.dist,
      fill: latest.fill,
      gasRaw: latest.gasRaw,
      gasIdx: latest.gasIdx,
      lvl: latest.lvl,
    });
  }

  const width = 520;
  const height = 160;
  const padL = 40;
  const padR = 14;
  const padT = 16;
  const padB = 24;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const vals = points.map((p) => p.gasIdx);
  const minY = Math.min(0.9, ...vals);
  const maxY = Math.max(1.45, ...vals);

  const minT = points.length > 0 ? points[0].t : Date.now() - 2 * 3600_000;
  const maxT =
    points.length > 1 ? points[points.length - 1].t : minT + 2 * 3600_000;
  const spanT = Math.max(1, maxT - minT);

  const toX = (ts: number) => padL + ((ts - minT) / spanT) * plotW;
  const toY = (v: number) =>
    padT + (1 - (v - minY) / Math.max(0.01, maxY - minY)) * plotH;

  const polyPoints = points
    .map((p) => `${toX(p.t).toFixed(1)},${toY(p.gasIdx).toFixed(1)}`)
    .join(' ');

  const thresholdY = toY(THRESHOLDS.gasEarlyWarningIdx);

  return (
    <section
      className={`sgg-card p-5 transition-opacity duration-200 ${
        dimmed ? 'opacity-50' : 'opacity-100'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          {t.live.gasTrendTitle}
        </h2>
        <span className="text-xs font-mono-num text-[#B5483A] font-semibold">
          {t.live.gasThresholdLabel}
        </span>
      </div>

      <div className="mt-3 w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-40 overflow-visible"
          role="img"
          aria-label={t.live.gasTrendTitle}
        >
          {/* Horizontal grid lines */}
          {[1.0, 1.25, 1.5].map((tick) => {
            if (tick < minY || tick > maxY) return null;
            const y = toY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke={
                    tick === THRESHOLDS.gasEarlyWarningIdx
                      ? '#E8A200'
                      : 'var(--border-hairline)'
                  }
                  strokeWidth={tick === THRESHOLDS.gasEarlyWarningIdx ? 1.5 : 1}
                  strokeDasharray={
                    tick === THRESHOLDS.gasEarlyWarningIdx ? '5 4' : undefined
                  }
                />
                <text
                  x={padL - 6}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--text-muted)"
                  className="font-mono-num"
                >
                  {tick.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Threshold label */}
          <text
            x={width - padR}
            y={thresholdY - 5}
            textAnchor="end"
            fontSize="10"
            fontWeight="600"
            fill="#E8A200"
          >
            1.25
          </text>

          {/* Gas trend polyline */}
          {points.length > 1 && (
            <polyline
              fill="none"
              stroke="#B5483A"
              strokeWidth="2.4"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={polyPoints}
            />
          )}

          {/* Latest dot */}
          {points.length > 0 && (
            <circle
              cx={toX(points[points.length - 1].t)}
              cy={toY(points[points.length - 1].gasIdx)}
              r="4"
              fill="#B5483A"
              stroke="var(--bg-surface)"
              strokeWidth="1.5"
            />
          )}

          {/* Time labels */}
          {points.length > 1 && (
            <>
              <text
                x={padL}
                y={height - 4}
                fontSize="10"
                fill="var(--text-muted)"
                className="font-mono-num"
              >
                {new Date(minT).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </text>
              <text
                x={width - padR}
                y={height - 4}
                textAnchor="end"
                fontSize="10"
                fill="var(--text-muted)"
                className="font-mono-num"
              >
                {new Date(maxT).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </text>
            </>
          )}
        </svg>
      </div>

      <p className="mt-2 pt-3 border-t border-[var(--border-hairline)] text-xs text-[var(--text-secondary)]">
        {t.live.gasTrendCaption}
      </p>
    </section>
  );
}

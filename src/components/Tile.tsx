import React, { useState } from 'react';
import { AnimatedNumber } from './AnimatedNumber';

export type TileTone = 'normal' | 'warn' | 'danger' | 'info' | 'active';

interface TileProps {
  label: string;
  value?: number;
  decimals?: number;
  textValue?: string;
  unit?: string;
  subline?: string;
  statusText: string;
  tone: TileTone;
  barPercent: number;
  tooltip: string;
  dimmed?: boolean;
  icon?: React.ReactNode;
}

const TONE_COLOR: Record<TileTone, string> = {
  normal: 'var(--status-safe)',
  warn: 'var(--status-warn)',
  danger: 'var(--status-danger)',
  info: 'var(--status-cal)',
  active: 'var(--brand-teal)',
};

export function Tile({
  label,
  value,
  decimals = 1,
  textValue,
  unit,
  subline,
  statusText,
  tone,
  barPercent,
  tooltip,
  dimmed = false,
  icon,
}: TileProps) {
  const [showInfo, setShowInfo] = useState(false);
  const clampedBar = Math.max(0, Math.min(100, barPercent));
  const color = TONE_COLOR[tone];

  return (
    <article
      className={`sgg-card p-4 flex flex-col justify-between transition-opacity duration-200 ${
        dimmed ? 'opacity-50' : 'opacity-100'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {icon && <span className="text-[var(--text-secondary)] shrink-0">{icon}</span>}
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] truncate">
              {label}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowInfo((s) => !s)}
            aria-label={`${label} info`}
            aria-expanded={showInfo}
            className="w-8 h-8 -mt-1 -mr-1 rounded-lg flex items-center justify-center text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors shrink-0"
          >
            ?
          </button>
        </div>

        {showInfo && (
          <p className="mt-2 p-2.5 rounded-lg text-xs leading-relaxed bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
            {tooltip}
          </p>
        )}

        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
            {textValue !== undefined ? (
              <span className="font-mono-num">{textValue}</span>
            ) : value !== undefined ? (
              <AnimatedNumber value={value} decimals={decimals} />
            ) : (
              '—'
            )}
          </span>
          {unit && (
            <span className="text-xs font-mono-num text-[var(--text-muted)]">
              {unit}
            </span>
          )}
        </div>

        {subline && (
          <p className="mt-1 text-xs font-mono-num text-[var(--text-muted)] truncate">
            {subline}
          </p>
        )}
      </div>

      <div className="mt-4">
        <div className="h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${clampedBar}%`,
              backgroundColor: color,
            }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs">
          <span className="font-semibold" style={{ color }}>
            {statusText}
          </span>
        </div>
      </div>
    </article>
  );
}

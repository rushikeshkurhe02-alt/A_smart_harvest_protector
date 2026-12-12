import React, { useEffect, useState } from 'react';
import { BrandShieldIcon, OnionIcon, WheatIcon } from '../components/Icons';
import { THRESHOLDS } from '../config';
import { getDemoSummary, grainSimulator, onionPotatoSimulator } from '../demo/simulator';
import { isFirebaseConfigured, subscribeLandingLatest } from '../fb';
import type { LocaleBundle } from '../i18n';
import { deriveStatus } from '../hooks/useSection';
import type { OverallStatus, SectionId, SectionLandingSummary } from '../types';

interface LandingProps {
  lastSection: SectionId | null;
  authUid: string | null;
  onSelectSection: (section: SectionId) => void;
  t: LocaleBundle;
}

const STATUS_STYLE: Record<OverallStatus, { color: string; bg: string }> = {
  NORMAL: { color: 'var(--status-safe)', bg: 'var(--status-safe-bg)' },
  EARLY_WARNING: { color: 'var(--status-warn)', bg: 'var(--status-warn-bg)' },
  CONFIRMED_ALERT: { color: 'var(--status-danger)', bg: 'var(--status-danger-bg)' },
  CALIBRATING: { color: 'var(--status-cal)', bg: 'var(--status-cal-bg)' },
  OFFLINE: { color: 'var(--status-offline)', bg: 'var(--status-offline-bg)' },
};

function formatLastUpdated(ts: number | null, neverText: string): string {
  if (!ts) return neverText;
  return new Date(ts).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function Landing({ lastSection, authUid, onSelectSection, t }: LandingProps) {
  const isCloudLive = Boolean(authUid) || isFirebaseConfigured;
  const [summaries, setSummaries] = useState<Record<SectionId, SectionLandingSummary>>({
    onion_potato: { status: 'OFFLINE', lastUpdated: null, loading: isCloudLive },
    grain: { status: 'OFFLINE', lastUpdated: null, loading: isCloudLive },
  });

  useEffect(() => {
    if (!isCloudLive) {
      const updateDemo = () => {
        const now = Date.now();
        const op = getDemoSummary('onion_potato');
        const gr = getDemoSummary('grain');
        setSummaries({
          onion_potato: {
            status: deriveStatus(op, now).status,
            lastUpdated: op.t,
            loading: false,
          },
          grain: {
            status: deriveStatus(gr, now).status,
            lastUpdated: gr.t,
            loading: false,
          },
        });
      };
      updateDemo();
      const unsubOp = onionPotatoSimulator.subscribe(updateDemo);
      const unsubGr = grainSimulator.subscribe(updateDemo);
      return () => {
        unsubOp();
        unsubGr();
      };
    }

    // LIVE mode: listen only for overall status & timestamp (no sensor values displayed)
    const unsubOp = subscribeLandingLatest(
      'onion_potato',
      (data) => {
        const now = Date.now();
        setSummaries((prev) => ({
          ...prev,
          onion_potato: {
            status: deriveStatus(data, now).status,
            lastUpdated: data?.t ?? null,
            loading: false,
          },
        }));
      },
      () => {
        setSummaries((prev) => ({
          ...prev,
          onion_potato: { status: 'OFFLINE', lastUpdated: null, loading: false },
        }));
      },
      authUid
    );

    const unsubGr = subscribeLandingLatest(
      'grain',
      (data) => {
        const now = Date.now();
        setSummaries((prev) => ({
          ...prev,
          grain: {
            status: deriveStatus(data, now).status,
            lastUpdated: data?.t ?? null,
            loading: false,
          },
        }));
      },
      () => {
        setSummaries((prev) => ({
          ...prev,
          grain: { status: 'OFFLINE', lastUpdated: null, loading: false },
        }));
      },
      authUid
    );

    const tickId = window.setInterval(() => {
      const now = Date.now();
      setSummaries((prev) => ({
        onion_potato: {
          ...prev.onion_potato,
          status:
            prev.onion_potato.lastUpdated &&
            now - prev.onion_potato.lastUpdated > THRESHOLDS.offlineTimeoutMs
              ? 'OFFLINE'
              : prev.onion_potato.status,
        },
        grain: {
          ...prev.grain,
          status:
            prev.grain.lastUpdated &&
            now - prev.grain.lastUpdated > THRESHOLDS.offlineTimeoutMs
              ? 'OFFLINE'
              : prev.grain.status,
        },
      }));
    }, 5000);

    return () => {
      unsubOp();
      unsubGr();
      window.clearInterval(tickId);
    };
  }, [authUid, isCloudLive]);

  const cards: Array<{
    id: SectionId;
    accent: string;
    softAccent: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'onion_potato',
      accent: '#B5483A',
      softAccent: 'var(--accent-onion-soft)',
      icon: <OnionIcon className="w-8 h-8" />,
    },
    {
      id: 'grain',
      accent: '#D9A21B',
      softAccent: 'var(--accent-grain-soft)',
      icon: <WheatIcon className="w-8 h-8" />,
    },
  ];

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="max-w-2xl flex items-start gap-4">
        <BrandShieldIcon className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-teal)]">
            {t.tagline}
          </p>
          <h1
            className="mt-1.5 text-2xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]"
            style={{ textWrap: 'balance' }}
          >
            {t.landing.heroTitle}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {t.landing.heroDesc}
          </p>
        </div>
      </div>

      {/* Category cards: ONLY name, icon, overall status chip, and last updated (NO sensor readings) */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
        {cards.map((card) => {
          const sec = t.sections[card.id];
          const sum = summaries[card.id];
          const st = STATUS_STYLE[sum.status];
          const isLast = lastSection === card.id;

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectSection(card.id)}
              className="sgg-card p-6 text-left flex flex-col justify-between gap-6 hover:border-[var(--text-muted)] transition-all cursor-pointer group"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: card.softAccent, color: card.accent }}
                  >
                    {card.icon}
                  </div>

                  {sum.loading ? (
                    <span className="sgg-skeleton h-7 w-24 inline-block" />
                  ) : (
                    <span
                      className="px-3 py-1 rounded-lg text-xs font-bold tracking-wide"
                      style={{ color: st.color, backgroundColor: st.bg }}
                    >
                      {t.statusLabels[sum.status]}
                    </span>
                  )}
                </div>

                <div className="mt-5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold text-[var(--text-primary)]">
                      {sec.name}
                    </h2>
                    {isLast && (
                      <span className="text-xs font-medium text-[var(--brand-teal)]">
                        · {t.landing.continueLast}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {sec.subtitle}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
                <span className="text-xs font-mono-num text-[var(--text-muted)]">
                  {t.landing.lastUpdated}:{' '}
                  {formatLastUpdated(sum.lastUpdated, t.landing.neverUpdated)}
                </span>
                <span
                  className="text-sm font-semibold group-hover:translate-x-0.5 transition-transform"
                  style={{ color: card.accent }}
                >
                  {t.landing.openMonitor} &rarr;
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <p className="mt-6 text-xs text-[var(--text-muted)]">
        {t.landing.isolationNote}
      </p>
    </main>
  );
}

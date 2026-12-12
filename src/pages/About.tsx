import React from 'react';
import { SECTION_CONFIG } from '../config';
import type { LocaleBundle } from '../i18n';
import type { SectionId } from '../types';

interface AboutPageProps {
  section: SectionId;
  t: LocaleBundle;
}

function OnionFlowchart() {
  return (
    <svg
      viewBox="0 0 640 210"
      className="w-full h-auto"
      role="img"
      aria-label="Onion and Potato gas decision flowchart"
    >
      <defs>
        <marker
          id="arrow-op"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-muted)" />
        </marker>
      </defs>

      {/* Node 1: MQ-135 */}
      <rect
        x="16"
        y="66"
        width="136"
        height="64"
        rx="12"
        fill="var(--bg-subtle)"
        stroke="#B5483A"
        strokeWidth="1.6"
      />
      <text x="84" y="94" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
        MQ-135 Gas
      </text>
      <text x="84" y="113" textAnchor="middle" fontSize="11" fill="var(--text-secondary)" className="font-mono-num">
        gasIdx &gt;= 1.25?
      </text>

      <line x1="152" y1="98" x2="196" y2="98" stroke="var(--text-muted)" strokeWidth="1.6" markerEnd="url(#arrow-op)" />

      {/* Node 2: Hysteresis & Early Warning */}
      <rect
        x="198"
        y="66"
        width="160"
        height="64"
        rx="12"
        fill="var(--status-warn-bg)"
        stroke="#E8A200"
        strokeWidth="1.6"
      />
      <text x="278" y="93" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B77900">
        EARLY WARNING
      </text>
      <text x="278" y="112" textAnchor="middle" fontSize="10.5" fill="var(--text-secondary)">
        Clears below 1.15
      </text>

      <line x1="358" y1="98" x2="404" y2="98" stroke="var(--text-muted)" strokeWidth="1.6" markerEnd="url(#arrow-op)" />

      {/* Node 3: 3 consecutive */}
      <rect
        x="406"
        y="22"
        width="216"
        height="62"
        rx="12"
        fill="var(--status-danger-bg)"
        stroke="#D62828"
        strokeWidth="1.6"
      />
      <text x="514" y="48" textAnchor="middle" fontSize="12" fontWeight="700" fill="#D62828">
        CONFIRMED ALERT
      </text>
      <text x="514" y="67" textAnchor="middle" fontSize="10.5" fill="var(--text-secondary)">
        High for 3 readings in a row
      </text>

      <line x1="514" y1="84" x2="514" y2="124" stroke="var(--text-muted)" strokeWidth="1.6" markerEnd="url(#arrow-op)" />

      {/* Node 4: Fan + Buzzer */}
      <rect
        x="406"
        y="126"
        width="216"
        height="58"
        rx="12"
        fill="var(--bg-subtle)"
        stroke="var(--brand-teal)"
        strokeWidth="1.6"
      />
      <text x="514" y="152" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
        Ventilation Fan ON
      </text>
      <text x="514" y="170" textAnchor="middle" fontSize="10.5" fill="var(--text-secondary)">
        Runs &gt;= 30s + Red LED + Buzzer
      </text>

      {/* Climate info note */}
      <rect
        x="16"
        y="152"
        width="342"
        height="40"
        rx="10"
        fill="var(--status-cal-bg)"
        stroke="var(--status-cal)"
        strokeWidth="1"
      />
      <text x="187" y="176" textAnchor="middle" fontSize="11" fill="var(--text-primary)">
        DHT22 Temp &gt;= 30°C or Hum &gt;= 65%: Advisory flag only
      </text>
    </svg>
  );
}

function GrainFlowchart() {
  return (
    <svg
      viewBox="0 0 640 230"
      className="w-full h-auto"
      role="img"
      aria-label="Grain Ear and Nose cross-validation decision flowchart"
    >
      <defs>
        <marker
          id="arrow-gr"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-muted)" />
        </marker>
      </defs>

      {/* Nose */}
      <rect
        x="16"
        y="24"
        width="162"
        height="64"
        rx="12"
        fill="var(--bg-subtle)"
        stroke="#D9A21B"
        strokeWidth="1.6"
      />
      <text x="97" y="50" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
        Nose: MQ-135 Gas
      </text>
      <text x="97" y="69" textAnchor="middle" fontSize="10.5" fill="var(--text-secondary)">
        &gt;= 1.25 for 3 readings
      </text>

      {/* Ear */}
      <rect
        x="16"
        y="112"
        width="162"
        height="64"
        rx="12"
        fill="var(--bg-subtle)"
        stroke="#0E8A96"
        strokeWidth="1.6"
      />
      <text x="97" y="138" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
        Ear: INMP441 Sound
      </text>
      <text x="97" y="157" textAnchor="middle" fontSize="10.5" fill="var(--text-secondary)">
        +15 dB (&gt;= 3/10 events)
      </text>

      {/* Lines to decision */}
      <line x1="178" y1="56" x2="232" y2="90" stroke="var(--text-muted)" strokeWidth="1.6" markerEnd="url(#arrow-gr)" />
      <line x1="178" y1="144" x2="232" y2="112" stroke="var(--text-muted)" strokeWidth="1.6" markerEnd="url(#arrow-gr)" />

      {/* One signal = Early Warning */}
      <rect
        x="234"
        y="24"
        width="168"
        height="62"
        rx="12"
        fill="var(--status-warn-bg)"
        stroke="#E8A200"
        strokeWidth="1.6"
      />
      <text x="318" y="50" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B77900">
        EARLY WARNING
      </text>
      <text x="318" y="68" textAnchor="middle" fontSize="10.5" fill="var(--text-secondary)">
        Exactly 1 signal HIGH
      </text>

      {/* Both agree = Confirmed Alert */}
      <rect
        x="234"
        y="112"
        width="168"
        height="64"
        rx="12"
        fill="var(--status-danger-bg)"
        stroke="#D62828"
        strokeWidth="1.6"
      />
      <text x="318" y="138" textAnchor="middle" fontSize="12" fontWeight="700" fill="#D62828">
        CONFIRMED ALERT
      </text>
      <text x="318" y="157" textAnchor="middle" fontSize="10.5" fill="var(--text-secondary)">
        BOTH HIGH held 10 s
      </text>

      <line x1="402" y1="144" x2="444" y2="144" stroke="var(--text-muted)" strokeWidth="1.6" markerEnd="url(#arrow-gr)" />

      {/* Outputs */}
      <rect
        x="446"
        y="112"
        width="178"
        height="64"
        rx="12"
        fill="var(--bg-subtle)"
        stroke="var(--brand-teal)"
        strokeWidth="1.6"
      />
      <text x="535" y="138" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
        Ventilation Fan ON
      </text>
      <text x="535" y="157" textAnchor="middle" fontSize="10.5" fill="var(--text-secondary)">
        Runs &gt;= 30s + Red LED + Buzzer
      </text>

      <rect
        x="16"
        y="192"
        width="608"
        height="30"
        rx="8"
        fill="var(--status-cal-bg)"
        stroke="var(--status-cal)"
        strokeWidth="1"
      />
      <text x="320" y="211" textAnchor="middle" fontSize="11" fill="var(--text-primary)">
        DHT22 Temp &gt;= 30°C or Hum &gt;= 65% RH: Advisory flags only (do not alter alert level)
      </text>
    </svg>
  );
}

export function AboutPage({ section, t }: AboutPageProps) {
  const secCopy = t.sections[section];
  const cfg = SECTION_CONFIG[section];

  return (
    <div className="space-y-5">
      <section className="sgg-card p-5 sm:p-6">
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
          {secCopy.about.overviewTitle}
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          {secCopy.about.overviewText}
        </p>
      </section>

      {/* Flowchart */}
      <section className="sgg-card p-5 sm:p-6">
        <h2 className="text-base font-bold text-[var(--text-primary)] mb-3">
          {secCopy.about.flowchartTitle}
        </h2>
        <div className="overflow-x-auto">
          {section === 'onion_potato' ? <OnionFlowchart /> : <GrainFlowchart />}
        </div>
      </section>

      {/* Sensors & meanings */}
      <section className="sgg-card p-5 sm:p-6">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          {secCopy.about.sensorsTitle}
        </h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {secCopy.about.sensorsList.map((sensor) => (
            <div
              key={sensor.name}
              className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
            >
              <div
                className="text-sm font-bold"
                style={{ color: cfg.accentColor }}
              >
                {sensor.name}
              </div>
              <div className="text-xs font-semibold text-[var(--text-primary)] mt-0.5">
                {sensor.role}
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
                {sensor.meaning}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-[var(--border-hairline)]">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {secCopy.about.outputsTitle}
          </h3>
          <p className="mt-1 text-sm text-[var(--text-primary)]">
            ESP32 · {secCopy.about.outputsList}
          </p>
        </div>
      </section>

      {/* Alert Levels */}
      <section className="sgg-card p-5 sm:p-6 space-y-3">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          {secCopy.about.levelsTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl border border-[var(--status-safe)] bg-[var(--status-safe-bg)]">
            <div className="text-xs font-bold text-[var(--status-safe)]">
              {t.statusLabels.NORMAL}
            </div>
            <p className="mt-1.5 text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
              {secCopy.about.levels.normal}
            </p>
          </div>

          <div className="p-4 rounded-xl border border-[var(--status-warn)] bg-[var(--status-warn-bg)]">
            <div className="text-xs font-bold text-[var(--status-warn)]">
              {t.statusLabels.EARLY_WARNING}
            </div>
            <p className="mt-1.5 text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
              {secCopy.about.levels.earlyWarning}
            </p>
          </div>

          <div className="p-4 rounded-xl border border-[var(--status-danger)] bg-[var(--status-danger-bg)]">
            <div className="text-xs font-bold text-[var(--status-danger)]">
              {t.statusLabels.CONFIRMED_ALERT}
            </div>
            <p className="mt-1.5 text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
              {secCopy.about.levels.confirmedAlert}
            </p>
          </div>
        </div>
      </section>

      {/* Honest Limits Box */}
      <section className="sgg-card p-5 bg-[var(--bg-subtle)]">
        <p className="text-xs sm:text-sm font-medium text-[var(--text-secondary)] leading-relaxed">
          {secCopy.about.limitsText}
        </p>
      </section>
    </div>
  );
}

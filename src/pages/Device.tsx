import React, { useState } from 'react';
import { SECTION_CONFIG } from '../config';
import {
  getActiveUnitId,
  getDatabaseUrlDisplay,
  getFirestoreCollectionName,
  isRtdbConfigured,
  sendTestReading,
} from '../fb';
import { provisionedDatabaseId, provisionedProjectId } from '../firebase';
import type { UseSectionResult } from '../hooks/useSection';
import type { LocaleBundle } from '../i18n';
import type { SectionId } from '../types';

interface DevicePageProps {
  sectionData: UseSectionResult<SectionId>;
  t: LocaleBundle;
}

export function DevicePage({ sectionData, t }: DevicePageProps) {
  const { section, isDemo, isCloudMode, isOffline, latest } = sectionData;
  const cfg = SECTION_CONFIG[section];
  const secCopy = t.sections[section];

  const [copiedPayload, setCopiedPayload] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendFeedback, setSendFeedback] = useState<{
    type: 'ok' | 'err';
    msg: string;
  } | null>(null);

  const dbBase = getDatabaseUrlDisplay();
  const restUrl = `${dbBase}/${cfg.firebasePath}/latest.json`;
  const payloadJson = JSON.stringify(cfg.sampleLatestPayload, null, 2);
  const compactJson = JSON.stringify({
    ...cfg.sampleLatestPayload,
    t: 1794477973195,
  });
  const curlCmd = `curl -X PUT -d '${compactJson}' ${restUrl}`;

  const copyText = async (text: string, which: 'payload' | 'curl') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'payload') {
        setCopiedPayload(true);
        window.setTimeout(() => setCopiedPayload(false), 1800);
      } else {
        setCopiedCurl(true);
        window.setTimeout(() => setCopiedCurl(false), 1800);
      }
    } catch {
      // Clipboard blocked in restricted iframe
    }
  };

  const handleSendTest = async () => {
    if (isDemo || sending) return;
    setSending(true);
    setSendFeedback(null);
    try {
      await sendTestReading(section);
      setSendFeedback({ type: 'ok', msg: t.device.testSent });
    } catch (err) {
      setSendFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : t.device.testError,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
          {t.device.title}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {t.device.subtitle}
        </p>
      </div>

      {/* Status + Test Action */}
      <section className="sgg-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.device.connectionStatus}
          </div>
          <div className="flex items-center gap-2.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{
                backgroundColor: isOffline
                  ? 'var(--status-offline)'
                  : 'var(--status-safe)',
              }}
            />
            <span className="text-base font-bold text-[var(--text-primary)]">
              {isOffline ? t.live.offline : t.live.online}
            </span>
            <span className="text-xs font-mono-num text-[var(--text-muted)]">
              · {t.live.lastSeen}:{' '}
              {latest
                ? new Date(latest.t).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })
                : '—'}
            </span>
          </div>
          {isDemo && (
            <p className="text-xs text-[var(--text-muted)] pt-1">
              Sign in with Google in the top bar to connect Cloud Firestore, or set VITE_FIREBASE_* keys for RTDB.
            </p>
          )}
          {isRtdbConfigured && (
            <p className="text-xs font-mono-num text-[var(--brand-teal)] pt-1">
              RTDB: {dbBase}/{cfg.firebasePath}
            </p>
          )}
          {!isRtdbConfigured && isCloudMode && getActiveUnitId() && (
            <p className="text-xs font-mono-num text-[var(--brand-teal)] pt-1">
              Firestore: {provisionedProjectId} ({provisionedDatabaseId}) · /{getFirestoreCollectionName(section)}/{getActiveUnitId()}
            </p>
          )}
        </div>

        <div className="flex flex-col items-end gap-2">
          <button
            type="button"
            disabled={isDemo || sending}
            onClick={handleSendTest}
            className="sgg-btn text-white"
            style={{ backgroundColor: cfg.accentColor }}
          >
            {sending ? t.device.sendingTest : t.device.sendTestBtn}
          </button>
          {sendFeedback && (
            <span
              className="text-xs font-medium"
              style={{
                color:
                  sendFeedback.type === 'ok'
                    ? 'var(--status-safe)'
                    : 'var(--status-danger)',
              }}
            >
              {sendFeedback.msg}
            </span>
          )}
        </div>
      </section>

      {/* REST URL + Payload */}
      <section className="sgg-card p-5 space-y-4">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.device.restUrlLabel}
          </h2>
          <div className="mt-2 p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] font-mono-num text-xs sm:text-sm text-[var(--text-primary)] break-all">
            {restUrl}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t.device.payloadLabel}
            </h2>
            <button
              type="button"
              onClick={() => copyText(payloadJson, 'payload')}
              className="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] cursor-pointer"
            >
              {copiedPayload ? t.device.copiedBtn : t.device.copyBtn}
            </button>
          </div>
          <pre className="mt-2 p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] font-mono-num text-xs text-[var(--text-primary)] overflow-x-auto">
            {payloadJson}
          </pre>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t.device.curlLabel}
            </h2>
            <button
              type="button"
              onClick={() => copyText(curlCmd, 'curl')}
              className="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] cursor-pointer"
            >
              {copiedCurl ? t.device.copiedBtn : t.device.copyBtn}
            </button>
          </div>
          <pre className="mt-2 p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] font-mono-num text-xs text-[var(--text-primary)] overflow-x-auto whitespace-pre-wrap break-all">
            {curlCmd}
          </pre>
        </div>
      </section>

      {/* Hardware list */}
      <section className="sgg-card p-5">
        <h2 className="text-sm font-bold text-[var(--text-primary)]">
          {t.device.hardwareSummary}
        </h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {secCopy.about.sensorsList.map((s) => (
            <div
              key={s.name}
              className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
            >
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                {s.name}
              </div>
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                {s.role}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

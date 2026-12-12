import { useCallback, useEffect, useRef, useState } from 'react';
import { SECTION_CONFIG, THRESHOLDS } from '../config';
import {
  grainSimulator,
  onionPotatoSimulator,
  type GrainScenario,
  type OnionScenario,
} from '../demo/simulator';
import {
  fetchReadingsRange,
  isRtdbConfigured,
  subscribeSection,
} from '../fb';
import type {
  OverallStatus,
  SectionAlert,
  SectionId,
  SectionLatest,
  SectionReading,
} from '../types';

export interface UseSectionResult<S extends SectionId> {
  section: S;
  isDemo: boolean;
  isCloudMode: boolean;
  loading: boolean;
  error: string | null;
  latest: SectionLatest<S> | null;
  alerts: SectionAlert<S>[];
  recentReadings: SectionReading<S>[];
  status: OverallStatus;
  isOffline: boolean;
  unreadCount: number;
  markAlertsRead: () => void;
  fetchHistoryRange: (startMs: number, endMs: number) => Promise<SectionReading<S>[]>;
  scenario: S extends 'onion_potato' ? OnionScenario : GrainScenario;
  setScenario: (sc: S extends 'onion_potato' ? OnionScenario : GrainScenario) => void;
  retry: () => void;
}

export function deriveStatus(
  latest: { t: number; lvl: 0 | 1 | 2; warm: number } | null,
  nowMs: number
): { status: OverallStatus; isOffline: boolean } {
  if (!latest || typeof latest.t !== 'number') {
    return { status: 'OFFLINE', isOffline: true };
  }
  if (nowMs - latest.t > THRESHOLDS.offlineTimeoutMs) {
    return { status: 'OFFLINE', isOffline: true };
  }
  if (latest.warm > 0) {
    return { status: 'CALIBRATING', isOffline: false };
  }
  if (latest.lvl === 2) return { status: 'CONFIRMED_ALERT', isOffline: false };
  if (latest.lvl === 1) return { status: 'EARLY_WARNING', isOffline: false };
  return { status: 'NORMAL', isOffline: false };
}

function getLastReadAlertTs(section: SectionId): number {
  try {
    const raw = localStorage.getItem(SECTION_CONFIG[section].unreadStorageKey);
    return raw ? Number(raw) || 0 : 0;
  } catch {
    return 0;
  }
}

/**
 * ISOLATION ENFORCEMENT:
 * Subscribes ONLY to the requested `section` (`onion_potato` OR `grain`).
 * When `section` or `authUid` changes, the effect cleanup immediately unsubscribes
 * all listeners for the previous section and resets state containers.
 */
export function useSection<S extends SectionId>(
  section: S,
  authUid: string | null = null
): UseSectionResult<S> {
  const isCloudMode = Boolean(authUid) || isRtdbConfigured;
  const isDemo = !isCloudMode;

  const [loading, setLoading] = useState<boolean>(isCloudMode);
  const [error, setError] = useState<string | null>(null);
  const [latest, setLatest] = useState<SectionLatest<S> | null>(null);
  const [alerts, setAlerts] = useState<SectionAlert<S>[]>([]);
  const [recentReadings, setRecentReadings] = useState<SectionReading<S>[]>([]);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [lastReadTs, setLastReadTs] = useState<number>(() =>
    getLastReadAlertTs(section)
  );
  const [retryToken, setRetryToken] = useState(0);
  const [scenarioState, setScenarioState] = useState<string>(() =>
    section === 'onion_potato'
      ? onionPotatoSimulator.getScenario()
      : grainSimulator.getScenario()
  );

  // Sync clock every 2s to detect >20s offline condition accurately
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 2000);
    return () => window.clearInterval(id);
  }, []);

  const activeSectionRef = useRef<S>(section);
  activeSectionRef.current = section;

  useEffect(() => {
    setError(null);
    setLastReadTs(getLastReadAlertTs(section));

    if (isDemo) {
      setLoading(false);
      const syncFromDemo = () => {
        if (activeSectionRef.current !== section) return;
        if (section === 'onion_potato') {
          setLatest({ ...onionPotatoSimulator.getLatest() } as SectionLatest<S>);
          setAlerts([...onionPotatoSimulator.getAlerts()] as SectionAlert<S>[]);
          setRecentReadings(
            [...onionPotatoSimulator.getRecentReadings(2)] as SectionReading<S>[]
          );
          setScenarioState(onionPotatoSimulator.getScenario());
        } else {
          setLatest({ ...grainSimulator.getLatest() } as SectionLatest<S>);
          setAlerts([...grainSimulator.getAlerts()] as SectionAlert<S>[]);
          setRecentReadings(
            [...grainSimulator.getRecentReadings(2)] as SectionReading<S>[]
          );
          setScenarioState(grainSimulator.getScenario());
        }
        setNowMs(Date.now());
      };

      syncFromDemo();
      const unsub =
        section === 'onion_potato'
          ? onionPotatoSimulator.subscribe(syncFromDemo)
          : grainSimulator.subscribe(syncFromDemo);

      return () => {
        unsub();
      };
    }

    // LIVE mode (Cloud Firestore when signed in, or RTDB when configured)
    setLoading(true);
    setLatest(null);
    setAlerts([]);
    setRecentReadings([]);

    const unsubscribe = subscribeSection(
      section,
      {
        onLatest: (data) => {
          if (activeSectionRef.current !== section) return;
          setLatest(data);
          setLoading(false);
          setError(null);
        },
        onAlerts: (list) => {
          if (activeSectionRef.current !== section) return;
          setAlerts(list);
        },
        onRecentReadings: (list) => {
          if (activeSectionRef.current !== section) return;
          setRecentReadings(list);
        },
        onError: (err) => {
          if (activeSectionRef.current !== section) return;
          setError(err.message);
          setLoading(false);
        },
      },
      authUid
    );

    return () => {
      unsubscribe();
    };
  }, [section, isDemo, authUid, retryToken]);

  const markAlertsRead = useCallback(() => {
    const newest = alerts.length > 0 ? alerts[0].t : Date.now();
    const markTs = Math.max(newest, Date.now());
    try {
      localStorage.setItem(SECTION_CONFIG[section].unreadStorageKey, String(markTs));
    } catch {
      // Ignore storage quota errors
    }
    setLastReadTs(markTs);
  }, [alerts, section]);

  const fetchHistoryRange = useCallback(
    async (startMs: number, endMs: number): Promise<SectionReading<S>[]> => {
      if (isDemo) {
        if (section === 'onion_potato') {
          return onionPotatoSimulator.getReadingsRange(
            startMs,
            endMs
          ) as SectionReading<S>[];
        }
        return grainSimulator.getReadingsRange(startMs, endMs) as SectionReading<S>[];
      }
      return fetchReadingsRange(section, startMs, endMs, authUid);
    },
    [isDemo, section, authUid]
  );

  const setScenario = useCallback(
    (sc: S extends 'onion_potato' ? OnionScenario : GrainScenario) => {
      if (section === 'onion_potato') {
        onionPotatoSimulator.setScenario(sc as OnionScenario);
      } else {
        grainSimulator.setScenario(sc as GrainScenario);
      }
      setScenarioState(sc);
    },
    [section]
  );

  const retry = useCallback(() => setRetryToken((t) => t + 1), []);

  const { status, isOffline } = deriveStatus(latest, nowMs);
  const unreadCount = alerts.filter((a) => a.t > lastReadTs).length;

  return {
    section,
    isDemo,
    isCloudMode,
    loading,
    error,
    latest,
    alerts,
    recentReadings,
    status,
    isOffline,
    unreadCount,
    markAlertsRead,
    fetchHistoryRange,
    scenario: scenarioState as S extends 'onion_potato' ? OnionScenario : GrainScenario,
    setScenario,
    retry,
  };
}

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { SECTION_CONFIG } from './config';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  provisionedProjectId,
} from './firebase';
import type {
  SectionAlert,
  SectionId,
  SectionLatest,
  SectionReading,
} from './types';

const envConfig = {
  apiKey: (import.meta.env.VITE_FIREBASE_API_KEY ?? '').trim(),
  databaseURL: (import.meta.env.VITE_FIREBASE_DATABASE_URL ?? '').trim(),
  projectId: (import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '').trim(),
};

export const isRtdbConfigured = Boolean(
  envConfig.apiKey && envConfig.databaseURL && envConfig.projectId
);

export const isFirebaseConfigured = isRtdbConfigured;

export function getDatabaseUrlDisplay(): string {
  if (envConfig.databaseURL) {
    return envConfig.databaseURL.replace(/\/+$/, '');
  }
  return `https://${provisionedProjectId}-default-rtdb.firebaseio.com`;
}

export function getFirestoreCollectionName(section: SectionId): string {
  return section === 'onion_potato' ? 'onion_potato_units' : 'grain_units';
}

export function getActiveUnitId(): string | null {
  return auth.currentUser?.uid ?? null;
}

type DatabaseInstance = import('firebase/database').Database;
type FirebaseDbModule = typeof import('firebase/database');

let cachedDbPromise: Promise<{ db: DatabaseInstance; mod: FirebaseDbModule }> | null = null;

async function getRtdb(): Promise<{ db: DatabaseInstance; mod: FirebaseDbModule }> {
  if (!isRtdbConfigured) {
    throw new Error('Firebase Realtime Database environment variables are not configured.');
  }
  if (!cachedDbPromise) {
    cachedDbPromise = (async () => {
      const [{ initializeApp, getApps }, dbMod] = await Promise.all([
        import('firebase/app'),
        import('firebase/database'),
      ]);
      const appName = 'rtdb-telemetry';
      const existingRtdbApp = getApps().find((a) => a.name === appName);
      const app =
        existingRtdbApp ??
        initializeApp(
          {
            apiKey: envConfig.apiKey,
            databaseURL: envConfig.databaseURL,
            projectId: envConfig.projectId,
          },
          appName
        );
      const rtdb = dbMod.getDatabase(app, envConfig.databaseURL);
      return { db: rtdb, mod: dbMod };
    })();
  }
  return cachedDbPromise;
}

function normalizeAlerts<S extends SectionId>(
  raw: Record<string, Omit<SectionAlert<S>, 'id'>> | null
): SectionAlert<S>[] {
  if (!raw) return [];
  return Object.entries(raw)
    .map(([id, val]) => ({ ...val, id } as SectionAlert<S>))
    .filter((item) => typeof item.t === 'number')
    .sort((a, b) => b.t - a.t);
}

function normalizeReadings<S extends SectionId>(
  raw: Record<string, SectionReading<S>> | null
): SectionReading<S>[] {
  if (!raw) return [];
  return Object.values(raw)
    .filter((item) => item && typeof item.t === 'number')
    .sort((a, b) => a.t - b.t);
}

export interface SectionSubscriptionCallbacks<S extends SectionId> {
  onLatest: (data: SectionLatest<S> | null) => void;
  onAlerts: (alerts: SectionAlert<S>[]) => void;
  onRecentReadings: (readings: SectionReading<S>[]) => void;
  onError: (err: Error) => void;
}

/**
 * ISOLATION ENFORCEMENT:
 * Subscribes ONLY to the requested section's Firestore unit or RTDB subtree.
 * Detaches every listener cleanly when switching sections.
 */
export function subscribeSection<S extends SectionId>(
  section: S,
  callbacks: SectionSubscriptionCallbacks<S>,
  firestoreUid: string | null = null
): () => void {
  if (!isRtdbConfigured && firestoreUid) {
    return subscribeFirestoreSection(section, firestoreUid, callbacks);
  }

  const basePath = SECTION_CONFIG[section].firebasePath;
  let cancelled = false;
  const unsubscribers: Array<() => void> = [];

  (async () => {
    try {
      const { db: rtdb, mod } = await getRtdb();
      if (cancelled) return;

      const latestRef = mod.ref(rtdb, `${basePath}/latest`);
      unsubscribers.push(
        mod.onValue(
          latestRef,
          (snap) => {
            if (!cancelled) {
              callbacks.onLatest((snap.val() as SectionLatest<S>) ?? null);
            }
          },
          (err) => {
            if (!cancelled) callbacks.onError(err);
          }
        )
      );

      const alertsQuery = mod.query(
        mod.ref(rtdb, `${basePath}/alerts`),
        mod.orderByChild('t'),
        mod.limitToLast(50)
      );
      unsubscribers.push(
        mod.onValue(
          alertsQuery,
          (snap) => {
            if (!cancelled) {
              callbacks.onAlerts(normalizeAlerts<S>(snap.val()));
            }
          },
          (err) => {
            if (!cancelled) callbacks.onError(err);
          }
        )
      );

      const twoHoursAgo = Date.now() - 2 * 60 * 60 * 1000;
      const readingsQuery = mod.query(
        mod.ref(rtdb, `${basePath}/readings`),
        mod.orderByChild('t'),
        mod.startAt(twoHoursAgo)
      );
      unsubscribers.push(
        mod.onValue(
          readingsQuery,
          (snap) => {
            if (!cancelled) {
              callbacks.onRecentReadings(normalizeReadings<S>(snap.val()));
            }
          },
          (err) => {
            if (!cancelled) callbacks.onError(err);
          }
        )
      );
    } catch (err) {
      if (!cancelled) {
        callbacks.onError(err instanceof Error ? err : new Error(String(err)));
      }
    }
  })();

  return () => {
    cancelled = true;
    for (const unsub of unsubscribers) unsub();
    unsubscribers.length = 0;
  };
}

function subscribeFirestoreSection<S extends SectionId>(
  section: S,
  uid: string,
  callbacks: SectionSubscriptionCallbacks<S>
): () => void {
  const colName = getFirestoreCollectionName(section);
  const unitPath = `${colName}/${uid}`;
  const readingsPath = `${unitPath}/readings`;
  const alertsPath = `${unitPath}/alerts`;

  let unsubAlerts: (() => void) | null = null;
  let unsubReadings: (() => void) | null = null;

  // 1. Subscribe to the user's unit document
  const unitRef = doc(db, colName, uid);
  const unsubUnit = onSnapshot(
    unitRef,
    (snap) => {
      if (!snap.exists()) {
        callbacks.onLatest(null);
        callbacks.onAlerts([]);
        callbacks.onRecentReadings([]);
        return;
      }

      const data = snap.data() as SectionLatest<S>;
      callbacks.onLatest(data);

      // Attach subcollection listeners once unit exists
      if (!unsubReadings) {
        const readingsQ = query(
          collection(db, colName, uid, 'readings'),
          where('ownerId', '==', uid),
          limit(60)
        );
        unsubReadings = onSnapshot(
          readingsQ,
          (rSnap) => {
            const twoHoursAgo = Date.now() - 2 * 60 * 60 * 1000;
            const list = rSnap.docs
              .map((d) => d.data() as SectionReading<S>)
              .filter((r) => typeof r.t === 'number' && r.t >= twoHoursAgo)
              .sort((a, b) => a.t - b.t);
            callbacks.onRecentReadings(list);
          },
          (err) => {
            try {
              handleFirestoreError(err, OperationType.LIST, readingsPath);
            } catch (wrapped) {
              callbacks.onError(wrapped as Error);
            }
          }
        );
      }

      if (!unsubAlerts) {
        const alertsQ = query(
          collection(db, colName, uid, 'alerts'),
          where('ownerId', '==', uid),
          limit(50)
        );
        unsubAlerts = onSnapshot(
          alertsQ,
          (aSnap) => {
            const list = aSnap.docs
              .map(
                (d) =>
                  ({
                    ...(d.data() as Omit<SectionAlert<S>, 'id'>),
                    id: d.id,
                  }) as SectionAlert<S>
              )
              .sort((a, b) => b.t - a.t);
            callbacks.onAlerts(list);
          },
          (err) => {
            try {
              handleFirestoreError(err, OperationType.LIST, alertsPath);
            } catch (wrapped) {
              callbacks.onError(wrapped as Error);
            }
          }
        );
      }
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.GET, unitPath);
      } catch (wrapped) {
        callbacks.onError(wrapped as Error);
      }
    }
  );

  return () => {
    unsubUnit();
    if (unsubReadings) unsubReadings();
    if (unsubAlerts) unsubAlerts();
  };
}

export function subscribeLandingLatest<S extends SectionId>(
  section: S,
  onLatest: (data: SectionLatest<S> | null) => void,
  onError: (err: Error) => void,
  firestoreUid: string | null = null
): () => void {
  if (!isRtdbConfigured && firestoreUid) {
    const colName = getFirestoreCollectionName(section);
    const unitPath = `${colName}/${firestoreUid}`;
    return onSnapshot(
      doc(db, colName, firestoreUid),
      (snap) => {
        onLatest(snap.exists() ? (snap.data() as SectionLatest<S>) : null);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.GET, unitPath);
        } catch (wrapped) {
          onError(wrapped as Error);
        }
      }
    );
  }

  const basePath = SECTION_CONFIG[section].firebasePath;
  let cancelled = false;
  let unsub: (() => void) | null = null;

  (async () => {
    try {
      const { db: rtdb, mod } = await getRtdb();
      if (cancelled) return;
      const latestRef = mod.ref(rtdb, `${basePath}/latest`);
      unsub = mod.onValue(
        latestRef,
        (snap) => {
          if (!cancelled) onLatest((snap.val() as SectionLatest<S>) ?? null);
        },
        (err) => {
          if (!cancelled) onError(err);
        }
      );
    } catch (err) {
      if (!cancelled) {
        onError(err instanceof Error ? err : new Error(String(err)));
      }
    }
  })();

  return () => {
    cancelled = true;
    if (unsub) unsub();
  };
}

export async function fetchReadingsRange<S extends SectionId>(
  section: S,
  startMs: number,
  endMs: number,
  firestoreUid: string | null = null
): Promise<SectionReading<S>[]> {
  if (!isRtdbConfigured && firestoreUid) {
    const colName = getFirestoreCollectionName(section);
    const path = `${colName}/${firestoreUid}/readings`;
    try {
      const q = query(
        collection(db, colName, firestoreUid, 'readings'),
        where('ownerId', '==', firestoreUid),
        limit(200)
      );
      const snap = await getDocs(q);
      return snap.docs
        .map((d) => d.data() as SectionReading<S>)
        .filter((r) => r.t >= startMs && r.t <= endMs)
        .sort((a, b) => a.t - b.t);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }

  const basePath = SECTION_CONFIG[section].firebasePath;
  const { db: rtdb, mod } = await getRtdb();
  const q = mod.query(
    mod.ref(rtdb, `${basePath}/readings`),
    mod.orderByChild('t'),
    mod.startAt(startMs),
    mod.endAt(endMs)
  );
  const snap = await mod.get(q);
  return normalizeReadings<S>(snap.val());
}

export async function sendTestReading<S extends SectionId>(
  section: S,
  overrides?: Partial<Record<string, number>>
): Promise<void> {
  const uid = auth.currentUser?.uid;
  const cfg = SECTION_CONFIG[section];
  const now = Date.now();

  if (!isRtdbConfigured && uid) {
    const colName = getFirestoreCollectionName(section);
    const unitPath = `${colName}/${uid}`;
    const unitRef = doc(db, colName, uid);

    try {
      const existingSnap = await getDoc(unitRef);
      const base: Record<string, number> = {
        ...cfg.sampleLatestPayload,
        ...(overrides ?? {}),
        t: now,
      };

      if (section === 'onion_potato') {
        if (!existingSnap.exists()) {
          await setDoc(unitRef, {
            unitId: uid,
            ownerId: uid,
            name: 'Onion & Potato Unit',
            t: now,
            temp: base.temp,
            hum: base.hum,
            dist: base.dist,
            fill: base.fill,
            gasRaw: base.gasRaw,
            gasIdx: base.gasIdx,
            gasHi: base.gasHi,
            lvl: base.lvl,
            fan: base.fan,
            warm: base.warm,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(unitRef, {
            t: now,
            temp: base.temp,
            hum: base.hum,
            dist: base.dist,
            fill: base.fill,
            gasRaw: base.gasRaw,
            gasIdx: base.gasIdx,
            gasHi: base.gasHi,
            lvl: base.lvl,
            fan: base.fan,
            warm: base.warm,
            updatedAt: serverTimestamp(),
          });
        }

        const readingId = `r_${now}`;
        await setDoc(doc(db, colName, uid, 'readings', readingId), {
          unitId: uid,
          ownerId: uid,
          t: now,
          temp: base.temp,
          hum: base.hum,
          dist: base.dist,
          fill: base.fill,
          gasRaw: base.gasRaw,
          gasIdx: base.gasIdx,
          lvl: base.lvl,
          createdAt: serverTimestamp(),
        });

        if (base.lvl === 1 || base.lvl === 2) {
          await setDoc(doc(db, colName, uid, 'alerts', `a_${now}`), {
            unitId: uid,
            ownerId: uid,
            t: now,
            lvl: base.lvl,
            gasIdx: base.gasIdx,
            temp: base.temp,
            hum: base.hum,
            why: 'gas',
            createdAt: serverTimestamp(),
          });
        }
      } else {
        if (!existingSnap.exists()) {
          await setDoc(unitRef, {
            unitId: uid,
            ownerId: uid,
            name: 'Grain Storage Unit',
            t: now,
            temp: base.temp,
            hum: base.hum,
            dist: base.dist,
            fill: base.fill,
            gasRaw: base.gasRaw,
            gasIdx: base.gasIdx,
            snd: base.snd,
            sndBase: base.sndBase,
            sndHits: base.sndHits,
            gasHi: base.gasHi,
            sndHi: base.sndHi,
            lvl: base.lvl,
            fan: base.fan,
            warm: base.warm,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(unitRef, {
            t: now,
            temp: base.temp,
            hum: base.hum,
            dist: base.dist,
            fill: base.fill,
            gasRaw: base.gasRaw,
            gasIdx: base.gasIdx,
            snd: base.snd,
            sndBase: base.sndBase,
            sndHits: base.sndHits,
            gasHi: base.gasHi,
            sndHi: base.sndHi,
            lvl: base.lvl,
            fan: base.fan,
            warm: base.warm,
            updatedAt: serverTimestamp(),
          });
        }

        const readingId = `r_${now}`;
        await setDoc(doc(db, colName, uid, 'readings', readingId), {
          unitId: uid,
          ownerId: uid,
          t: now,
          temp: base.temp,
          hum: base.hum,
          dist: base.dist,
          fill: base.fill,
          gasRaw: base.gasRaw,
          gasIdx: base.gasIdx,
          snd: base.snd,
          sndBase: base.sndBase,
          lvl: base.lvl,
          createdAt: serverTimestamp(),
        });

        if (base.lvl === 1 || base.lvl === 2) {
          const why =
            base.gasHi === 1 && base.sndHi === 1
              ? 'gas+sound'
              : base.gasHi === 1
                ? 'gas'
                : 'sound';
          await setDoc(doc(db, colName, uid, 'alerts', `a_${now}`), {
            unitId: uid,
            ownerId: uid,
            t: now,
            lvl: base.lvl,
            gasIdx: base.gasIdx,
            snd: base.snd,
            temp: base.temp,
            hum: base.hum,
            why,
            createdAt: serverTimestamp(),
          });
        }
      }
      return;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, unitPath);
    }
  }

  // Write to RTDB when configured
  const { db: rtdb, mod } = await getRtdb();
  const base: Record<string, number> = {
    ...cfg.sampleLatestPayload,
    ...(overrides ?? {}),
    t: now,
  };
  await mod.set(mod.ref(rtdb, `${cfg.firebasePath}/latest`), {
    ...base,
    _test: true,
  });
  const readingPayload: Record<string, number> =
    section === 'onion_potato'
      ? {
          t: now,
          temp: base.temp,
          hum: base.hum,
          dist: base.dist,
          fill: base.fill,
          gasRaw: base.gasRaw,
          gasIdx: base.gasIdx,
          lvl: base.lvl,
        }
      : {
          t: now,
          temp: base.temp,
          hum: base.hum,
          dist: base.dist,
          fill: base.fill,
          gasRaw: base.gasRaw,
          gasIdx: base.gasIdx,
          snd: base.snd,
          sndBase: base.sndBase,
          lvl: base.lvl,
        };
  await mod.push(mod.ref(rtdb, `${cfg.firebasePath}/readings`), readingPayload);
}

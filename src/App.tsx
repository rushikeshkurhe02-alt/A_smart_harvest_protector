import { onAuthStateChanged, type User } from 'firebase/auth';
import React, { useEffect, useRef, useState } from 'react';
import {
  BrandShieldIcon,
  MoonIcon,
  NavIcon,
  OnionIcon,
  SunIcon,
  VolumeOffIcon,
  VolumeOnIcon,
  WheatIcon,
} from './components/Icons';
import { SectionSwitch } from './components/SectionSwitch';
import {
  routeSlugToSectionId,
  SECTION_CONFIG,
  sectionIdToRouteSlug,
} from './config';
import { isRtdbConfigured } from './fb';
import {
  auth,
  ensureUserProfile,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import { useSection } from './hooks/useSection';
import { I18N, type LocaleBundle } from './i18n';
import { AboutPage } from './pages/About';
import { AlertsPage } from './pages/Alerts';
import { DevicePage } from './pages/Device';
import { HistoryPage } from './pages/History';
import { InsightsPage } from './pages/Insights';
import { Landing } from './pages/Landing';
import { LivePage } from './pages/Live';
import type {
  LanguageCode,
  SectionId,
  SectionTab,
  ThemeMode,
} from './types';
import { playAlertBeep, triggerBrowserNotification } from './utils/audio';

const VALID_TABS: SectionTab[] = [
  'live',
  'alerts',
  'history',
  'insights',
  'device',
  'about',
];

const STORAGE_KEYS = {
  lastSection: 'sgg_last_section',
  lang: 'sgg_lang',
  theme: 'sgg_theme',
  muted: 'sgg_muted',
} as const;

interface ParsedRoute {
  section: SectionId | null;
  tab: SectionTab;
}

function parseHashRoute(hash: string): ParsedRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { section: null, tab: 'live' };
  }
  const parts = cleaned.split('/').filter(Boolean);
  const sec = routeSlugToSectionId(parts[0] ?? '');
  if (!sec) {
    return { section: null, tab: 'live' };
  }
  const maybeTab = (parts[1] ?? 'live') as SectionTab;
  const tab = VALID_TABS.includes(maybeTab) ? maybeTab : 'live';
  return { section: sec, tab };
}

function buildHash(section: SectionId | null, tab: SectionTab = 'live'): string {
  if (!section) return '#/';
  return `#/${sectionIdToRouteSlug(section)}/${tab}`;
}

function SectionWorkspace({
  section,
  tab,
  authUid,
  onNavigate,
  muted,
  t,
}: {
  section: SectionId;
  tab: SectionTab;
  authUid: string | null;
  onNavigate: (sec: SectionId | null, tab?: SectionTab) => void;
  muted: boolean;
  t: LocaleBundle;
}) {
  // Strict isolation: subscribes ONLY to the active `section`
  const sectionData = useSection(section, authUid);
  const cfg = SECTION_CONFIG[section];
  const secCopy = t.sections[section];

  // Beep + browser notification ONLY on level increase within the active section
  const prevLvlRef = useRef<number | null>(null);
  const prevSecRef = useRef<SectionId>(section);

  useEffect(() => {
    if (prevSecRef.current !== section) {
      prevSecRef.current = section;
      prevLvlRef.current = null;
    }
    if (!sectionData.latest || sectionData.isOffline || sectionData.latest.warm > 0) {
      return;
    }
    const currentLvl = sectionData.latest.lvl;
    if (prevLvlRef.current !== null && currentLvl > prevLvlRef.current) {
      playAlertBeep(currentLvl as 1 | 2, muted);
      const title = `${secCopy.name}: ${
        currentLvl === 2
          ? t.statusLabels.CONFIRMED_ALERT
          : t.statusLabels.EARLY_WARNING
      }`;
      const body =
        currentLvl === 2
          ? secCopy.statusMessages.confirmedAlert
          : secCopy.statusMessages.earlyWarning;
      triggerBrowserNotification(title, body);
    }
    prevLvlRef.current = currentLvl;
  }, [
    section,
    sectionData.latest,
    sectionData.isOffline,
    muted,
    secCopy,
    t.statusLabels,
  ]);

  const navItems: Array<{ id: SectionTab; label: string }> = [
    { id: 'live', label: t.nav.live },
    { id: 'alerts', label: t.nav.alerts },
    { id: 'history', label: t.nav.history },
    { id: 'insights', label: t.nav.insights },
    { id: 'device', label: t.nav.device },
    { id: 'about', label: t.nav.about },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-10">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Desktop left sidebar */}
        <aside className="hidden md:flex md:flex-col w-56 shrink-0 gap-2">
          <div className="sgg-card p-3.5">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: cfg.accentSoft, color: cfg.accentColor }}
              >
                {section === 'onion_potato' ? (
                  <OnionIcon className="w-5 h-5" />
                ) : (
                  <WheatIcon className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {secCopy.name}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  {secCopy.methodTag}
                </div>
              </div>
            </div>
          </div>

          <nav className="sgg-card p-2 flex flex-col gap-1" aria-label="Section navigation">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(section, item.id)}
                  className={`min-h-[44px] px-3 rounded-xl text-sm font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                  style={active ? { backgroundColor: cfg.accentColor } : undefined}
                >
                  <span className="flex items-center gap-2.5">
                    <NavIcon tab={item.id} className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'alerts' && sectionData.unreadCount > 0 && (
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: active ? '#ffffff' : 'var(--status-danger)',
                      }}
                      aria-label={`${sectionData.unreadCount} unread alerts`}
                    />
                  )}
                </button>
              );
            })}

            <div className="my-1 border-t border-[var(--border-hairline)]" />

            <button
              type="button"
              onClick={() => onNavigate(null)}
              className="min-h-[44px] px-3 rounded-xl text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] text-left cursor-pointer"
            >
              &larr; {t.nav.backToHome}
            </button>
          </nav>
        </aside>

        {/* Main section view */}
        <div className="min-w-0 flex-1 flex flex-col">
          <main className="flex-1">
            {tab === 'live' && <LivePage sectionData={sectionData} t={t} />}
            {tab === 'alerts' && <AlertsPage sectionData={sectionData} t={t} />}
            {tab === 'history' && <HistoryPage sectionData={sectionData} t={t} />}
            {tab === 'insights' && <InsightsPage sectionData={sectionData} t={t} />}
            {tab === 'device' && <DevicePage sectionData={sectionData} t={t} />}
            {tab === 'about' && <AboutPage section={section} t={t} />}
          </main>

          <footer className="mt-8 pt-4 border-t border-[var(--border-hairline)] text-xs text-[var(--text-muted)] flex flex-wrap items-center justify-between gap-2">
            <span>{t.footerDisclaimer}</span>
            <span className="font-mono-num">{secCopy.name}</span>
          </footer>
        </div>
      </div>

      {/* Mobile bottom tab bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)] px-1"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-6 items-center h-15">
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(section, item.id)}
                className="relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 px-0.5 cursor-pointer"
                style={{
                  color: active ? cfg.accentColor : 'var(--text-muted)',
                }}
              >
                <span className="relative">
                  <NavIcon tab={item.id} className="w-5 h-5" />
                  {item.id === 'alerts' && sectionData.unreadCount > 0 && (
                    <span
                      className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full"
                      style={{ backgroundColor: 'var(--status-danger)' }}
                    />
                  )}
                </span>
                <span className="text-[10px] font-semibold leading-none truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState<ParsedRoute>(() =>
    parseHashRoute(window.location.hash)
  );
  const [lastSection, setLastSection] = useState<SectionId | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.lastSection);
      return saved === 'onion_potato' || saved === 'grain' ? saved : null;
    } catch {
      return null;
    }
  });
  const [lang, setLang] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.lang);
      return saved === 'hi' || saved === 'mr' ? saved : 'en';
    } catch {
      return 'en';
    }
  });
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.muted) === '1';
    } catch {
      return false;
    }
  });
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (user) {
        ensureUserProfile(user).catch(() => {});
      }
    });
    return () => unsub();
  }, []);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.muted, muted ? '1' : '0');
    } catch {
      // Ignore
    }
  }, [muted]);

  // Listen to hash changes
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextSection: SectionId | null, nextTab: SectionTab = 'live') => {
    if (nextSection) {
      setLastSection(nextSection);
      try {
        localStorage.setItem(STORAGE_KEYS.lastSection, nextSection);
      } catch {
        // Ignore
      }
    }
    const nextHash = buildHash(nextSection, nextTab);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute({ section: nextSection, tab: nextTab });
    }
  };

  const t = I18N[lang];
  const authUid = authReady ? authUser?.uid ?? null : null;
  const isDemo = !authUid && !isRtdbConfigured;

  const handleAuthAction = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      if (authUser) {
        await signOutUser();
      } else {
        await signInWithGoogle();
      }
    } catch {
      // Ignore user-cancelled popup
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky dark header (#14202b) */}
      <header
        className="sticky top-0 z-40 border-b border-white/10 text-white"
        style={{ backgroundColor: '#14202b' }}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2.5">
          {/* Logo + Brand */}
          <button
            type="button"
            onClick={() => navigate(null)}
            className="flex items-center gap-2.5 text-left cursor-pointer min-h-[40px] shrink-0"
          >
            <BrandShieldIcon className="w-8 h-8 shrink-0" />
            <span className="text-sm sm:text-base font-bold tracking-tight whitespace-nowrap">
              {t.appName}
            </span>
          </button>

          {/* Segmented Section Switch (visible on every inside page) */}
          {route.section !== null && (
            <div className="order-3 sm:order-2 w-full sm:w-auto flex justify-center">
              <SectionSwitch
                current={route.section}
                onChange={(nextSec) => navigate(nextSec, route.tab)}
                t={t}
              />
            </div>
          )}

          {/* Right controls: Data source + Auth + Lang + Mute + Theme */}
          <div className="order-2 sm:order-3 flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span
              className="px-2 py-1 rounded-md text-[11px] font-mono-num font-semibold tracking-wide whitespace-nowrap"
              style={{
                backgroundColor: isDemo
                  ? 'rgba(14, 138, 150, 0.22)'
                  : 'rgba(31, 157, 85, 0.22)',
                color: isDemo ? '#5eead4' : '#86efac',
              }}
            >
              {isDemo ? t.header.demo : t.header.live}
            </span>

            {authReady && (
              <button
                type="button"
                disabled={authBusy}
                onClick={handleAuthAction}
                className="min-h-[38px] px-2.5 rounded-lg bg-[#0c151d] border border-white/15 text-xs font-semibold text-white hover:border-white/35 transition-colors cursor-pointer whitespace-nowrap"
              >
                {authUser ? 'Sign out' : 'Sign in'}
              </button>
            )}

            <select
              aria-label={t.header.language}
              value={lang}
              onChange={(e) => setLang(e.target.value as LanguageCode)}
              className="min-h-[38px] px-2 rounded-lg bg-[#0c151d] border border-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              <option value="en">EN</option>
              <option value="hi">हिं</option>
              <option value="mr">मर</option>
            </select>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? t.header.unmute : t.header.mute}
              title={muted ? t.header.unmute : t.header.mute}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {muted ? (
                <VolumeOffIcon className="w-4 h-4" />
              ) : (
                <VolumeOnIcon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setTheme((th) => (th === 'light' ? 'dark' : 'light'))}
              aria-label={
                theme === 'light' ? t.header.darkTheme : t.header.lightTheme
              }
              title={theme === 'light' ? t.header.darkTheme : t.header.lightTheme}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {theme === 'light' ? (
                <MoonIcon className="w-4 h-4" />
              ) : (
                <SunIcon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Page content */}
      <div className="flex-1">
        {route.section === null ? (
          <Landing
            lastSection={lastSection}
            authUid={authUid}
            onSelectSection={(sec) => navigate(sec, 'live')}
            t={t}
          />
        ) : (
          <SectionWorkspace
            section={route.section}
            tab={route.tab}
            authUid={authUid}
            onNavigate={navigate}
            muted={muted}
            t={t}
          />
        )}
      </div>
    </div>
  );
}

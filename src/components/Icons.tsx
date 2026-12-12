import React from 'react';

export function BrandShieldIcon({ className = 'w-8 h-8' }: { className?: string }) {
  const gradId = React.useId();
  const goldGradId = React.useId();
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="6" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#129AA6" />
          <stop offset="55%" stopColor="#0E747E" />
          <stop offset="100%" stopColor="#166534" />
        </linearGradient>
        <linearGradient id={goldGradId} x1="20" y1="9" x2="20" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#D99B16" />
        </linearGradient>
      </defs>

      {/* Outer Shield */}
      <path
        d="M20 3.2L6.5 8.4V18.3C6.5 26.8 12.2 33.9 20 36.2C27.8 33.9 33.5 26.8 33.5 18.3V8.4L20 3.2Z"
        fill={`url(#${gradId})`}
        stroke="#5EEAD4"
        strokeOpacity="0.45"
        strokeWidth="1.4"
      />
      {/* Inner protective rim */}
      <path
        d="M20 5.6L9 9.9V18.1C9 25.1 13.6 31.1 20 33.2C26.4 31.1 31 25.1 31 18.1V9.9L20 5.6Z"
        stroke="#FCD34D"
        strokeOpacity="0.4"
        strokeWidth="1"
      />

      {/* Sensor telemetry arcs */}
      <path
        d="M12.2 14.5C13.5 12.7 15.6 11.5 18 11.2M27.8 14.5C26.5 12.7 24.4 11.5 22 11.2"
        stroke="#A7F3D0"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />

      {/* Golden Harvest Stalk & Grains */}
      <path
        d="M20 29.5V11.5"
        stroke={`url(#${goldGradId})`}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M20 15.5C17 15.5 14.8 13.7 14.8 11.2C17.4 11.2 20 13 20 15.5Z"
        fill={`url(#${goldGradId})`}
      />
      <path
        d="M20 15.5C23 15.5 25.2 13.7 25.2 11.2C22.6 11.2 20 13 20 15.5Z"
        fill={`url(#${goldGradId})`}
      />
      <path
        d="M20 20.5C16.6 20.5 14.2 18.5 14.2 15.8C17.1 15.8 20 17.8 20 20.5Z"
        fill={`url(#${goldGradId})`}
      />
      <path
        d="M20 20.5C23.4 20.5 25.8 18.5 25.8 15.8C22.9 15.8 20 17.8 20 20.5Z"
        fill={`url(#${goldGradId})`}
      />
      <path
        d="M20 25.5C17.1 25.5 15 23.7 15 21.4C17.6 21.4 20 23.1 20 25.5Z"
        fill="#FDE68A"
      />
      <path
        d="M20 25.5C22.9 25.5 25 23.7 25 21.4C22.4 21.4 20 23.1 20 25.5Z"
        fill="#FDE68A"
      />
      {/* Top grain tip */}
      <path
        d="M20 11.8C18.5 10.2 18.5 8.1 20 6.8C21.5 8.1 21.5 10.2 20 11.8Z"
        fill="#FDE68A"
      />
    </svg>
  );
}

export function OnionIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 4C14 6.5 12.5 7.8 12.5 7.8M14 4C14 6.5 15.5 7.8 15.5 7.8M14 4V2.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M14 7.5C9.2 9.4 6 13.1 6 17.3C6 21.5 9.6 24.5 14 24.5C18.4 24.5 22 21.5 22 17.3C22 13.1 18.8 9.4 14 7.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M14 8.2C11.4 10.7 10.2 13.8 10.2 17.3C10.2 20.4 11.8 22.8 14 24.1M14 8.2C16.6 10.7 17.8 13.8 17.8 17.3C17.8 20.4 16.2 22.8 14 24.1"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeOpacity="0.7"
      />
    </svg>
  );
}

export function WheatIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 25V6"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M14 19C10.8 19 8.5 16.9 8.5 14C11.5 14 14 16.1 14 19Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M14 19C17.2 19 19.5 16.9 19.5 14C16.5 14 14 16.1 14 19Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M14 13.5C11 13.5 9 11.6 9 9C11.8 9 14 10.9 14 13.5Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M14 13.5C17 13.5 19 11.6 19 9C16.2 9 14 10.9 14 13.5Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M14 8C12.3 6.5 12.3 4.2 14 3C15.7 4.2 15.7 6.5 14 8Z"
        fill="currentColor"
        fillOpacity="0.24"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export function FanIcon({
  active = false,
  className = 'w-5 h-5',
}: {
  active?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={`${className} ${active ? 'fan-spin' : ''}`}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
      <path
        d="M12 9.8C12 6.5 14.5 3.5 16.5 4.5C18 5.2 16 8.8 13.8 10.6"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M14.2 12C17.5 12 20.5 14.5 19.5 16.5C18.8 18 15.2 16 13.4 13.8"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M12 14.2C12 17.5 9.5 20.5 7.5 19.5C6 18.8 8 15.2 10.2 13.4"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M9.8 12C6.5 12 3.5 9.5 4.5 7.5C5.2 6 8.8 8 10.6 10.2"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function EarIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M6.5 10.5C6.5 6.8 9.2 4 12.8 4C16.2 4 18.5 6.4 18.5 9.6C18.5 12.2 16.7 13.6 15.4 15.2C14.3 16.5 14.1 18.5 12.4 19.5C10.9 20.4 8.8 19.8 8.4 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M10.2 10.5C10.2 8.7 11.4 7.5 12.8 7.5C14.2 7.5 15 8.5 15 9.8C15 11.2 13.6 12 12.5 13.3"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function NoseIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 4V13.2C12 14.8 10.8 16.2 9.4 16.5C8 16.8 7.2 18 8 19.2C8.7 20.2 10.5 20 12 19.3C13.5 20 15.3 20.2 16 19.2C16.8 18 16 16.8 14.6 16.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 8C7.2 7 8.4 8.5 7.6 9.8M18 8C16.8 7 15.6 8.5 16.4 9.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SunIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 2V4M12 20V22M4.93 4.93L6.34 6.34M17.66 17.66L19.07 19.07M2 12H4M20 12H22M4.93 19.07L6.34 17.66M17.66 6.34L19.07 4.93"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MoonIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function VolumeOnIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M11 5L6 9H3V15H6L11 19V5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 8.5C16.5 9.5 17 10.7 17 12C17 13.3 16.5 14.5 15.5 15.5M18.5 6C20.2 7.7 21 9.8 21 12C21 14.2 20.2 16.3 18.5 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function VolumeOffIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M11 5L6 9H3V15H6L11 19V5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M16 9L21 15M21 9L16 15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function NavIcon({
  tab,
  className = 'w-5 h-5',
}: {
  tab: 'live' | 'alerts' | 'history' | 'insights' | 'device' | 'about';
  className?: string;
}) {
  switch (tab) {
    case 'live':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3 12H7L10 5L14 19L17 12H21"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'alerts':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M18 15V11C18 7.7 15.3 5 12 5C8.7 5 6 7.7 6 11V15L4 17V18H20V17L18 15Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M10 20C10.5 21 11.2 21.5 12 21.5C12.8 21.5 13.5 21 14 20"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'history':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 19V5M4 19H20"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M7 15L11 10L15 13L19 7"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'insights':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 17L10 11L14 14L20 7"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15 7H20V12"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'device':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect
            x="6"
            y="6"
            width="12"
            height="12"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M9 2V6M15 2V6M9 18V22M15 18V22M2 9H6M2 15H6M18 9H22M18 15H22"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'about':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M12 11V16M12 8H12.01"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

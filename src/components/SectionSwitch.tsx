import React from 'react';
import type { LocaleBundle } from '../i18n';
import type { SectionId } from '../types';
import { OnionIcon, WheatIcon } from './Icons';

interface SectionSwitchProps {
  current: SectionId;
  onChange: (next: SectionId) => void;
  t: LocaleBundle;
}

export function SectionSwitch({ current, onChange, t }: SectionSwitchProps) {
  return (
    <div
      className="inline-flex items-center p-1 rounded-xl bg-[#0c151d] border border-white/10"
      role="group"
      aria-label="Storage category"
    >
      <button
        type="button"
        onClick={() => onChange('onion_potato')}
        className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          current === 'onion_potato'
            ? 'bg-[#B5483A] text-white'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        <OnionIcon className="w-4 h-4" />
        <span>{t.sections.onion_potato.shortName}</span>
      </button>
      <button
        type="button"
        onClick={() => onChange('grain')}
        className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          current === 'grain'
            ? 'bg-[#D9A21B] text-[#14202b]'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        <WheatIcon className="w-4 h-4" />
        <span>{t.sections.grain.shortName}</span>
      </button>
    </div>
  );
}

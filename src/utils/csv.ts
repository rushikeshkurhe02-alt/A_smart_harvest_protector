import { SECTION_CONFIG } from '../config';
import type { SectionAlert, SectionId, SectionReading } from '../types';

function escapeCsvCell(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCsvFile(filename: string, csvText: string): void {
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatTodayDateSlug(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function exportReadingsCsv<S extends SectionId>(
  section: S,
  readings: SectionReading<S>[]
): void {
  const cfg = SECTION_CONFIG[section];
  const header = cfg.csvColumns.join(',');
  const rows = readings.map((r) => {
    const iso = new Date(r.t).toISOString();
    if (section === 'onion_potato') {
      const row = r as SectionReading<'onion_potato'>;
      return [
        iso,
        row.temp,
        row.hum,
        row.dist,
        row.fill,
        row.gasRaw,
        row.gasIdx,
        row.lvl,
      ]
        .map(escapeCsvCell)
        .join(',');
    }
    const row = r as SectionReading<'grain'>;
    return [
      iso,
      row.temp,
      row.hum,
      row.dist,
      row.fill,
      row.gasRaw,
      row.gasIdx,
      row.snd,
      row.sndBase,
      row.lvl,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  const csv = [header, ...rows].join('\n');
  const filename = `${cfg.csvPrefix}_${formatTodayDateSlug()}.csv`;
  downloadCsvFile(filename, csv);
}

export function exportAlertsCsv<S extends SectionId>(
  section: S,
  alerts: SectionAlert<S>[]
): void {
  const cfg = SECTION_CONFIG[section];
  const cols =
    section === 'onion_potato'
      ? ['timestamp_iso', 'level', 'why', 'gas_index', 'temp_c', 'humidity_pct']
      : ['timestamp_iso', 'level', 'why', 'gas_index', 'sound_dbfs', 'temp_c', 'humidity_pct'];

  const rows = alerts.map((a) => {
    const iso = new Date(a.t).toISOString();
    if (section === 'onion_potato') {
      const al = a as SectionAlert<'onion_potato'>;
      return [iso, al.lvl, al.why, al.gasIdx, al.temp, al.hum]
        .map(escapeCsvCell)
        .join(',');
    }
    const al = a as SectionAlert<'grain'>;
    return [iso, al.lvl, al.why, al.gasIdx, al.snd, al.temp, al.hum]
      .map(escapeCsvCell)
      .join(',');
  });

  const csv = [cols.join(','), ...rows].join('\n');
  const filename = `${cfg.csvPrefix}_alerts_${formatTodayDateSlug()}.csv`;
  downloadCsvFile(filename, csv);
}

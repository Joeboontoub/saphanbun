import type { Satang } from './types';

export const baht = (b: number): Satang => Math.round(b * 100);

export function money(s: Satang): string {
  return (s / 100).toLocaleString('en-US', {
    minimumFractionDigits: s % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export const shortDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });

export const longDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' });

export const dateTime = (iso: string): string =>
  `${longDate(iso)} เวลา ${new Date(iso).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.`;

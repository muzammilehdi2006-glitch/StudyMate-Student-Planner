import { SubjectAccent } from '../types/planner';

export function formatReadableDate(isoDate: string): string {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTodayFull(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayWeekday(): string {
  return new Date().toLocaleDateString('en-US', { weekday: 'long' });
}

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function isOverdue(isoDate: string, completed: boolean): boolean {
  if (completed || !isoDate) return false;
  return isoDate < getTodayIso();
}

export const SUBJECT_ACCENT_STYLES: Record<
  SubjectAccent,
  {
    text: string;
    softBg: string;
    bar: string;
    iconText: string;
    border: string;
  }
> = {
  blue: {
    text: 'text-blue-700',
    softBg: 'bg-blue-50',
    bar: 'bg-blue-500',
    iconText: 'text-blue-600',
    border: 'border-blue-200/80',
  },
  purple: {
    text: 'text-purple-700',
    softBg: 'bg-purple-50',
    bar: 'bg-purple-600',
    iconText: 'text-purple-600',
    border: 'border-purple-200/80',
  },
  sky: {
    text: 'text-sky-700',
    softBg: 'bg-sky-50',
    bar: 'bg-sky-500',
    iconText: 'text-sky-600',
    border: 'border-sky-200/80',
  },
  indigo: {
    text: 'text-indigo-700',
    softBg: 'bg-indigo-50',
    bar: 'bg-indigo-500',
    iconText: 'text-indigo-600',
    border: 'border-indigo-200/80',
  },
  violet: {
    text: 'text-violet-700',
    softBg: 'bg-violet-50',
    bar: 'bg-violet-500',
    iconText: 'text-violet-600',
    border: 'border-violet-200/80',
  },
};

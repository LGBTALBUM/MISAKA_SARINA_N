export const CALENDAR_TIME_ZONE = 'Asia/Taipei';
export const CALENDAR_API = 'https://calendar.siacone.art/api/v1';

const clockFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: CALENDAR_TIME_ZONE,
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit',
  hourCycle: 'h23',
});

const pad = (value: number) => String(value).padStart(2, '0');
const formatYear = (value: number) => (value < 0 ? '-' : '') + pad(Math.abs(value));

export function clockSnapshot(now = new Date()) {
  const parts = Object.fromEntries(clockFormat.formatToParts(now).map(({type, value}) => [type, value]));
  const { year, month, day, hour, minute, second } = parts;
  return {
    date: `${year}-${month}-${day}`,
    ad: `${day}/${month}/${year.slice(-2)}`,
    time: `${hour}:${minute}:${second}`,
  };
}

export function formatCarterDate(payload: unknown, expectedDate: string): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const { ad, cc } = payload as {
    ad?: { date?: unknown };
    cc?: { year?: unknown; month?: unknown; day27?: unknown; part?: unknown };
  };
  if (ad?.date !== expectedDate || !cc) return null;
  const { year, month, day27, part } = cc;
  if (typeof year !== 'number' || !Number.isInteger(year) ||
      typeof month !== 'number' || !Number.isInteger(month) || month < 1 ||
      typeof day27 !== 'number' || !Number.isInteger(day27) || day27 < 1 ||
      (part !== 'A' && part !== 'B' && part !== '/')) return null;

  const dayType = month === 1 && day27 === 1 && part === '/'
    ? 'First Day'
    : part === '/' ? 'Special Day' : `Day ${part}`;
  return `${formatYear(year)}/${pad(month)}/${pad(day27)}/${dayType}`;
}

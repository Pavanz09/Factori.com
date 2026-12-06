export type CountdownParts = {
  totalMs: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
};

export function getCountdownParts(
  targetTimestamp: number,
  nowTimestamp: number = Date.now(),
): CountdownParts {
  const remaining = Math.max(0, targetTimestamp - nowTimestamp);
  const totalSeconds = Math.floor(remaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: remaining,
    hours,
    minutes,
    seconds,
    isExpired: remaining <= 0,
  };
}

function padTwo(value: number): string {
  return value < 10 ? `0${value}` : `${value}`;
}

export function formatCountdown(
  targetTimestamp: number,
  nowTimestamp: number = Date.now(),
): string {
  const { hours, minutes, seconds, isExpired } = getCountdownParts(
    targetTimestamp,
    nowTimestamp,
  );
  if (isExpired) {
    return '00:00:00';
  }
  return `${padTwo(hours)}:${padTwo(minutes)}:${padTwo(seconds)}`;
}

export function getLocalDateKey(nowTimestamp: number = Date.now()): string {
  const d = new Date(nowTimestamp);
  const year = d.getFullYear();
  const month = padTwo(d.getMonth() + 1);
  const day = padTwo(d.getDate());
  return `${year}-${month}-${day}`;
}

export function getShiftedLocalDateKey(dayOffset: number = 0): string {
  return getLocalDateKey(Date.now() + dayOffset * 24 * 60 * 60 * 1000);
}

export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const prev = new Date(y, m - 1, d - 1);
  return getLocalDateKey(prev.getTime());
}

export function getNextLocalMidnight(nowTimestamp: number = Date.now()): number {
  const d = new Date(nowTimestamp);
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 0);
  return next.getTime();
}

export const NEW_YEAR_2027_MS = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();

export type CountdownParts = {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isMidnight: boolean;
};

export function getCountdown(
  now: number = Date.now(),
  target: number = NEW_YEAR_2027_MS,
): CountdownParts {
  const totalMs = Math.max(0, target - now);
  const totalSeconds = Math.floor(totalMs / 1000);

  return {
    totalMs,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    isMidnight: totalMs === 0,
  };
}

export function pad2(value: number): string {
  return value.toString().padStart(2, "0");
}

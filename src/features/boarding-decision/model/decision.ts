export const SECONDS_PER_MINUTE = 60;

/** @returns The boarding estimate for a fresh arrival and valid travel times. */
export const decideBoarding = (seconds: number | null, walk: number, fast: number, buffer = 0) => {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0 ||
      !Number.isFinite(buffer) || buffer < 0 || !Number.isFinite(walk) || !(fast > 0 && fast <= walk)) return '판단 불가';
  const available = seconds - buffer * SECONDS_PER_MINUTE;
  if (available >= walk * SECONDS_PER_MINUTE) return '여유';
  return available >= fast * SECONDS_PER_MINUTE ? '임박' : '어려움';
};

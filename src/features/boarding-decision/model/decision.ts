export const SECONDS_PER_MINUTE = 60;

/** @returns The boarding estimate for a fresh arrival and valid travel times. */
export const decideBoarding = (seconds: number | null, walk: number, fast: number) => {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0 ||
      !Number.isFinite(walk) || !(fast > 0 && fast <= walk)) return '판단 불가';
  if (seconds >= walk * SECONDS_PER_MINUTE) return '여유';
  return seconds >= fast * SECONDS_PER_MINUTE ? '임박' : '어려움';
};

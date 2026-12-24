export const REGIONS = [
  { value: '26', label: '울산' },
  { value: '21', label: '부산' },
] as const;

export const POLL_MS = 10_000;

/** @returns The server-validated TAGO payload. */
export const readBus = async (params: Record<string, string>, signal: AbortSignal, path = '/api/bus') => {
  const url = new URL(path, window.location.origin);
  url.search = new URLSearchParams(params).toString();
  const response = await fetch(url, { signal, cache: 'no-store' });
  if (!response.ok) throw new Error('버스 정보를 가져오지 못했습니다.');
  const payload: unknown = await response.json();
  return payload;
};

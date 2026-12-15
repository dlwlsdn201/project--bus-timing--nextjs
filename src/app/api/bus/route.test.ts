// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest';
import { GET } from './route';

const STOPS = [
  { nodeid: 'USB192021121', nodeno: 21121, nodenm: '다운중학교', gpslati: 35.56836, gpslong: 129.26897 },
  { nodeid: 'USB192021122', nodeno: 21122, nodenm: '다운중학교', gpslati: 35.56816, gpslong: 129.26996 },
];

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('shows opposite reference directions when both stop route requests fail', async () => {
  vi.stubEnv('TAGO_SERVICE_KEY', 'test-key');
  vi.stubGlobal('fetch', vi.fn(async (url: URL) => url.pathname.endsWith('getSttnNoList')
    ? Response.json({ response: { header: { resultCode: '00' }, body: {
        totalCount: STOPS.length, items: { item: STOPS },
      } } })
    : new Response(null, { status: 503 })));

  const url = new URL('http://localhost/api/bus');
  url.search = new URLSearchParams({ city: '26', name: '다운중학교' }).toString();
  const response = await GET(new Request(url));

  expect(await response.json()).toEqual([
    { ...STOPS[0], directionIsReference: true, directions: [{ route: '318', destination: '삼남신화' }] },
    { ...STOPS[1], directionIsReference: true, directions: [{ route: '318', destination: '명촌차고지' }] },
  ]);
});

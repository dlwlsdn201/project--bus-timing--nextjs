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

it('sorts arrivals by natural route name order before arrival time', async () => {
  vi.stubEnv('TAGO_SERVICE_KEY', 'test-key');
  const nodeid = STOPS[0].nodeid;
  const arrivals = [
    { nodeid, routeid: 'ten', routeno: '10', arrtime: 30 },
    { nodeid, routeid: 'two', routeno: '2', arrtime: 90 },
    { nodeid, routeid: 'two', routeno: '2', arrtime: 45 },
  ];
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({
    response: { header: { resultCode: '00' }, body: {
      totalCount: arrivals.length, items: { item: arrivals },
    } },
  })));

  const response = await GET(new Request(`http://localhost/api/bus?city=26&stop=${nodeid}`));

  expect(await response.json()).toMatchObject([arrivals[2], arrivals[1], arrivals[0]]);
});

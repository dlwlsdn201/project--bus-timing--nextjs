// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest';
import { GET } from './route';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it.each([
  [600, '2230', '06:00', '22:30'],
  [null, '2460', null, null],
  ['', '06:30', null, '06:30'],
])('validates route service hours %s and %s', async (start, end, first, last) => {
  vi.stubEnv('TAGO_ROUTE_SERVICE_KEY', 'test-key');
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({
    response: { header: { resultCode: '00' }, body: { items: { item: {
      routeid: 'demo', startvehicletime: start, endvehicletime: end,
    } } } },
  })));
  const result = await GET(new Request('http://localhost/api/bus-route?city=26&route=demo&schedule=1'));
  expect(await result.json()).toEqual({ startvehicletime: first, endvehicletime: last });
});

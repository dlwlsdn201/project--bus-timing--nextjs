import { z } from 'zod';
import { busPositionSchema, routeStopSchema, scheduleSchema } from '@/entities/bus-route';
import { REGIONS } from '@/shared/api';

const BASE_URL = 'https://apis.data.go.kr/1613000/';
const PAGE_SIZE = 100;
const REQUEST_TIMEOUT_MS = 15_000;
const responseSchema = z.object({
  response: z.object({
    header: z.object({ resultCode: z.literal('00') }),
    body: z.object({ totalCount: z.number().int().nonnegative(), items: z.unknown() }),
  }),
});
const ENDPOINTS = {
  schedule: 'BusRouteInfoInqireService/getRouteInfoIem',
  stops: 'BusRouteInfoInqireService/getRouteAcctoThrghSttnList',
  positions: 'BusLcInfoInqireService/getRouteAcctoBusLcList',
};

/** @returns Service hours, ordered route stops or vehicle positions reported by TAGO. */
export const GET = async (request: Request) => {
  const params = new URL(request.url).searchParams;
  const city = params.get('city');
  const routeId = params.get('route');
  const schedule = params.get('schedule') === '1';
  const positions = params.get('positions') === '1';
  if (schedule && positions) return Response.json(null, { status: 400 });
  if (!city || !REGIONS.some(region => region.value === city) ||
      !routeId || !/^[A-Za-z0-9_-]{1,40}$/.test(routeId)) {
    return Response.json(null, { status: 400 });
  }
  const serviceKey = process.env[positions ? 'TAGO_POSITION_SERVICE_KEY' : 'TAGO_ROUTE_SERVICE_KEY']
    ?? process.env.TAGO_SERVICE_KEY;
  if (!serviceKey) return Response.json(null, { status: 503 });

  const url = new URL(schedule ? ENDPOINTS.schedule : positions ? ENDPOINTS.positions : ENDPOINTS.stops, BASE_URL);
  url.search = new URLSearchParams({
    serviceKey, cityCode: city, routeId, _type: 'json', numOfRows: String(PAGE_SIZE),
  }).toString();
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]);
  const rows: unknown[] = [];
  try {
    if (schedule) {
      const response = await fetch(url, { signal, cache: 'no-store', redirect: 'error' });
      if (!response.ok) return Response.json(null, { status: 502 });
      const payload = await response.json();
      if (payload.response?.header?.resultCode !== '00') return Response.json(null, { status: 502 });
      const item = payload.response.body?.items?.item;
      const info = Array.isArray(item) ? item[0] : item;
      if (info?.routeid !== routeId) return Response.json(null, { status: 502 });
      return Response.json(scheduleSchema.parse(info));
    }
    for (let page = 1; ; page++) {
      url.searchParams.set('pageNo', String(page));
      const response = await fetch(url, { signal, cache: 'no-store', redirect: 'error' });
      if (!response.ok) return Response.json(null, { status: response.status === 403 ? 503 : 502 });
      const { response: { body } } = responseSchema.parse(await response.json());
      if (!body.totalCount) break;
      const { item } = z.object({ item: z.unknown() }).parse(body.items);
      rows.push(...(Array.isArray(item) ? item : [item]));
      if (page * PAGE_SIZE >= body.totalCount) break;
    }
    const parsed = (positions ? busPositionSchema : routeStopSchema).array().parse(rows);
    return Response.json(parsed.sort((a, b) => a.nodeord - b.nodeord), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch {
    return Response.json(null, { status: 502 });
  }
};

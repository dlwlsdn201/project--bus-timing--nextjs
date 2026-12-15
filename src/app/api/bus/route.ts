import { z } from 'zod';
import { arrivalSchema } from '@/entities/arrival';
import { stopSchema } from '@/entities/stop';
import { REGIONS } from '@/shared/api';

const ENDPOINT = {
  stops: 'BusSttnInfoInqireService/getSttnNoList',
  routes: 'BusSttnInfoInqireService/getSttnThrghRouteList',
  arrivals: 'ArvlInfoInqireService/getSttnAcctoArvlPrearngeInfoList',
};
const REQUEST_TIMEOUT_MS = 15_000;
const BUS_NAME_ORDER = new Intl.Collator('ko', { numeric: true });
const PAGE_SIZE = 100;
const MAX_NAME_LENGTH = 30;

// TAGO stop routes verified on 2026-12-15. Keep a labeled fallback for these opposite stops.
const VERIFIED_DIRECTIONS: Record<string, { route: string; destination: string }> = {
  USB192021121: { route: '318', destination: '삼남신화' },
  USB192021122: { route: '318', destination: '명촌차고지' },
};
const responseSchema = z.object({
  response: z.object({
    header: z.object({ resultCode: z.literal('00') }),
    body: z.object({ totalCount: z.number(), items: z.unknown() }),
  }),
});

const PROVIDER_URL = 'https://apis.data.go.kr/1613000/';
const routeSchema = z.object({
  routeid: z.string(),
  routeno: z.union([z.string(), z.number()]),
  endnodenm: z.string().trim().min(1),
  startnodenm: z.string().nullish(),
});

/** @returns Routes serving the stop, or null when the provider cannot confirm them. */
const readStopRoutes = async (params: URLSearchParams, nodeid: string) => {
  const url = new URL(ENDPOINT.routes, PROVIDER_URL);
  url.search = new URLSearchParams(params).toString();
  url.searchParams.delete('nodeNm');
  url.searchParams.delete('nodeId');
  url.searchParams.set('nodeid', nodeid);

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      redirect: 'error',
      cache: 'no-store',
    });
    if (!response.ok) return null;
    const { response: { body } } = responseSchema.parse(await response.json());
    if (!body.totalCount) return [];
    const { item } = z.object({ item: z.unknown() }).parse(body.items);
    return (Array.isArray(item) ? item : [item]).flatMap(row => {
      const parsed = routeSchema.safeParse(row);
      return parsed.success ? [parsed.data] : [];
    });
  } catch {
    return null;
  }
};

/** @returns Matching stops or arrivals without exposing provider credentials. */
export const GET = async (request: Request) => {
  const params = new URL(request.url).searchParams;
  const city = params.get('city');
  const name = params.get('name')?.trim();
  const stop = params.get('stop');
  const serviceKey = process.env.TAGO_SERVICE_KEY;
  if (!city || !REGIONS.some(({ value }) => city === value) ||
      (stop ? !/^[A-Za-z0-9_-]{1,30}$/.test(stop) : !name || name.length > MAX_NAME_LENGTH)) {
    return Response.json(null, { status: 400 });
  }
  if (!serviceKey) return Response.json(null, { status: 503 });

  const url = new URL(stop ? ENDPOINT.arrivals : ENDPOINT.stops, PROVIDER_URL);
  url.search = new URLSearchParams({
    serviceKey, cityCode: city, _type: 'json', numOfRows: String(PAGE_SIZE),
    ...(stop ? { nodeId: stop } : { nodeNm: name ?? '' }),
  }).toString();

  if (stop && params.get('routes') === '1') {
    const routes = await readStopRoutes(url.searchParams, stop);
    return routes ? Response.json(routes) : Response.json(null, { status: 502 });
  }

  try {
    const upstream = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      redirect: 'error',
    });
    if (!upstream.ok) return Response.json(null, { status: 502 });
    const { response: { body } } = responseSchema.parse(await upstream.json());
    if (!body.totalCount) return Response.json([]);
    const { item } = z.object({ item: z.unknown() }).parse(body.items);
    const rows = Array.isArray(item) ? item : [item];
    const result = stop
      ? arrivalSchema.array().parse(rows).filter(row => row.nodeid === stop)
          .sort((a, b) => BUS_NAME_ORDER.compare(String(a.routeno), String(b.routeno))
            || (a.arrtime ?? Infinity) - (b.arrtime ?? Infinity))
      : await (async () => {
          const stops = stopSchema.array().parse(rows);
          const routeLists = await Promise.all(stops.map(current =>
            stops.some(other => other.nodeid !== current.nodeid && other.nodenm === current.nodenm)
              ? readStopRoutes(url.searchParams, current.nodeid)
              : undefined));
          return stops.map((current, index) => {
            const routes = routeLists[index];
            if (routes === undefined) return current;
            const otherLists = routeLists.filter((_, other) =>
              index !== other && stops[other].nodenm === current.nodenm);
            const shared = new Set(otherLists.flatMap(list => list?.map(route => route.routeid) ?? []));
            const directions = (routes ?? []).filter(route => !shared.has(route.routeid))
              .map(route => ({ route: String(route.routeno), destination: route.endnodenm }));
            const verified = Object.hasOwn(VERIFIED_DIRECTIONS, current.nodeid)
              ? VERIFIED_DIRECTIONS[current.nodeid]
              : undefined;
            if (verified && (!directions.length || otherLists.some(list => !list?.length))) {
              const matchingRoute = directions.find(direction => direction.route === verified.route);
              return { ...current, directions: [matchingRoute ?? verified], directionIsReference: !matchingRoute };
            }

            // Prefer route numbers for which the opposite stop has a distinct service.
            const oppositeNumbers = new Set(otherLists.flatMap(list => list?.map(route => String(route.routeno)) ?? []));
            directions.sort((a, b) => Number(oppositeNumbers.has(b.route)) - Number(oppositeNumbers.has(a.route)));
            return { ...current, directions };
          });
        })();
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json(null, { status: 502 });
  }
};

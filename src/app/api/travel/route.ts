import { z } from 'zod';
import { searchSchema, routeSchema, placesSchema, secondsSchema } from '@/entities/travel';

const BASE_URL = 'https://apis.openapi.sk.com/tmap/';
const COORD_TYPE = 'WGS84GEO';
const TIMEOUT_MS = 10000;
const PLACE_LIMIT = 5;
const requestSchema = z.union([searchSchema, routeSchema]);

/** @returns Departure candidates or pedestrian duration from TMAP. */
export const POST = async (request: Request) => {
  const appKey = process.env.TMAP_APP_KEY;
  if (!appKey) return Response.json(null, { status: 503 });
  const input = requestSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json(null, { status: 400 });
  const options = {
    headers: { appKey, Accept: 'application/json', 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(TIMEOUT_MS), cache: 'no-store', redirect: 'error',
  } as const;
  try {
    if ('keyword' in input.data) {
      const url = new URL('pois?version=1', BASE_URL);
      url.searchParams.set('searchKeyword', input.data.keyword);
      url.searchParams.set('count', String(PLACE_LIMIT));
      url.searchParams.set('resCoordType', COORD_TYPE);
      const response = await fetch(url, options);
      if (response.status === 204) return Response.json([]);
      if (!response.ok) return Response.json(null, { status: 502 });
      const result = await response.json();
      const pois = z.array(z.object({
        name: z.string(), frontLon: z.string().min(1), frontLat: z.string().min(1),
        upperAddrName: z.string(), middleAddrName: z.string(), lowerAddrName: z.string(),
      })).parse(result.searchPoiInfo.pois.poi);
      return Response.json(placesSchema.parse(pois.map(poi => ({
        name: poi.name, x: Number(poi.frontLon), y: Number(poi.frontLat),
        address: [poi.upperAddrName, poi.middleAddrName, poi.lowerAddrName].join(' '),
      }))));
    }
    const { start, end } = input.data;
    const response = await fetch(new URL('routes/pedestrian?version=1', BASE_URL), {
      ...options, method: 'POST',
      body: JSON.stringify({
        startX: start.x, startY: start.y, endX: end.x, endY: end.y,
        startName: 'Origin', endName: 'Stop', reqCoordType: COORD_TYPE, resCoordType: COORD_TYPE,
      }),
    });
    if (!response.ok) return Response.json(null, { status: 502 });
    const result = await response.json();
    return Response.json(secondsSchema.parse(result.features[0].properties.totalTime));
  } catch {
    return Response.json(null, { status: 502 });
  }
};

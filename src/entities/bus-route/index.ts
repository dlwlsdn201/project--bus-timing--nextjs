import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { POLL_MS, readBus } from '@/shared/api';

const ROUTE_CACHE_MS = 30 * 60_000;
const POSITION_RETRY_MS = POLL_MS * 3;
const serviceTime = z.union([z.string(), z.number()]).transform(value => {
  const raw = String(value).trim();
  if (!/^(?:\d{1,4}|\d{2}:\d{2})$/.test(raw)) return null;
  const time = raw.replace(':', '').padStart(4, '0');
  return /^(?:[01]\d|2[0-3])[0-5]\d$/.test(time) ? time.slice(0, 2) + ':' + time.slice(2) : null;
}).catch(null);
export const scheduleSchema = z.object({
  startvehicletime: serviceTime,
  endvehicletime: serviceTime,
});
export const routeStopSchema = z.object({
  nodeid: z.string(),
  nodenm: z.string(),
  nodeno: z.union([z.string(), z.number()]).nullish(),
  nodeord: z.number().int(),
});
export const busPositionSchema = routeStopSchema.pick({ nodeid: true, nodeord: true });
export const routeTerminusSchema = z.object({
  routeid: z.string(),
  startnodenm: z.string().nullish(),
  endnodenm: z.string().nullish(),
});

/** @returns Cached route stops and independently refreshed vehicle positions. */
export const useBusRoute = (city: string, route: string, isOpen: boolean) => {
  const stops = useQuery({
    queryKey: ['route-stops', city, route],
    queryFn: async ({ signal }) => routeStopSchema.array().parse(
      await readBus({ city, route }, signal, '/api/bus-route')),
    staleTime: ROUTE_CACHE_MS,
    gcTime: ROUTE_CACHE_MS,
    retry: false,
  });
  const schedule = useQuery({
    queryKey: ['route-schedule', city, route],
    queryFn: async ({ signal }) => scheduleSchema.parse(
      await readBus({ city, route, schedule: '1' }, signal, '/api/bus-route')),
    enabled: isOpen,
    staleTime: ROUTE_CACHE_MS,
    retry: false,
  });
  const positions = useQuery({
    queryKey: ['route-positions', city, route],
    queryFn: async ({ signal }) => busPositionSchema.array().parse(
      await readBus({ city, route, positions: '1' }, signal, '/api/bus-route')),
    enabled: isOpen,
    retry: false,
    staleTime: POLL_MS,
    refetchInterval: query => query.state.error ? POSITION_RETRY_MS : POLL_MS,
    refetchIntervalInBackground: false,
  });
  return { stops, positions, schedule };
};

/** @returns Terminus names shared by arrival rows at the same stop. */
export const useRouteTermini = (city: string, stop: string, enabled: boolean) =>
  useQuery({
    queryKey: ['route-termini', city, stop],
    queryFn: async ({ signal }) => routeTerminusSchema.array().parse(
      await readBus({ city, stop, routes: '1' }, signal)),
    enabled,
    staleTime: ROUTE_CACHE_MS,
    retry: false,
  });

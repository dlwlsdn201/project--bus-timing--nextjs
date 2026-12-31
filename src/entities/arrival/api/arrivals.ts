import { z } from 'zod';
import { readBus } from '@/shared/api';

export const arrivalSchema = z.object({
  nodeid: z.string(),
  routeid: z.string(),
  routeno: z.union([z.string(), z.number()]),
  routetp: z.string().trim().min(1).catch('미분류'),
  arrtime: z.number().nonnegative().nullable().catch(null),
  arrprevstationcnt: z.number().nonnegative().nullable().catch(null),
});

/** @returns Arrivals for the selected stop. */
export const readArrivals = async (city: string, stop: string, signal: AbortSignal) =>
  arrivalSchema.array().parse(await readBus({ city, stop }, signal));

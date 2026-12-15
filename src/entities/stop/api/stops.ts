import { z } from 'zod';
import { readBus } from '@/shared/api';

export const stopSchema = z.object({
  nodeid: z.string().min(1),
  nodenm: z.string(),
  nodeno: z.union([z.string(), z.number()]).nullish(),
  gpslati: z.number(),
  gpslong: z.number(),
  directionIsReference: z.boolean().optional(),
  directions: z.array(z.object({ route: z.string(), destination: z.string() })).optional(),
});

export type Stop = z.infer<typeof stopSchema>;

/** @returns Matching stops for one region. */
export const readStops = async (city: string, name: string, signal: AbortSignal) =>
  stopSchema.array().parse(await readBus({ city, name }, signal));

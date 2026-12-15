import { z } from 'zod';

export const MAX_KEYWORD = 60;
const point = z.object({ x: z.number().min(-180).max(180), y: z.number().min(-90).max(90) });
export const searchSchema = z.object({ keyword: z.string().trim().min(1).max(MAX_KEYWORD) });
export const routeSchema = z.object({ start: point, end: point });
export const placesSchema = point.extend({ name: z.string(), address: z.string() }).array();
export const secondsSchema = z.number().positive();

/** @returns Validated places or walking duration without putting locations in the URL. */
const readTravel = async (input: unknown) => {
  const response = await fetch('/api/travel', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error('Travel request failed');
  return response.json();
};

/** @returns Matching departure points. */
export const readPlaces = async (keyword: string) =>
  placesSchema.parse(await readTravel({ keyword }));

/** @returns Walking time in seconds. */
export const readDuration = async (route: z.infer<typeof routeSchema>) =>
  secondsSchema.parse(await readTravel(routeSchema.parse(route)));

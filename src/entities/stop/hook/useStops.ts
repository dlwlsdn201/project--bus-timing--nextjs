import { useSuspenseQuery } from '@tanstack/react-query';
import { readStops } from '../api/stops';

/** @returns Search results keyed by city and submitted name. */
export const useStops = (city: string, name: string) =>
  useSuspenseQuery({
    queryKey: ['stops', city, name],
    queryFn: ({ signal }) => readStops(city, name, signal),
    retry: false,
  });

import { useSuspenseQuery } from '@tanstack/react-query';
import { POLL_MS } from '@/shared/api';
import { readArrivals } from '../api/arrivals';

/** @returns A foreground-only arrival query. */
export const useArrivals = (city: string, stop: string) =>
  useSuspenseQuery({
    queryKey: ['arrivals', city, stop],
    queryFn: ({ signal }) => readArrivals(city, stop, signal),
    retry: false,
    staleTime: POLL_MS * 2,
    refetchInterval: POLL_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: 'always',
    gcTime: 0,
  });

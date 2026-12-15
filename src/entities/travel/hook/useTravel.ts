import { useMutation } from '@tanstack/react-query';
import { readDuration, readPlaces } from '../api/readTravel';

/** @returns Explicit submissions only, without background retries. */
export const useTravel = () => ({
  places: useMutation({ mutationFn: readPlaces, gcTime: 0 }),
  duration: useMutation({ mutationFn: readDuration, gcTime: 0 }),
});

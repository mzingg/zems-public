import {useSyncExternalStore} from 'react';

const subscribeNever = () => () => undefined;

/** Returns `server` on the server and during hydration, then the value of `client` once hydrated. */
export function useClientValue<T>(client: () => T, server: T): T {
  return useSyncExternalStore(subscribeNever, client, () => server);
}

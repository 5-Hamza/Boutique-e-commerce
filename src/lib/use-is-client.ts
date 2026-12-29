"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/** True uniquement après hydratation, pour lire le panier persisté sans écart SSR. */
export function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

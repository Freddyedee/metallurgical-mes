"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * `false` hasta que la página es interactiva. Evita que un envío temprano recargue la
 * pantalla y pierda lo escrito.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

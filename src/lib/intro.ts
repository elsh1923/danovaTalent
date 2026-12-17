"use client";

import { useSyncExternalStore } from "react";

/** Tiny store so the hero can start its entrance exactly when the brand intro hands off. */
let done = false;
const subs = new Set<() => void>();
export const introDone = () => {
  if (done) return;
  done = true;
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => { subs.add(f); return () => subs.delete(f); };
export const useIntroDone = () => useSyncExternalStore(subscribe, () => done, () => false);

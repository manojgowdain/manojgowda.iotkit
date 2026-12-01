"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getSnapshot = () => window.location.host;
const getServerSnapshot = () => null;

export default function useSiteHost() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

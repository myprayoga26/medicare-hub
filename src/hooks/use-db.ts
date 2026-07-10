import { useSyncExternalStore } from "react";
import { db, subscribe, type DB } from "@/lib/mock-db";

export function useDb<T>(selector: (d: DB) => T): T {
  return useSyncExternalStore(
    (cb) => subscribe(cb),
    () => selector(db()),
    () => selector(db()),
  );
}

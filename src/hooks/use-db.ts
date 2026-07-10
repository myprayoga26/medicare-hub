/** React hook to re-render when mock DB mutates. */
import { useSyncExternalStore } from "react";
import { db, subscribe, type DB } from "@/lib/mock-db";

export function useDb<T>(selector: (d: DB) => T): T {
  return useSyncExternalStore(
    (cb) => {
      subscribe(cb);
      return () => subscribe(cb);
    },
    () => selector(db()),
    () => selector(db()),
  );
}

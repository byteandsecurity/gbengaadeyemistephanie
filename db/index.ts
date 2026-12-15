import "server-only";
import { createDb, createPool, type Db } from "./client";

type PoolInstance = ReturnType<typeof createPool>;

const globalForDb = globalThis as unknown as {
  __dbPool?: PoolInstance;
  __db?: Db;
};

export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getDb(): Db {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
        "DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.",
    );
  }

  if (!globalForDb.__dbPool) {
    globalForDb.__dbPool = createPool(url);
  }

  globalForDb.__db ??= createDb(globalForDb.__dbPool);
  return globalForDb.__db;
}
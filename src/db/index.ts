import { neon, Pool } from "@neondatabase/serverless";
import { drizzle as drizzleHttp } from "drizzle-orm/neon-http";
import { drizzle as drizzleServerless, type NeonDatabase } from "drizzle-orm/neon-serverless";
import {
  users,
  categories,
  products,
  carts,
  cartItems,
  orders,
  orderItems,
  trackingEvents,
} from "./schema";

const schema = {
  users,
  categories,
  products,
  carts,
  cartItems,
  orders,
  orderItems,
  trackingEvents,
};

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Run `neon deploy` or set DATABASE_URL in your environment.");
  }
  return url;
}

type DatabaseInstance = NeonDatabase<typeof schema>;

let cachedDb: DatabaseInstance | null = null;

/**
 * Lazily returns the stateless HTTP Drizzle client for one-shot serverless/edge queries.
 * Lazy construction avoids throwing during Next.js build when DATABASE_URL is absent.
 */
function getDb(): DatabaseInstance {
  if (!cachedDb) {
    const sql = neon(getDatabaseUrl());
    cachedDb = drizzleHttp(sql, { schema }) as unknown as DatabaseInstance;
  }
  return cachedDb;
}

export const db: DatabaseInstance = new Proxy({} as DatabaseInstance, {
  get(_target, prop) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export type TransactionClient = Parameters<Parameters<DatabaseInstance["transaction"]>[0]>[0];

/**
 * Runs a multi-statement interactive transaction over a short-lived WebSocket Pool,
 * closing the pool afterward so serverless/worker isolates never leak connections across requests.
 */
export async function withTransaction<T>(fn: (tx: TransactionClient) => Promise<T>): Promise<T> {
  const pool = new Pool({ connectionString: getDatabaseUrl() });
  try {
    const txDb = drizzleServerless(pool, { schema });
    return await txDb.transaction(fn);
  } finally {
    await pool.end();
  }
}

export {
  users,
  categories,
  products,
  carts,
  cartItems,
  orders,
  orderItems,
  trackingEvents,
  type User,
  type NewUser,
  type Category,
  type Product,
  type NewProduct,
  type Cart,
  type CartItem,
  type Order,
  type OrderItem,
  type TrackingEvent,
  type NewTrackingEvent,
} from "./schema";

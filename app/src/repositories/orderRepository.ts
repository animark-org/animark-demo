import { Order } from "../domain/entities.js";
import type { Cache, OrderRepository } from "../domain/ports.js";
import type { SqlClient } from "../infra/sqlDatabase.js";

/** Reads go through the cache first (cache-aside); writes invalidate it. */
export class CachedOrderRepository implements OrderRepository {
  constructor(private readonly db: SqlClient, private readonly cache: Cache) {}

  async findById(id: string): Promise<Order | null> {
    const cached = await this.cache.get<Order>(`order:${id}`);
    if (cached) return cached;
    const [row] = await this.db.query<{ id: string; customer_id: string }>(
      "SELECT id, customer_id FROM orders WHERE id = $1",
      [id],
    );
    if (!row) return null;
    const order = new Order(row.id, row.customer_id);
    await this.cache.set(`order:${id}`, order, 60);
    return order;
  }

  async listByCustomer(customerId: string): Promise<Order[]> {
    const rows = await this.db.query<{ id: string }>(
      "SELECT id FROM orders WHERE customer_id = $1",
      [customerId],
    );
    return rows.map((r) => new Order(r.id, customerId));
  }

  async save(order: Order): Promise<void> {
    await this.db.query("INSERT INTO orders (id, customer_id, status) VALUES ($1, $2, $3)", [
      order.id,
      order.customerId,
      order.status,
    ]);
    await this.cache.del(`order:${order.id}`);
  }
}

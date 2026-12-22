import { createServer } from "node:http";
import { PostgresClient } from "./infra/sqlDatabase.js";
import { RedisCache } from "./infra/redisCache.js";
import { RabbitQueue } from "./infra/eventQueue.js";
import { TidewaterPayClient } from "./infra/paymentGateway.js";
import { CachedOrderRepository } from "./repositories/orderRepository.js";
import { InventoryService } from "./services/inventoryService.js";
import { RiskService } from "./services/riskService.js";
import { OrderService, type PlaceOrderInput } from "./services/orderService.js";

const db = new PostgresClient(process.env.DATABASE_URL ?? "");
const orders = new CachedOrderRepository(db, new RedisCache());
const service = new OrderService(
  orders,
  new InventoryService(),
  new RiskService(),
  new TidewaterPayClient(process.env.PAYMENT_GATEWAY_URL ?? ""),
  new RabbitQueue(),
);

async function readJson(req: import("node:http").IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  return JSON.parse(Buffer.concat(chunks).toString() || "{}");
}

// Route -> OrderService -> OrderRepository -> PaymentGateway -> Queue
export const server = createServer(async (req, res) => {
  const send = (code: number, body: unknown) => {
    res.writeHead(code, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };

  if (req.method === "POST" && req.url === "/orders") {
    const order = await service.placeOrder((await readJson(req)) as PlaceOrderInput);
    return send(order.status === "PAID" ? 201 : 422, { id: order.id, status: order.status });
  }

  const match = req.url?.match(/^\/orders\/([\w-]+)$/);
  if (req.method === "GET" && match) {
    const order = await service.getOrder(match[1]);
    return order ? send(200, order) : send(404, { error: "not found" });
  }

  send(404, { error: "no route" });
});

server.listen(Number(process.env.PORT ?? 8080));

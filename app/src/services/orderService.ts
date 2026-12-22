import { Order, OrderLine, Customer } from "../domain/entities.js";
import type { MessageQueue, OrderRepository, PaymentGateway } from "../domain/ports.js";
import { validateCheckout } from "./checkoutValidation.js";
import type { InventoryService } from "./inventoryService.js";
import type { RiskService } from "./riskService.js";

export interface PlaceOrderInput {
  customerId: string;
  items: { productId: string; quantity: number; unitCents: number }[];
}

export class OrderService {
  constructor(
    private readonly orders: OrderRepository,
    private readonly inventory: InventoryService,
    private readonly risk: RiskService,
    private readonly payments: PaymentGateway,
    private readonly queue: MessageQueue,
  ) {}

  async placeOrder(input: PlaceOrderInput): Promise<Order> {
    const order = new Order(crypto.randomUUID(), input.customerId);
    for (const i of input.items) order.lines.push(new OrderLine(i.productId, i.quantity, i.unitCents));

    const customer = new Customer(input.customerId, "unknown@example.invalid");
    const result = await validateCheckout(order, customer, this.inventory, this.risk);
    if (!result.ok) {
      order.transition("REJECTED");
      await this.orders.save(order);
      await this.queue.publish("order.rejected", { id: order.id, reason: result.reason });
      return order;
    }

    for (const line of order.lines) await this.inventory.reserve(line.productId, line.quantity);
    order.transition("RESERVED");

    const payment = await this.payments.charge(order.id, order.totalCents);
    order.transition(payment.approved ? "PAID" : "REJECTED");
    await this.orders.save(order);
    await this.queue.publish(payment.approved ? "order.paid" : "order.payment_failed", { id: order.id });
    return order;
  }

  getOrder(id: string): Promise<Order | null> {
    return this.orders.findById(id);
  }
}

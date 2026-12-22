import type { Order, Payment } from "./entities.js";

export interface Repository<T> {
  findById(id: string): Promise<T | null>;
  save(item: T): Promise<void>;
}

export interface OrderRepository extends Repository<Order> {
  listByCustomer(customerId: string): Promise<Order[]>;
}

export interface Cache {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
}

export interface MessageQueue {
  publish(topic: string, payload: unknown): Promise<void>;
}

export interface PaymentGateway {
  charge(orderId: string, amountCents: number): Promise<Payment>;
}

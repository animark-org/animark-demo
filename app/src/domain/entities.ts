export type OrderStatus = "PENDING" | "RESERVED" | "PAID" | "REJECTED" | "SHIPPED";

export interface Entity {
  readonly id: string;
}

export interface Auditable {
  createdAt: Date;
  touch(): void;
}

export abstract class BaseEntity implements Entity, Auditable {
  createdAt = new Date();
  updatedAt = new Date();

  constructor(readonly id: string) {}

  touch(): void {
    this.updatedAt = new Date();
  }
}

export class Customer extends BaseEntity {
  constructor(id: string, readonly email: string, public riskScore = 0) {
    super(id);
  }
}

export class Product extends BaseEntity {
  constructor(id: string, readonly sku: string, readonly priceCents: number) {
    super(id);
  }
}

export class OrderLine {
  constructor(readonly productId: string, readonly quantity: number, readonly unitCents: number) {}

  get totalCents(): number {
    return this.quantity * this.unitCents;
  }
}

export class Order extends BaseEntity {
  status: OrderStatus = "PENDING";
  readonly lines: OrderLine[] = [];

  constructor(id: string, readonly customerId: string) {
    super(id);
  }

  get totalCents(): number {
    return this.lines.reduce((sum, l) => sum + l.totalCents, 0);
  }

  transition(next: OrderStatus): void {
    this.status = next;
    this.touch();
  }
}

export class Payment extends BaseEntity {
  constructor(id: string, readonly orderId: string, readonly amountCents: number, public approved = false) {
    super(id);
  }
}

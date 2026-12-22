import { Payment } from "../domain/entities.js";
import type { PaymentGateway } from "../domain/ports.js";

/** Client for the external "Tidewater Pay" gateway (fictional). */
export class TidewaterPayClient implements PaymentGateway {
  constructor(private readonly baseUrl: string) {}

  async charge(orderId: string, amountCents: number): Promise<Payment> {
    const res = await fetch(`${this.baseUrl}/v1/charges`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ reference: orderId, amount: amountCents }),
    });
    const body = (await res.json()) as { id: string; approved: boolean };
    return new Payment(body.id, orderId, amountCents, body.approved);
  }
}

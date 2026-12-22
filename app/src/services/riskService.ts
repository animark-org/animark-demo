import type { Customer, Order } from "../domain/entities.js";

export type RiskDecision = "ALLOW" | "REVIEW" | "DENY";

export class RiskService {
  assess(customer: Customer, order: Order): RiskDecision {
    if (customer.riskScore >= 80) return "DENY";
    if (customer.riskScore >= 50 || order.totalCents > 500_000) return "REVIEW";
    return "ALLOW";
  }
}

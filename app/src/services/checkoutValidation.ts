import type { Customer, Order } from "../domain/entities.js";
import type { InventoryService } from "./inventoryService.js";
import type { RiskService } from "./riskService.js";

export type ValidationResult =
  | { ok: true }
  | { ok: false; reason: "EMPTY_ORDER" | "OUT_OF_STOCK" | "RISK_DENIED" | "NEEDS_REVIEW" };

/** Branching validation: empty? -> stock? -> risk? */
export async function validateCheckout(
  order: Order,
  customer: Customer,
  inventory: InventoryService,
  risk: RiskService,
): Promise<ValidationResult> {
  if (order.lines.length === 0) return { ok: false, reason: "EMPTY_ORDER" };

  for (const line of order.lines) {
    if ((await inventory.available(line.productId)) < line.quantity) {
      return { ok: false, reason: "OUT_OF_STOCK" };
    }
  }

  const decision = risk.assess(customer, order);
  if (decision === "DENY") return { ok: false, reason: "RISK_DENIED" };
  if (decision === "REVIEW") return { ok: false, reason: "NEEDS_REVIEW" };
  return { ok: true };
}

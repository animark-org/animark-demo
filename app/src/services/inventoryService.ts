export class InventoryService {
  private readonly stock = new Map<string, number>();

  async available(productId: string): Promise<number> {
    return this.stock.get(productId) ?? 0;
  }

  async reserve(productId: string, quantity: number): Promise<boolean> {
    const have = await this.available(productId);
    if (have < quantity) return false;
    this.stock.set(productId, have - quantity);
    return true;
  }
}

import type { MessageQueue } from "../domain/ports.js";

/** Publishes domain events to the broker (stubbed). */
export class RabbitQueue implements MessageQueue {
  readonly published: { topic: string; payload: unknown }[] = [];

  async publish(topic: string, payload: unknown): Promise<void> {
    this.published.push({ topic, payload });
  }
}

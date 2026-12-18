import type { Clock } from "@/modules/identity/ports/outbound/clock";

export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }
}

import type { Clock } from "@/modules/identity/ports/outbound/clock";

export class FixedClock implements Clock {
  private currentMs: number;

  constructor(initial: Date = new Date("2026-12-16T12:00:00.000Z")) {
    this.currentMs = initial.getTime();
  }

  now(): Date {
    return new Date(this.currentMs);
  }

  setNow(date: Date): void {
    this.currentMs = date.getTime();
  }

  advanceMs(ms: number): void {
    this.currentMs += ms;
  }
}

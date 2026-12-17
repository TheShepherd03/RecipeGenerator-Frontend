import { DestroyRef, inject, Injectable, signal } from '@angular/core';

export const TOAST_DURATION_MS = 6000;

export interface Toast {
  id: number;
  message: string;
  actionLabel?: string;
  action?: () => void;
}

/**
 * One toast at a time at the bottom of the screen. It disappears after six
 * seconds, but the timer pauses while the pointer or keyboard focus is on
 * it, so nobody loses the Undo while reaching for it.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly current = signal<Toast | null>(null);
  private timer: ReturnType<typeof setTimeout> | undefined;
  private nextId = 1;

  readonly toast = this.current.asReadonly();

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  show(toast: Omit<Toast, 'id'>): void {
    this.current.set({ ...toast, id: this.nextId++ });
    this.resume();
  }

  /** Runs the toast's action and closes it. */
  act(): void {
    const toast = this.current();
    this.dismiss();
    toast?.action?.();
  }

  dismiss(): void {
    clearTimeout(this.timer);
    this.current.set(null);
  }

  pause(): void {
    clearTimeout(this.timer);
  }

  resume(): void {
    clearTimeout(this.timer);
    if (this.current()) {
      this.timer = setTimeout(() => this.dismiss(), TOAST_DURATION_MS);
    }
  }
}

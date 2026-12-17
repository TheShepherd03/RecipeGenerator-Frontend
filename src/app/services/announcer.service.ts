import { Injectable, signal } from '@angular/core';

/** Text for the app's polite live region (see AppComponent). */
@Injectable({ providedIn: 'root' })
export class AnnouncerService {
  private readonly text = signal('');
  readonly message = this.text.asReadonly();

  announce(message: string): void {
    // Clear first so repeating the same message is announced again.
    this.text.set('');
    queueMicrotask(() => this.text.set(message));
  }
}

import { computed, Signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, Observable, of, startWith, switchMap } from 'rxjs';
import { isNotFound, toUserMessage } from './http-error';

/** The state of one request, as rendered by the pages. */
export type LoadState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string; notFound: boolean };

export const IDLE: LoadState<never> = { status: 'idle' };
export const LOADING: LoadState<never> = { status: 'loading' };

/** Emits `loading`, then `success` or `error`; never errors itself. */
export function toLoadState<T>(source: Observable<T>, errorMessage: string): Observable<LoadState<T>> {
  return source.pipe(
    map((data): LoadState<T> => ({ status: 'success', data })),
    startWith(LOADING),
    catchError((error: unknown) =>
      of<LoadState<T>>({
        status: 'error',
        message: toUserMessage(error, errorMessage),
        notFound: isNotFound(error),
      }),
    ),
  );
}

/**
 * Loads data whenever the signals read by `params` change, cancelling the
 * previous request (switchMap). `load` may return null to stay idle, e.g. when
 * there is nothing to search for yet. Must run in an injection context.
 */
export function loadOnChange<P, T>(
  params: () => P,
  load: (params: P) => Observable<T> | null,
  errorMessage: string,
): Signal<LoadState<T>> {
  return toSignal(
    toObservable(computed(params)).pipe(
      switchMap((value) => {
        const source = load(value);
        return source ? toLoadState(source, errorMessage) : of(IDLE);
      }),
    ),
    { initialValue: LOADING },
  );
}

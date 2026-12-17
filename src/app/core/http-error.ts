import { HttpErrorResponse } from '@angular/common/http';

export const SERVER_UNREACHABLE_MESSAGE =
  "We can't reach the RecipeGen server right now. Check your connection and try again.";

export const UPSTREAM_DOWN_MESSAGE =
  "TheMealDB, where our recipes come from, isn't responding right now. Please try again in a moment.";

export const SERVER_ERROR_MESSAGE =
  'Something went wrong on our side. Please try again in a moment.';

export const RATE_LIMITED_MESSAGE =
  "You're going a little fast. Wait a few seconds and try again.";

export function isNotFound(error: unknown): boolean {
  return error instanceof HttpErrorResponse && error.status === 404;
}

/**
 * Turns any error coming out of HttpClient into a short message that can be
 * shown to the user. Known statuses get a friendly text; other 4xx responses
 * surface the API's own message when it has one, otherwise the fallback.
 */
export function toUserMessage(error: unknown, fallback: string): string {
  if (!(error instanceof HttpErrorResponse)) {
    return fallback;
  }
  if (error.status === 0) {
    return SERVER_UNREACHABLE_MESSAGE;
  }
  if (error.status === 502 || error.status === 504) {
    return UPSTREAM_DOWN_MESSAGE;
  }
  if (error.status === 429) {
    return RATE_LIMITED_MESSAGE;
  }
  if (error.status >= 500) {
    return SERVER_ERROR_MESSAGE;
  }
  if (error.status === 404) {
    return fallback;
  }
  const apiMessage = (error.error as { message?: unknown } | null)?.message;
  if (Array.isArray(apiMessage) && apiMessage.length > 0) {
    return apiMessage.join('. ');
  }
  if (typeof apiMessage === 'string' && apiMessage.trim()) {
    return apiMessage;
  }
  return fallback;
}

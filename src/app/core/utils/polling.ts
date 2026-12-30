import { filter, fromEvent, interval, merge, Observable } from 'rxjs';

const POLLING_MS = 10_000;

// also emits when coming back to the tab
export function whileVisible(): Observable<unknown> {
  return merge(interval(POLLING_MS), fromEvent(document, 'visibilitychange')).pipe(
    filter(() => document.visibilityState === 'visible'),
  );
}

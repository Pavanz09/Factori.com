import type {
  AnalyticsEventName,
  AnalyticsProps,
  TrackedEvent,
} from '../types';

type TrackListener = (events: TrackedEvent[]) => void;

const eventLog: TrackedEvent[] = [];
const listeners = new Set<TrackListener>();
let sequence = 0;

export function track(
  event: AnalyticsEventName,
  props: AnalyticsProps = {},
): TrackedEvent {
  sequence += 1;
  const entry: TrackedEvent = {
    id: `evt_${Date.now()}_${sequence}`,
    event,
    props,
    timestamp: Date.now(),
  };

  eventLog.push(entry);
  const snapshot = [...eventLog];
  listeners.forEach(listener => listener(snapshot));
  return entry;
}

export function getTrackedEvents(): TrackedEvent[] {
  return [...eventLog];
}

export function clearTrackedEvents(): void {
  eventLog.length = 0;
  listeners.forEach(listener => listener([]));
}

export function subscribeTrackedEvents(listener: TrackListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

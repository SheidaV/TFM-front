import { ItineraryDay, ItineraryItem } from '../models/itinerary.dto';

export function formatDay(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatSlot(
  item: Pick<ItineraryItem, 'start_time' | 'end_time' | 'end_date'>,
): string {
  const end = item.end_date ? `${formatDay(item.end_date)}, ${item.end_time}` : item.end_time;
  return `${item.start_time} – ${end}`;
}

export function ongoingItems(days: ItineraryDay[], date: string): ItineraryItem[] {
  return days
    .filter((day) => day.date < date)
    .flatMap((day) => day.items)
    .filter((item) => item.end_date !== null && item.end_date >= date);
}

export interface DayActivity {
  id: string;
  time: string;
  title: string;
  until: string | null;
}

export function dayActivities(days: ItineraryDay[], date: string): DayActivity[] {
  const ongoing = ongoingItems(days, date).map((item) => ({
    id: item.id,
    time: item.end_date === date ? `Hasta ${item.end_time}` : 'Todo el día',
    title: item.proposal.title,
    until: null,
  }));
  const starting = (days.find((day) => day.date === date)?.items ?? []).map((item) => ({
    id: item.id,
    time: item.start_time,
    title: item.proposal.title,
    until: item.end_date && `hasta el ${formatDay(item.end_date)}`,
  }));
  return [...ongoing, ...starting];
}

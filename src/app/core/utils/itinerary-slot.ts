import { ItineraryDay, ItineraryItem } from '../models/itinerary.dto';

const DAY_MS = 24 * 60 * 60 * 1000;

export const isStay = (item: ItineraryItem): boolean => item.proposal.type === 'accommodation';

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

export interface Stay {
  item: ItineraryItem;
  start: string;
  label: string;
}

// accommodations of a day, from check-in to check-out
export function dayStays(days: ItineraryDay[], date: string): Stay[] {
  const nights = (from: string, to: string) =>
    Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
  return days.flatMap((day) =>
    day.items
      .filter((item) => isStay(item) && day.date <= date && date <= (item.end_date ?? day.date))
      .map((item) => {
        const end = item.end_date ?? day.date;
        const night = `noche ${nights(day.date, date) + 1} de ${nights(day.date, end)}`;
        let label = night;
        if (date === end) {
          label = `salida a las ${item.end_time}`;
        } else if (date === day.date) {
          label = `entrada a las ${item.start_time} · ${night}`;
        }
        return { item, start: day.date, label };
      }),
  );
}

export interface DayActivity {
  id: string;
  time: string;
  title: string;
  until: string | null;
}

function ongoingTime(item: ItineraryItem, date: string): string {
  if (item.end_date === date) {
    return `Hasta ${item.end_time}`;
  }
  return isStay(item) ? 'Alojamiento' : 'Todo el día';
}

export function dayActivities(days: ItineraryDay[], date: string): DayActivity[] {
  const ongoing = ongoingItems(days, date).map((item) => ({
    id: item.id,
    time: ongoingTime(item, date),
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

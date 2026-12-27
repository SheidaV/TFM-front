import { DatePipe, formatDate } from '@angular/common';
import { Component, computed, OnInit, signal, ViewEncapsulation } from '@angular/core';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerIntl, MatDatepickerModule } from '@angular/material/datepicker';
import { RouterLink } from '@angular/router';
import { ItineraryDay } from '../../core/models/itinerary.dto';
import { TripDto } from '../../core/models/trip.dto';
import { Itinerary } from '../../core/services/itinerary';
import { Trips } from '../../core/services/trips';
import { getErrorMessage } from '../../core/utils/api-error';
import { DayActivity, dayActivities } from '../../core/utils/itinerary-slot';
import { getTripStatus, TripStatus, tripStatusLabels } from '../../core/utils/trip-status';

function spanishLabels(): MatDatepickerIntl {
  return Object.assign(new MatDatepickerIntl(), {
    calendarLabel: 'Calendario',
    prevMonthLabel: 'Mes anterior',
    nextMonthLabel: 'Mes siguiente',
    prevYearLabel: 'Año anterior',
    nextYearLabel: 'Año siguiente',
    prevMultiYearLabel: '24 años anteriores',
    nextMultiYearLabel: '24 años siguientes',
    switchToMonthViewLabel: 'Elegir día',
    switchToMultiYearViewLabel: 'Elegir mes y año',
  });
}

@Component({
  imports: [DatePipe, MatDatepickerModule, RouterLink],
  providers: [
    provideNativeDateAdapter(),
    { provide: MatDatepickerIntl, useFactory: spanishLabels },
  ],
  selector: 'app-calendar',
  styleUrl: './calendar.scss',
  templateUrl: './calendar.html',
  encapsulation: ViewEncapsulation.None,
})
export class Calendar implements OnInit {
  trips = signal<TripDto[]>([]);
  selectedDay = signal<Date | null>(null);
  // null when a trip's itinerary could not be loaded
  itineraries = signal<Record<string, ItineraryDay[] | null>>({});
  loading = signal(true);
  errorMessage = signal<string | null>(null);

  statusLabels = tripStatusLabels;
  statuses: TripStatus[] = ['upcoming', 'ongoing', 'finished'];
  status = getTripStatus;

  upcomingTrips = computed(() =>
    this.trips()
      .filter((trip) => getTripStatus(trip) !== 'finished')
      .sort((a, b) => a.start_date.localeCompare(b.start_date)),
  );

  visibleTrips = computed(() => {
    const day = this.selectedDay();
    return day ? this.tripsOn(day) : this.upcomingTrips();
  });

  startAt = computed(() => {
    const next = this.upcomingTrips()[0];
    return next && getTripStatus(next) === 'upcoming'
      ? new Date(`${next.start_date}T00:00:00`)
      : new Date();
  });

  constructor(
    private tripsService: Trips,
    private itineraryService: Itinerary,
  ) {}

  async ngOnInit() {
    try {
      this.trips.set(await this.tripsService.getAll());
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  async selectDay(day: Date | null): Promise<void> {
    this.selectedDay.set(day);
    const pending = day ? this.tripsOn(day).filter((trip) => !this.itineraries()[trip.id]) : [];
    await Promise.all(
      pending.map(async ({ id }) => {
        const days = await this.itineraryService.get(id).then(
          (itinerary) => itinerary.days,
          () => null,
        );
        this.itineraries.update((all) => ({ ...all, [id]: days }));
      }),
    );
  }

  activities(days: ItineraryDay[], day: Date): DayActivity[] {
    return dayActivities(days, this.toIsoDay(day));
  }

  dayClass = (date: Date): string[] => {
    const trips = this.tripsOn(date);
    if (trips.length === 0) {
      return [];
    }
    const day = this.toIsoDay(date);
    const classes = ['calendar-day', `calendar-day--${getTripStatus(trips[0])}`];
    if (trips.every((trip) => trip.start_date === day)) {
      classes.push('calendar-day--first');
    }
    if (trips.every((trip) => trip.end_date === day)) {
      classes.push('calendar-day--last');
    }
    return classes;
  };

  private tripsOn(date: Date): TripDto[] {
    const day = this.toIsoDay(date);
    return this.trips().filter((trip) => trip.start_date <= day && day <= trip.end_date);
  }

  private toIsoDay(date: Date): string {
    return formatDate(date, 'yyyy-MM-dd', 'en');
  }
}

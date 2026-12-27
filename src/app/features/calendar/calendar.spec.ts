import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { Calendar } from './calendar';

const trip = (id: string, start: string, end: string) => ({
  id,
  name: `Viaje ${id}`,
  destination: 'Granada',
  destination_lat: null,
  destination_lon: null,
  start_date: start,
  end_date: end,
  budget: null,
  owner_id: 'u1',
  role: 'owner',
  participants_count: 1,
});

describe('Calendar', () => {
  let fixture: ComponentFixture<Calendar>;
  let component: Calendar;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [Calendar],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(Calendar);
    component = fixture.componentInstance;
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne(`${environment.apiUrl}/trips`)
      .flush([
        trip('b', '2999-05-14', '2999-05-16'),
        trip('a', '2999-05-10', '2999-05-10'),
        trip('old', '2020-01-01', '2020-01-03'),
      ]);
    await new Promise((resolve) => setTimeout(resolve));
    fixture.detectChanges();
  });

  it('lists the upcoming trips in order and opens in the month of the next one', () => {
    expect(component.visibleTrips().map((t) => t.id)).toEqual(['a', 'b']);
    expect(component.startAt().getFullYear()).toBe(2999);
    expect(component.startAt().getMonth()).toBe(4);
    expect(fixture.nativeElement.querySelectorAll('.calendar-day').length).toBe(4);
  });

  it('marks the days of a trip and shows the trips of the selected day', () => {
    expect(component.dayClass(new Date(2999, 4, 14))).toContain('calendar-day--first');
    expect(component.dayClass(new Date(2999, 4, 16))).toContain('calendar-day--last');
    expect(component.dayClass(new Date(2999, 4, 17))).toEqual([]);

    component.selectedDay.set(new Date(2020, 0, 2));
    expect(component.visibleTrips().map((t) => t.id)).toEqual(['old']);
    component.selectedDay.set(new Date(2999, 4, 17));
    expect(component.visibleTrips()).toEqual([]);
  });

  it('lists the activities of the selected day, including those lasting several days', async () => {
    const item = (id: string, start: string, end: string, endDate: string | null = null) => ({
      id,
      start_time: start,
      end_time: end,
      end_date: endDate,
      proposal: { title: `Actividad ${id}` },
    });
    const select = async (day: number) => {
      await component.selectDay(new Date(2999, 4, day));
      fixture.detectChanges();
      return [...fixture.nativeElement.querySelectorAll('.calendar__activity')].map((row) =>
        row.textContent.replace(/\s+/g, ' ').trim(),
      );
    };

    const first = select(14);
    TestBed.inject(HttpTestingController)
      .expectOne(`${environment.apiUrl}/trips/b/itinerary`)
      .flush({
        can_edit: true,
        available: [],
        days: [
          {
            date: '2999-05-14',
            outside_trip: false,
            items: [item('1', '09:00', '10:00'), item('2', '11:00', '18:00', '2999-05-16')],
          },
          { date: '2999-05-16', outside_trip: false, items: [item('3', '20:00', '21:00')] },
        ],
      });

    expect(await first).toEqual(['09:00 Actividad 1', '11:00 Actividad 2 (hasta el 16 may)']);
    expect(await select(15)).toEqual(['Todo el día Actividad 2']);
    expect(await select(16)).toEqual(['Hasta 18:00 Actividad 2', '20:00 Actividad 3']);
  });

  it('says so when the activities cannot be loaded', async () => {
    const selected = component.selectDay(new Date(2999, 4, 10));
    TestBed.inject(HttpTestingController)
      .expectOne(`${environment.apiUrl}/trips/a/itinerary`)
      .flush(null, { status: 500, statusText: 'Error' });
    await selected;
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No se han podido cargar');
  });
});

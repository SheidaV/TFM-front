import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { Calendar } from './calendar';

const trip = {
  id: 'b',
  name: 'Granada',
  destination: 'Granada',
  start_date: '2999-05-14',
  end_date: '2999-05-16',
};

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
    TestBed.inject(HttpTestingController).expectOne(`${environment.apiUrl}/trips`).flush([trip]);
    await new Promise((resolve) => setTimeout(resolve));
    fixture.detectChanges();
  });

  it('lists the activities of the selected day', async () => {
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
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { ItineraryView } from './itinerary-view';

describe('ItineraryView', () => {
  it('adding a proposal sends the chosen day and times', async () => {
    TestBed.configureTestingModule({
      imports: [ItineraryView],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(ItineraryView);
    fixture.componentRef.setInput('tripId', 'trip-1');
    const component = fixture.componentInstance;
    const http = TestBed.inject(HttpTestingController);
    const url = `${environment.apiUrl}/trips/trip-1/itinerary`;
    const proposal = {
      id: 'p1',
      title: 'Alhambra',
      type: 'activity' as const,
      location: null,
      location_lat: null,
      location_lon: null,
      cost: null,
      average: 4,
      votes_count: 2,
    };

    fixture.detectChanges();
    http.expectOne(url).flush({
      can_edit: true,
      days: [{ date: '2027-05-14', outside_trip: false, items: [] }],
      available: [proposal],
    });
    // wait until both requests have been handled
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();

    component.startAdd(proposal);
    component.save();

    const req = http.expectOne((r) => r.method === 'POST');
    expect(req.request.body).toEqual({
      proposal_id: 'p1',
      date: '2027-05-14',
      start_time: '10:00',
      end_time: '11:00',
      end_date: null,
    });
  });

  it('keeps the draft and shows the current version when someone else edited first', async () => {
    TestBed.configureTestingModule({
      imports: [ItineraryView],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(ItineraryView);
    fixture.componentRef.setInput('tripId', 'trip-1');
    const component = fixture.componentInstance;
    const http = TestBed.inject(HttpTestingController);
    const url = `${environment.apiUrl}/trips/trip-1/itinerary`;
    const tick = () => new Promise((resolve) => setTimeout(resolve));
    const item = {
      id: 'i1',
      version: 1,
      start_time: '10:00',
      end_time: '11:00',
      end_date: null,
      proposal: {
        id: 'p1',
        title: 'Alhambra',
        type: 'activity' as const,
        location: null,
        location_lat: null,
        location_lon: null,
        cost: null,
        average: null,
        votes_count: 0,
      },
    };
    const itinerary = (saved: typeof item) => ({
      can_edit: true,
      days: [{ date: '2027-05-14', outside_trip: false, items: [saved] }],
      available: [],
    });

    fixture.detectChanges();
    http.expectOne(url).flush(itinerary(item));
    await tick();
    component.startEdit(item, '2027-05-14');
    component.startTime.setValue('08:00');
    component.save();
    http
      .expectOne((r) => r.method === 'PATCH' && r.body.version === 1)
      .flush({ message: 'Conflicto' }, { status: 409, statusText: 'Conflict' });
    await tick();
    http
      .expectOne(url)
      .flush(itinerary({ ...item, version: 2, start_time: '09:00', end_time: '09:30' }));
    await tick();

    expect(component.conflict()).toContain('14 may, 09:00 – 09:30');
    expect(component.startTime.value).toBe('08:00');
    http.expectNone((r) => r.method === 'PATCH');

    component.save();
    expect(http.expectOne((r) => r.method === 'PATCH').request.body.version).toBe(2);
  });

  it('shows an activity of several days until the day it ends', () => {
    TestBed.configureTestingModule({
      imports: [ItineraryView],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const component = TestBed.createComponent(ItineraryView).componentInstance;
    const hike = {
      id: 'i1',
      version: 1,
      start_time: '18:00',
      end_time: '09:00',
      end_date: '2027-05-16',
      proposal: {
        id: 'p1',
        title: 'Ruta',
        type: 'activity' as const,
        location: null,
        location_lat: null,
        location_lon: null,
        cost: null,
        average: null,
        votes_count: 0,
      },
    };
    const days = ['2027-05-14', '2027-05-15', '2027-05-16', '2027-05-17'].map((date, index) => ({
      date,
      outside_trip: false,
      items: index === 0 ? [hike] : [],
    }));
    component.itinerary.set({ can_edit: true, days, available: [] });

    expect(days.map((day) => component.ongoing(day).length)).toEqual([0, 1, 1, 0]);
    expect(component.formatSlot(hike)).toBe('18:00 – 16 may, 09:00');

    component.startEdit(hike, '2027-05-14');
    expect(component.endDate.value).toBe('2027-05-16');
    expect(component.multiDay()).toBe(true);
    component.date.setValue('2027-05-16');
    component.onStartDateChange();
    expect(component.endDate.value).toBe('2027-05-17');
    component.date.setValue('2027-05-17');
    component.onStartDateChange();
    expect(component.multiDay()).toBe(false);
  });

  it('shows the distance between activities and the route of the day', () => {
    TestBed.configureTestingModule({
      imports: [ItineraryView],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const component = TestBed.createComponent(ItineraryView).componentInstance;
    const stop = (id: string, lat: number | null, lon: number | null) => ({
      id,
      version: 1,
      start_time: '10:00',
      end_time: '11:00',
      end_date: null,
      proposal: {
        id,
        title: id,
        type: 'activity' as const,
        location: null,
        location_lat: lat,
        location_lon: lon,
        cost: null,
        average: null,
        votes_count: 0,
      },
    });
    const alhambra = stop('a', 37.1761, -3.5881);
    const cathedral = stop('b', 37.1765, -3.5995);
    const unknown = stop('c', null, null);

    expect(component.leg(alhambra, cathedral)).toBe('1 km · a pie');
    expect(component.leg(cathedral, unknown)).toBe('Sin información de distancia');
    const day = { date: '2027-05-14', outside_trip: false, items: [alhambra, cathedral] };
    expect(component.dayRoute(day)).toBe('Recorrido del día: 1 km en línea recta.');
    expect(component.dayRoute({ ...day, items: [alhambra, cathedral, unknown] })).toContain(
      'faltan ubicaciones',
    );
    expect(component.dayRoute({ ...day, items: [alhambra] })).toBeNull();
  });
});

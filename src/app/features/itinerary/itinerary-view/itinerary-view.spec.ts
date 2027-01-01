import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { ItineraryItem, ItineraryProposal } from '../../../core/models/itinerary.dto';
import { ItineraryView } from './itinerary-view';

const url = `${environment.apiUrl}/trips/trip-1/itinerary`;
const tick = () => new Promise((resolve) => setTimeout(resolve));

const proposal: ItineraryProposal = {
  id: 'p1',
  title: 'Alhambra',
  type: 'activity',
  location: null,
  location_lat: null,
  location_lon: null,
  cost: null,
  average: null,
  votes_count: 0,
};
const item: ItineraryItem = {
  id: 'i1',
  version: 1,
  start_time: '10:00',
  end_time: '11:00',
  end_date: null,
  proposal,
};
const hotel: ItineraryItem = {
  ...item,
  start_time: '15:00',
  end_date: '2027-05-16',
  proposal: { ...proposal, type: 'accommodation', location: 'Hostal, Granada' },
};

// the items go on the first day
const days = (dates: string[], items: ItineraryItem[]) =>
  dates.map((date, i) => ({ date, outside_trip: false, items: i === 0 ? items : [] }));

describe('ItineraryView', () => {
  let fixture: ComponentFixture<ItineraryView>;
  let component: ItineraryView;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ItineraryView],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(ItineraryView);
    fixture.componentRef.setInput('tripId', 'trip-1');
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  const show = (dates: string[], items: ItineraryItem[]) =>
    component.itinerary.set({ can_edit: true, days: days(dates, items), available: [] });
  const answer = (items: ItineraryItem[]) =>
    http.expectOne(url).flush({ can_edit: true, days: days(['2027-05-14'], items), available: [] });

  it('sends the chosen day and times', () => {
    show(['2027-05-14'], []);
    component.startAdd(proposal);
    component.save();

    expect(http.expectOne((r) => r.method === 'POST').request.body).toEqual({
      proposal_id: 'p1',
      date: '2027-05-14',
      start_time: '10:00',
      end_time: '11:00',
      end_date: null,
    });
  });

  it('keeps the draft when someone else edited first', async () => {
    fixture.detectChanges();
    answer([item]);
    await tick();
    component.startEdit(item, '2027-05-14');
    component.startTime.setValue('08:00');
    component.save();
    http
      .expectOne((r) => r.method === 'PATCH')
      .flush(null, { status: 409, statusText: 'Conflict' });
    await tick();
    answer([{ ...item, version: 2, start_time: '09:00' }]);
    await tick();

    expect(component.conflict()).toContain('09:00 – 11:00');
    expect(component.startTime.value).toBe('08:00');

    component.save();
    expect(http.expectOne((r) => r.method === 'PATCH').request.body.version).toBe(2);
  });

  it('shows a long activity until it ends', () => {
    show(
      ['2027-05-14', '2027-05-15', '2027-05-16', '2027-05-17'],
      [{ ...item, end_date: '2027-05-16' }],
    );
    const ongoing = component.itinerary()!.days.map((day) => component.ongoing(day).length);
    expect(ongoing).toEqual([0, 1, 1, 0]);
  });

  it('shows an accommodation every night', () => {
    show(['2027-05-14', '2027-05-15', '2027-05-16'], [hotel]);
    const labels = component.itinerary()!.days.map((day) => component.stays(day)[0].label);
    expect(labels).toEqual([
      'entrada a las 15:00 · noche 1 de 2',
      'noche 2 de 2',
      'salida a las 11:00',
    ]);
  });
});

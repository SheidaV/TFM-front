import { TestBed } from '@angular/core/testing';
import { ItineraryDay, ItineraryItem } from '../../../core/models/itinerary.dto';
import { ItineraryMap } from './itinerary-map';

function item(id: string, start: string, lat: number | null, lon: number | null): ItineraryItem {
  return {
    id,
    start_time: start,
    end_time: '23:00',
    version: 1,
    end_date: null,
    proposal: {
      id: `p-${id}`,
      title: `Actividad ${id}`,
      type: 'activity',
      location: lat === null ? null : 'Granada',
      location_lat: lat,
      location_lon: lon,
      cost: null,
      average: null,
      votes_count: 0,
    },
  };
}

describe('ItineraryMap', () => {
  it('numbers the activities with location', () => {
    const days: ItineraryDay[] = [
      {
        date: '2027-05-14',
        outside_trip: false,
        items: [
          item('a', '09:00', 37.17, -3.59),
          item('b', '12:00', null, null),
          item('c', '18:00', 37.18, -3.6),
        ],
      },
      { date: '2027-05-15', outside_trip: false, items: [] },
      { date: '2027-05-16', outside_trip: false, items: [item('d', '10:00', 37.2, -3.61)] },
    ];
    TestBed.configureTestingModule({ imports: [ItineraryMap] });
    const fixture = TestBed.createComponent(ItineraryMap);
    fixture.componentRef.setInput('days', days);
    const component = fixture.componentInstance;

    expect(component.stops().map((stop) => [stop.date, stop.order, stop.title])).toEqual([
      ['2027-05-14', 1, 'Actividad a'],
      ['2027-05-14', 2, 'Actividad c'],
      ['2027-05-16', 1, 'Actividad d'],
    ]);
    expect(component.mapDays().map((day) => day.date)).toEqual(['2027-05-14', '2027-05-16']);
    expect(component.unlocated()).toBe(1);
  });
});

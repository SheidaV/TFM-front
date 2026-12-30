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
  it('numbers the located activities of each day and counts the ones without location', () => {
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

  it('goes back to all days when the selected day is left without activities', () => {
    TestBed.configureTestingModule({ imports: [ItineraryMap] });
    const fixture = TestBed.createComponent(ItineraryMap);
    const component = fixture.componentInstance;
    fixture.componentRef.setInput('days', [
      { date: '2027-05-14', outside_trip: false, items: [item('a', '09:00', 37.17, -3.59)] },
      { date: '2027-05-15', outside_trip: false, items: [] },
    ]);
    component.selectDay('2027-05-14');
    expect(component.selectedDate()).toBe('2027-05-14');

    fixture.componentRef.setInput('days', [
      { date: '2027-05-14', outside_trip: false, items: [] },
      { date: '2027-05-15', outside_trip: false, items: [item('a', '09:00', 37.17, -3.59)] },
    ]);
    expect(component.selectedDate()).toBeNull();
    expect(component.stops()[0].date).toBe('2027-05-15');
  });
});

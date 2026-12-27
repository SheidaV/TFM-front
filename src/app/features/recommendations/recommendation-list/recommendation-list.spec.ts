import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { RecommendationList } from './recommendation-list';

describe('RecommendationList', () => {
  it('shows the warning of a restaurant without diet information', async () => {
    TestBed.configureTestingModule({
      imports: [RecommendationList],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(RecommendationList);
    fixture.componentRef.setInput('tripId', 'trip-1');
    const http = TestBed.inject(HttpTestingController);

    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/trips/trip-1/recommendations`).flush([
      {
        proposal_id: 'p1',
        title: 'Tapas',
        type: 'restaurant',
        score: 80,
        compatible: false,
        warning:
          'Sin información sobre: sin gluten. Contacta con el establecimiento antes de elegirlo.',
        criteria: [
          { key: 'votes', weight: 0.5, value: 0.8, explanation: 'Media de 4,2 sobre 5 (4 votos)' },
        ],
      },
    ]);
    await fixture.whenStable();
    fixture.detectChanges();

    const text: string = fixture.nativeElement.textContent;
    expect(text).toContain('Contacta con el establecimiento');
    expect(text).toContain('Media de 4,2 sobre 5');
  });

  it('shows the distance to the destination as a sustainability note', async () => {
    TestBed.configureTestingModule({
      imports: [RecommendationList],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(RecommendationList);
    fixture.componentRef.setInput('tripId', 'trip-1');
    fixture.componentRef.setInput('destinationLat', 37.1773);
    fixture.componentRef.setInput('destinationLon', -3.5986);
    fixture.componentRef.setInput('destinationLabel', 'Granada, Andalucía, España');
    const http = TestBed.inject(HttpTestingController);
    const base = { type: 'activity', score: 70, compatible: true, warning: null, criteria: [] };

    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/trips/trip-1/recommendations`).flush([
      {
        ...base,
        proposal_id: 'p1',
        title: 'Alhambra',
        location_lat: 37.1761,
        location_lon: -3.5881,
      },
      { ...base, proposal_id: 'p2', title: 'Ruta', location_lat: null, location_lon: null },
    ]);
    await fixture.whenStable();
    fixture.detectChanges();

    const notes = [
      ...fixture.nativeElement.querySelectorAll('.recommendation-card__sustainability'),
    ].map((note: HTMLElement) => note.textContent);
    expect(notes[0]).toContain('del centro de Granada: se puede llegar a pie');
    expect(notes[1]).toContain('Sin información');
  });
});

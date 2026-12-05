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
});

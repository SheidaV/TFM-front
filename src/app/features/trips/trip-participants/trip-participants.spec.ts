import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { TripParticipants } from './trip-participants';

describe('TripParticipants', () => {
  let fixture: ComponentFixture<TripParticipants>;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/trips/trip-1/participants`;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripParticipants],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(TripParticipants);
    fixture.componentRef.setInput('tripId', 'trip-1');
    fixture.componentRef.setInput('isOwner', true);
    http = TestBed.inject(HttpTestingController);
  });

  it('submitting the invite form calls the API', async () => {
    fixture.detectChanges();
    http.expectOne(url).flush([]);
    await fixture.whenStable();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('#identifier');
    input.value = 'test3';
    input.dispatchEvent(new Event('input'));
    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
    const event = new Event('submit', { cancelable: true });
    form.dispatchEvent(event);

    // the page must not reload
    expect(event.defaultPrevented).toBe(true);
    const req = http.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ identifier: 'test3' });
  });

  it('shows an accepted invitation without reloading the page', async () => {
    fixture.destroy();
    http.match(url);
    vi.useFakeTimers();
    try {
      const guest = {
        user_id: 'u2',
        name: 'Marta',
        surname: 'Ruiz',
        alias: 'marta',
        role: 'participant' as const,
        status: 'pending' as const,
        can_edit_itinerary: false,
      };
      fixture = TestBed.createComponent(TripParticipants);
      fixture.componentRef.setInput('tripId', 'trip-1');
      fixture.componentRef.setInput('isOwner', true);
      const changed = vi.fn();
      fixture.componentInstance.changed.subscribe(changed);
      fixture.detectChanges();
      http.expectOne(url).flush([guest]);
      await vi.advanceTimersByTimeAsync(0);
      expect(fixture.componentInstance.accepted()).toBe(0);

      await vi.advanceTimersByTimeAsync(10_000);
      http.expectOne(url).flush([{ ...guest, status: 'accepted' }]);
      await vi.advanceTimersByTimeAsync(0);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.trip-participants__permission')).not.toBeNull();
      expect(changed).toHaveBeenCalledOnce();
    } finally {
      vi.useRealTimers();
    }
  });
});

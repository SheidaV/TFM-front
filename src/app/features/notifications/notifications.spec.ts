import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { Notifications } from './notifications';

describe('Notifications', () => {
  it('accepting an invitation calls the API', async () => {
    TestBed.configureTestingModule({
      imports: [Notifications],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(Notifications);
    const http = TestBed.inject(HttpTestingController);
    const invitation = {
      trip_id: 't1',
      trip_name: 'Granada',
      destination: 'Granada',
      start_date: '2027-05-14',
      end_date: '2027-05-16',
      invited_by: 'Ana',
    };

    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/invitations`).flush([invitation]);
    await fixture.whenStable();

    fixture.componentInstance.accept(invitation);
    expect(http.expectOne(`${environment.apiUrl}/invitations/t1/accept`).request.method).toBe(
      'POST',
    );
  });
});

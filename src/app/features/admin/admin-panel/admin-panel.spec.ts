import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { AdminPanel } from './admin-panel';

const user = {
  id: 'u2',
  name: 'Ana',
  surname: 'López',
  alias: 'ana',
  email: 'ana@weplanet.com',
  is_admin: false,
  is_blocked: false,
  trips_count: 1,
  created_at: '2026-12-01T10:00:00Z',
};

describe('AdminPanel', () => {
  it('blocking a user sends the change and shows the new state', async () => {
    TestBed.configureTestingModule({
      imports: [AdminPanel],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const fixture = TestBed.createComponent(AdminPanel);
    const http = TestBed.inject(HttpTestingController);

    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/admin/users`).flush([user]);
    http.expectOne(`${environment.apiUrl}/admin/trips`).flush([]);
    await fixture.whenStable();

    const blocking = fixture.componentInstance.toggleBlocked(user);
    const request = http.expectOne(`${environment.apiUrl}/admin/users/u2`);
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ is_blocked: true });
    request.flush({ ...user, is_blocked: true });
    await blocking;

    expect(fixture.componentInstance.blockedCount()).toBe(1);
  });
});

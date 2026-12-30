import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { ProfilePreferences } from './profile-preferences';

describe('ProfilePreferences', () => {
  it('loads the profile preferences and saves the changes', async () => {
    TestBed.configureTestingModule({
      imports: [ProfilePreferences],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(ProfilePreferences);
    const http = TestBed.inject(HttpTestingController);

    fixture.detectChanges();
    http
      .expectOne(`${environment.apiUrl}/users/me/preferences`)
      .flush({ food: ['vegan'], activities: ['beach'], updated_at: '2026-12-30' });
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();

    const checked = fixture.nativeElement.querySelectorAll('input:checked');
    expect(checked.length).toBe(2);
    checked[0].click();
    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { cancelable: true }));

    const req = http.expectOne((r) => r.method === 'PUT');
    expect(req.request.body).toEqual({ food: [], activities: ['beach'] });
  });
});

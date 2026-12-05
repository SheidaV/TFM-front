import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { Profile } from './profile';

describe('Profile', () => {
  it('does not send the password when it is left empty', async () => {
    TestBed.configureTestingModule({
      imports: [Profile],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(Profile);
    const http = TestBed.inject(HttpTestingController);
    const url = `${environment.apiUrl}/users/me`;

    fixture.detectChanges();
    http.expectOne(url).flush({
      id: 'u1',
      name: 'Ana',
      surname: 'García',
      alias: 'ana',
      birth_date: '1995-01-01',
      email: 'ana@weplanet.com',
      is_admin: false,
    });
    await fixture.whenStable();

    fixture.componentInstance.name.setValue('Anna');
    fixture.componentInstance.updateUser();

    const req = http.expectOne((r) => r.method === 'PATCH');
    expect(req.request.body.name).toBe('Anna');
    expect(req.request.body.password).toBeUndefined();
  });
});

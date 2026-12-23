import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { environment } from '../../../environments/environment';
import { adminGuard } from './admin-guard';

describe('adminGuard', () => {
  async function runGuard(isAdmin: boolean) {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const result = TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never));
    TestBed.inject(HttpTestingController)
      .expectOne(`${environment.apiUrl}/users/me`)
      .flush({ id: 'u1', is_admin: isAdmin });
    return result;
  }

  it('lets an admin in', async () => {
    expect(await runGuard(true)).toBe(true);
  });

  it('sends anyone else to the dashboard', async () => {
    const result = (await runGuard(false)) as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/dashboard');
  });
});

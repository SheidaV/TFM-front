import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Place } from '../../../core/models/place';
import { PlaceAutocomplete } from './place-autocomplete';

describe('PlaceAutocomplete', () => {
  let fixture: ComponentFixture<PlaceAutocomplete>;
  let http: HttpTestingController;
  let value: Place | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PlaceAutocomplete],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PlaceAutocomplete);
    value = null;
    fixture.componentInstance.registerOnChange((place) => (value = place));
    fixture.detectChanges();
  });

  async function type(text: string) {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await new Promise((resolve) => setTimeout(resolve, 350));
    return http.expectOne((request) => request.url.endsWith('/places'));
  }

  it('keeps the typed text when the search is not available', async () => {
    (await type('Granada')).flush(null, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    expect(value).toEqual({ name: 'Granada', lat: null, lon: null });
    expect(fixture.nativeElement.textContent).toContain('no está disponible');
  });
});

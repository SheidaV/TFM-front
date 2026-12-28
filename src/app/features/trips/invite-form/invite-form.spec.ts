import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { InviteForm } from './invite-form';

describe('InviteForm', () => {
  let fixture: ComponentFixture<InviteForm>;
  let component: InviteForm;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/trips/t1/invite-candidates`;
  const text = () => fixture.nativeElement.textContent.replace(/\s+/g, ' ');

  const type = (value: string) => {
    component.identifier.setValue(value);
    vi.advanceTimersByTime(300);
  };

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      imports: [InviteForm],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(InviteForm);
    fixture.componentRef.setInput('tripId', 't1');
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  it('choosing a suggestion shows who will be invited without inviting yet', () => {
    type('ma');
    http.expectOne(`${url}?q=ma`).flush([
      { alias: 'mario', status: 'pending' },
      { alias: 'marta', status: 'available' },
    ]);
    fixture.detectChanges();
    const options = fixture.nativeElement.querySelectorAll('[role=option]');
    expect(options[0].textContent).toContain('Invitación pendiente');

    options[0].dispatchEvent(new MouseEvent('mousedown'));
    expect(component.selected()).toBeNull();

    options[1].dispatchEvent(new MouseEvent('mousedown'));
    vi.advanceTimersByTime(300);
    fixture.detectChanges();
    expect(component.identifier.value).toBe('marta');
    expect(text()).toContain('Vas a invitar a @marta');

    component.identifier.setValue('mart');
    expect(component.selected()).toBeNull();
  });

  it('only keeps the results of the last search', () => {
    type('ma');
    const old = http.expectOne(`${url}?q=ma`);
    type('mar');
    expect(old.cancelled).toBe(true);
    http.expectOne(`${url}?q=mar`).flush([]);
    fixture.detectChanges();
    expect(text()).toContain('No hay nadie con un alias que empiece así');
  });

  it('does not search with one character or with an email', () => {
    type('m');
    type('marta@');
    expect(component.candidates()).toBeNull();
  });
});

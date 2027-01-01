import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Invitations } from '../../../core/services/invitations';
import { Sidebar } from './sidebar';

const invitation = (id: string) => ({
  trip_id: id,
  trip_name: 'Granada',
  destination: 'Granada',
  start_date: '2027-05-14',
  end_date: '2027-05-16',
  invited_by: 'Ana',
});

describe('Sidebar', () => {
  it('shows the number of pending invitations', () => {
    TestBed.configureTestingModule({
      imports: [Sidebar],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(Sidebar);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.sidebar__badge')).toBeNull();

    TestBed.inject(Invitations).pending.set([invitation('t1'), invitation('t2')]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.sidebar__badge').textContent).toBe('2');
  });
});

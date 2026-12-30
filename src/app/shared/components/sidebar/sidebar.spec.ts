import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Invitations } from '../../../core/services/invitations';
import { Sidebar } from './sidebar';

@Component({ template: '' })
class Page {}

const invitation = (id: string) => ({
  trip_id: id,
  trip_name: 'Granada',
  destination: 'Granada',
  start_date: '2027-05-14',
  end_date: '2027-05-16',
  invited_by: 'Ana',
});

describe('Sidebar', () => {
  const setup = () => {
    TestBed.configureTestingModule({
      imports: [Sidebar],
      providers: [
        provideRouter([{ path: '**', component: Page }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    return TestBed.createComponent(Sidebar);
  };

  it('highlights "Mis viajes" inside a trip', async () => {
    const fixture = setup();
    const active = async (url: string) => {
      await TestBed.inject(Router).navigateByUrl(url);
      await fixture.whenStable();
      fixture.detectChanges();
      return [...fixture.nativeElement.querySelectorAll('.sidebar__link--active')].map(
        (link) => link.querySelector('.sidebar__link-text').textContent,
      );
    };

    expect(await active('/dashboard')).toEqual(['Mis viajes']);
    expect(await active('/trips/t1')).toEqual(['Mis viajes']);
    expect(await active('/calendar')).toEqual(['Calendario']);
  });

  it('shows the number of pending invitations only when there are some', () => {
    const fixture = setup();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.sidebar__badge')).toBeNull();

    TestBed.inject(Invitations).pending.set([invitation('t1'), invitation('t2')]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.sidebar__badge').textContent).toBe('2');
  });
});

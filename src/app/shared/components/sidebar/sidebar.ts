import { Component, computed, OnInit, Signal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs';
import { Invitations } from '../../../core/services/invitations';
import { Users } from '../../../core/services/users';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar implements OnInit {
  isAdmin = signal(false);

  pendingInvitations: Signal<number>;
  inTrips: Signal<boolean>;

  constructor(
    private users: Users,
    invitations: Invitations,
    router: Router,
  ) {
    this.pendingInvitations = invitations.pendingCount;
    const url = toSignal(
      router.events.pipe(
        filter((event) => event instanceof NavigationEnd),
        map((event) => event.urlAfterRedirects),
      ),
      { initialValue: router.url },
    );
    this.inTrips = computed(() => /^\/(dashboard|trips)\b/.test(url()));
  }

  async ngOnInit(): Promise<void> {
    try {
      this.isAdmin.set((await this.users.getMe()).is_admin);
    } catch {
      this.isAdmin.set(false);
    }
  }
}

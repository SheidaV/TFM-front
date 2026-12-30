import { Component, effect, signal, Signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, merge } from 'rxjs';
import { Auth } from '../../../core/auth/auth';
import { UserDto } from '../../../core/models/user.dto';
import { Invitations } from '../../../core/services/invitations';
import { Users } from '../../../core/services/users';
import { whileVisible } from '../../../core/utils/polling';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  loggedIn: Signal<boolean>;
  user = signal<UserDto | null>(null);
  pendingInvitations: Signal<number>;

  constructor(
    private users: Users,
    private auth: Auth,
    private router: Router,
    private invitations: Invitations,
  ) {
    this.loggedIn = this.auth.loggedIn;

    this.pendingInvitations = this.invitations.pendingCount;

    const navigation = this.router.events.pipe(filter((event) => event instanceof NavigationEnd));
    merge(navigation, whileVisible())
      .pipe(
        filter(() => this.loggedIn()),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.invitations.refresh().catch(() => undefined));

    effect(() => {
      if (this.loggedIn()) {
        this.loadUser();
      } else {
        this.user.set(null);
        this.invitations.pending.set([]);
      }
    });
  }

  private async loadUser(): Promise<void> {
    try {
      this.user.set(await this.users.getMe());
    } catch {
      this.logout();
    }
  }

  get initials(): string {
    const user = this.user();
    return user ? (user.name[0] + user.surname[0]).toUpperCase() : '';
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}

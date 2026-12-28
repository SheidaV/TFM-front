import { Component, effect, signal, Signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { Auth } from '../../../core/auth/auth';
import { UserDto } from '../../../core/models/user.dto';
import { Invitations } from '../../../core/services/invitations';
import { Users } from '../../../core/services/users';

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

    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd && this.loggedIn()),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.invitations.refreshPendingCount());

    effect(() => {
      if (this.loggedIn()) {
        this.loadUser();
      } else {
        this.user.set(null);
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

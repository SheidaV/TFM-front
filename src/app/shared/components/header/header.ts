import { Component, effect, signal, Signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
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
  pendingInvitations = signal(0);

  constructor(
    private users: Users,
    private auth: Auth,
    private router: Router,
    private invitations: Invitations,
  ) {
    this.loggedIn = this.auth.loggedIn;

    // reload the count after accepting or rejecting an invitation
    effect(() => {
      this.invitations.changed();
      if (this.loggedIn()) {
        this.loadPendingInvitations();
      }
    });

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

  private async loadPendingInvitations(): Promise<void> {
    try {
      this.pendingInvitations.set((await this.invitations.getPending()).length);
    } catch {
      this.pendingInvitations.set(0);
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

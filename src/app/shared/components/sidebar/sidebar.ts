import { Component, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Users } from '../../../core/services/users';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar implements OnInit {
  isAdmin = signal(false);

  constructor(private users: Users) {}

  async ngOnInit(): Promise<void> {
    try {
      this.isAdmin.set((await this.users.getMe()).is_admin);
    } catch {
      this.isAdmin.set(false);
    }
  }
}

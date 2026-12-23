import { DatePipe } from '@angular/common';
import { Component, computed, OnDestroy, OnInit, signal } from '@angular/core';
import { Auth } from '../../../core/auth/auth';
import { AdminTripDto, AdminUserChange, AdminUserDto } from '../../../core/models/admin.dto';
import { Admin } from '../../../core/services/admin';
import { getErrorMessage } from '../../../core/utils/api-error';

type AdminTab = 'users' | 'trips';

@Component({
  imports: [DatePipe],
  selector: 'app-admin-panel',
  styleUrl: './admin-panel.scss',
  templateUrl: './admin-panel.html',
})
export class AdminPanel implements OnInit, OnDestroy {
  tab = signal<AdminTab>('users');
  search = signal('');
  users = signal<AdminUserDto[]>([]);
  trips = signal<AdminTripDto[]>([]);
  loading = signal(true);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  adminsCount = computed(() => this.users().filter((u) => u.is_admin).length);
  blockedCount = computed(() => this.users().filter((u) => u.is_blocked).length);

  readonly currentUserId: string | null;
  private searchTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private admin: Admin,
    auth: Auth,
  ) {
    this.currentUserId = auth.getUserId();
  }

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    clearTimeout(this.searchTimer);
  }

  selectTab(tab: AdminTab): void {
    this.tab.set(tab);
    this.clearMessages();
  }

  onSearch(text: string): void {
    this.search.set(text);
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.load(), 300);
  }

  async toggleAdmin(user: AdminUserDto): Promise<void> {
    const action = user.is_admin ? 'Quitar el rol de administrador a' : 'Hacer administrador a';
    if (!confirm(`¿${action} ${user.alias}?`)) {
      return;
    }
    await this.update(user, { is_admin: !user.is_admin });
  }

  async toggleBlocked(user: AdminUserDto): Promise<void> {
    const action = user.is_blocked ? 'Desbloquear' : 'Bloquear';
    if (!confirm(`¿${action} la cuenta de ${user.alias}?`)) {
      return;
    }
    await this.update(user, { is_blocked: !user.is_blocked });
  }

  async deleteUser(user: AdminUserDto): Promise<void> {
    if (!confirm(`¿Eliminar a ${user.alias}? También se eliminarán los viajes que ha creado.`)) {
      return;
    }
    await this.run(async () => {
      await this.admin.deleteUser(user.id);
      this.users.update((list) => list.filter((u) => u.id !== user.id));
      this.trips.set(await this.admin.getTrips(this.search()));
      return `Has eliminado a ${user.alias}.`;
    });
  }

  async deleteTrip(trip: AdminTripDto): Promise<void> {
    if (!confirm(`¿Eliminar el viaje "${trip.name}" y todos sus datos?`)) {
      return;
    }
    await this.run(async () => {
      await this.admin.deleteTrip(trip.id);
      this.trips.update((list) => list.filter((t) => t.id !== trip.id));
      return `Has eliminado el viaje ${trip.name}.`;
    });
  }

  private async load(): Promise<void> {
    this.errorMessage.set(null);
    try {
      const [users, trips] = await Promise.all([
        this.admin.getUsers(this.search()),
        this.admin.getTrips(this.search()),
      ]);
      this.users.set(users);
      this.trips.set(trips);
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  private update(user: AdminUserDto, change: AdminUserChange): Promise<void> {
    return this.run(async () => {
      const updated = await this.admin.updateUser(user.id, change);
      this.users.update((list) => list.map((u) => (u.id === updated.id ? updated : u)));
      return `Has actualizado la cuenta de ${user.alias}.`;
    });
  }

  private async run(action: () => Promise<string>): Promise<void> {
    this.clearMessages();
    try {
      this.successMessage.set(await action());
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    }
  }

  private clearMessages(): void {
    this.errorMessage.set(null);
    this.successMessage.set(null);
  }
}

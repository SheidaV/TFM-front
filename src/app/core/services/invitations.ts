import { HttpClient } from '@angular/common/http';
import { computed, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { InvitationDto } from '../models/invitation.dto';

@Injectable({ providedIn: 'root' })
export class Invitations {
  private url = environment.apiUrl + '/invitations';
  pending = signal<InvitationDto[]>([]);
  pendingCount = computed(() => this.pending().length);

  constructor(private http: HttpClient) {}

  async refresh(): Promise<void> {
    const before = this.pending();
    const pending = await firstValueFrom(this.http.get<InvitationDto[]>(this.url));
    // skip the response if the list changed meanwhile
    if (this.pending() === before) {
      this.pending.set(pending);
    }
  }

  removePending(tripId: string): void {
    this.pending.update((list) => list.filter((i) => i.trip_id !== tripId));
  }

  accept(tripId: string): Promise<void> {
    return firstValueFrom(this.http.post<void>(`${this.url}/${tripId}/accept`, {}));
  }

  reject(tripId: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.url}/${tripId}`));
  }
}

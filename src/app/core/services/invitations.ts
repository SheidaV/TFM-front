import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { InvitationDto } from '../models/invitation.dto';

@Injectable({ providedIn: 'root' })
export class Invitations {
  private url = environment.apiUrl + '/invitations';
  pendingCount = signal(0);

  constructor(private http: HttpClient) {}

  getPending(): Promise<InvitationDto[]> {
    return firstValueFrom(this.http.get<InvitationDto[]>(this.url));
  }

  async refreshPendingCount(): Promise<void> {
    try {
      this.pendingCount.set((await this.getPending()).length);
    } catch {
      this.pendingCount.set(0);
    }
  }

  accept(tripId: string): Promise<void> {
    return firstValueFrom(this.http.post<void>(`${this.url}/${tripId}/accept`, {}));
  }

  reject(tripId: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.url}/${tripId}`));
  }
}

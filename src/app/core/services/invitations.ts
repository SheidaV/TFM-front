import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { InvitationDto } from '../models/invitation.dto';

@Injectable({ providedIn: 'root' })
export class Invitations {
  private url = environment.apiUrl + '/invitations';
  // bumped after accepting or rejecting, so the header count reloads
  changed = signal(0);

  constructor(private http: HttpClient) {}

  getPending(): Promise<InvitationDto[]> {
    return firstValueFrom(this.http.get<InvitationDto[]>(this.url));
  }

  accept(tripId: string): Promise<void> {
    return firstValueFrom(this.http.post<void>(`${this.url}/${tripId}/accept`, {}));
  }

  reject(tripId: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.url}/${tripId}`));
  }
}

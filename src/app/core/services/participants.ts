import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { InviteCandidateDto, ParticipantDto } from '../models/participant.dto';

@Injectable({ providedIn: 'root' })
export class Participants {
  constructor(private http: HttpClient) {}

  private url(tripId: string): string {
    return `${environment.apiUrl}/trips/${tripId}/participants`;
  }

  getAll(tripId: string): Promise<ParticipantDto[]> {
    return firstValueFrom(this.http.get<ParticipantDto[]>(this.url(tripId)));
  }

  searchCandidates(tripId: string, q: string): Observable<InviteCandidateDto[]> {
    return this.http.get<InviteCandidateDto[]>(
      `${environment.apiUrl}/trips/${tripId}/invite-candidates`,
      { params: { q } },
    );
  }

  invite(tripId: string, identifier: string): Promise<ParticipantDto> {
    return firstValueFrom(this.http.post<ParticipantDto>(this.url(tripId), { identifier }));
  }

  setCanEditItinerary(tripId: string, userId: string, canEdit: boolean): Promise<ParticipantDto> {
    return firstValueFrom(
      this.http.patch<ParticipantDto>(`${this.url(tripId)}/${userId}`, {
        can_edit_itinerary: canEdit,
      }),
    );
  }

  remove(tripId: string, userId: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.url(tripId)}/${userId}`));
  }
}

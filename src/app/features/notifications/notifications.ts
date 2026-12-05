import { DatePipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { InvitationDto } from '../../core/models/invitation.dto';
import { Invitations } from '../../core/services/invitations';
import { getErrorMessage } from '../../core/utils/api-error';

@Component({
  imports: [DatePipe],
  selector: 'app-notifications',
  styleUrl: './notifications.scss',
  templateUrl: './notifications.html',
})
export class Notifications implements OnInit {
  invitations = signal<InvitationDto[]>([]);
  loading = signal(true);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  constructor(
    private invitationsService: Invitations,
    private router: Router,
  ) {}

  async ngOnInit() {
    try {
      this.invitations.set(await this.invitationsService.getPending());
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  async accept(invitation: InvitationDto): Promise<void> {
    this.errorMessage.set(null);
    try {
      await this.invitationsService.accept(invitation.trip_id);
      this.invitationsService.changed.update((n) => n + 1);
      this.router.navigate(['/trips', invitation.trip_id]);
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    }
  }

  async reject(invitation: InvitationDto): Promise<void> {
    if (!confirm(`¿Rechazar la invitación a "${invitation.trip_name}"?`)) {
      return;
    }
    this.errorMessage.set(null);
    try {
      await this.invitationsService.reject(invitation.trip_id);
      this.invitations.update((list) => list.filter((i) => i.trip_id !== invitation.trip_id));
      this.invitationsService.changed.update((n) => n + 1);
      this.successMessage.set(`Has rechazado la invitación a ${invitation.trip_name}.`);
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    }
  }
}

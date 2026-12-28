import { Component, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { InviteCandidateDto, ParticipantDto } from '../../../core/models/participant.dto';
import { Participants } from '../../../core/services/participants';
import { getErrorMessage } from '../../../core/utils/api-error';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-invite-form',
  styleUrl: './invite-form.scss',
  templateUrl: './invite-form.html',
})
export class InviteForm {
  tripId = input.required<string>();
  invited = output<ParticipantDto>();

  // null while there is no search to show
  candidates = signal<InviteCandidateDto[] | null>(null);
  selected = signal<string | null>(null);
  activeIndex = signal(-1);
  inviting = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  statusLabels = { available: '', pending: 'Invitación pendiente', accepted: 'Ya participa' };

  identifier = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(3)],
  });
  inviteForm = new FormGroup({ identifier: this.identifier });

  constructor(private participantsService: Participants) {
    this.identifier.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.selected.set(null);
      this.close();
    });

    this.identifier.valueChanges
      .pipe(
        map((text) => text.trim()),
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((text) => {
          // an email is only invited by its exact value
          if (text.length < 2 || text.includes('@') || this.selected()) {
            return of({ text, candidates: null });
          }
          return this.participantsService.searchCandidates(this.tripId(), text).pipe(
            catchError(() => of(null)),
            map((candidates) => ({ text, candidates })),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe(({ text, candidates }) => {
        if (!this.selected() && text === this.identifier.value.trim()) {
          this.candidates.set(candidates);
        }
      });
  }

  select(candidate: InviteCandidateDto): void {
    if (candidate.status !== 'available') {
      return;
    }
    this.identifier.setValue(candidate.alias);
    this.selected.set(candidate.alias);
  }

  close(): void {
    this.candidates.set(null);
    this.activeIndex.set(-1);
  }

  onKeydown(event: KeyboardEvent): void {
    const candidates = this.candidates();
    if (!candidates?.length) {
      return;
    }
    const total = candidates.length;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.activeIndex.update((i) => (i + 1) % total);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.activeIndex.update((i) => (i <= 0 ? total : i) - 1);
    } else if (event.key === 'Enter' && this.activeIndex() >= 0) {
      event.preventDefault();
      this.select(candidates[this.activeIndex()]);
    } else if (event.key === 'Escape') {
      this.close();
    }
  }

  async invite(): Promise<void> {
    this.errorMessage.set(null);
    this.successMessage.set(null);
    if (this.identifier.invalid) {
      this.identifier.markAsTouched();
      return;
    }

    this.inviting.set(true);
    try {
      const participant = await this.participantsService.invite(
        this.tripId(),
        this.identifier.value.trim(),
      );
      this.successMessage.set(
        `Invitación enviada a ${participant.name}. Entrará en el viaje cuando la acepte.`,
      );
      this.identifier.reset();
      this.invited.emit(participant);
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    } finally {
      this.inviting.set(false);
    }
  }
}

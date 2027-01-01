import { Component, input, OnInit, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Place } from '../../../core/models/place';
import { activityOptions, foodOptions } from '../../../core/models/preference.dto';
import { ProposalDto, ProposalRequest, ProposalType } from '../../../core/models/proposal.dto';
import { Proposals } from '../../../core/services/proposals';
import { getErrorMessage } from '../../../core/utils/api-error';
import { PlaceAutocomplete } from '../../../shared/components/place-autocomplete/place-autocomplete';

@Component({
  imports: [ReactiveFormsModule, PlaceAutocomplete],
  selector: 'app-proposal-form',
  styleUrl: './proposal-form.scss',
  templateUrl: './proposal-form.html',
})
export class ProposalForm implements OnInit {
  tripId = input.required<string>();
  near = input<{ lat: number; lon: number } | null>(null);
  // when given, the form edits it
  proposal = input<ProposalDto | null>(null);
  saved = output<ProposalDto>();
  cancelled = output<void>();

  foodOptions = foodOptions;
  activityOptions = activityOptions;
  titleExamples: Record<ProposalType, string> = {
    activity: 'Visita a la Alhambra',
    restaurant: 'Cena en Bodegas Castañeda',
    accommodation: 'Hostal en el centro',
  };

  type = new FormControl<ProposalType>('activity', { nonNullable: true });
  title = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(3), Validators.maxLength(120)],
  });
  description = new FormControl('', {
    nonNullable: true,
    validators: [Validators.maxLength(1000)],
  });
  cost = new FormControl<number | null>(null, { validators: [Validators.min(0)] });
  location = new FormControl<Place | null>(null);
  dietTags = new FormControl<string[]>([], { nonNullable: true });
  activityTags = new FormControl<string[]>([], { nonNullable: true });

  proposalForm = new FormGroup({
    type: this.type,
    title: this.title,
    description: this.description,
    cost: this.cost,
    location: this.location,
    diet_tags: this.dietTags,
    activity_tags: this.activityTags,
  });

  isValidForm = signal<boolean | null>(null);
  saving = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(private proposals: Proposals) {}

  ngOnInit(): void {
    const proposal = this.proposal();
    if (!proposal) {
      return;
    }
    this.proposalForm.patchValue({
      type: proposal.type,
      title: proposal.title,
      description: proposal.description ?? '',
      cost: proposal.cost,
      location: proposal.location
        ? { name: proposal.location, lat: proposal.location_lat, lon: proposal.location_lon }
        : null,
      diet_tags: proposal.diet_tags,
      activity_tags: proposal.activity_tags,
    });
  }

  toggleDiet(value: string): void {
    this.toggle(this.dietTags, value);
  }

  toggleActivity(value: string): void {
    this.toggle(this.activityTags, value);
  }

  private toggle(control: FormControl<string[]>, value: string): void {
    const values = control.value;
    control.setValue(
      values.includes(value) ? values.filter((v) => v !== value) : [...values, value],
    );
  }

  async save(): Promise<void> {
    this.isValidForm.set(false);
    this.errorMessage.set(null);
    if (this.proposalForm.invalid) {
      return;
    }

    this.isValidForm.set(true);
    this.saving.set(true);
    try {
      const editing = this.proposal();
      const proposal = editing
        ? await this.proposals.update(this.tripId(), editing.id, this.toRequest())
        : await this.proposals.create(this.tripId(), this.toRequest());
      this.saved.emit(proposal);
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    } finally {
      this.saving.set(false);
    }
  }

  private toRequest(): ProposalRequest {
    const value = this.proposalForm.getRawValue();
    return {
      type: value.type,
      title: value.title,
      description: value.description || null,
      cost: value.cost,
      location: value.location?.name ?? null,
      location_lat: value.location?.lat ?? null,
      location_lon: value.location?.lon ?? null,
      diet_tags: value.type === 'restaurant' ? value.diet_tags : [],
      activity_tags: value.type === 'activity' ? value.activity_tags : [],
    };
  }
}

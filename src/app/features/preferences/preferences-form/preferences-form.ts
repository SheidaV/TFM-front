import { Component, computed, input, OnInit, signal } from '@angular/core';
import {
  activityOptions,
  foodOptions,
  GroupPreferencesDto,
  PreferenceOption,
} from '../../../core/models/preference.dto';
import { Preferences } from '../../../core/services/preferences';
import { getErrorMessage } from '../../../core/utils/api-error';
import { PreferenceFields } from '../preference-fields/preference-fields';

interface SummaryRow {
  label: string;
  count: number;
  percent: number;
}

@Component({
  imports: [PreferenceFields],
  selector: 'app-preferences-form',
  styleUrl: './preferences-form.scss',
  templateUrl: './preferences-form.html',
})
export class PreferencesForm implements OnInit {
  tripId = input.required<string>();

  food = signal<string[]>([]);
  activities = signal<string[]>([]);

  group = signal<GroupPreferencesDto | null>(null);
  saving = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  foodSummary = computed(() => this.summary(this.group()?.food, foodOptions));
  activitySummary = computed(() => this.summary(this.group()?.activities, activityOptions));

  constructor(private preferences: Preferences) {}

  async ngOnInit() {
    await this.load();
  }

  async load(): Promise<void> {
    try {
      const group = await this.preferences.get(this.tripId());
      this.group.set(group);
      if (group.mine) {
        this.food.set(group.mine.food);
        this.activities.set(group.mine.activities);
      }
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    }
  }

  async save(event: Event): Promise<void> {
    event.preventDefault();
    const message = this.group()?.has_profile
      ? 'Preferencias guardadas para este viaje'
      : 'Preferencias guardadas también en tu perfil';
    await this.run(message, () =>
      this.preferences.save(this.tripId(), {
        food: this.food(),
        activities: this.activities(),
      }),
    );
  }

  async useProfile(): Promise<void> {
    await this.run('Este viaje vuelve a usar las preferencias de tu perfil', () =>
      this.preferences.useProfile(this.tripId()),
    );
  }

  private async run(message: string, action: () => Promise<unknown>): Promise<void> {
    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.saving.set(true);

    try {
      await action();
      this.successMessage.set(message);
      await this.load();
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    } finally {
      this.saving.set(false);
    }
  }

  // most chosen first, percent over the people who answered
  private summary(
    counts: Record<string, number> | undefined,
    options: PreferenceOption[],
  ): SummaryRow[] {
    const responses = this.group()?.responses ?? 0;
    if (!counts || responses === 0) {
      return [];
    }
    return options
      .filter((o) => counts[o.value])
      .map((o) => ({
        label: o.label,
        count: counts[o.value],
        percent: Math.round((counts[o.value] / responses) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }
}

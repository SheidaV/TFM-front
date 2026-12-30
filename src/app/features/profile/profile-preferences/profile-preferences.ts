import { Component, OnInit, signal } from '@angular/core';
import { Preferences } from '../../../core/services/preferences';
import { getErrorMessage } from '../../../core/utils/api-error';
import { PreferenceFields } from '../../preferences/preference-fields/preference-fields';

@Component({
  imports: [PreferenceFields],
  selector: 'app-profile-preferences',
  styleUrl: './profile-preferences.scss',
  templateUrl: './profile-preferences.html',
})
export class ProfilePreferences implements OnInit {
  food = signal<string[]>([]);
  activities = signal<string[]>([]);

  // saving before they load would overwrite the stored ones
  loaded = signal(false);
  saving = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  constructor(private preferences: Preferences) {}

  async ngOnInit(): Promise<void> {
    try {
      const profile = await this.preferences.getProfile();
      this.food.set(profile?.food ?? []);
      this.activities.set(profile?.activities ?? []);
      this.loaded.set(true);
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    }
  }

  async save(event: Event): Promise<void> {
    event.preventDefault();
    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.saving.set(true);

    try {
      await this.preferences.saveProfile({ food: this.food(), activities: this.activities() });
      this.successMessage.set('Preferencias guardadas en tu perfil');
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    } finally {
      this.saving.set(false);
    }
  }
}

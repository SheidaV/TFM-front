import { Component, model } from '@angular/core';
import { activityOptions, foodOptions } from '../../../core/models/preference.dto';

@Component({
  selector: 'app-preference-fields',
  styleUrl: './preference-fields.scss',
  templateUrl: './preference-fields.html',
})
export class PreferenceFields {
  food = model.required<string[]>();
  activities = model.required<string[]>();

  groups = [
    {
      legend: 'Alimentación',
      hint: 'Déjalo vacío si no tienes ninguna restricción.',
      options: foodOptions,
      selected: this.food,
    },
    { legend: 'Intereses', hint: '', options: activityOptions, selected: this.activities },
  ];

  toggle(selected: typeof this.food, value: string): void {
    selected.update((values) =>
      values.includes(value) ? values.filter((v) => v !== value) : [...values, value],
    );
  }
}

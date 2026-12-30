import { DatePipe } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  ItineraryDay,
  ItineraryDto,
  ItineraryItem,
  ItineraryProposal,
} from '../../../core/models/itinerary.dto';
import { proposalTypeLabels } from '../../../core/models/proposal.dto';
import { Itinerary } from '../../../core/services/itinerary';
import { getErrorMessage } from '../../../core/utils/api-error';
import { formatDay, formatSlot, ongoingItems } from '../../../core/utils/itinerary-slot';
import {
  distanceKm,
  formatKm,
  travelMode,
  travelModeLabels,
} from '../../../core/utils/sustainability';
import { ItineraryMap } from '../itinerary-map/itinerary-map';

// adding a proposal or editing an item
type Editing = { kind: 'add'; proposal: ItineraryProposal } | { kind: 'edit'; item: ItineraryItem };

@Component({
  imports: [DatePipe, ItineraryMap, ReactiveFormsModule],
  selector: 'app-itinerary-view',
  styleUrl: './itinerary-view.scss',
  templateUrl: './itinerary-view.html',
})
export class ItineraryView implements OnInit {
  tripId = input.required<string>();

  itinerary = signal<ItineraryDto | null>(null);
  editing = signal<Editing | null>(null);
  errorMessage = signal<string | null>(null);
  conflict = signal<string | null>(null);
  saving = signal(false);

  typeLabels = proposalTypeLabels;
  formatDay = formatDay;
  formatSlot = formatSlot;
  // accepted proposals not scheduled yet
  available = computed(() => this.itinerary()?.available ?? []);

  tripDays = computed(() => this.itinerary()?.days.filter((d) => !d.outside_trip) ?? []);
  isEmpty = computed(() => {
    const itinerary = this.itinerary();
    return (
      !!itinerary &&
      itinerary.available.length === 0 &&
      itinerary.days.every((d) => d.items.length === 0)
    );
  });

  date = new FormControl('', { nonNullable: true, validators: [Validators.required] });
  multiDay = signal(false);
  endDate = new FormControl('', { nonNullable: true, validators: [Validators.required] });
  startTime = new FormControl('10:00', { nonNullable: true, validators: [Validators.required] });
  endTime = new FormControl('11:00', { nonNullable: true, validators: [Validators.required] });
  slotForm = new FormGroup({
    date: this.date,
    end_date: this.endDate,
    start_time: this.startTime,
    end_time: this.endTime,
  });

  private injector = inject(Injector);
  private slotPanel = viewChild<ElementRef<HTMLFormElement>>('slotPanel');
  private firstField = viewChild<ElementRef<HTMLSelectElement>>('firstField');

  constructor(private itineraryService: Itinerary) {}

  ongoing(day: ItineraryDay): ItineraryItem[] {
    return ongoingItems(this.itinerary()?.days ?? [], day.date);
  }

  onStartDateChange(): void {
    if (this.endDate.value <= this.date.value) {
      this.setMultiDay(this.multiDay());
    }
  }

  setMultiDay(multiDay: boolean): void {
    const nextDay = this.tripDays().find((day) => day.date > this.date.value)?.date;
    this.multiDay.set(multiDay && !!nextDay);
    this.endDate.setValue((this.multiDay() && nextDay) || this.date.value);
  }

  isLastDay(): boolean {
    return this.date.value === this.tripDays().at(-1)?.date;
  }

  leg(previous: ItineraryItem, next: ItineraryItem): string {
    const km = this.legKm(previous, next);
    return km === null
      ? 'Sin información de distancia'
      : `${formatKm(km)} · ${travelModeLabels[travelMode(km)]}`;
  }

  dayRoute(day: ItineraryDay): string | null {
    if (day.items.length < 2) {
      return null;
    }
    const legs = day.items.slice(1).map((item, index) => this.legKm(day.items[index], item));
    const known = legs.filter((km): km is number => km !== null);
    if (known.length === 0) {
      return 'Recorrido del día: sin información de ubicación.';
    }
    const total = formatKm(known.reduce((sum, km) => sum + km, 0));
    return known.length === legs.length
      ? `Recorrido del día: ${total} en línea recta.`
      : `Recorrido del día: al menos ${total}; faltan ubicaciones.`;
  }

  private legKm(previous: ItineraryItem, next: ItineraryItem): number | null {
    return distanceKm(
      { lat: previous.proposal.location_lat, lon: previous.proposal.location_lon },
      { lat: next.proposal.location_lat, lon: next.proposal.location_lon },
    );
  }

  async ngOnInit() {
    try {
      this.itinerary.set(await this.itineraryService.get(this.tripId()));
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    }
  }

  startAdd(proposal: ItineraryProposal): void {
    this.clearMessages();
    const date = this.tripDays()[0]?.date ?? '';
    this.slotForm.setValue({
      date,
      end_date: date,
      start_time: '10:00',
      end_time: '11:00',
    });
    this.multiDay.set(false);
    this.editing.set({ kind: 'add', proposal });
    this.showForm();
  }

  startEdit(item: ItineraryItem, date: string): void {
    this.clearMessages();
    this.slotForm.setValue({
      date,
      end_date: item.end_date ?? date,
      start_time: item.start_time,
      end_time: item.end_time,
    });
    this.multiDay.set(item.end_date !== null);
    this.editing.set({ kind: 'edit', item });
    this.showForm();
  }

  // on small screens the form can be out of view
  private showForm(): void {
    afterNextRender(
      () => {
        this.slotPanel()?.nativeElement.scrollIntoView?.({ block: 'nearest' });
        this.firstField()?.nativeElement.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }

  cancel(): void {
    this.editing.set(null);
    this.clearMessages();
  }

  editingTitle(editing: Editing): string {
    return editing.kind === 'add' ? editing.proposal.title : editing.item.proposal.title;
  }

  async save(): Promise<void> {
    const editing = this.editing();
    if (!editing || this.slotForm.invalid) {
      return;
    }

    this.clearMessages();
    this.saving.set(true);
    try {
      const form = this.slotForm.getRawValue();
      const slot = { ...form, end_date: this.multiDay() ? form.end_date : null };
      const itinerary =
        editing.kind === 'add'
          ? await this.itineraryService.add(this.tripId(), editing.proposal.id, slot)
          : await this.itineraryService.update(this.tripId(), editing.item, slot);
      this.itinerary.set(itinerary);
      this.editing.set(null);
    } catch (error) {
      // overlaps, dates outside the trip... come from the backend
      this.errorMessage.set(getErrorMessage(error));
      await this.refresh();
    } finally {
      this.saving.set(false);
    }
  }

  async remove(item: ItineraryItem): Promise<void> {
    if (!confirm(`¿Quitar "${item.proposal.title}" del itinerario?`)) {
      return;
    }
    this.clearMessages();
    try {
      this.itinerary.set(await this.itineraryService.remove(this.tripId(), item.id));
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
      await this.refresh();
    }
  }

  private clearMessages(): void {
    this.errorMessage.set(null);
    this.conflict.set(null);
  }

  // shows what other people have saved and keeps the draft in the form
  private async refresh(): Promise<void> {
    const itinerary = await this.itineraryService.get(this.tripId()).catch(() => null);
    if (!itinerary) {
      return;
    }
    this.itinerary.set(itinerary);

    const editing = this.editing();
    if (!editing) {
      return;
    }
    if (editing.kind === 'edit') {
      const day = itinerary.days.find((d) => d.items.some((i) => i.id === editing.item.id));
      const item = day?.items.find((i) => i.id === editing.item.id);
      if (day && item) {
        if (item.version !== editing.item.version) {
          this.editing.set({ kind: 'edit', item });
          this.conflict.set(
            `Ahora está así: ${formatDay(day.date)}, ${formatSlot(item)}. Tus cambios siguen en el formulario: guarda para aplicarlos o cancela para dejar la versión actual.`,
          );
        }
        return;
      }
    }

    const proposalId = editing.kind === 'add' ? editing.proposal.id : editing.item.proposal.id;
    const proposal = itinerary.available.find((p) => p.id === proposalId);
    this.editing.set(proposal ? { kind: 'add', proposal } : null);
    if (proposal && editing.kind === 'edit') {
      this.conflict.set('Otra persona la ha quitado. Si guardas, se volverá a añadir.');
    }
  }
}

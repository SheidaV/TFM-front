import { DecimalPipe } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  inject,
  Injector,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { activityOptions, foodOptions } from '../../../core/models/preference.dto';
import { ProposalDto, ProposalType, proposalTypeLabels } from '../../../core/models/proposal.dto';
import { Places } from '../../../core/services/places';
import { Proposals } from '../../../core/services/proposals';
import { getErrorMessage } from '../../../core/utils/api-error';
import { textParts } from '../../../core/utils/text-parts';
import { ProposalVote } from '../../votes/proposal-vote/proposal-vote';
import { ProposalForm } from '../proposal-form/proposal-form';

type ProposalFilter = 'all' | ProposalType;

const tagLabels = Object.fromEntries(
  [...foodOptions, ...activityOptions].map((o) => [o.value, o.label]),
);

@Component({
  imports: [DecimalPipe, ProposalForm, ProposalVote],
  selector: 'app-proposal-list',
  styleUrl: './proposal-list.scss',
  templateUrl: './proposal-list.html',
})
export class ProposalList implements OnInit {
  tripId = input.required<string>();
  near = input<{ lat: number; lon: number } | null>(null);
  // proposal opened from the itinerary
  focusId = input<string | null>(null);

  proposals = signal<ProposalDto[]>([]);
  filter = signal<ProposalFilter>('all');
  showForm = signal(false);
  editingId = signal<string | null>(null);
  loading = signal(true);
  errorMessage = signal<string | null>(null);

  typeLabels = proposalTypeLabels;
  textParts = textParts;

  private injector = inject(Injector);

  visibleProposals = computed(() => {
    const filter = this.filter();
    return filter === 'all' ? this.proposals() : this.proposals().filter((p) => p.type === filter);
  });

  constructor(private proposalsService: Proposals) {}

  async ngOnInit() {
    try {
      this.proposals.set(await this.proposalsService.getAll(this.tripId()));
      this.showFocused();
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  private showFocused(): void {
    afterNextRender(
      () => {
        const card = document.getElementById(`proposal-${this.focusId()}`);
        card?.scrollIntoView?.({ block: 'center' });
        card?.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }

  count(type: ProposalType): number {
    return this.proposals().filter((p) => p.type === type).length;
  }

  onCreated(proposal: ProposalDto): void {
    this.proposals.update((list) => [proposal, ...list]);
    this.showForm.set(false);
  }

  onEdited(proposal: ProposalDto): void {
    this.replace(proposal);
    this.editingId.set(null);
  }

  replace(updated: ProposalDto): void {
    this.proposals.update((list) => list.map((p) => (p.id === updated.id ? updated : p)));
  }

  async remove(proposal: ProposalDto): Promise<void> {
    if (!confirm(`¿Eliminar la propuesta "${proposal.title}"?`)) {
      return;
    }
    this.errorMessage.set(null);
    try {
      await this.proposalsService.delete(this.tripId(), proposal.id);
      this.proposals.update((list) => list.filter((p) => p.id !== proposal.id));
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    }
  }

  dietLabel(tag: string): string {
    return tagLabels[tag] ?? tag;
  }

  // one message for all the diets without info
  missingInfo(proposal: ProposalDto): string {
    const diets = proposal.incompatible_diets.map((d) => this.dietLabel(d.tag).toLowerCase());
    const names =
      diets.length > 1 ? `${diets.slice(0, -1).join(', ')} y ${diets.at(-1)}` : diets[0];
    const people = proposal.affected_people;
    return `Sin información - confirmar opciones: ${names} (${people} ${people === 1 ? 'persona' : 'personas'})`;
  }

  mapsUrl(proposal: ProposalDto): string | null {
    return proposal.location ? Places.googleMapsPlaceUrl(proposal.location) : null;
  }
}

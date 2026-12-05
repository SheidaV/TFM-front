import { Component, computed, input, OnInit, signal } from '@angular/core';
import { ProposalDto, proposalTypeLabels } from '../../../core/models/proposal.dto';
import { Proposals } from '../../../core/services/proposals';
import { getErrorMessage } from '../../../core/utils/api-error';
import { ProposalVote } from '../proposal-vote/proposal-vote';

@Component({
  imports: [ProposalVote],
  selector: 'app-vote-results',
  styleUrl: './vote-results.scss',
  templateUrl: './vote-results.html',
})
export class VoteResults implements OnInit {
  tripId = input.required<string>();

  proposals = signal<ProposalDto[]>([]);
  loading = signal(true);
  errorMessage = signal<string | null>(null);
  typeLabels = proposalTypeLabels;

  // best rated first, proposals without votes at the end
  ranking = computed(() =>
    [...this.proposals()].sort((a, b) => (b.average ?? 0) - (a.average ?? 0)),
  );
  missingVotes = computed(() => this.proposals().filter((p) => p.my_vote === null).length);

  constructor(private proposalsService: Proposals) {}

  async ngOnInit() {
    try {
      this.proposals.set(await this.proposalsService.getAll(this.tripId()));
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  // mean from 1 to 5 as a percentage of the bar
  percent(average: number | null): number {
    return average === null ? 0 : Math.round((average / 5) * 100);
  }

  replace(updated: ProposalDto): void {
    this.proposals.update((list) => list.map((p) => (p.id === updated.id ? updated : p)));
  }
}

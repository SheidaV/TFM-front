import { DecimalPipe } from '@angular/common';
import { Component, input, output, signal } from '@angular/core';
import { ProposalDto, VoteValue } from '../../../core/models/proposal.dto';
import { Votes } from '../../../core/services/votes';
import { getErrorMessage } from '../../../core/utils/api-error';

@Component({
  imports: [DecimalPipe],
  selector: 'app-proposal-vote',
  styleUrl: './proposal-vote.scss',
  templateUrl: './proposal-vote.html',
})
export class ProposalVote {
  proposal = input.required<ProposalDto>();
  changed = output<ProposalDto>();

  values: VoteValue[] = [1, 2, 3, 4, 5];
  labels: Record<VoteValue, string> = {
    1: 'Nada',
    2: 'Poco',
    3: 'Me da igual',
    4: 'Bastante',
    5: 'Mucho',
  };
  sending = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(private votes: Votes) {}

  // clicking the same option again removes the vote
  async vote(value: VoteValue): Promise<void> {
    const proposal = this.proposal();
    this.sending.set(true);
    this.errorMessage.set(null);
    try {
      const updated =
        proposal.my_vote === value
          ? await this.votes.remove(proposal.id)
          : await this.votes.vote(proposal.id, value);
      this.changed.emit(updated);
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    } finally {
      this.sending.set(false);
    }
  }
}

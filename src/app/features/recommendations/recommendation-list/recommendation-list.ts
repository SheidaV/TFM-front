import { PercentPipe } from '@angular/common';
import { Component, input, OnInit, signal } from '@angular/core';
import { proposalTypeLabels } from '../../../core/models/proposal.dto';
import { RecommendationDto } from '../../../core/models/recommendation.dto';
import { Recommendations } from '../../../core/services/recommendations';
import { getErrorMessage } from '../../../core/utils/api-error';

@Component({
  imports: [PercentPipe],
  selector: 'app-recommendation-list',
  styleUrl: './recommendation-list.scss',
  templateUrl: './recommendation-list.html',
})
export class RecommendationList implements OnInit {
  tripId = input.required<string>();

  recommendations = signal<RecommendationDto[]>([]);
  loading = signal(true);
  errorMessage = signal<string | null>(null);
  typeLabels = proposalTypeLabels;
  criterionLabels: Record<string, string> = {
    votes: 'Votos',
    interests: 'Intereses',
    budget: 'Presupuesto',
  };

  constructor(private recommendationsService: Recommendations) {}

  async ngOnInit() {
    try {
      this.recommendations.set(await this.recommendationsService.getAll(this.tripId()));
    } catch (error) {
      this.errorMessage.set(getErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }
}

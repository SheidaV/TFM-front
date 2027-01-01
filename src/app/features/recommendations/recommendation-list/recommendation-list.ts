import { PercentPipe } from '@angular/common';
import { Component, input, OnInit, signal } from '@angular/core';
import { proposalTypeLabels } from '../../../core/models/proposal.dto';
import { RecommendationDto } from '../../../core/models/recommendation.dto';
import { Places } from '../../../core/services/places';
import { Recommendations } from '../../../core/services/recommendations';
import { getErrorMessage } from '../../../core/utils/api-error';
import {
  distanceKm,
  formatKm,
  travelMode,
  travelModeLabels,
} from '../../../core/utils/sustainability';

@Component({
  imports: [PercentPipe],
  selector: 'app-recommendation-list',
  styleUrl: './recommendation-list.scss',
  templateUrl: './recommendation-list.html',
})
export class RecommendationList implements OnInit {
  tripId = input.required<string>();
  destinationLat = input<number | null>(null);
  destinationLon = input<number | null>(null);
  destinationLabel = input('el destino');

  recommendations = signal<RecommendationDto[]>([]);
  loading = signal(true);
  errorMessage = signal<string | null>(null);
  typeLabels = proposalTypeLabels;
  mapsUrl = Places.googleMapsPlaceUrl;
  criterionLabels: Record<string, string> = {
    votes: 'Votos',
    interests: 'Intereses',
    budget: 'Presupuesto',
  };

  sustainability(item: RecommendationDto): string | null {
    const km = distanceKm(
      { lat: item.location_lat, lon: item.location_lon },
      { lat: this.destinationLat(), lon: this.destinationLon() },
    );
    if (km === null) {
      return null;
    }
    return `A ${formatKm(km)} del centro de ${this.destinationLabel().split(',')[0]}: por la distancia, se recomienda ir ${travelModeLabels[travelMode(km)]}.`;
  }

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

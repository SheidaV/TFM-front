import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { RecommendationDto } from '../models/recommendation.dto';

@Injectable({ providedIn: 'root' })
export class Recommendations {
  constructor(private http: HttpClient) {}

  getAll(tripId: string): Promise<RecommendationDto[]> {
    return firstValueFrom(
      this.http.get<RecommendationDto[]>(`${environment.apiUrl}/trips/${tripId}/recommendations`),
    );
  }
}

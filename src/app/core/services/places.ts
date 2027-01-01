import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Place, PlaceSearchOptions } from '../models/place';

const typeLabels: Record<string, string> = {
  country: 'País',
  state: 'Región',
  county: 'Provincia',
  city: 'Ciudad',
};

@Injectable({ providedIn: 'root' })
export class Places {
  private url = `${environment.apiUrl}/places`;

  constructor(private http: HttpClient) {}

  search(text: string, options: PlaceSearchOptions = { scope: 'region' }): Observable<Place[]> {
    const params: Record<string, string | number> = { q: text, scope: options.scope };
    if (options.near) {
      params['lat'] = options.near.lat;
      params['lon'] = options.near.lon;
    }
    return this.http
      .get<Place[]>(this.url, { params })
      .pipe(map((places) => places.map((p) => ({ ...p, type: typeLabels[p.type ?? ''] }))));
  }

  static googleMapsUrl(lat: number, lon: number): string {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
  }

  // searching by name opens the place card (photos, hours, menu)
  static googleMapsPlaceUrl(name: string): string {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;
  }
}

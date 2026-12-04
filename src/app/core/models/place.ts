export interface Place {
  name: string;
  lat: number;
  lon: number;
  type?: string;
}

// region: cities and countries; any: also places like restaurants
export type PlaceScope = 'region' | 'any';

export interface PlaceSearchOptions {
  scope: PlaceScope;
  near?: { lat: number; lon: number } | null;
}

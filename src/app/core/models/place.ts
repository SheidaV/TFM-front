export interface Place {
  name: string;
  // null = typed by hand, the search was not available
  lat: number | null;
  lon: number | null;
  type?: string;
}

// region: cities and countries; any: also places like restaurants
export type PlaceScope = 'region' | 'any';

export interface PlaceSearchOptions {
  scope: PlaceScope;
  near?: { lat: number; lon: number } | null;
}

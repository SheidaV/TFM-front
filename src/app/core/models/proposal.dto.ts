export type ProposalType = 'activity' | 'restaurant' | 'accommodation';

export interface ProposalRequest {
  type: ProposalType;
  title: string;
  description: string | null;
  cost: number | null;
  location: string | null;
  location_lat: number | null;
  location_lon: number | null;
  diet_tags: string[];
  activity_tags: string[];
}

export interface ProposalDto extends ProposalRequest {
  id: string;
  created_by: { id: string; name: string; surname: string; alias: string };
  created_at: string;
  can_delete: boolean;
  // only the creator
  can_edit: boolean;
  incompatible_diets: { tag: string; people: number }[];
  // distinct people with some restriction not confirmed
  affected_people: number;
  votes_count: number;
  // mean from 1 to 5
  average: number | null;
  my_vote: VoteValue | null;
  // votes on both ends of the scale
  divided: boolean;
}

// from 1 (nada) to 5 (mucho), 3 is neutral
export type VoteValue = 1 | 2 | 3 | 4 | 5;

export const proposalTypeLabels: Record<ProposalType, string> = {
  activity: 'Actividad',
  restaurant: 'Restaurante',
  accommodation: 'Alojamiento',
};

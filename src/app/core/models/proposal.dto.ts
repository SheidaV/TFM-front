export type ProposalType = 'activity' | 'restaurant';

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
  incompatible_diets: { tag: string; people: number }[];
  votes_count: number;
  // mean from 1 to 5
  average: number | null;
  my_vote: VoteValue | null;
  status: ProposalStatus;
}

// 1 = en contra, 3 = me da igual, 5 = a favor
export type VoteValue = 1 | 3 | 5;

export type ProposalStatus = 'accepted' | 'rejected' | 'pending';

export const proposalStatusLabels: Record<ProposalStatus, string> = {
  accepted: 'Aceptada',
  pending: 'Pendiente',
  rejected: 'Rechazada',
};

export const proposalTypeLabels: Record<ProposalType, string> = {
  activity: 'Actividad',
  restaurant: 'Restaurante',
};

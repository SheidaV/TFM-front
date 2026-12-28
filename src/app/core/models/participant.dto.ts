export interface InviteCandidateDto {
  alias: string;
  status: 'available' | 'pending' | 'accepted';
}

export interface ParticipantDto {
  user_id: string;
  name: string;
  surname: string;
  alias: string;
  role: 'owner' | 'participant';
  status: 'pending' | 'accepted';
  can_edit_itinerary: boolean;
  joined_at: string;
}

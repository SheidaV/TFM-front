import { ProposalType } from './proposal.dto';

export interface ItineraryProposal {
  id: string;
  title: string;
  type: ProposalType;
  location: string | null;
  location_lat: number | null;
  location_lon: number | null;
  cost: number | null;
  average: number | null;
  votes_count: number;
}

export interface ItineraryItem {
  id: string;
  version: number;
  start_time: string;
  end_time: string;
  end_date: string | null;
  proposal: ItineraryProposal;
}

export interface ItineraryDay {
  date: string;
  outside_trip: boolean;
  items: ItineraryItem[];
}

export interface ItineraryDto {
  can_edit: boolean;
  days: ItineraryDay[];
  available: ItineraryProposal[];
}

export interface ItinerarySlot {
  date: string;
  start_time: string;
  end_time: string;
  end_date: string | null;
}

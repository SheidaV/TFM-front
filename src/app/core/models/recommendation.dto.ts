import { ProposalType } from './proposal.dto';

export interface RecommendationDto {
  proposal_id: string;
  title: string;
  type: ProposalType;
  // null = not enough data
  score: number | null;
  // false if a diet restriction of the group is not confirmed
  compatible: boolean;
  warning: string | null;
  criteria: { key: string; weight: number; value: number | null; explanation: string }[];
}

export interface AdminUserDto {
  id: string;
  name: string;
  surname: string;
  alias: string;
  email: string;
  is_admin: boolean;
  is_blocked: boolean;
  trips_count: number;
  created_at: string;
}

export interface AdminTripDto {
  id: string;
  name: string;
  destination: string;
  start_date: string;
  end_date: string;
  owner_alias: string;
  owner_email: string;
  participants_count: number;
  proposals_count: number;
  created_at: string;
}

export type AdminUserChange = Partial<Pick<AdminUserDto, 'is_admin' | 'is_blocked'>>;

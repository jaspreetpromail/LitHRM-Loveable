export interface IUserSession {
  ipAddress?: string;
  location?: {
    country?: string;
    region?: string;
    city?: string;
    timezone?: string;
  };
  status?: 'active' | 'expired' | 'terminated';
  createdAt?: string; 
  updatedAt?: string; 
}

export interface IUserSessionsResponse {
  items?: IUserSession[];
}

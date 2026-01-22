interface RoleModel {
  name: string;
  code: string;
  id: string;
  viewAsAdmin: boolean;
}

export interface SessionModel {
  accessToken: string;
  refreshToken: string;
}

export interface Organization {
  companyName?: string;
  createdAt?: string;
  email?: string;
  employees?: number;
  fullName?: string;
  id?: string;
  hostName?:string
}

export interface AuthModel {
  id: string;
  firstName: string;
  lastName: string; 
  fullName: string;
  countryCode?: string;
  ISOCode?: string;
  imgUrl?: string;
  phone?: string;
  role: RoleModel;
  email: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  session: SessionModel;
  deviceType: string;
  organization: Organization;
  isSubscriptionExpired?: boolean;
}

export interface UserModel extends Omit<AuthModel, 'session'> {}

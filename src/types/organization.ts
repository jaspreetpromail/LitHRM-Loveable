import { IRole } from "./permissions";

export interface IOrganization {
  id: string;
  companyName: string;
  fullName: string;
  email: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  user: IUser;
  role: IRole
}

interface IUser {
  _id: string;
  fullName: string;
  authMethod: string;
  email: string;
  password: string;
  status: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  lastAccess: string;
  role:IRole ;
  organization: string;
  createdAt: string;
  updatedAt: string;
  razorpayCustomerId?: string;
}
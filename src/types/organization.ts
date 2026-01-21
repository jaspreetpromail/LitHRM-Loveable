import { IRole } from "./permissions";
import { IOrganizationPlan } from "./plans";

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
  plan?: Partial<IOrganizationPlan>;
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

export interface IOrganizations {
  id: string;
  companyName?: string;
  fullName: string;
  hostName: string;
  email: string;
  status: string;
  image?: string;
  phoneNo?: string;
  plan: {
    name?: string;
  };
  employeeLength?: number;
  createdAt?: string;
  updatedAt?: string;
}
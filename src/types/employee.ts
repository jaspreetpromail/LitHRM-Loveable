export interface IEmployee {
  id: string;
  leaveBalance: number;
  createdAt: string;
  updatedAt: string;
  imgUrl?: string;
  fullName?: string;
  phone?: string;
  dob?: string;
  bloodGroup?: string;
  address?: string;
  employeeId?: string;
  employeeType?: string;
  designation?: string;
  department?: string;
  dateOfJoining?: string;
  taxInformation?: ITaxInformation;
  salaryInformation?: ISalaryInformation;
  leaveDetails?: ILeaveDetails;
  user?: IUser;
}

export interface IUser {
  id: string;
  fullName: string;
  email: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
  phone?: string;
  role?: IRole;
}

export interface IRole {
  id: string;
  code: string;
  name: string;
}

export interface IPersonalInfo {
  imgUrl?: string;
  fullName?: string;
  phone?: string;
  dob?: Date | string;
  bloodGroup?: string;
  address?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export interface IOfficialInfo {
  employeeType: string;
  dateOfJoining: Date | string;
  employeeId: string;
  designation: string;
  department: string;
}

export interface ITaxInformation {
  esiNumber?: string;
  pfNo?: string;
}
export interface ISetPassword {
  password: string;
  confirmPassword: string;
}

export interface ISalaryInformation {
  basicPay?: string | number;
  hra?: string | number;
  medicalAllowance?: string | number;
  otherAllowance?: string | number;
  professionalTax?: string | number;
  epf?: string | number;
  esi?: string | number;
}

export interface ILeaveDetails {
  casualLeaveCount?: string | number;
  halfLeaveCount?: string | number;
  shortLeaveCount?: string | number;
  emergencyLeaveCount?: string | number;
}

export interface IAddEmployee {
  user: IEUser;
  profile: IProfile;
}

export interface IEUser {
  fullName?: string;
  phone?: string;
  email?: string;
  password?: string;
}
export interface IProfile {
  imgUrl?: string;
  dob?: Date | string;
  bloodGroup?: string;
  address?: string;
  employeeType?: string;
  dateOfJoining?: Date | string;
  employeeId?: string;
  designation?: string;
  department?: string;
  taxInformation?: ITaxInformation;
  salaryInformation?: ISalaryInformation;
  leaveDetails?: ILeaveDetails;
}

export interface Role {
  id: string;
  name: string;
  code: string;
  weight: number;
  description: string;
}

export interface User {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  status: string;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  role: Role;
}

export interface Employee {
  id: string;
  fullName: string;
  imgUrl: string;
  dob: string; // ISO date string
  bloodGroup: string;
  address: string;
  employeeId: string;
  employeeType: "fullTime" | "partTime" | "contract"; // Use enums for consistency
  designation: string;
  department: string;
  dateOfJoining: string; // ISO date string
  taxInformation: Record<string, any>; // Extend with specific fields as needed
  salaryInformation: Record<string, any>; // Extend with specific fields as needed
  leaveDetails: Record<string, any>; // Extend with specific fields as needed
  leaveBalance: number;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  user: User;
}

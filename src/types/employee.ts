export interface IEmployee {
  id: string;
  leaveBalance: number;
  createdAt: string;
  updatedAt: string;
  imgUrl?: string;
  user?: User;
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
  taxInformation?: TaxInformation;
  salaryInformation?: SalaryInformation;
  leaveDetails?: LeaveDetails;
  role?: Role;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
  imgUrl?: string;
  phone?: string;
}

export interface TaxInformation {
  esiNumber: string;
  pfNo: string;
}

export interface SalaryInformation {
  basicPay: number;
  hra: number;
  medicalAllowance: number;
  otherAllowance: number;
  professionalTax: number;
  epf: number;
  esi: number;
}

export interface LeaveDetails {
  casualLeaveCount: number;
  halfLeaveCount: number;
  shortLeaveCount: number;
}

export interface Role {
  id: string;
}

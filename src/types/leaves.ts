export interface ILeave {
  id: string;
  fromDate: string; // ISO date string
  toDate: string; // ISO date string
  leaveDaysCount: number;
    imgUrl: string;
     fullName: string;
  description: string;
  leaveType: ILeaveType;
  status: string; // e.g., 'pending'
  duration: string; // e.g., 'full'
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  profile: CreatedBy;
  dates?: {
    date: string;
    dayType: string;
    timeOfDay: string;
  }[];
}

export interface ILeaveType {
  id: string;
  name: string;
  isWFH: boolean;
  isWithoutPay: boolean;
  isAllowedOnNoLeaveDate: boolean;
  isAllowedOnPastDate: boolean;
  multiplyingFactorForLeaveAllowance: number;
  salaryDeductionMultiplier: number;
  createdAt: string; // or Date if you parse it into a Date object
  updatedAt: string; // or Date if you parse it into a Date object
  options: string[];
}

export interface CreatedBy {
  id: string;
  fullName: string;
  phone: string;
  imgUrl: string;
  dob: string; // ISO date string
  bloodGroup: string; // e.g., 'b+'
  address: string;
  employeeId: string;
  employeeType: string; // e.g., 'dev'
  designation: string; // e.g., 'web developer'
  department: string; // e.g., 'web'
  dateOfJoining: string; // ISO date string
  taxInformation: TaxInformation;
  salaryInformation: SalaryInformation;
  leaveDetails: LeaveDetails;
  leaveBalance: number;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  user: User;
  role: Role;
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

export interface User {
  id: string;
}

export interface Role {
  id: string;
}

export interface IHoliday {
  id: string;
  date: string;
  type: string;
  reason: string;
  organization: string;
}
export interface IDepartment {
  id: string;
  name: string;
}

export interface ISalaryStructure {
  id?: string;
  employee?: string;
  name?: string;
  paymentCycle?: string;
  components: ISalaryComponent[];
  organization?: string;
}

export interface ISalaryComponent {
  amount: number | string;
  _id: string;
  componentName: string;
  componentType: string;
  isMandatory: boolean;
  value: number | string;
  valueType: string;
  order: number;
}

export interface ILeaveType {
  id: string;
  name: string;
  options: string[];
}

export interface IMyRating {
  year?: string | number;
  month?: string;
  organization?: string;
  departmentId?: string;
  designationId?: string;
  ratingToId?: string;
  comment?: string;
  departmentRatingFactors: {
    departmentRatingFactorId: string;
    ratingValueId: string;
  }[];
}

export interface IPolicies {
  name: string;
  html: string;
  organization: string;
}

export interface ICategories {
  name: string;
}

export interface IValue {
  ratingName?: string;
  ratingValue?: number;
}

export interface IRatings {
  departmentId: string;
  designationId: string;
  ratingFactorId: string;
  ratingValueId: string;
}

export interface IDesignation {
  id: string;
  name: string;
  description: string;
}
export interface IRDesignation {
  id: string;
  name: string;
}

export interface IRatingFactor {
  id: string;
  name: string;
  description: string;
}

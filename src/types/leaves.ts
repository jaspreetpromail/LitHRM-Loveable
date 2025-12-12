export interface ILeave {
  id: string;
  fromDate: string; 
  toDate: string;
  leaveDaysCount: number;
    imgUrl: string;
     fullName: string;
  description: string;
  leaveType: ILeaveType;
  status: string; 
  duration: string; 
  createdAt: string; 
  updatedAt: string; 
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
  createdAt: string; 
  updatedAt: string; 
  options: string[];
}

export interface CreatedBy {
  id: string;
  fullName: string;
  phone: string;
  imgUrl: string;
  dob: string; 
  bloodGroup: string; 
  address: string;
  employeeId: string;
  employeeType: string; 
  designation: string; 
  department: string;
  dateOfJoining: string; 
  taxInformation: TaxInformation;
  salaryInformation: SalaryInformation;
  leaveDetails: LeaveDetails;
  leaveBalance: number;
  createdAt: string; 
  updatedAt: string; 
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

export interface ILeavesResponse {
  isSuccess: boolean;
  items: ILeave[];
  total: number;
  pageSize: number;
  pageNo: number;
}

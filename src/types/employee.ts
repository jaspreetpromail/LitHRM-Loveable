export interface IEmployee {
  userId: string;
  id: string;
  leaveBalance: number;
  createdAt: string;
  updatedAt: string;
  imgUrl?: string;
  fullName: string;
  phone?: string | number;
  dob?: string;
  bloodGroup?: string;
  address?: string;
  employeeId?: string;
  employeeType?: string;
  designation?: Designaiton;
  department?: IDepartment;
  dateOfJoining?: string;
  taxInformation?: ITaxInformation;
  salaryInformation?: ISSalaryInformation;
  leaveDetails?: ILeaveDetails;
  user?: IUser;
  aadharNumber?: string;
  esiAccount?: string;
  pfAccount?: string;
  panNumber?: string;
  reportingManager?: string;
  emergencyContactName?: string;
  emergencyContactNumber?: string | number;
  maritalStatus?: string;
  highestEducation?: string;
  permanentAddress?: string;
  salaryStructure?: any;
}
export interface IUpdate {
  userId?: string;
  imgUrl?: string;
  fullName?: string;
  phone?: string;
  dob?: string | Date;
  bloodGroup?: string;
  address?: string;
  employeeId?: string;
  employeeType?: string;
  designationId?: string;
  departmentId?: string;
  dateOfJoining?: string;
  aadharNumber?: string;
  esiAccount?: string;
  pfAccount?: string;
  panNumber?: string;
  reportingManager?: string;
  emergencyContactName?: string;
  emergencyContactNumber?: string;
  maritalStatus?: string;
  highestEducation?: string;
  permanentAddress?: string;
  email?: string;
  salaryInformation?: ISalaryInformation;
}

export interface IDepartment {
  name?: string;
  id?: string;
}

export interface IAttendance {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  imgUrl: string;
  totalHours: string;
  employee: {
    id: string;
    fullName: string;
    imgUrl: string;
    employeeId: string;
  };
}

export interface Designaiton {
  name?: string;
  id?: string;
}

export interface ICategories {
  name?: string;
  id?: string;
}

export interface IRatings {
  departmentId: string;
  designationId: string;
  ratingFactorId: string;
  ratingValueId: string;
}

export interface IEmployeeRating {
  departmentId: string;
  designationId: string;
  ratingFactorId: string;
  ratingValueId: string;
  departmentRatingFactorId: string;
  ratingToId: string;
}

export interface IDesignation {
  name: string;
  description: string;
  departmentId: string;
}
export interface ILeave {
  fromDate: string;
  toDate: string;
  reason: string;
  subject: string;
  leaveType: string;
  duration: string;
}

export interface IRatingFactor {
  id: string;
  name: string;
  description: string;
}

export interface IValue {
  id?: string;
  ratingName?: string;
  ratingValue?: number;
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
  phone?: string | number;
  dob?: Date | string;
  bloodGroup?: string;
  address?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  permanentAddress?: string;
  maritalStatus?: string;
  emergencyContact?: string;
  highestEducation?: string;
  emergencyContactName?: string;
  emergencyContactNumber?: string | number;
}

export interface IOfficialInfo {
  employeeType?: string;
  dateOfJoining?: Date | string;
  employeeId?: string;
  designationId?: string;
  departmentId?: string;
  reportingManager?: string;
}

export interface ITaxInformation {
  esiNumber?: string | null;
  pfNo?: string | null;
  aadharNumber?: string | null;
  panNumber?: string;
}

export interface ISetPassword {
  password?: string;
  confirmPassword?: string;
}

export interface ISSalaryInformation {
  salary?: string | number;
  hra?: string | number;
  medicalAllowance?: string | number;
  otherAllowance?: string | number;
  professionalTax?: string | number;
  epf?: string | number;
  esi?: string | number;
  salaryStructure?: ISalaryStructure;
}
export interface ISalaryInformation {
  salary?: string | number;
  hra?: string | number;
  medicalAllowance?: string | number;
  otherAllowance?: string | number;
  professionalTax?: string | number;
  epf?: string | number;
  esi?: string | number;
  salaryStructure?: string;
}

export interface ISalaryStructure {
  id?: string;
  employee?: string;
  name?: string;
  paymentCycle?: string;
  components?: ISalaryComponent[];
}

export interface ISalaryComponent {
  _id?: string;
  componentName?: string;
  componentType?: string;
  isMandatory?: boolean;
  value?: number | string;
  valueType?: boolean;
  order?: number;
}

export interface ILeaveDetails {
  casualLeaveCount?: string | number;
  halfLeaveCount?: string | number;
  shortLeaveCount?: string | number;
  emergencyLeaveCount?: string | number;
}
export interface IDepartmentDetails {
  departmentName?: string;
}

export interface IAddEmployee {
  user: IEUser;
  profile: IProfile;
}

export interface IAddDepartment {
  name: string;
}

export interface IAddHoliday {
  date: string | Date;
  type: string;
  reason: string;
}

export interface IEditHoliday {
  date: string | Date;
  type: string;
  reason: string;
}

export interface IAddAttendance {
  startTime: string;
  endTime: string;
  date: string;
  status: string;
  employeeId: string;
}

export interface IAddRules {
  name?: string;
  leaveTypes?: string[];
  maxLeaveCount?: number;
  minLeaveCount?: number;
  minNoticeDays?: number;
  failureMessage?: string;
  allowManagerApproval?: boolean;
  ruleType?: string;
}

export interface IAddWorkShift {
  departmentId?: string;
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
  startTime?: string;
  endTime?: string;
  isDefault?: boolean;
}

export interface IEditWorkShift {
  departmentId?: string;
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
  startTime?: string;
  endTime?: string;
  isDefault?: boolean;
}

export interface IEditRules {
  name?: string;
  leaveTypes?: string[];
  maxLeaveCount?: number;
  minLeaveCount?: number;
  minNoticeDays?: number;
  failureMessage?: string;
  allowManagerApproval?: boolean;
  ruleType?: string;
  maxTimes?: number;
}

export interface IComponent {
  id?: string;
  salaryStructureId?: string;
  componentName: string;
  componentType: string;
  value: number;
  valueType: string;
  isMandatory: boolean;
}

export interface IAddCategories {
  name: string;
}

export interface IAddRatings {
  departmentId?: string;
  designationId?: string;
  ratingValueIds?: string[];
  ratingFactorIds?: string[];
}

export interface IAddEmployeeRating {
  departmentId: string;
  designationId: string;
  ratingFactorId: string;
  ratingValueId: string;
  departmentRatingFactorId: string;
  ratingToId: string;
}

export interface IAddDesignation {
  name?: string;
  description?: string;
}

export interface ICreateLeave {
  fromDate?: string | Date;
  toDate?: string | Date;
  reason?: string;
  subject?: string;
  leaveType?: string;
  duration?: string;
}

export interface IAddFactor {
  name: string;
}

export interface IAddValue {
  ratingName?: string;
  ratingValue?: number;
}

export interface IEditDepartment {
  name?: string;
  description?: string;
}

export interface IEditAttendance {
  startTime: string;
  endTime: string;
  date: string | Date;
  status: string;
}

export interface IEditCategories {
  name?: string;
}

export interface IEditPolicy {
  html: string;
  name: string;
}

export interface IPolicies {
  html: string;
  name: string;
}

export interface IEditDesignation {
  name?: string;
  description?: string;
}

export interface IEditFactor {
  name: string;
}
export interface IEditValue {
  ratingName?: string;
  ratingValue?: number;
}

export interface IEditRating {
  ratingFactorId?: string;
  ratingValueIds?: string[];
}

export interface IEUser {
  fullName?: string;
  phone?: string | number;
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
  createdAt: string;
  updatedAt: string;
  role: Role;
}

export interface Employee {
  id: string;
  fullName: string;
  imgUrl: string;
  dob: string;
  bloodGroup: string;
  address: string;
  employeeId: string;
  employeeType: string;
  designation: string;
  department: string;
  dateOfJoining: string;
  taxInformation: ITaxInformation;
  salaryInformation: ISalaryInformation;
  leaveDetails: ILeaveDetails;
  leaveBalance: number;
  createdAt: string;
  updatedAt: string;
  user: User;
}

interface Media {
  type?: string;
  name?: string;
  url?: string;
}

interface Document {
  name?: string;
  media?: Media[];
}

export interface IDocuments {
  id?: string;
  documents?: Document[];
  createdAt?: string;
  updatedAt?: string;
  employee?: Employee;
}

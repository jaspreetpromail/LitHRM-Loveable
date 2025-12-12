export interface ApiResponse<T> {
  isSuccess: boolean;
  code: number;
  message: string;
  data: T;
}

// const employeeFields = [
//   { name: 'fullName', label: 'Full Name' },
//   { name: 'email', label: 'Email' },
//   { name: 'employeeId', label: 'Employee ID' },
//   { name: 'bloodGroup', label: 'Blood Group' },
//   { name: 'dob', label: 'Date of Birth' },
//   { name: 'highestEducation', label: 'Highest Education' },
//   { name: 'address', label: 'Address' },
//   { name: 'permanentAddress', label: 'Permanent Address' },
//   { name: 'employeeType', label: 'Employee Type' },
//   { name: 'dateOfJoining', label: 'Date of Joining' },
//   { name: 'maritalStatus', label: 'Marital Status' },
//   { name: 'emergencyContactNumber', label: 'Emergency Contact Number' },
//   { name: 'emergencyContactName', label: 'Emergency Contact Name' },
//   { name: 'aadharNumber', label: 'Aadhar Number' },
//   { name: 'panNumber', label: 'PAN Number' },
//   { name: 'esiAccount', label: 'ESI Account' },
//   { name: 'pfAccount', label: 'PF Account' },
// ];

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
  status?: string;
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
  organization?: string;
  salaryStructure?: any;
  email?: string;
  esiNumber?: string;
  img?: string;
  relievingDate?: string;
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
  organization?: string;
}

export interface IDepartment {
  name?: string;
  id?: string;
  organization: string;
}

export interface IAttendance {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  imgUrl: string;
  totalHours: string;
  organization: string;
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
  organization: string;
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
  organization: string;
}
export interface ILeave {
  fromDate: string;
  toDate: string;
  reason: string;
  subject: string;
  leaveType: string;
  duration: string;
  includeWeekendDays: boolean;
  organization: string;
}

export interface IRatingFactor {
  id: string;
  name: string;
  description: string;
  organization?: string;
}

export interface IValue {
  id?: string;
  ratingName?: string;
  ratingValue?: number;
  organization?: string;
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
  relievingDate?: string | Date;
}

export interface ITaxInformation {
  esiNumber?: string | null;
  pfNo?: string | null;
  aadharNumber?: string | null;
  panNumber?: string;
  customFields?: {
    label: string;
    description?: string;
    value?: string;
  }[];
}

export interface ISetPassword {
  password?: string;
  confirmPassword?: string;
}

export interface ISSalaryInformation {
  grossSalary?: string | number;
  components?: ISalaryComponent[];
  salaryStructure?: ISalaryStructure;
}
export interface ISalaryInformation {
  grossSalary?: string | number;
  salaryStructure?: string;
  components?: ISalaryComponent[];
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
  componentName: string;
  componentType: string;
  isMandatory: boolean;
  value: number | string;
  valueType: string;
  order: number | string;
  amount: number | string;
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
  organization: string;
}

export interface IAddHoliday {
  date: string | Date;
  type: string;
  reason: string;
  organization: string;
}

export interface IEditHoliday {
  date: string | Date;
  type: string;
  reason: string;
  organization: string;
}

export interface IAddAttendance {
  startTime: string;
  endTime: string;
  date: string;
  status: string;
  employeeId: string;
  totalHours: string;
  organization: string;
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
  organization?: string;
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
  organization?: string;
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
  organization?: string;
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
  organization?: string;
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
  organization?: string;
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
  organization?: string;
}

export interface ICreateLeave {
  fromDate?: string | Date;
  toDate?: string | Date;
  reason?: string;
  subject?: string;
  leaveType?: string;
  duration?: string;
  organization?: string;
  includeWeekendDays?: boolean;
}

export interface IAddFactor {
  name: string;
  organization?: string;
}

export interface IAddValue {
  ratingName?: string;
  ratingValue?: number;
  organization?: string;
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
  totalHours: string;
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
  organization?: string;
}

export interface Role {
  id: string;
  name: string;
  code: string;
  weight: number;
  description: string;
  viewAsAdmin: boolean;
  permissions?: [];
}

export interface IRoleUpdateRequest {
  viewAsAdmin: boolean;
}

export interface IRoleUpdate {
  isSuccess: boolean;
  code: number;
  message: string;  
  data: {
    id: string;
    name: string;
    code: string;
    viewAsAdmin: boolean;  
    description: string;
    permissions: string[];
    isDefault: boolean;
  };
}

export interface IOrganizationUser {
  _id: string;
  fullName: string;
  authMethod: string;
  email: string;
  password: string;
  status: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  lastAccess: string;
  role: string;
  organization: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  razorpayCustomerId?: string;
}

export interface IOrganization {
  id: string;
  companyName: string;
  fullName: string;
  email: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  user: IOrganizationUser;
  role: {
    id: string;
  };
}

export interface IOrganization {
  isSuccess: boolean;
  items: IOrganization[];
  total: number;
  pageSize: number;
  pageNo: number;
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
  name?: string;
  media?: Media[];
  // documents?: Document[];
  createdAt?: string;
  updatedAt?: string;
  employee?: Employee;
}

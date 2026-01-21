import { values } from 'lodash';
import { Label } from 'recharts';

const DEPARTMENT = [
  { label: 'Web Development', value: 'Web Development' },
  { label: 'Mobile Development', value: 'mobile development' },
  { label: 'UI/UX Design', value: 'ui ux design' },
  { label: 'Backend Development', value: 'backend development' },
  { label: 'Quality Assurance', value: 'quality assurance' },
  { label: 'DevOps Engineering', value: 'devops engineering' },
  { label: 'Human Resources', value: 'human resources' },
  { label: 'Sales and Marketing', value: 'sales and marketing' },
  { label: 'Business Development', value: 'business development' },
  { label: 'Product Management', value: 'product management' },
  { label: 'Data Science', value: 'data science' },
  { label: 'Customer Support', value: 'customer support' },
  { label: 'IT Support', value: 'it support' },
  { label: 'Administration', value: 'administration' },
  { label: 'Content Writing', value: 'content writing' },
];

const LEAVE_OPTIONS = [
  { label: 'Full Day', value: 'full' },
  { label: 'Half Day', value: 'half' },
];
const LEAVE_OPTIONS_WFH = [{ label: 'Full Day', value: 'full' }];
const LEAVE_OPTIONS_SHORT = [
  { label: 'Full Day', value: 'full' },
  { label: 'Half Day', value: 'half' },
  { label: 'Short', value: 'short' },
];

const EMPLOYEE_TYPE = [
  { value: 'intern', label: 'Intern' },
  { value: 'fullTime', label: 'Full Time' },
];

const STATUS_LEAVES = [
  { value: 'approved', label: 'Approved' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'actioned', label: 'All' },
];

const DESIGNATION = [
  { label: 'UI/UX Department', value: 'UI/UX Department' },
  { label: 'Web Development', value: 'web dev' },
  { label: 'Backend', value: 'Backend' },
  { label: 'Android', value: 'Android' },
  { label: 'IOS', value: 'IOS' },
  { label: 'All', value: 'All' },
];

const STATUS = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'All', value: 'all' },
];

const PROJECT_STATUS = [
  { label: 'To Do', value: 'toDo' },
  { label: 'In Progress', value: 'inProgress' },
  { label: 'In Review', value: 'inReview' },
  { label: 'Completed', value: 'completed' },
  { label: 'All', value: 'all' },
];

const CARD_COLORS = [
  { bg: 'bg-blue-100', text: 'text-blue-500', border: 'border-blue-200' },
  { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-200' },
  { bg: 'bg-orange-100', text: 'text-orange-500', border: 'border-orange-200' },
  { bg: 'bg-pink-100', text: 'text-pink-500', border: 'border-pink-200' },
];

const DOTS_COLOR = [
  { bg: 'bg-blue-300', text: 'text-blue-500' },
  { bg: 'bg-green-300', text: 'text-green-600' },
  { bg: 'bg-orange-300', text: 'text-orange-500' },
  { bg: 'bg-pink-300', text: 'text-pink-500' },
];

const PRIORITY = [
  { label: 'Critical (P0)', value: 'Critical' },
  { label: 'High (P1)', value: 'High' },
  { label: 'Medium (P2)', value: 'Medium' },
  { label: 'Low (P3)', value: 'Low' },
  { label: 'All', value: 'all' },
];

const CATEGORY = [
  { label: 'Feature', value: 'feature' },
  { label: 'Bug', value: 'bug' },
  { label: 'Improvement', value: 'improvement' },
];

const LEAVETYPEOPTIONS = [
  { label: 'Full day', value: 'fullDay' },
  { label: 'Half Day', value: 'halfDay' },
  { label: 'Short Leave', value: 'shortLeave' },
  { label: 'WFH', value: 'WFH' },
];

const CURRENCY_OPTIONS = [
  { label: 'INR', value: 'INR' },
  { label: 'USD', value: 'USD' },
];

const PLAN_TYPE_OPTIONS = [
  { label: 'Monthly', value: 'monthly' },
  { label: 'Yearly', value: 'yearly' },
];

const POLICIES = [
  { label: 'Asset', value: 'asset' },
  { label: 'Leave', value: 'leave' },
  { label: 'HR', value: 'hr' },
  { label: 'Increment', value: 'increment' },
  { label: 'Relieving', value: 'relieving' },
];

const RATING = [
  { label: 'Less than 1 Star', value: '0' },
  { label: '1 Star - 2 Star', value: '1-2' },
  { label: '2 Star - 3 Star', value: '2-3' },
  { label: '3 Star - 4 Star', value: '3-4' },
  { label: '4 Star+', value: '4+' },
  { label: 'All', value: 'all' },
];

const DESIGNATION_OFFICIAL = [
  { label: 'UI/UX Department', value: 'UI/UX Department' },
  { label: 'Web Development', value: 'web dev' },
  { label: 'Backend', value: 'Backend' },
  { label: 'Android', value: 'Android' },
  { label: 'IOS', value: 'IOS' },
  { label: 'Quality Assurance', value: 'QA' },
  { label: 'Project Manager', value: 'PM' },
  { label: 'Human Resources', value: 'HR' },
  { label: 'Sales and Marketing', value: 'Sales & Marketing' },
  { label: 'Business Analyst', value: 'BA' },
  { label: 'DevOps', value: 'DevOps' },
  { label: 'Product Management', value: 'Product Management' },
  { label: 'Data Science', value: 'Data Science' },
  { label: 'Customer Support', value: 'Customer Support' },
  { label: 'IT Support', value: 'IT Support' },
  { label: 'Administration', value: 'Administration' },
  { label: 'Content Writing', value: 'Content Writing' },
];

const BLOOD_GROUP = [
  { label: 'A+', value: 'A+' },
  { label: 'A-', value: 'A-' },
  { label: 'B+', value: 'B+' },
  { label: 'B-', value: 'B-' },
  { label: 'O+', value: 'O+' },
  { label: 'O-', value: 'O-' },
  { label: 'AB+', value: 'AB+' },
  { label: 'AB-', value: 'AB-' },
];

const TIME_PERIOD = [
  { label: 'Month', value: 'month' },
  { label: 'Quarter', value: 'quarter' },
  { label: 'Year', value: 'year' },
];

const ATTENDANCE_STATUS = [
  { label: 'Missed Swipe', value: 'missedSwipe' },
  { label: 'Checked Out', value: 'checkedOut' },
  { label: 'Check in', value: 'checkIn' },
];

const STATUS_ATTENDANCE = [
  // { value: 'checkedIn', label: 'Checked In' },
  { value: 'checkedOut', label: 'Checked Out' },
  { value: 'missedSwipe', label: 'Missed Swipe' },

  { value: 'all', label: 'All' },
];

const Type = [
  { value: 'Assets', label: 'Assets' },
  { value: 'Access', label: 'Access' },
  { value: 'all', label: 'All' },
];

const PRESENT_TYPES = [
  { label: 'WFH', value: 'wfh' },
  { label: 'Half', value: 'half' },
  { label: 'Short', value: 'short' },
];

const ABSENT_TYPES = [
  { label: 'Weekend', value: 'weekend' },
  { label: 'Holiday', value: 'holiday' },
];

const RATING_VALUE = [
  { label: 'Excellent', value: 'excellent' },
  { label: 'Very Good', value: 'veryGood' },
  { label: 'Good', value: 'good' },
  { label: 'Average', value: 'Average' },
  { label: 'Below Average', value: 'belowAverage' },
  { label: 'Worst', value: 'worst' },
];

const POLICY_TYPE = [
  { label: 'Assets Policy', value: 'AssetsPolicy' },
  { label: 'Privacy Policy', value: 'privacyPolicy' },
  { label: 'HR Policy', value: 'hrPolicy' },
];

const REPORTING_MANAGER_OPTIONS = [
  { label: 'Gurnoor', value: 'Gurnoor' },
  { label: 'Navaan', value: 'navaan' },
  { label: 'Aishnoor', value: 'aishnoor' },
];

const MARITAL_STATUS = [
  { label: 'Unmarried', value: 'unmarried' },
  { label: 'Married', value: 'married' },
];

const EMERGENCY_CONTACT = [
  { label: 'Father', value: 'father' },
  { label: 'Mother', value: 'mother' },
  { label: 'Spouse', value: 'spouse' },
  { label: 'Other', value: 'other' },
];

const HIGHEST_EDUCATION = [
  { label: "Bachelor's Degree", value: 'bachelorsDegree' },
  { label: "Master's Degree", value: 'mastersDegree' },
  { label: 'Other', value: 'other' },
];

const COMPONENTS_TYPES = [
  { label: 'Addition', value: 'addition' },
  { label: 'Subtraction', value: 'subtraction' },
];

const COMPONENT_VALUE_TYPES = [
  { label: 'Percentage', value: 'percentage' },
  { label: 'Fixed', value: 'fixed' },
];

const ADMINISTRATOR = [{ label: 'Department', value: 'department' }];

const ADD_DEPARTMENT = [
  { label: 'Engineering', value: 'Engineering' },
  { label: 'Marketing', value: 'Marketing' },
  { label: 'Sales', value: 'Sales' },
];

const VALUE_OPTIONS = [
  { label: '1', value: '1' },
  { label: '2', value: '2' },
  { label: '3', value: '3' },
  { label: '4', value: '4' },
  { label: '5', value: '5' },
];

const HOLIDAYS = [
  { label: 'Holiday', value: 'holiday' },
  { label: 'Early Leave', value: 'earlyLeave' },
  { label: 'Office Celebration', value: 'officeCelebration' },
];

const REPAIR_OPTIONS = [
  { label: 'True', value: 'true' },
  { label: 'False', value: 'false' },
  { label: 'All', value: 'all' },
];

const PURPOSE_OPTIONS = [
  { label: 'Software Licenses', value: 'software_licenses' },
  { label: 'Hardware Purchase', value: 'hardware_purchase' },
  { label: 'Cloud Services', value: 'cloud_services' },
  { label: 'Team Training / Courses', value: 'training_courses' },
  { label: 'Conference / Event', value: 'conference_event' },
  { label: 'Office Supplies', value: 'office_supplies' },
  { label: 'Internet / Communication', value: 'internet_communication' },
  { label: 'Client Meeting / Travel', value: 'client_meeting_travel' },
  { label: 'Project Resources', value: 'project_resources' },
  { label: 'Miscellaneous', value: 'miscellaneous' },
  { label: 'Other', value: 'other' },
];

const PAYMENT_CYCLE = [
  { label: 'Monthly', value: 'monthly' },
  { label: 'Yearly', value: 'yearly' },
];

const DESCRIPTION_TYPE = [
  { label: 'Assets', value: 'assets' },
  { label: 'Access', value: 'access' },
  { value: 'all', label: 'All' },
];

const DESCRIPTION_TYPES = [
  { label: 'Assets', value: 'assets' },
  { label: 'Access', value: 'access' },
];

const LEAVE_COUNT_OPTIONS = [
  { label: 'Not Applicable', value: '-1' },
  { label: '0.5', value: '0.5' },
  { label: '0.25', value: '0.25' },
  { label: '1.5', value: '1.5' },
  { label: '1', value: '1' },
  { label: '2', value: '2' },
  { label: '3', value: '3' },
  { label: '4', value: '4' },
  { label: '5', value: '5' },
  { label: '6', value: '6' },
  { label: '7', value: '7' },
  { label: '8', value: '8' },
  { label: '9', value: '9' },
  { label: '10', value: '10' },
  { label: '11', value: '11' },
  { label: '12', value: '12' },
];

const SALARY_STATUS = [
  { label: 'Draft', value: 'draft' },
  { label: 'Reviewed', value: 'reviewed' },
  { label: 'Paid', value: 'paid' },
];

const EXPENSES_STATUS = [
  { label: 'Draft', value: 'draft' },
  { label: 'Reviewed', value: 'reviewed' },
  { label: 'Paid', value: 'paid' },
  { label: 'All', value: 'all' },
];

const EXPENSES_OPTIONS = [
  { label: 'Draft', value: 'draft' },
  { label: 'Reviewed', value: 'reviewed' },
  { label: 'Paid', value: 'paid' },
];

const JOBS_STATUS = [
  { label: 'Open', value: 'open' },
  { label: 'Closed', value: 'closed' },
  { label: 'Paused', value: 'paused' },
];

const APP_STATUS = [
  { label: 'Created', value: 'Created' },
  { Label: 'Initial screening', value: 'Initial Screening' },
  { Label: 'Interview Round 1', value: 'Interview Round 1' },
  { Label: 'Interview Round 2', value: 'Interview Round 2' },
  { Label: 'HR Round', value: 'HR Round' },
  { label: 'Short Listed', value: 'Short Listed' },
  { Label: 'Rejected', value: 'Rejected' },
];

const JOBS_TYPES = [
  { label: 'Full-time', value: 'full-time' },
  { label: 'Contract', value: 'contract' },
  { label: 'Internship', value: 'internship' },
];

const CLIENT_STATUS = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'Inactive' },
  { label: 'Pending', value: 'Pending' },
];

const ROUND_STATUS = [
  { label: 'Pending', value: 'pending' },
  { label: 'Completed', value: 'completed' },
  { label: 'Skipped', value: 'skipped' },
];

const TEMPLATE_TYPES = [
    { label: 'OTP', value: 'OTP' },
  { label: 'Send Credentials', value: 'SEND_CREDENTIALS' },
  { label: 'Leave Apply', value: 'LEAVE_APPLY' },
  { label: 'Leave Approve', value: 'LEAVE_APPROVE' },
  { label: 'Leave Reject', value: 'LEAVE_REJECT' },
];

export {
  TEMPLATE_TYPES,
  PLAN_TYPE_OPTIONS,
  CURRENCY_OPTIONS,
  VALUE_OPTIONS,
  EXPENSES_OPTIONS,
  EXPENSES_STATUS,
  PURPOSE_OPTIONS,
  DESCRIPTION_TYPES,
  REPAIR_OPTIONS,
  ROUND_STATUS,
  APP_STATUS,
  JOBS_TYPES,
  JOBS_STATUS,
  CLIENT_STATUS,
  COMPONENTS_TYPES,
  SALARY_STATUS,
  CATEGORY,
  PRIORITY,
  PROJECT_STATUS,
  HOLIDAYS,
  TIME_PERIOD,
  LEAVETYPEOPTIONS,
  STATUS,
  RATING_VALUE,
  POLICIES,
  POLICY_TYPE,
  RATING,
  ADD_DEPARTMENT,
  HIGHEST_EDUCATION,
  EMERGENCY_CONTACT,
  MARITAL_STATUS,
  EMPLOYEE_TYPE,
  DESIGNATION,
  DEPARTMENT,
  BLOOD_GROUP,
  STATUS_LEAVES,
  DESIGNATION_OFFICIAL,
  REPORTING_MANAGER_OPTIONS,
  ADMINISTRATOR,
  ATTENDANCE_STATUS,
  PRESENT_TYPES,
  ABSENT_TYPES,
  LEAVE_COUNT_OPTIONS,
  PAYMENT_CYCLE,
  COMPONENT_VALUE_TYPES,
  STATUS_ATTENDANCE,
  DESCRIPTION_TYPE,
  LEAVE_OPTIONS,
  LEAVE_OPTIONS_WFH,
  LEAVE_OPTIONS_SHORT,
  CARD_COLORS,
  DOTS_COLOR,
};

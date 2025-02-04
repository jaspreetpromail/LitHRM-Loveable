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

const EMPLOYEE_TYPE = [
  { value: 'internal', label: 'Intern' },
  { value: 'fullTime', label: 'Full Time' },
];

const STATUS_LEAVES = [
  { value: 'approved', label: 'Approved' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'rejected', label: 'Rejected' },
];

const DESIGNATION = [
  { label: 'UI/UX Department', value: 'UI/UX Department' },
  { label: 'Web Development', value: 'web dev' },
  { label: 'Backend', value: 'Backend' },
  { label: 'Android', value: 'Android' },
  { label: 'IOS', value: 'IOS' },
  { label: 'All', value: 'All' },
];

const POLICIES = [
  { label: 'Asset', value: 'asset' },
  { label: 'Leave', value: 'leave' },
  { label: 'HR', value: 'hr' },
  { label: 'Increment', value: 'increment' },
  { label: 'Relieving', value: 'relieving' },
]

const RATING = [
  { label: 'Less than 1 Star', value: 'Less than 1 Star'},
  { label: '1 Star - 2 Star', value: '1 Star - 2 Star'},
  { label: '2 Star - 3 Star', value: '2 Star - 3 Star'},
  { label: '3 Star - 4 Star', value: '3 Star - 4 Star'},
  { label: '4 Star+', value: '4 Star+'},
  { label: 'All', value: 'All'},
]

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

const POLICY_TYPE =[
  { label: 'Assets Policy', value: 'AssetsPolicy' },
  { label: 'Privacy Policy', value: 'privacyPolicy' },
  { label: 'HR Policy', value: 'hrPolicy' },
]

const REPORTING_MANAGER_OPTIONS = [
  { label: 'Gurnoor', value: 'Gurnoor' },
  { label: 'Navaan', value: 'navaan' },
  { label: 'Aishnoor', value: 'aishnoor' },
];

const MARITAL_STATUS = [
  { label: 'Single', value: 'single' },
  { label: 'Married', value: 'married' },
];

const EMERGENCY_CONTACT_NUMBER = [
  { label: 'Father', value: 'father' },
  { label: 'Mother', value: 'mother' },
  { label: 'Spouse', value: 'spouse' },
  { label: 'Other', value: 'other' },
];

const HIGHEST_EDUCATION =[
  { label: "Bachelor's Degree", value: 'bachelorsDegree' },
  { label: "Master's Degree", value: 'mastersDegree' },
  { label: 'Other', value: 'other' },
];

const ADMINISTRATOR =[
  { label: "Department", value: "department" },
]

const ADD_DEPARTMENT =[
  { label: "Engineering", value: 'Engineering' },
  { label: "Marketing", value: 'Marketing' },
  { label: "Sales", value: 'Sales' },
]

export {
  POLICIES,
  POLICY_TYPE,
  RATING,
  ADD_DEPARTMENT,
  HIGHEST_EDUCATION,
  EMERGENCY_CONTACT_NUMBER,
  MARITAL_STATUS,
  EMPLOYEE_TYPE,
  DESIGNATION,
  DEPARTMENT,
  BLOOD_GROUP,
  STATUS_LEAVES,
  DESIGNATION_OFFICIAL,
  REPORTING_MANAGER_OPTIONS,
  ADMINISTRATOR,
};

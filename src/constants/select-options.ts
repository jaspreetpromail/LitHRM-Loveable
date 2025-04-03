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
  { label: 'All', value: 'All' },
];

const LEAVETYPEOPTIONS = [
  { label: 'Full day', value: 'fullDay' },
  { label: 'Half Day', value: 'halfDay' },
  { label: 'Short Leave', value: 'shortLeave' },
  { label: 'WFH', value: 'WFH' },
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
  { label: 'Quarter', value: 'quater' },
  { label: 'Year', value: 'year' },
];


const ATTENDANCE_STATUS = [
  { label: 'Full Day', value: 'fullday' },
  { label: 'HalfDay', value: 'halfday' },
  { label: 'Short Leave', value: 'short' },
  { label: 'WFH', value: 'wfh' },
  { label: 'Absent', value: 'absent' },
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

const RATING_FACTOR = [
  {
    label: 'Timeliness: Meeting deadlines and managing schedules well.',
    value: 'timeliness: meeting deadlines and managing schedules well',
  },
  {
    label: 'Resource Allocation: Using resources like people, tools, and budget wisely.',
    value: 'resource allocation: using resources like people, tools, and budget wisely',
  },
  {
    label: 'Stakeholder Communication: Communicating clearly with the team and others involved.',
    value: 'stakeholder communication: communicating clearly with the team and others involved',
  },
  {
    label: 'Code Quality: Writing clean, efficient, and easy-to-understand code.',
    value: 'code quality: writing clean, efficient, and easy-to-understand code',
  },
  {
    label: 'Feature Delivery: Completing app features on time.',
    value: 'feature delivery: completing app features on time',
  },
  {
    label: 'Innovation: Using new methods and ideas to solve problems.',
    value: 'innovation: using new methods and ideas to solve problems',
  },
  {
    label: 'System Performance: Ensuring backend systems work fast and reliably.',
    value: 'system performance: ensuring backend systems work fast and reliably',
  },
  {
    label: 'Database Management: Designing and handling databases effectively.',
    value: 'database management: designing and handling databases effectively',
  },
  {
    label: 'API Integration: Building strong and accurate APIs.',
    value: 'API integration: building strong and accurate APIs',
  },
  {
    label: 'Bug Detection: Finding and documenting issues quickly.',
    value: 'bug detection: finding and documenting issues quickly',
  },
  {
    label: 'Test Coverage: Thoroughly testing different scenarios.',
    value: 'test coverage: thoroughly testing different scenarios',
  },
  {
    label: 'Reporting and Communication: Clearly sharing test results and working with developers.',
    value: 'reporting and communication: clearly sharing test results and working with developers',
  },
  {
    label: 'Employee Engagement: Keeping the team motivated and happy.',
    value: 'employee engagement: keeping the team motivated and happy',
  },
  {
    label: 'Recruitment Efficiency: Hiring the right people quickly.',
    value: 'recruitment efficiency: Hiring the right people quickly',
  },
  {
    label: 'Conflict Resolution: Solving workplace issues effectively.',
    value: 'conflict resolution: solving workplace issues effectively',
  },
  {
    label: 'User-Centered Design: Designing with the users needs in mind.',
    value: 'user-centered design: designing with the users needs in mind',
  },
  {
    label: 'Aesthetic Appeal: Making designs visually appealing.',
    value: 'aesthetic appeal: making designs visually appealing',
  },
  {
    label: 'Prototype Functionality: Creating clear and easy-to-use design prototypes.',
    value: 'prototype functionality: creating clear and easy-to-use design prototypes',
  },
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

const ADMINISTRATOR = [{ label: 'Department', value: 'department' }];

const ADD_DEPARTMENT = [
  { label: 'Engineering', value: 'Engineering' },
  { label: 'Marketing', value: 'Marketing' },
  { label: 'Sales', value: 'Sales' },
];

const HOLIDAYS =[
  { label: 'Holiday', value: 'holiday' },
  { label: 'Early Leave', value: 'earlyLeave' },
  { label: 'Office Celebration', value: 'officeCelebration' },
]

export {
  HOLIDAYS,
  TIME_PERIOD,
  LEAVETYPEOPTIONS,
  STATUS,
  RATING_FACTOR,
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
};

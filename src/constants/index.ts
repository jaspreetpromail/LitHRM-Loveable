export const Constants = {
  HOST: process.env.VITE_API_URL,
  API_VERSION: 'api',
};

export const Paths = {
  LOGIN: '/',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  OTP: '/verify',
  RESET_PASSWORD: '/reset-password',
  DASHBOARD: '/dashboard',
  NO_ACCESS: '/permission-revokadministratored',
  EMPLOYEES: '/employees',
  ATTENDANCE: '/attendance',
  TIMELINES: '/timelines',
  LEAVES: '/leaves',
  LEAVES_LIST:"/leaves/leaves-list",
  LEAVE_TYPES:"/leaves/leave-types",
  LEAVE_BALANCE:"/leaves/leave-balance",
  LEAVE_NOTICE_RULE:"/leaves/leave-notice-rule",
  MY_RATING: '/rating',
  SALARY: '/salary',
  SALARY_DETAIL: '/salary/:id',
  NOTICE_BOARD: '/notice-board',
  POLICIES: '/policies',
  POLICIES_DETAILS: '/policies/:id',
  POLICIES_EDIT:"/policies/edit/:id",
  ADD_POLICY: '/policies/add-policy',
  CALENDAR: '/calendar',
  OUR_RULES: '/our-rules',
  WORK_SHIFT:"/work-shift",
  ADMINISTRATOR: '/administrator',
  DEPARTMENT: '/administrator/department',
  RATING_FACTORS: '/administrator/rating-factors',
  VALUES:'/administrator/values',
  DESIGNATION: '/administrator/designation',
  PROJECTS: '/projects',
  PROJECTS_DETAILS: '/projects/:id',
  CATEGORIES: '/administrator/categories',
  RATING_MANAGEMENT: '/administrator/rating-management',
  ADD_DEPARTMENT: '/administrator/department/add-department',
  ADD_EMPLOYEE: '/employees/add-employee',
  EDIT_EMPLOYEE: '/employees/edit-employee/:id',
  EMPLOYEE_DETAILS: '/employees/employee-details/:id',
  SALARY_STRUCTURE: '/administrator/salary-structure',
  SALARY_STRUCTURE_DETAIL: '/administrator/salary-structure/:id',


//employe rotes 

  LEAVE_APPLY:'/leaves-apply',
  EMPLOYEE_DASHBOARD:'/e-dashboard',
  EMPLOYEE_RATING: '/rating',


  CHANGE_PASSWORD: "/change-password",
  NOT_FOUND: '*',

};

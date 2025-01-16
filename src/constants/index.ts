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
  NO_ACCESS: '/permission-revoked',
  EMPLOYEES: '/employees',
  TIMELINES: '/timelines',
  LEAVES: '/leaves',
  MY_RATING: '/my-rating',
  SALARY: '/salary',
  NOTICE_BOARD: '/notice-board',
  POLICIES: '/policies',
  CALENDAR: '/calendar',
  OUR_RULES: '/our-rules',
  ADD_EMPLOYEE: '/employees/add-employee',
  EDIT_EMPLOYEE: '/employees/edit-employee/:id',
  EMPLOYEE_DETAILS: '/employees/employee-details/:id',
  CHANGE_PASSWORD: "/change-password",
  NOT_FOUND: '*',
};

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

export interface IEditAttendance {
  startTime: string;
  endTime: string;
  date: string | Date;
  status: string;
  totalHours: string;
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
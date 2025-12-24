export interface IIncentive {
  id: string;
  date: string;
  incentive: number;
  employeeId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ICreateIncentive {
  employee: string;
  date: string | Date;
  incentive: number;
}

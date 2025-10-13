export interface IPaidBy {
  id: string;
  fullName: string;
}

export interface IExpenses {
  id: string;
  ammount: number;
  purpose: string;
  date: string;
  comment: string;
  organization: string;
  createdAt: string;
  updatedAt: string;
  paidBy: IPaidBy;
  status?: string;
}

export type IExpensesPayload = Omit<IExpenses, 'id' | 'createdAt' | 'updatedAt' | 'paidBy'> & {
  paidBy: string;
};

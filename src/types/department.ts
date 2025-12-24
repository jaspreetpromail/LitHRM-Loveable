export interface IDepartment {
  id: string;
  name: string;
}

export interface IAddDepartment {
  name: string;
  organization: string;
}

export interface IEditDepartment {
  name?: string;
  description?: string;
}


export interface ISalaryComponent {
  amount: number | string;
  _id?: string;
  componentName: string;
  componentType: string;
  isMandatory: boolean;
  value: number | string;
  valueType: string;
  order: number;
}

export interface ISalaryStructure {
  id?: string;
  employee?: string;
  name?: string;
  paymentCycle?: string;
  components: ISalaryComponent[];
  organization?: string;
}

export interface IStructure {
  paymentCycle: string;
  name: string;
  organization: string;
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

export interface IAssignSalaryStructure {
  salaryStructureId: string;
  employeeId: string;
}

export interface IAssignSalaryStructures {
  message: string;
}

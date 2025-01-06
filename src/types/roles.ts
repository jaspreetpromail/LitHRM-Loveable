export interface IRole {
  id: string;
  name: string;
  code: 'EMPLOYEE' | 'SuperSUPER_ADMIN';
  weight: number;
  description: string;
}

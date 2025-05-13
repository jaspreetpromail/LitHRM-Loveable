export interface IRole {
  id: string;
  name: string;
  code: 'EMPLOYEE' | 'ORGANIZATION' | 'SUPER_ADMIN';
  weight: number;
  description: string;
}

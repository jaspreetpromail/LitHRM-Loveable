import { IUser } from "./employee";

export interface ICardList {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  organization: string;
  projectId: string;
}

export interface ICreateCardList {
  name: string;
  projectId: string;
}

export interface ITask {
  id: string;
  name: string;
  priority?: string;
  status?: string;
  cardList?: { id: string };
  dueDate?: Date | string;
  category?: string;
  createdOn?: Date | string;
  description?: string;
  members?: string[];
  tag?: string;
  projectId?: string;
  imageUrl?: string;
  progress?: number;
}

export interface ApiResponse<T> {
  isSuccess: boolean;
  code: number;
  message: string;
  data: T;
}
export interface PersonRef {
  id: string;
  fullName:string;
  employeeId:string;
}

export interface IProject { 
  id: string;
  code: string;
  name: string;
  clientName: string;
  startDate: string;          
  endDate: string;            
  description: string;
  comments: string;
  document: any[];            
  status: 'Active' | string;  
  priority: 'Low' | 'Medium' | 'High' | string;
  createdAt: string;          
  updatedAt: string;     
  organization: string;
  members: PersonRef[];
  incharge: PersonRef;
}

export type ProjectResponse = ApiResponse<IProject>;


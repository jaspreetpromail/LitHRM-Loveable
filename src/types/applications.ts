import { strings } from './../utils/helpers';
export interface IJobs {
  id?: string;
  title?: string;
  jobType?: string;
  skills?: string;
  qualification?: string;
  salaryRange: {
    min?: number;
    max?: number;
  };
  experienceRequired?: string;
  status?: string;
  description?: string;
  location?: string;
}

export interface ApplicationsType {
  id?: string;
  candidateName?: string;
  email?: string;
  phone?: number;
  stages?: any[];
  resumeUrl?: string;
  referrerName?: string;
  job?: {
    title?: string;
  };
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  organization?: {
    id?: string;
  };
}

export interface InterviewRound {
  roundName: string;
  type: string;
  interviewer: string;
  scheduledAt: string;
}

export interface InterviewRound {
  id: string;
  roundName: string;
  type: string;
  scheduledAt: string;
  status: string;
  employeeId: string;
}

export interface InterviewRoundsResponse {
  id: string;
  roundName: string;
  type: string;
  scheduledAt: string;
  status: string;
  employeeId: string;
  isSuccess: boolean;
  code: number;
  message: string;
  interviewer: {
    fullName: string;
  }
  // data: InterviewRound[];
}

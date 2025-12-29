import { strings } from './../utils/helpers';

export interface IApplicationStage {
  id?: string;
  name?: string;
  status?: string;
  completedAt?: string;
}

export interface IApplicationsType {
  id?: string;
  candidateName?: string;
  email?: string;
  phone?: number;
  stages?: IApplicationStage[];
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

export interface IInterviewRounds {
  id: string;
  roundName: string;
  type: string;
  scheduledAt: string;
  status: string;
  employeeId: string;
  isSuccess: boolean;
  code: number;
  message: string;
  rating: number;
  markDone: boolean
  interviewer: {
    fullName: string;
  }
}

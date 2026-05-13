export interface JobMatch {
  jobMatchId: number;
  resumeId: number;
  jobTitle: string;
  company: string;
  jobUrl?: string;
  source: string;
  matchScore: number;
  status: string;
  location?: string;
  salaryRange?: string;
  isRemote: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SaveJobRequest {
  resumeId: number;
  jobTitle: string;
  company: string;
  jobDescription?: string;
  jobUrl?: string;
  source: string;
  location?: string;
  salaryRange?: string;
  isRemote: boolean;
  resumeContent?: string;
}
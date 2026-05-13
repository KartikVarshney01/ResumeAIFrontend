    export interface AiResponse {
  requestId: number;
  requestType: string;
  response?: string;
  status: string;
  aiProvider: string;
  tokensUsed: number;
  requestedAt: string;
  completedAt?: string;
}

export interface QuotaResponse {
  remainingRequests: number;
  monthlyLimit: number;
  usedRequests: number;
  plan: string;
}

export interface GenerateSummaryRequest {
  resumeId: number;
  resumeContent: string;
}

export interface AtsCheckRequest {
  resumeId: number;
  resumeContent: string;
  jobDescription: string;
}
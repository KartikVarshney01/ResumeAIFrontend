export interface Resume {
  resumeId: number;
  userId: number;
  title: string;
  targetJobTitle?: string;
  templateId: number;
  atsScore: number;
  status: string;
  language: string;
  isPublic: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  sections: ResumeSection[];
}

export interface ResumeSection {
  sectionId: number;
  resumeId: number;
  sectionType: string;
  title: string;
  content: string;
  displayOrder: number;
  isVisible: boolean;
  aiGenerated: boolean;
}

export interface CreateResumeRequest {
  title: string;
  targetJobTitle?: string;
  templateId: number;
  language: string;
}

export interface CreateSectionRequest {
  resumeId: number;
  sectionType: string;
  title: string;
  content: string;
  displayOrder: number;
}
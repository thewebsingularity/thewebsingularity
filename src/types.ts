export type RequestIntake = {
  requestId: string;
  businessName: string;
  industry: string;
  goals: string;
  pages: string[];
  tone: string;
  description: string;
  contactEmail: string;
};

export type PipelineContext = {
  requestId: string;
  templateId: string;
  contentDraftId?: string;
  designPackId?: string;
  previewUrl?: string;
  qaReportId?: string;
  approved?: boolean;
  prodUrl?: string;
};

export type JobPayload = {
  intake: RequestIntake;
  context: PipelineContext;
};

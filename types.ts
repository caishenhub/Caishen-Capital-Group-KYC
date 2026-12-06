export type DocumentKey = 'front' | 'back' | 'residence' | 'selfie';

export type StepKey = DocumentKey | 'review';

export interface DocumentInfo {
  file: File | null;
  previewUrl: string | null;
  error: string | null;
}

export interface VerificationState {
  front: DocumentInfo;
  back: DocumentInfo;
  residence: DocumentInfo;
  selfie: DocumentInfo;
}

export interface SubmissionMetadata {
  userAgent: string;
  timestamp: string;
  platform: string;
  documentNames: {
    front: string;
    back: string;
    residence: string;
    selfie: string;
  };
}

export enum AppStatus {
  UPLOADING_PHASE = 'uploading',
  SUBMITTING = 'submitting',
  SUCCESS = 'success'
}
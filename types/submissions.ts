export type SubmissionType = "contact" | "career" | "subscriber";
export type SubmissionStatus = "new" | "read" | "replied" | "accepted" | "rejected";

export interface Submission {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  resumeUrl?: string;
  date: string;
  status: SubmissionStatus;
  type: SubmissionType;
}
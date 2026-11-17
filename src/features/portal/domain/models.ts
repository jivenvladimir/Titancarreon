export type ProjectStageStatus = "complete" | "current" | "upcoming";
export type PaymentStatus = "paid" | "due" | "scheduled" | "overdue";

export type ClientRecord = {
  id: string;
  studioId: string;
  userId: string;
  firstName: string;
  primaryName: string;
  partnerName: string;
  email: string;
  phone: string;
  notificationPreference: "email" | "portal" | "email_and_portal";
};

export type BookingRecord = {
  id: string;
  studioId: string;
  clientId: string;
  projectId: string;
  reference: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  eventDate: string;
  venue: string;
  location: string;
  packageName: string;
  coverage: string;
  team: string;
  deliverables: string[];
  contractUrl: string | null;
};

export type ProjectStage = {
  key: string;
  title: string;
  description: string;
  status: ProjectStageStatus;
  completedAt: string | null;
};

export type ProjectRecord = {
  id: string;
  studioId: string;
  clientId: string;
  bookingId: string;
  currentStage: string;
  progress: number;
  latestUpdate: string;
  stages: ProjectStage[];
};

export type PaymentRecord = {
  id: string;
  studioId: string;
  clientId: string;
  bookingId: string;
  label: string;
  amount: number;
  currency: string;
  dueDate: string;
  paidAt: string | null;
  status: PaymentStatus;
  transferReference?: string;
  invoiceNumber?: string;
};

export type PaymentMethodRecord = {
  id: string;
  studioId: string;
  name: string;
  type: "bank_transfer" | "payid" | "paypal" | "cash" | "other";
  details: Array<{ label: string; value: string }>;
  instructions: string;
  active: boolean;
  sortOrder: number;
};

export type PaymentProofRecord = {
  id: string;
  studioId: string;
  clientId: string;
  bookingId: string;
  paymentId: string;
  storagePath: string;
  fileName: string;
  contentType: string;
  size: number;
  note: string;
  status: "submitted" | "approved" | "rejected";
  submittedAt: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
};

export type QuestionnaireAnswers = {
  story: string;
  timeline: string;
  people: string;
  creativeDirection: string;
};

export type QuestionnaireRecord = {
  id: string;
  studioId: string;
  clientId: string;
  bookingId: string;
  status: "not_started" | "in_progress" | "submitted";
  answers: QuestionnaireAnswers;
  updatedAt: string | null;
  submittedAt: string | null;
};

export type GalleryRecord = {
  id: string;
  studioId: string;
  clientId: string;
  projectId: string;
  title: string;
  status: "draft" | "published" | "archived";
  expiresAt: string | null;
  downloadEnabled: boolean;
};

export type GalleryItemRecord = {
  id: string;
  studioId: string;
  clientId: string;
  galleryId: string;
  title: string;
  detail: string;
  type: "video" | "photo";
  storagePath: string | null;
  playbackUrl: string | null;
  fileName?: string | null;
  contentType?: string | null;
  size?: number | null;
  downloadable: boolean;
  sortOrder: number;
};

export type ContractRecord = {
  id: string; studioId: string; clientId: string; bookingId: string; title: string;
  status: "draft" | "awaiting_signature" | "signed" | "void"; terms: string;
  signerName: string | null; partnerSignerName?: string | null; signedAt: string | null;
  templateStoragePath?: string | null; templateFileName?: string | null; templateContentType?: string | null;
  templateSize?: number | null; templateUploadedAt?: string | null; signedTemplateStoragePath?: string | null;
};

export type NotificationRecord = {
  id: string; studioId: string; clientId: string; title: string; message: string;
  type: "system" | "project" | "payment" | "gallery"; read: boolean; createdAt: string | null;
};

export type PortalData = {
  client: ClientRecord;
  booking: BookingRecord;
  project: ProjectRecord;
  payments: PaymentRecord[];
  paymentMethods: PaymentMethodRecord[];
  paymentProofs: PaymentProofRecord[];
  questionnaire: QuestionnaireRecord;
  gallery: GalleryRecord | null;
  galleryItems: GalleryItemRecord[];
  contract: ContractRecord | null;
  notifications: NotificationRecord[];
};

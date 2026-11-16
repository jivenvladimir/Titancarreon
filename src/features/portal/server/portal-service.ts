import "server-only";

import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminDb } from "@/shared/firebase/admin";
import { getClientForUser, getCurrentUser, requireClient } from "@/features/auth/server/session";
import { projectProgressForStage } from "@/shared/domain/project-workflow";
import type {
  BookingRecord,
  ClientRecord,
  ContractRecord,
  GalleryItemRecord,
  GalleryRecord,
  PaymentRecord,
  PaymentMethodRecord,
  PaymentProofRecord,
  NotificationRecord,
  PortalData,
  ProjectRecord,
  QuestionnaireRecord,
} from "../domain/models";

function serializable(value: unknown): unknown {
  if (value && typeof value === "object" && "toDate" in value && typeof value.toDate === "function") return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(serializable);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, serializable(entry)]));
  return value;
}

function record<T extends { id: string }>(snapshot: FirebaseFirestore.DocumentSnapshot) {
  if (!snapshot.exists) return null;
  return serializable({ id: snapshot.id, ...snapshot.data() }) as T;
}

function isoDate(value: unknown) {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (typeof value === "object" && value && "toDate" in value && typeof value.toDate === "function") return value.toDate().toISOString();
  return null;
}

async function first<T extends { id: string }>(collection: string, field: string, value: string) {
  const snapshot = await (await getFirebaseAdminDb())
    .collection(collection)
    .where("studioId", "==", FIREBASE_STUDIO_ID)
    .where(field, "==", value)
    .limit(1)
    .get();
  return snapshot.empty ? null : (serializable({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() }) as T);
}

export async function getPortalData(nextPath = "/portal"): Promise<PortalData> {
  const { client: accessClient } = await requireClient(nextPath);
  const db = await getFirebaseAdminDb();
  const clientSnapshot = await db.collection("clients").doc(accessClient.id).get();
  const client = record<ClientRecord>(clientSnapshot);
  if (!client) throw new Error("Client profile is missing.");

  const booking = await first<BookingRecord>("bookings", "clientId", client.id);
  if (!booking) throw new Error("No booking is connected to this client.");

  const [project, paymentSnapshot, paymentMethodSnapshot, paymentProofSnapshot, questionnaire, gallery, contract, notificationSnapshot] = await Promise.all([
    first<ProjectRecord>("projects", "bookingId", booking.id),
    db.collection("payments").where("studioId", "==", FIREBASE_STUDIO_ID).where("bookingId", "==", booking.id).get(),
    db.collection("paymentMethods").where("studioId", "==", FIREBASE_STUDIO_ID).get(),
    db.collection("paymentProofs").where("clientId", "==", client.id).get(),
    first<QuestionnaireRecord>("questionnaires", "bookingId", booking.id),
    first<GalleryRecord>("galleries", "clientId", client.id),
    first<ContractRecord>("contracts", "bookingId", booking.id),
    db.collection("notifications").where("studioId", "==", FIREBASE_STUDIO_ID).where("clientId", "==", client.id).get(),
  ]);
  if (!project) throw new Error("No project is connected to this booking.");

  const payments = paymentSnapshot.docs
    .map((document) => serializable({ id: document.id, ...document.data() }) as PaymentRecord)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const paymentMethods = paymentMethodSnapshot.docs
    .map((document) => serializable({ id: document.id, ...document.data() }) as PaymentMethodRecord)
    .filter((method) => method.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const paymentProofs = paymentProofSnapshot.docs
    .filter(document => document.data().studioId === FIREBASE_STUDIO_ID)
    .map((document) => serializable({ id: document.id, ...document.data() }) as PaymentProofRecord);

  let galleryItems: GalleryItemRecord[] = [];
  if (gallery?.status === "published") {
    const galleryItemSnapshot = await db
      .collection("galleryItems")
      .where("studioId", "==", FIREBASE_STUDIO_ID)
      .where("galleryId", "==", gallery.id)
      .get();
    galleryItems = galleryItemSnapshot.docs
      .map((document) => serializable({ id: document.id, ...document.data() }) as GalleryItemRecord)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  const normalizedQuestionnaire = questionnaire ? {
    ...questionnaire,
    updatedAt: isoDate(questionnaire.updatedAt),
    submittedAt: isoDate(questionnaire.submittedAt),
  } : null;

  const notifications = notificationSnapshot.docs.map((document) => serializable({ id: document.id, ...document.data() }) as NotificationRecord).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

  return {
    client,
    booking,
    project: { ...project, progress: projectProgressForStage(project.currentStage) },
    payments,
    paymentMethods,
    paymentProofs,
    questionnaire: normalizedQuestionnaire || {
      id: booking.id,
      studioId: FIREBASE_STUDIO_ID,
      clientId: client.id,
      bookingId: booking.id,
      status: "not_started",
      answers: { story: "", timeline: "", people: "", creativeDirection: "" },
      updatedAt: null,
      submittedAt: null,
    },
    gallery,
    galleryItems,
    contract: contract ? { ...contract, signedAt: isoDate(contract.signedAt) } : null,
    notifications,
  };
}

export async function getOwnedGalleryItem(itemId: string) {
  const user = await getCurrentUser();
  if (!user) return null;
  const client = await getClientForUser(user.uid);
  if (!client) return null;
  const item = record<GalleryItemRecord>(await (await getFirebaseAdminDb()).collection("galleryItems").doc(itemId).get());
  if (!item || item.studioId !== FIREBASE_STUDIO_ID || item.clientId !== client.id) return null;
  const gallery = record<GalleryRecord>(await (await getFirebaseAdminDb()).collection("galleries").doc(item.galleryId).get());
  if (!gallery || gallery.status !== "published" || gallery.clientId !== client.id) return null;
  if (gallery.expiresAt && new Date(gallery.expiresAt).getTime() < Date.now()) return null;
  return { item, gallery };
}

export async function getPortalNavigationBadges(clientId: string) {
  const db = await getFirebaseAdminDb();
  const [contractSnapshot, questionnaireSnapshot, paymentSnapshot, notificationSnapshot] = await Promise.all([
    db.collection("contracts").where("clientId", "==", clientId).get(),
    db.collection("questionnaires").where("clientId", "==", clientId).get(),
    db.collection("payments").where("clientId", "==", clientId).get(),
    db.collection("notifications").where("clientId", "==", clientId).get(),
  ]);
  const owned = (document: FirebaseFirestore.QueryDocumentSnapshot) => document.data().studioId === FIREBASE_STUDIO_ID;

  return {
    "/portal/contract": contractSnapshot.docs.filter(document => owned(document) && document.data().status === "awaiting_signature").length,
    "/portal/questionnaire": questionnaireSnapshot.docs.filter(document => owned(document) && document.data().status !== "submitted").length,
    "/portal/payments": paymentSnapshot.docs.filter(document => owned(document) && ["due", "overdue"].includes(String(document.data().status))).length,
    "/portal/notifications": notificationSnapshot.docs.filter(document => owned(document) && !document.data().read).length,
  };
}

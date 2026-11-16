import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

const production = process.argv.includes("--production");

if (production) {
  delete process.env.FIREBASE_AUTH_EMULATOR_HOST;
  delete process.env.FIRESTORE_EMULATOR_HOST;
  delete process.env.FIREBASE_STORAGE_EMULATOR_HOST;
} else {
  process.env.FIREBASE_AUTH_EMULATOR_HOST ||= "127.0.0.1:9099";
  process.env.FIRESTORE_EMULATOR_HOST ||= "127.0.0.1:8080";
}

const requiredProductionValues = ["FIREBASE_PROJECT_ID", "FIREBASE_CLIENT_EMAIL", "FIREBASE_PRIVATE_KEY", "DEV_CLIENT_EMAIL", "DEV_CLIENT_PASSWORD", "DEV_ADMIN_EMAIL", "DEV_ADMIN_PASSWORD"];
const missingProductionValues = production ? requiredProductionValues.filter((name) => !process.env[name]) : [];
if (missingProductionValues.length) throw new Error(`Production seed stopped. Missing: ${missingProductionValues.join(", ")}`);

const projectId = production ? process.env.FIREBASE_PROJECT_ID : "demo-titan-carreon";
const studioId = process.env.FIREBASE_STUDIO_ID || "titan-carreon-productions";
const app = initializeApp(production ? {
  projectId,
  credential: cert({
    projectId,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  }),
} : { projectId });
const auth = getAuth(app);
const db = getFirestore(app);

const email = production ? process.env.DEV_CLIENT_EMAIL : "client@titancarreon.local";
const password = production ? process.env.DEV_CLIENT_PASSWORD : "TitanPortal123!";
let user;
try {
  user = await auth.getUserByEmail(email);
  await auth.updateUser(user.uid, { password, displayName: "Alex Rivera" });
} catch {
  user = await auth.createUser({ email, password, displayName: "Alex Rivera", emailVerified: true });
}

const adminEmail = production ? process.env.DEV_ADMIN_EMAIL : "admin@titancarreon.local";
const adminPassword = production ? process.env.DEV_ADMIN_PASSWORD : "TitanAdmin123!";
let adminUser;
try {
  adminUser = await auth.getUserByEmail(adminEmail);
  await auth.updateUser(adminUser.uid, { password: adminPassword, displayName: "Titan Admin" });
} catch {
  adminUser = await auth.createUser({ email: adminEmail, password: adminPassword, displayName: "Titan Admin", emailVerified: true });
}

const clientId = "client-alex-sam";
const bookingId = "booking-tcp-2027-0214";
const projectIdValue = "project-alex-sam-film";
const galleryId = "gallery-alex-sam";
const writes = [
  ["clients", clientId, { studioId, userId: user.uid, firstName: "Alex", primaryName: "Alex Rivera", partnerName: "Sam Lee", email, phone: "+61 400 000 000", notificationPreference: "email_and_portal" }],
  ["studioMembers", `${studioId}_${adminUser.uid}`, { studioId, userId: adminUser.uid, role: "owner", status: "active", displayName: "Titan Admin", email: adminEmail }],
  ["bookings", bookingId, { studioId, clientId, projectId: projectIdValue, reference: "TCP-2027-0214", status: "confirmed", eventDate: "2027-02-14", venue: "The Grounds of Alexandria", location: "Sydney, NSW", packageName: "Heirloom Photo + Film", coverage: "10 hours", team: "2 filmmakers · 1 photographer", deliverables: ["Feature wedding film", "Cinematic highlight", "Full ceremony edit", "Online photo gallery"], contractUrl: null }],
  ["projects", projectIdValue, { studioId, clientId, bookingId, galleryId, currentStage: "Planning", progress: 20, latestUpdate: "Your booking is confirmed. We are shaping the production plan with you.", stages: [
    { key: "booking", title: "Booking confirmed", description: "Contract and reservation payment received.", status: "complete", completedAt: "2026-11-04" },
    { key: "planning", title: "Planning", description: "Questionnaire, schedule, suppliers, and creative direction.", status: "current", completedAt: null },
    { key: "capture", title: "Wedding captured", description: "Your wedding day is filmed and photographed.", status: "upcoming", completedAt: null },
    { key: "editing", title: "Editing", description: "Story selection, colour, sound design, and finishing.", status: "upcoming", completedAt: null },
    { key: "review", title: "Review", description: "Final studio review and delivery preparation.", status: "upcoming", completedAt: null },
    { key: "delivery", title: "Delivered", description: "Your private films and gallery are published.", status: "upcoming", completedAt: null },
  ] }],
  ["payments", "payment-reservation", { studioId, clientId, bookingId, label: "Reservation payment", transferReference: "TCP-20270213-A102-RESERVATION", invoiceNumber: "INV-TCP-20270213-A102-RESERVATION", amount: 2097, currency: "AUD", dueDate: "2026-11-04", paidAt: "2026-11-04", status: "paid" }],
  ["payments", "payment-second", { studioId, clientId, bookingId, label: "Second payment", transferReference: "TCP-20270213-A102-SECOND", invoiceNumber: "INV-TCP-20270213-A102-SECOND", amount: 2446.5, currency: "AUD", dueDate: "2026-12-14", paidAt: null, status: "due" }],
  ["payments", "payment-final", { studioId, clientId, bookingId, label: "Final payment", transferReference: "TCP-20270213-A102-FINAL", invoiceNumber: "INV-TCP-20270213-A102-FINAL", amount: 2446.5, currency: "AUD", dueDate: "2027-01-14", paidAt: null, status: "scheduled" }],
  ["questionnaires", bookingId, { studioId, clientId, bookingId, status: "not_started", answers: { story: "", timeline: "", people: "", creativeDirection: "" }, updatedAt: null, submittedAt: null }],
  ["galleries", galleryId, { studioId, clientId, projectId: projectIdValue, bookingId, title: "Alex & Sam — Private Films", status: "published", expiresAt: null, downloadEnabled: true }],
  ["galleryItems", "film-highlight", { studioId, clientId, galleryId, title: "Wedding highlight", detail: "Private preview · 4K delivery", type: "video", storagePath: null, playbackUrl: "https://video.wixstatic.com/video/a79c9c_31869f76e82847609412d8001538e74d/1080p/mp4/file.mp4", downloadable: true, sortOrder: 1 }],
  ["galleryItems", "film-feature", { studioId, clientId, galleryId, title: "Feature film", detail: "Private preview · Client download", type: "video", storagePath: null, playbackUrl: "https://video.wixstatic.com/video/3c97d3_cbe184131520477aa07a40be45628b1b/1080p/mp4/file.mp4", downloadable: true, sortOrder: 2 }],
  ["contracts", bookingId, { studioId, clientId, bookingId, title: "Wedding photography and cinematography agreement", status: "awaiting_signature", terms: "This agreement confirms the selected collection, event date, coverage, payment schedule, delivery expectations, and cancellation terms supplied by Titan Carreon Productions.", signerName: null, signedAt: null }],
  ["notifications", "welcome-alex", { studioId, clientId, title: "Welcome to your client portal", message: "Your booking, planning details, payments, and private films will stay together here.", type: "system", read: false, createdAt: "2026-11-09T00:00:00.000Z" }],
  ["inquiries", "inquiry-demo-jordan-casey", { studioId, reference: "INQ-2027-DEMO01", names: "Jordan & Casey", email: "jordan.casey@example.com", date: "2027-06-12", location: "Hunter Valley, NSW", coverage: "Photo + Film", collection: "Heirloom", story: "A relaxed outdoor celebration focused on family, movement, and natural moments.", status: "new", source: "website", createdAt: "2026-11-10T09:00:00.000Z", updatedAt: "2026-11-10T09:00:00.000Z" }],
  ["bookingRequests", "booking-request-demo-taylor-morgan", { studioId, reference: "BR-20270920-DEMO1", primaryName: "Taylor", partnerName: "Morgan", email: "taylor.morgan@example.com", phone: "+61 400 111 222", eventDate: "2027-09-20", venue: "Centennial Homestead", location: "Sydney, NSW", packageName: "Classic Photo + Film", coverage: "9 hours", message: "An intimate celebration with a documentary and editorial feel.", status: "pending", createdAt: "2026-11-10T09:10:00.000Z", updatedAt: "2026-11-10T09:10:00.000Z" }],
  ["clientInvites", "invite-alex-sam-accepted", { studioId, clientId, email, status: "accepted", token: "11111111-1111-4111-8111-111111111111", createdAt: "2026-11-04T00:00:00.000Z", acceptedAt: "2026-11-04T00:30:00.000Z" }],
  ["availability", `${studioId}_2027-09-20`, { studioId, date: "2027-09-20", status: "reserved", sourceId: "booking-request-demo-taylor-morgan", expiresAt: "2027-09-23T00:00:00.000Z", updatedAt: "2026-11-10T09:10:00.000Z" }],
  ["availability", `${studioId}_2027-12-31`, { studioId, date: "2027-12-31", status: "blocked", note: "Studio closed", updatedAt: "2026-11-10T09:15:00.000Z" }],
];

const batch = db.batch();
for (const [collection, id, value] of writes) batch.set(db.collection(collection).doc(id), value, { merge: true });
await batch.commit();
console.log(`Seeded ${production ? `Firebase project ${projectId}` : "local Firebase emulators"}\nClient account: ${email}\nAdmin account: ${adminEmail}`);

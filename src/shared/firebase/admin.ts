import { applicationDefault, cert, getApp, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { isFirebaseAdminConfigured } from "@/shared/config/firebase";

let adminApp: App | null = null;

export class FirebaseConfigurationError extends Error {
  constructor() {
    super("Firebase Admin is not configured.");
    this.name = "FirebaseConfigurationError";
  }
}

function initializeAdminApp() {
  if (!isFirebaseAdminConfigured()) throw new FirebaseConfigurationError();
  if (adminApp) return adminApp;
  if (getApps().length) {
    adminApp = getApp();
    return adminApp;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const emulatorMode = Boolean(process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST);
  const credential = clientEmail && privateKey && projectId ? cert({ projectId, clientEmail, privateKey }) : emulatorMode ? undefined : applicationDefault();

  adminApp = initializeApp({ ...(credential ? { credential } : {}), projectId, storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET });
  return adminApp;
}

export function getFirebaseAdminAuth() {
  return getAuth(initializeAdminApp());
}

export function getFirebaseAdminDb() {
  return getFirestore(initializeAdminApp());
}

export function getFirebaseAdminStorage() {
  return getStorage(initializeAdminApp());
}

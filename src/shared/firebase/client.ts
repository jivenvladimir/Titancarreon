import { getApp, getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, inMemoryPersistence, setPersistence, type Auth } from "firebase/auth";
import { firebaseClientConfig, isFirebaseClientConfigured } from "@/shared/config/firebase";

let authPromise: Promise<Auth> | null = null;

export function getFirebaseClientAuth() {
  if (!isFirebaseClientConfigured()) {
    throw new Error("Firebase client configuration is missing.");
  }

  if (!authPromise) {
    authPromise = (async () => {
      const app = getApps().length ? getApp() : initializeApp(firebaseClientConfig);
      const auth = getAuth(app);
      await setPersistence(auth, inMemoryPersistence);
      if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true") {
        connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
      }
      return auth;
    })();
  }

  return authPromise;
}

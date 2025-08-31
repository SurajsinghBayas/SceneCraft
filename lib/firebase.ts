import { getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth'

export type FirebaseDeps = { app: FirebaseApp; auth: Auth; googleProvider: GoogleAuthProvider }

let deps: FirebaseDeps | null = null

export function getFirebase(): FirebaseDeps {
  if (deps) return deps
  // During Next.js server prerender, avoid initializing Firebase.
  if (typeof window === 'undefined') {
    deps = { app: {} as any, auth: {} as any, googleProvider: {} as any }
    return deps
  }
  // IMPORTANT: Use direct references so Next.js can inline these at build-time for the client bundle.
  const cfg = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    // Optional analytics
    measurementId: (process.env as any).NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
  }
  // Basic validation to avoid runtime auth/invalid-api-key.
  const required: Array<keyof typeof cfg> = [
    'apiKey',
    'authDomain',
    'projectId',
    'appId',
  ]
  const missing = required.filter((k) => !cfg[k])
  if (missing.length) {
    const msg = `Missing Firebase config env vars: ${missing
      .map((k) =>
        k === 'apiKey'
          ? 'NEXT_PUBLIC_FIREBASE_API_KEY'
          : k === 'authDomain'
          ? 'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN'
          : k === 'projectId'
          ? 'NEXT_PUBLIC_FIREBASE_PROJECT_ID'
          : 'NEXT_PUBLIC_FIREBASE_APP_ID'
      )
      .join(', ')}`
    throw new Error(msg)
  }
  const app = getApps()[0] ?? initializeApp(cfg as any)
  const auth = getAuth(app)
  const googleProvider = new GoogleAuthProvider()
  deps = { app, auth, googleProvider }
  return deps
}

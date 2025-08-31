import { getApps, initializeApp, applicationDefault, cert, type App } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getStorage } from 'firebase-admin/storage'

function getPrivateKey(): string | undefined {
  const raw = process.env.FIREBASE_PRIVATE_KEY
  if (!raw) return undefined
  // Support escaped newlines in env files
  return raw.replace(/\\n/g, '\n')
}

export function getAdminApp(): App {
  if (getApps().length) return getApps()[0]!
  const projectId = process.env.FIREBASE_PROJECT_ID
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL
  const privateKey = getPrivateKey()

  const hasCreds = projectId && clientEmail && privateKey
  const defaultBucket = projectId ? `${projectId}.appspot.com` : undefined
  const storageBucket = process.env.FIREBASE_STORAGE_BUCKET || defaultBucket

  const app = initializeApp(
    hasCreds
      ? {
          credential: cert({ projectId, clientEmail, privateKey: privateKey! }),
          storageBucket,
        }
      : {
          // Fallback to ADC if running in a trusted environment
          credential: applicationDefault(),
          storageBucket,
        }
  )
  return app
}

export function getAdminAuth() {
  return getAuth(getAdminApp())
}

export function getAdminBucket() {
  return getStorage(getAdminApp()).bucket()
}

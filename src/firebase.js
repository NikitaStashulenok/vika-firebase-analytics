import { initializeApp } from 'firebase/app'
import {
  getAnalytics,
  isSupported,
  logEvent,
  setAnalyticsCollectionEnabled,
} from 'firebase/analytics'

const firebaseConfig = {
  apiKey: 'AIzaSyDAf2SJfxdZkSbNx0PTngqnT1iT30NnVP8',
  authDomain: 'vika-firebase.firebaseapp.com',
  projectId: 'vika-firebase',
  storageBucket: 'vika-firebase.firebasestorage.app',
  messagingSenderId: '257274368937',
  appId: '1:257274368937:web:87609e2bd09c3c2ea06ab8',
  measurementId: 'G-X7L8EEXKBD',
}

const app = initializeApp(firebaseConfig)

let analyticsInstance = null

export async function initAnalytics() {
  if (typeof window === 'undefined') {
    return null
  }

  const analyticsSupported = await isSupported()

  if (!analyticsSupported) {
    console.warn('[analytics] Firebase Analytics is not supported in this environment')
    return null
  }

  analyticsInstance = getAnalytics(app)
  setAnalyticsCollectionEnabled(analyticsInstance, true)
  return analyticsInstance
}

export function trackEvent(eventName, params = {}) {
  if (!analyticsInstance) {
    console.info('[analytics-debug] event (queued locally only):', eventName, params)
    return
  }

  logEvent(analyticsInstance, eventName, params)
  console.info('[analytics-debug] event sent:', eventName, params)
}

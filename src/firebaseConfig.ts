import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getDatabase, type Database } from 'firebase/database';

/**
 * 請將 Firebase 主控台產生的 firebaseConfig 貼在這裡（特別是 databaseURL）。
 * 取得位置：Firebase Console → 專案設定 → 您的應用程式 → 網頁應用程式 (</>)
 */
export const firebaseConfig = {
  apiKey: 'AIzaSyBU6w4kaoaqdgPd3eEv0C50VQJpqXqH5iM',
  authDomain: 'tw-kr-culture-exchange.firebaseapp.com',
  databaseURL: 'https://tw-kr-culture-exchange-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'tw-kr-culture-exchange',
  storageBucket: 'tw-kr-culture-exchange.firebasestorage.app',
  messagingSenderId: '1063596722382',
  appId: '1:1063596722382:web:94e10ca03814e246a4a89f',
};

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.databaseURL && firebaseConfig.projectId);
}

let cachedApp: FirebaseApp | null = null;
let cachedDb: Database | null = null;

export function getFirebaseDb(): Database | null {
  if (!isFirebaseConfigured()) return null;
  if (!cachedApp) {
    cachedApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  }
  if (!cachedDb) {
    cachedDb = getDatabase(cachedApp);
  }
  return cachedDb;
}

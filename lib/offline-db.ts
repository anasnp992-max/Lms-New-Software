'use client';

import type { CurriculumDay } from './types';

const DB_NAME = 'fyntric_offline_academy_v1';
const LESSON_STORE = 'downloaded_lessons';
const QUEUE_STORE = 'pending_sync_actions';

export interface OfflineSyncAction {
  id: string;
  endpoint: string;
  payload: Record<string, unknown>;
  createdAt: string;
}

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(LESSON_STORE)) {
        db.createObjectStore(LESSON_STORE, { keyPath: 'day' });
      }
      if (!db.objectStoreNames.contains(QUEUE_STORE)) {
        db.createObjectStore(QUEUE_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveLessonOffline(lesson: CurriculumDay): Promise<void> {
  const db = await openOfflineDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(LESSON_STORE, 'readwrite');
    tx.objectStore(LESSON_STORE).put({ ...lesson, downloadedAt: new Date().toISOString() });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function removeOfflineLesson(day: number): Promise<void> {
  const db = await openOfflineDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(LESSON_STORE, 'readwrite');
    tx.objectStore(LESSON_STORE).delete(day);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listOfflineLessonDays(): Promise<number[]> {
  try {
    const db = await openOfflineDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(LESSON_STORE, 'readonly');
      const req = tx.objectStore(LESSON_STORE).getAllKeys();
      req.onsuccess = () => resolve((req.result as number[]).sort((a, b) => a - b));
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function queueOfflineAction(action: OfflineSyncAction): Promise<void> {
  const db = await openOfflineDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(QUEUE_STORE, 'readwrite');
    tx.objectStore(QUEUE_STORE).put(action);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listQueuedActions(): Promise<OfflineSyncAction[]> {
  try {
    const db = await openOfflineDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(QUEUE_STORE, 'readonly');
      const req = tx.objectStore(QUEUE_STORE).getAll();
      req.onsuccess = () => resolve(req.result as OfflineSyncAction[]);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function clearQueuedAction(id: string): Promise<void> {
  const db = await openOfflineDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(QUEUE_STORE, 'readwrite');
    tx.objectStore(QUEUE_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

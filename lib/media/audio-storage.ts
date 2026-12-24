const DATABASE_NAME = "soundflow-media";
const DATABASE_VERSION = 1;
const AUDIO_STORE = "audio";

export function audioStorageKey(projectId: string): string {
  return `audio:${projectId}`;
}

export function audioStorageUrl(projectId: string): string {
  return `idb://${audioStorageKey(projectId)}`;
}

export function isIndexedDbMedia(src: string): boolean {
  return src.startsWith("idb://");
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(AUDIO_STORE)) {
        database.createObjectStore(AUDIO_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Unable to open media storage."));
  });
}

export async function storeAudioBlob(projectId: string, blob: Blob): Promise<void> {
  const database = await openDatabase();
  const key = audioStorageKey(projectId);

  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(AUDIO_STORE, "readwrite");
    transaction.objectStore(AUDIO_STORE).put(blob, key);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Unable to store audio."));
    transaction.onabort = () => reject(transaction.error ?? new Error("Audio storage was aborted."));
  });

  database.close();
}

export async function readAudioBlob(src: string): Promise<Blob | null> {
  if (!isIndexedDbMedia(src)) {
    return null;
  }

  const key = src.slice("idb://".length);
  const database = await openDatabase();
  const blob = await new Promise<Blob | null>((resolve, reject) => {
    const transaction = database.transaction(AUDIO_STORE, "readonly");
    const request = transaction.objectStore(AUDIO_STORE).get(key);
    request.onsuccess = () => resolve((request.result as Blob | undefined) ?? null);
    request.onerror = () => reject(request.error ?? new Error("Unable to read audio."));
  });

  database.close();
  return blob;
}

export async function resolveMediaSource(src: string): Promise<string | null> {
  if (!isIndexedDbMedia(src)) {
    return src;
  }

  const blob = await readAudioBlob(src);
  return blob ? URL.createObjectURL(blob) : null;
}

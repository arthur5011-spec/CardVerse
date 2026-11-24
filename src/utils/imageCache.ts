const DB_NAME = 'cardverse_image_cache_v1';
const STORE_NAME = 'images';

// Open IndexedDB
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      return reject(new Error('IndexedDB not supported'));
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// In-flight fetch cache to prevent duplicate requests
const inFlightRequests = new Map<string, Promise<string>>();

// In-memory blob URL cache for rapid component access
const memoryCache = new Map<string, string>();

export async function getCachedImageUrl(key: string): Promise<string | null> {
  if (memoryCache.has(key)) {
    return memoryCache.get(key)!;
  }

  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const result = req.result;
        if (result instanceof Blob) {
          const objectUrl = URL.createObjectURL(result);
          memoryCache.set(key, objectUrl);
          resolve(objectUrl);
        } else if (typeof result === 'string') {
          memoryCache.set(key, result);
          resolve(result);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    // LocalStorage fallback
    try {
      const val = localStorage.getItem(`cv_img_${key}`);
      if (val) {
        memoryCache.set(key, val);
        return val;
      }
    } catch {
      // ignore
    }
    return null;
  }
}

export async function storeImageInCache(key: string, blob: Blob): Promise<string> {
  const objectUrl = URL.createObjectURL(blob);
  memoryCache.set(key, objectUrl);

  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(blob, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // If IndexedDB fails, we still have memoryCache during this session
  }

  return objectUrl;
}

export async function removeImageFromCache(key: string): Promise<void> {
  if (memoryCache.has(key)) {
    const oldUrl = memoryCache.get(key)!;
    if (oldUrl.startsWith('blob:')) {
      URL.revokeObjectURL(oldUrl);
    }
    memoryCache.delete(key);
  }

  try {
    const db = await openDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
    });
  } catch {
    // ignore
  }

  try {
    localStorage.removeItem(`cv_img_${key}`);
  } catch {
    // ignore
  }
}

/**
 * Loads and caches an image from an external URL (e.g. Pollinations AI).
 * If already cached in IndexedDB, returns immediately without network request.
 * If network request fails or hits rate limit (429), throws error to trigger graceful fallback.
 */
export async function fetchAndCacheArtwork(key: string, url: string): Promise<string> {
  // 1. Check existing cache
  const cached = await getCachedImageUrl(key);
  if (cached) {
    return cached;
  }

  // 2. Deduplicate in-flight fetch
  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key)!;
  }

  const fetchPromise = (async () => {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch image: HTTP ${response.status}`);
      }
      const blob = await response.blob();
      const objectUrl = await storeImageInCache(key, blob);
      return objectUrl;
    } finally {
      inFlightRequests.delete(key);
    }
  })();

  inFlightRequests.set(key, fetchPromise);
  return fetchPromise;
}

// Minimal IndexedDB wrapper. No dependencies.

const DB_NAME = 'emdr'
const DB_VERSION = 1
export type StoreName = 'meta' | 'sessions' | 'recovery'

let dbPromise: Promise<IDBDatabase> | null = null

function open(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta')
      if (!db.objectStoreNames.contains('sessions')) db.createObjectStore('sessions', { autoIncrement: true })
      if (!db.objectStoreNames.contains('recovery')) db.createObjectStore('recovery')
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => { dbPromise = null; reject(req.error) }
  })
  return dbPromise
}

function run<T>(store: StoreName, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return open().then(db => new Promise<T>((resolve, reject) => {
    const tx = db.transaction(store, mode)
    const req = fn(tx.objectStore(store))
    tx.oncomplete = () => resolve(req.result as T)
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  }))
}

export const db = {
  get: <T>(store: StoreName, key: IDBValidKey) => run<T | undefined>(store, 'readonly', s => s.get(key)),
  getAll: <T>(store: StoreName) => run<T[]>(store, 'readonly', s => s.getAll()),
  put: (store: StoreName, value: unknown, key?: IDBValidKey) => run<IDBValidKey>(store, 'readwrite', s => s.put(value, key)),
  delete: (store: StoreName, key: IDBValidKey) => run<undefined>(store, 'readwrite', s => s.delete(key)),
  clear: (store: StoreName) => run<undefined>(store, 'readwrite', s => s.clear()),
  // Keys and values together, in one transaction.
  entries: <T>(store: StoreName) => open().then(db => new Promise<{ key: IDBValidKey; value: T }[]>((resolve, reject) => {
    const out: { key: IDBValidKey; value: T }[] = []
    const tx = db.transaction(store, 'readonly')
    const req = tx.objectStore(store).openCursor()
    req.onsuccess = () => {
      const c = req.result
      if (c) { out.push({ key: c.primaryKey, value: c.value as T }); c.continue() }
    }
    tx.oncomplete = () => resolve(out)
    tx.onerror = () => reject(tx.error)
  })),
}

// Wipe the whole database (delete everything / passcode reset).
export async function destroyDatabase(): Promise<void> {
  if (dbPromise) { (await dbPromise).close(); dbPromise = null }
  await new Promise<void>((resolve, reject) => {
    const req = indexedDB.deleteDatabase(DB_NAME)
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
    req.onblocked = () => resolve() // other tab open; deletion completes when it closes
  })
}

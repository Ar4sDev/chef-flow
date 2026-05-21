export function safeGetJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.warn(`Storage parse failed for ${key}. Resetting to fallback.`, error);
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore removal failure
    }
    return fallback;
  }
}

export function safeSetJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Storage write failed for ${key}.`, error);
  }
}

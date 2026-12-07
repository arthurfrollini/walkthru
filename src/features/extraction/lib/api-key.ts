// The visitor's own Gemini API key. It stays in this browser and goes only to Google,
// so the app needs no server and spends no one else's quota.
const KEY = "walkthru:gemini-api-key";
const listeners = new Set<() => void>();
// Used when storage is blocked (some private windows): the key then lasts until a reload.
let fallback = "";

export function readApiKey(): string {
  try {
    return localStorage.getItem(KEY) ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveApiKey(value: string) {
  fallback = value;
  try {
    if (value) localStorage.setItem(KEY, value);
    else localStorage.removeItem(KEY);
  } catch {
    // Kept in `fallback` only.
  }
  listeners.forEach((notify) => notify());
}

export function subscribeApiKey(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

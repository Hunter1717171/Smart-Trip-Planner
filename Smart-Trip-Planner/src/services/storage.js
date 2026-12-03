export const storageKey = "smart-trip-state-v1";
export function loadState() {
  try { return JSON.parse(localStorage.getItem(storageKey)); } catch { return null; }
}
export function saveState(state) { localStorage.setItem(storageKey, JSON.stringify(state)); }

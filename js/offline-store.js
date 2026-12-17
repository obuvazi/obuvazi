export function readOfflineSnapshot(key, fallback = null) {
  try {
    const value = localStorage.getItem(`obuvazi-offline:${key}`);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function writeOfflineSnapshot(key, value) {
  try {
    localStorage.setItem(`obuvazi-offline:${key}`, JSON.stringify({
      savedAt: Date.now(),
      value
    }));
  } catch (error) {
    console.warn('[Offline] Could not save snapshot:', error);
  }
}

export function readOfflineValue(key, fallback = null) {
  const snapshot = readOfflineSnapshot(key, null);
  return snapshot?.value ?? fallback;
}

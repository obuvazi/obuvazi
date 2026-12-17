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

export function readOfflineQueue(uid) {
  return readOfflineValue(`mutationQueue:${uid}`, []);
}

export function enqueueOfflineMutation(uid, mutation) {
  const queue = readOfflineQueue(uid);
  const nextMutation = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    createdAt: Date.now(),
    ...mutation
  };
  queue.push(nextMutation);
  writeOfflineSnapshot(`mutationQueue:${uid}`, queue);
  return nextMutation;
}

export function removeOfflineMutation(uid, mutationId) {
  const queue = readOfflineQueue(uid).filter(mutation => mutation.id !== mutationId);
  writeOfflineSnapshot(`mutationQueue:${uid}`, queue);
}

export function clearOfflineQueue(uid) {
  writeOfflineSnapshot(`mutationQueue:${uid}`, []);
}

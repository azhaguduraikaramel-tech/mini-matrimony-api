const MAX_ATTEMPTS = 5;
const LOCK_TIME = 15 * 60 * 1000;

const attempts = new Map();

function getEntry(key) {
    const entry = attempts.get(key);
    if (entry && entry.expiresAt <= Date.now()) {
        attempts.delete(key);
        return undefined;
    }
    return entry;
}

export function isLocked(email) {
    const entry = getEntry(email.toLowerCase());
    return Boolean(entry && entry.count >= MAX_ATTEMPTS);
}

export function recordFailure(email) {
    const key = email.toLowerCase();
    const count = (getEntry(key)?.count ?? 0) + 1;
    attempts.set(key, { count, expiresAt: Date.now() + LOCK_TIME });
}

export function clearFailures(email) {
    attempts.delete(email.toLowerCase());
}

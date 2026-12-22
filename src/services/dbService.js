import defaultDb from '../data/defaultDb.json';

const STORAGE_KEY = 'mk_portfolio_json_db_v3';
const DIRTY_KEY = 'mk_portfolio_json_dirty_v3';
const LEGACY_STORAGE_KEY = 'mk_portfolio_json_db_v2';
const STATIC_JSON_URL = './data/portfolio-db.json';

let linkedFileHandle = null;

export function cloneDefaultDb() {
  return JSON.parse(JSON.stringify(defaultDb));
}

export function mergeWithDefaults(candidate) {
  const base = cloneDefaultDb();
  if (!candidate || typeof candidate !== 'object') return base;
  return {
    ...base,
    ...candidate,
    auth: { ...base.auth, ...(candidate.auth || {}) },
    profile: { ...base.profile, ...(candidate.profile || {}) },
    about: { ...base.about, ...(candidate.about || {}) },
    skills: { ...base.skills, ...(candidate.skills || {}) },
    terminal: { ...base.terminal, ...(candidate.terminal || {}) },
    architecture: { ...base.architecture, ...(candidate.architecture || {}) },
    pdfSettings: { ...base.pdfSettings, ...(candidate.pdfSettings || {}) },
    uiSettings: { ...base.uiSettings, ...(candidate.uiSettings || {}) },
    experience: Array.isArray(candidate.experience) ? candidate.experience : base.experience,
    projects: Array.isArray(candidate.projects) ? candidate.projects : base.projects,
    education: Array.isArray(candidate.education) ? candidate.education : base.education,
    users: Array.isArray(candidate.users) ? candidate.users : [],
    userPortfolios:
      candidate.userPortfolios && typeof candidate.userPortfolios === 'object'
        ? candidate.userPortfolios
        : {}
  };
}

export async function fetchStaticJsonDb() {
  try {
    const res = await fetch(`${STATIC_JSON_URL}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Static JSON fetch returned ' + res.status);
    const parsed = await res.json();
    return mergeWithDefaults(parsed);
  } catch {
    return cloneDefaultDb();
  }
}

export async function loadDatabase() {
  const localRaw = localStorage.getItem(STORAGE_KEY);
  const isDirty = localStorage.getItem(DIRTY_KEY) === 'true';

  if (localRaw) {
    try {
      const localDb = mergeWithDefaults(JSON.parse(localRaw));
      // If user hasn't made local edits, check if deployed static JSON has a newer publishedAt
      if (!isDirty) {
        const staticDb = await fetchStaticJsonDb();
        if (staticDb.publishedAt && staticDb.publishedAt !== localDb.publishedAt) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(staticDb));
          return { db: staticDb, source: 'static-json', isDirty: false };
        }
      }
      return { db: localDb, source: isDirty ? 'local-draft' : 'local-cache', isDirty };
    } catch {
      // fall through to static JSON
    }
  }

  const staticDb = await fetchStaticJsonDb();

  // Migrate any multi-user accounts created in legacy v2 storage while taking fresh static primary data
  const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
  if (legacyRaw) {
    try {
      const legacyDb = JSON.parse(legacyRaw);
      if (Array.isArray(legacyDb.users) && legacyDb.users.length > 0) {
        staticDb.users = legacyDb.users;
        staticDb.userPortfolios = legacyDb.userPortfolios || {};
      }
    } catch {
      // ignore malformed legacy cache
    }
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    localStorage.removeItem('mk_portfolio_json_dirty_v2');
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(staticDb));
  localStorage.setItem(DIRTY_KEY, 'false');
  return { db: staticDb, source: 'static-json', isDirty: false };
}

export function saveDatabaseLocal(db, markDirty = true) {
  const payload = {
    ...db,
    updatedAt: new Date().toISOString()
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  if (markDirty) {
    localStorage.setItem(DIRTY_KEY, 'true');
  }
  return payload;
}

export function clearLocalDirtyFlag(db) {
  const published = {
    ...db,
    publishedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(published));
  localStorage.setItem(DIRTY_KEY, 'false');
  return published;
}

export function exportDatabaseJson(db, filename = 'portfolio-db.json') {
  const published = clearLocalDirtyFlag(db);
  const jsonText = JSON.stringify(published, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return published;
}

export function importDatabaseJsonFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (!parsed.profile || !Array.isArray(parsed.projects)) {
          reject(new Error('Invalid portfolio JSON database structure.'));
          return;
        }
        const merged = mergeWithDefaults(parsed);
        const saved = saveDatabaseLocal(merged, true);
        resolve(saved);
      } catch (err) {
        reject(new Error('Invalid JSON syntax: ' + err.message));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read JSON file.'));
    reader.readAsText(file);
  });
}

export function supportsFileSystemAccess() {
  return typeof window !== 'undefined' && typeof window.showSaveFilePicker === 'function';
}

export function hasLinkedFile() {
  return Boolean(linkedFileHandle);
}

export async function linkAndSaveJsonFile(db) {
  if (!supportsFileSystemAccess()) {
    throw new Error('Direct file writing is supported in Chrome/Edge desktop browsers. Use Export JSON instead.');
  }
  const handle = await window.showSaveFilePicker({
    suggestedName: 'portfolio-db.json',
    types: [
      {
        description: 'JSON Database File',
        accept: { 'application/json': ['.json'] }
      }
    ]
  });
  linkedFileHandle = handle;
  return writeToLinkedJsonFile(db);
}

export async function openAndLinkJsonFile() {
  if (typeof window.showOpenFilePicker !== 'function') {
    throw new Error('Direct file picker not supported in this browser. Use Import JSON instead.');
  }
  const [handle] = await window.showOpenFilePicker({
    types: [{ description: 'JSON Database File', accept: { 'application/json': ['.json'] } }],
    multiple: false
  });
  linkedFileHandle = handle;
  const file = await handle.getFile();
  return importDatabaseJsonFile(file);
}

export async function writeToLinkedJsonFile(db) {
  if (!linkedFileHandle) {
    return linkAndSaveJsonFile(db);
  }
  const published = clearLocalDirtyFlag(db);
  const writable = await linkedFileHandle.createWritable();
  await writable.write(JSON.stringify(published, null, 2));
  await writable.close();
  return published;
}

export async function resetDatabaseToStatic() {
  const staticDb = await fetchStaticJsonDb();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(staticDb));
  localStorage.setItem(DIRTY_KEY, 'false');
  return staticDb;
}

export function getStorageUsageInfo(db) {
  try {
    const bytes = new Blob([JSON.stringify(db)]).size;
    return {
      bytes,
      kb: (bytes / 1024).toFixed(1),
      mb: (bytes / (1024 * 1024)).toFixed(2)
    };
  } catch {
    return { bytes: 0, kb: '0.0', mb: '0.00' };
  }
}

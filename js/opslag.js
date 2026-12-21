// Alles blijft op de tablet: de sessie in localStorage, de foto's in IndexedDB.

const SLEUTEL = 'hulproute-sessie';
const DB_NAAM = 'hulproute';
const STORE = 'fotos';

export function laadSessie() {
  try { return JSON.parse(localStorage.getItem(SLEUTEL)) || null; } catch { return null; }
}

export function bewaarSessie(sessie) {
  try { localStorage.setItem(SLEUTEL, JSON.stringify(sessie)); } catch (e) { console.error(e); }
}

function openDb() {
  return new Promise((ok, mis) => {
    const req = indexedDB.open(DB_NAAM, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => ok(req.result);
    req.onerror = () => mis(req.error);
  });
}

async function metStore(modus, actie) {
  const db = await openDb();
  return new Promise((ok, mis) => {
    const tx = db.transaction(STORE, modus);
    const req = actie(tx.objectStore(STORE));
    tx.oncomplete = () => { db.close(); ok(req && req.result); };
    tx.onerror = () => { db.close(); mis(tx.error); };
  });
}

export const bewaarFoto = (id, blob) => metStore('readwrite', s => s.put(blob, id));
export const laadFoto = id => metStore('readonly', s => s.get(id));
export const wisFotos = () => metStore('readwrite', s => s.clear());

export async function wisAlles() {
  try { localStorage.removeItem(SLEUTEL); } catch {}
  await wisFotos();
}

// Verkleint een foto zodat de tablet niet volloopt (max. 1280 px, JPEG).
export async function verkleinFoto(bestand, max = 1280) {
  const bitmap = await createImageBitmap(bestand);
  const schaal = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * schaal);
  canvas.height = Math.round(bitmap.height * schaal);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close && bitmap.close();
  return new Promise(ok => canvas.toBlob(ok, 'image/jpeg', 0.8));
}

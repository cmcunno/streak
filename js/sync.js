// Streak — moving progress between devices via the downloaded CSV.
// Every CSV report ends with a few "STREAK-SYNC" rows that carry the student's full
// history (compressed, base64). Uploading that CSV on another device merges it in.

const TAG = 'STREAK-SYNC';
const CHUNK = 30000; // stays under the 32 767-character cell limit in spreadsheet apps
const LOG_CAP = 6000, ATTEMPT_CAP = 200;

function toB64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function fromB64(str) {
  const s = atob(str), out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
const canZip = () => typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
async function pipe(bytes, stream) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
}

// Returns CSV lines (already quoted) to append to a report.
export async function syncRows(profile, data) {
  const payload = {
    v: 1, exported: Date.now(),
    profile: { first: profile.first, last: profile.last, group: profile.group || '', hue: profile.hue, created: profile.created },
    data: { log: data.log, attempts: data.attempts, days: data.days }
  };
  let bytes = new TextEncoder().encode(JSON.stringify(payload)), fmt = 'json';
  if (canZip()) { try { bytes = await pipe(bytes, new CompressionStream('gzip')); fmt = 'gzip'; } catch { /* fall back to plain */ } }
  const b64 = toB64(bytes), parts = [];
  for (let i = 0; i < b64.length; i += CHUNK) parts.push(b64.slice(i, i + CHUNK));
  // Prefix "d:" so a spreadsheet never reads a chunk starting with + or = as a formula.
  return ['', `"Progress data below lets you continue on another device: upload this file in Streak. Please do not edit these rows."`,
    ...parts.map((c, i) => [TAG, fmt, `part ${i + 1} of ${parts.length}`, 'd:' + c].map(v => `"${v}"`).join(','))];
}

// Reads a CSV report. Returns { profile, data } or throws an Error with a student-friendly message.
export async function readSync(text) {
  const rows = [];
  for (const line of String(text).split(/\r?\n/)) {
    if (!line.replace(/^\uFEFF/, '').replace(/^"/, '').startsWith(TAG)) continue;
    const f = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
    const m = /part (\d+) of (\d+)/.exec(f[2] || '');
    if (!m || !f[3]) continue;
    rows.push({ fmt: f[1], i: +m[1], n: +m[2], c: f[3].replace(/^d:/, '') });
  }
  if (!rows.length) throw new Error('This file has no progress data. Download a new report from Streak on the device you used before (reports made before this feature was added cannot be imported).');
  const n = rows[0].n, fmt = rows[0].fmt;
  rows.sort((a, b) => a.i - b.i);
  if (rows.length !== n || rows.some((r, k) => r.i !== k + 1)) throw new Error('The progress data in this file is incomplete. Download the report again and upload it without editing.');
  let bytes;
  try {
    bytes = fromB64(rows.map(r => r.c).join(''));
    if (fmt === 'gzip') {
      if (!canZip()) throw new Error('This browser is too old to read the file. Please update it or try another browser.');
      bytes = await pipe(bytes, new DecompressionStream('gzip'));
    }
  } catch (e) { throw new Error(e.message.startsWith('This browser') ? e.message : 'The progress data in this file is damaged. Download the report again and upload it without editing.'); }
  let payload;
  try { payload = JSON.parse(new TextDecoder().decode(bytes)); } catch { throw new Error('The progress data in this file is damaged. Download the report again and upload it without editing.'); }
  return clean(payload);
}

const str = (v, max) => String(v ?? '').slice(0, max);
function clean(p) {
  if (!p || p.v !== 1 || !p.profile || !p.data) throw new Error('This file was made by a different version of Streak and cannot be imported.');
  const profile = { first: str(p.profile.first, 30).trim(), last: str(p.profile.last, 30).trim(), group: str(p.profile.group, 20).trim(),
    hue: Number.isFinite(p.profile.hue) ? p.profile.hue : Math.floor(Math.random() * 360), created: Number.isFinite(p.profile.created) ? p.profile.created : Date.now() };
  if (!profile.first) throw new Error('This file does not include a student name, so it cannot be imported.');
  const d = p.data;
  const log = (Array.isArray(d.log) ? d.log : []).filter(e => e && typeof e.q === 'string' && Number.isFinite(e.ts) && (e.c === 0 || e.c === 1));
  const attempts = (Array.isArray(d.attempts) ? d.attempts : []).filter(a => a && typeof a.id === 'string' && Number.isFinite(a.ts) && Array.isArray(a.items) && a.bySub && typeof a.bySub === 'object');
  const days = (Array.isArray(d.days) ? d.days : []).filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x));
  return { profile, data: { log, attempts, days }, exported: p.exported };
}

// Merges incoming data into local data without duplicating anything already present.
export function mergeData(local, incoming) {
  const haveA = new Set(local.attempts.map(a => a.id));
  const newA = incoming.attempts.filter(a => !haveA.has(a.id));
  const key = e => `${e.ts}|${e.q}|${e.a || 1}`;
  const haveL = new Set(local.log.map(key));
  const newL = incoming.log.filter(e => !haveL.has(key(e)));
  const merged = {
    ...local,
    attempts: [...local.attempts, ...newA].sort((x, y) => x.ts - y.ts).slice(-ATTEMPT_CAP),
    log: [...local.log, ...newL].sort((x, y) => x.ts - y.ts).slice(-LOG_CAP),
    days: [...new Set([...local.days, ...incoming.days])].sort()
  };
  return { merged, addedAttempts: newA.length, addedAnswers: newL.length };
}

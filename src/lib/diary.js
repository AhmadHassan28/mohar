// Copy Diary — only date, purpose, recipient, application and sides.
// NEVER images, NEVER ID numbers.
export const DIARY_KEY = 'mohar.diary.v1'

const ALLOWED = ['id', 'dateISO', 'purpose', 'recipient', 'application', 'docSides']

function store() {
  return typeof localStorage !== 'undefined' ? localStorage : null
}

/** Keep only allowed fields; drop anything that looks like a CNIC number. */
export function sanitizeEntry(e) {
  const out = {}
  for (const k of ALLOWED) if (e[k] != null) out[k] = String(e[k]).slice(0, 120)
  const cnicLike = /\d{5}-?\d{7}-?\d/g
  for (const k of ['purpose', 'recipient']) if (out[k]) out[k] = out[k].replace(cnicLike, '[hata diya]')
  return out
}

export function loadDiary(s = store()) {
  try {
    const list = JSON.parse(s?.getItem(DIARY_KEY) || '[]')
    return Array.isArray(list) ? list.map(sanitizeEntry) : []
  } catch {
    return []
  }
}

function save(list, s = store()) {
  s?.setItem(DIARY_KEY, JSON.stringify(list))
  return list
}

export function addEntry(entry, s = store()) {
  const e = sanitizeEntry({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    dateISO: new Date().toISOString(),
    ...entry,
  })
  return save([e, ...loadDiary(s)], s)
}

export function removeEntry(id, s = store()) {
  return save(loadDiary(s).filter((e) => e.id !== id), s)
}

export function clearDiary(s = store()) {
  return save([], s)
}

function csvCell(v) {
  const t = String(v ?? '')
  return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t
}

export function toCSV(list) {
  const head = ['date', 'purpose', 'recipient', 'application', 'sides']
  const rows = list.map((e) => [e.dateISO, e.purpose, e.recipient, e.application, e.docSides].map(csvCell).join(','))
  return [head.join(','), ...rows].join('\n')
}

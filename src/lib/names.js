// Naam Check engine. Pure JS, no network. Compares how a name is written on
// different documents and explains every difference in simple words.
import variants from '../data/variants.json'

const TITLES = new Set(['mr', 'mrs', 'miss', 'ms', 'dr', 'engr', 'prof', 'hafiz', 'haji'])
const PARTICLES = new Set(['ul', 'ud', 'un', 'us', 'ur', 'uz', 'ut', 'ush', 'al', 'el'])

// variant -> canonical lookup, built once from variants.json
const CANON = new Map()
for (const [canon, list] of Object.entries(variants)) {
  CANON.set(canon, canon)
  for (const v of list) {
    const key = v.replace(/[\s-]+/g, '')
    // "said" is a variant of both syed and saeed: keep the first, it is still "same family".
    if (!CANON.has(key)) CANON.set(key, canon)
  }
}

/**
 * normalize: lowercase, drop punctuation, strip titles, and glue Arabic
 * particles to the word before them, so "Abd ur Rehman", "Abd-ur-Rehman" and
 * "Abdur Rehman" all become "abdur rehman".
 */
export function normalize(name) {
  const raw = String(name || '')
    .toLowerCase()
    .replace(/[.,\-_'’`/()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!raw) return ''
  const out = []
  for (const tok of raw.split(' ')) {
    if (TITLES.has(tok)) continue
    if (PARTICLES.has(tok) && out.length) {
      out[out.length - 1] += tok
      continue
    }
    out.push(tok)
  }
  return out.join(' ')
}

export function tokenize(name) {
  const n = normalize(name)
  return n ? n.split(' ') : []
}

export function canonical(token) {
  return CANON.get(token) || token
}

/** "m" matches "muhammad" (a single letter that starts the full word). */
export function isInitial(a, b) {
  if (a === b) return false
  const [s, l] = a.length <= b.length ? [a, b] : [b, a]
  return s.length === 1 && l.length > 1 && l[0] === s
}

/**
 * Jaro–Winkler similarity in [0, 1]. Jaro counts letters that match within a
 * small window and how many of them are out of order (transpositions); Winkler
 * adds a bonus when the words share the same first letters (up to 4), because
 * people rarely misspell the start of a name.
 */
export function jaroWinkler(a, b) {
  if (a === b) return 1
  if (!a.length || !b.length) return 0
  const win = Math.max(0, Math.floor(Math.max(a.length, b.length) / 2) - 1)
  const am = new Array(a.length).fill(false)
  const bm = new Array(b.length).fill(false)
  let m = 0
  for (let i = 0; i < a.length; i++) {
    for (let j = Math.max(0, i - win); j < Math.min(b.length, i + win + 1); j++) {
      if (!bm[j] && a[i] === b[j]) {
        am[i] = bm[j] = true
        m++
        break
      }
    }
  }
  if (!m) return 0
  let t = 0
  let k = 0
  for (let i = 0; i < a.length; i++) {
    if (!am[i]) continue
    while (!bm[k]) k++
    if (a[i] !== b[k]) t++
    k++
  }
  const jaro = (m / a.length + m / b.length + (m - t / 2) / m) / 3
  let p = 0
  while (p < 4 && p < a.length && p < b.length && a[p] === b[p]) p++
  return jaro + p * 0.1 * (1 - jaro)
}

// Scoring table. Score starts at 100 and every problem takes points off.
export const PENALTY = { exact: 0, variant: 10, initial: 8, typo: 10, order: 12, missing: 15, extra: 15, different: 30 }
const SEVERITY = { exact: 'green', variant: 'yellow', initial: 'yellow', typo: 'yellow', order: 'orange', missing: 'orange', extra: 'orange', different: 'red' }
// When choosing which token pairs with which, prefer the closest kind of match.
const RANK = { exact: 0, variant: 1, typo: 2, initial: 3 }

/** How do two single tokens relate? */
export function classify(a, b) {
  if (a === b) return 'exact'
  if (canonical(a) === canonical(b)) return 'variant'
  if (isInitial(a, b)) return 'initial'
  if (a.length > 2 && b.length > 2 && jaroWinkler(a, b) >= 0.9) return 'typo'
  return null
}

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s)

function messages(type, ref, other, refLabel, otherLabel) {
  const R = `'${cap(ref)}'`
  const O = `'${cap(other)}'`
  switch (type) {
    case 'variant':
      return [`${otherLabel} mein ${O} likha hai, ${refLabel} mein ${R}. Spelling ka farq hai.`, `${otherLabel} says ${O}, ${refLabel} says ${R}. Spelling variant.`]
    case 'initial':
      return [`${otherLabel} mein sirf ${O} hai, ${refLabel} mein poora ${R}.`, `${otherLabel} uses ${O} where ${refLabel} has the full ${R}.`]
    case 'typo':
      return [`${otherLabel} mein ${O} hai, ${refLabel} mein ${R}. Shayad typing ki ghalti.`, `${otherLabel} has ${O}, ${refLabel} has ${R}. Possible typo.`]
    case 'missing':
      return [`${otherLabel} mein ${R} nahi hai, jo ${refLabel} mein hai.`, `${R} from ${refLabel} is missing in ${otherLabel}.`]
    case 'extra':
      return [`${otherLabel} mein ${O} zyada hai, ${refLabel} mein nahi.`, `${otherLabel} has an extra ${O} not in ${refLabel}.`]
    case 'different':
      return [`${otherLabel} mein ${O} hai, ${refLabel} mein ${R}. Yeh bilkul alag naam hai.`, `${otherLabel} has ${O} but ${refLabel} has ${R}. Completely different.`]
    case 'order':
      return [`${otherLabel} mein naam ki tarteeb alag hai.`, `The name order in ${otherLabel} is different from ${refLabel}.`]
    default:
      return ['', '']
  }
}

/**
 * compareNames(reference, other) -> { score, issues, tokens }
 *  1. Pair each reference token with its best match in the other name
 *     (exact > variant > typo > initial), each token used once.
 *  2. Matched pairs whose order differs -> one "order" issue.
 *  3. Left-over tokens on both sides are paired by position as "different";
 *     whatever is still left is "missing" (ref only) or "extra" (other only).
 * `tokens` describes the OTHER name token by token, for colouring in the UI.
 */
export function compareNames(reference, other, { refLabel = 'CNIC', otherLabel = 'Yeh document' } = {}) {
  const A = tokenize(reference)
  const B = tokenize(other)
  const issues = []
  const pairOfB = new Array(B.length).fill(null)
  const usedB = new Set()
  const pairs = []

  // collect all candidate pairs, best kind first, then nearest position
  const cands = []
  A.forEach((a, i) =>
    B.forEach((b, j) => {
      const type = classify(a, b)
      if (type) cands.push({ i, j, type })
    }),
  )
  cands.sort((p, q) => RANK[p.type] - RANK[q.type] || Math.abs(p.i - p.j) - Math.abs(q.i - q.j))
  const usedA = new Set()
  for (const c of cands) {
    if (usedA.has(c.i) || usedB.has(c.j)) continue
    usedA.add(c.i)
    usedB.add(c.j)
    pairs.push(c)
  }
  pairs.sort((p, q) => p.i - q.i)

  const add = (type, refToken, otherToken, j) => {
    if (type !== 'exact') {
      const [messageUr, messageEn] = messages(type, refToken, otherToken, refLabel, otherLabel)
      issues.push({ type, refToken, otherToken, severity: SEVERITY[type], messageUr, messageEn })
    }
    if (j != null) pairOfB[j] = type
  }

  for (const p of pairs) add(p.type, A[p.i], B[p.j], p.j)

  // order: are the matched other-side positions increasing?
  const js = pairs.map((p) => p.j)
  if (js.some((j, k) => k > 0 && j < js[k - 1])) {
    add('order', A.join(' '), B.join(' '), null)
    pairs.forEach((p) => {
      if (pairOfB[p.j] === 'exact') pairOfB[p.j] = 'order'
    })
  }

  const leftA = A.map((_, i) => i).filter((i) => !usedA.has(i))
  const leftB = B.map((_, j) => j).filter((j) => !usedB.has(j))
  const n = Math.min(leftA.length, leftB.length)
  for (let k = 0; k < n; k++) add('different', A[leftA[k]], B[leftB[k]], leftB[k])
  for (const i of leftA.slice(n)) add('missing', A[i], '', null)
  for (const j of leftB.slice(n)) add('extra', '', B[j], j)

  const lost = issues.reduce((s, x) => s + PENALTY[x.type], 0)
  const score = Math.max(0, 100 - lost)
  const tokens = B.map((t, j) => ({ text: cap(t), severity: SEVERITY[pairOfB[j] || 'exact'], type: pairOfB[j] || 'exact' }))
  return { score, issues, tokens }
}

export const DOC_TYPES = ['CNIC', 'Passport', 'Matric', 'Inter', 'Degree', 'Bank', 'Employer', 'Other']

/**
 * auditDocuments([{type, name, fatherName}]) ->
 *  { score, reference, results: [{doc, name, father}], summaryUr, summaryEn }
 * Reference = CNIC if present, else the first document with a name.
 * Overall score = the WORST score anywhere (one bad document can block you).
 */
export function auditDocuments(docs) {
  const filled = docs.filter((d) => d && String(d.name || '').trim())
  if (filled.length < 2) {
    return {
      score: null,
      reference: filled[0] || null,
      results: [],
      summaryUr: 'Kam az kam 2 documents ke naam likho.',
      summaryEn: 'Enter names from at least 2 documents.',
    }
  }
  const reference = filled.find((d) => d.type === 'CNIC') || filled[0]
  const results = []
  let score = 100
  for (const d of filled) {
    if (d === reference) continue
    const labels = { refLabel: reference.type, otherLabel: d.type }
    const name = compareNames(reference.name, d.name, labels)
    const hasFather = String(d.fatherName || '').trim() && String(reference.fatherName || '').trim()
    const father = hasFather ? compareNames(reference.fatherName, d.fatherName, labels) : null
    score = Math.min(score, name.score, father ? father.score : 100)
    results.push({ doc: d, name, father })
  }
  const problemDocs = results.filter((r) => r.name.issues.length || (r.father && r.father.issues.length)).map((r) => r.doc.type)
  const summaryUr = problemDocs.length
    ? `${problemDocs.length} document(s) mein farq mila: ${problemDocs.join(', ')}. ${reference.type} ko buniyad maan kar check kiya.`
    : `Sab documents par naam ${reference.type} jaisa hai. Shabash!`
  const summaryEn = problemDocs.length
    ? `Differences found in ${problemDocs.length} document(s): ${problemDocs.join(', ')}. Checked against ${reference.type}.`
    : `All documents match ${reference.type}. Well done!`
  return { score, reference, results, summaryUr, summaryEn }
}

/** Colour band for a 0–100 score. */
export function scoreBand(score) {
  if (score == null) return 'none'
  if (score >= 90) return 'green'
  if (score >= 70) return 'yellow'
  if (score >= 50) return 'orange'
  return 'red'
}

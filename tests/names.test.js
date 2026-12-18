import { describe, it, expect } from 'vitest'
import { normalize, tokenize, canonical, isInitial, jaroWinkler, compareNames, auditDocuments, scoreBand } from '../src/lib/names.js'

const types = (r) => r.issues.map((i) => i.type)

describe('normalize / tokenize', () => {
  it('lowercases, strips dots, titles and extra spaces', () => {
    expect(normalize('  Dr.  M.  Ali  ')).toBe('m ali')
    expect(normalize('Engr. Usman-Khan')).toBe('usman khan')
  })
  it('glues particles to the word before', () => {
    expect(tokenize('Abd ur Rahman')).toEqual(['abdur', 'rahman'])
    expect(tokenize('Abd-ul-Rehman')).toEqual(['abdul', 'rehman'])
  })
  it('handles empty input', () => {
    expect(tokenize('')).toEqual([])
  })
})

describe('helpers', () => {
  it('canonical maps variants', () => {
    expect(canonical('mohd')).toBe('muhammad')
    expect(canonical('husain')).toBe('hussain')
    expect(canonical('zzz')).toBe('zzz')
  })
  it('isInitial', () => {
    expect(isInitial('m', 'muhammad')).toBe(true)
    expect(isInitial('a', 'muhammad')).toBe(false)
  })
  it('jaroWinkler known values', () => {
    expect(jaroWinkler('martha', 'marhta')).toBeCloseTo(0.961, 3)
    expect(jaroWinkler('abc', 'abc')).toBe(1)
    expect(jaroWinkler('abc', 'xyz')).toBe(0)
  })
})

describe('compareNames', () => {
  it('identical names score 100', () => {
    const r = compareNames('Muhammad Ali Khan', 'muhammad  ali khan')
    expect(r.score).toBe(100)
    expect(r.issues).toEqual([])
  })
  it('variant spelling: Muhammad vs Mohammad', () => {
    const r = compareNames('Muhammad Ali', 'Mohammad Ali')
    expect(types(r)).toEqual(['variant'])
    expect(r.score).toBe(90)
    expect(r.issues[0].severity).toBe('yellow')
  })
  it('initial: M. Ali vs Muhammad Ali', () => {
    const r = compareNames('Muhammad Ali', 'M. Ali')
    expect(types(r)).toEqual(['initial'])
    expect(r.score).toBe(92)
  })
  it('order: Ali Raza vs Raza Ali', () => {
    const r = compareNames('Ali Raza', 'Raza Ali')
    expect(types(r)).toEqual(['order'])
    expect(r.score).toBe(88)
    expect(r.issues[0].severity).toBe('orange')
  })
  it('missing token: Muhammad Ali Khan vs Muhammad Ali', () => {
    const r = compareNames('Muhammad Ali Khan', 'Muhammad Ali')
    expect(types(r)).toEqual(['missing'])
    expect(r.score).toBe(85)
  })
  it('extra token', () => {
    const r = compareNames('Ali Khan', 'Syed Ali Khan')
    expect(types(r)).toEqual(['extra'])
    expect(r.score).toBe(85)
  })
  it('Abdul Rehman vs Abd ur Rahman are variants', () => {
    const r = compareNames('Abdul Rehman', 'Abd ur Rahman')
    expect(types(r)).toEqual(['variant', 'variant'])
    expect(r.score).toBe(80)
  })
  it('completely different: Ali vs Usman', () => {
    const r = compareNames('Ali', 'Usman')
    expect(types(r)).toEqual(['different'])
    expect(r.score).toBe(70)
    expect(r.issues[0].severity).toBe('red')
  })
  it('typo: Rizwan vs Rizwam', () => {
    const r = compareNames('Rizwan Ahmad', 'Rizwam Ahmad')
    expect(types(r)).toEqual(['typo'])
  })
  it('Mohd Ali vs Muhammad Ali Khan: variant + missing', () => {
    const r = compareNames('Muhammad Ali Khan', 'Mohd Ali')
    expect(types(r).sort()).toEqual(['missing', 'variant'])
    expect(r.score).toBe(75)
  })
  it('score never goes below 0', () => {
    const r = compareNames('Aa Bb Cc Dd', 'Ww Xx Yy Zz')
    expect(r.score).toBe(0)
  })
  it('Roman Urdu message names both documents', () => {
    const r = compareNames('Muhammad Ali', 'Mohd Ali', { refLabel: 'CNIC', otherLabel: 'Matric' })
    expect(r.issues[0].messageUr).toBe("Matric mein 'Mohd' likha hai, CNIC mein 'Muhammad'. Spelling ka farq hai.")
  })
  it('token view colours each token of the other name', () => {
    const r = compareNames('Muhammad Ali', 'Mohd Ali')
    expect(r.tokens).toEqual([
      { text: 'Mohd', severity: 'yellow', type: 'variant' },
      { text: 'Ali', severity: 'green', type: 'exact' },
    ])
  })
  // edge cases
  it('ignores case, commas and double spaces together', () => {
    expect(compareNames('SYED, Hasan  Raza', 'syed hasan raza').score).toBe(100)
  })
  it('order + variant combined', () => {
    const r = compareNames('Ahmad Hassan', 'Hasan Ahmed')
    expect(types(r).sort()).toEqual(['order', 'variant', 'variant'])
  })
})

describe('auditDocuments', () => {
  const sample = [
    { type: 'CNIC', name: 'Muhammad Ali Khan', fatherName: 'Muhammad Raza' },
    { type: 'Matric', name: 'Mohd Ali', fatherName: 'Mohd Raza' },
    { type: 'Passport', name: 'Muhammad Ali Khan', fatherName: 'Muhammad Raza' },
    { type: 'Degree', name: 'Ali Khan', fatherName: 'Muhammad Raza' },
  ]
  it('uses CNIC as reference and minimum score overall', () => {
    const a = auditDocuments(sample)
    expect(a.reference.type).toBe('CNIC')
    expect(a.results).toHaveLength(3)
    expect(a.score).toBe(75)
    expect(a.summaryUr).toContain('Matric')
    expect(a.summaryUr).not.toContain('Passport')
  })
  it('falls back to first doc when no CNIC', () => {
    const a = auditDocuments([
      { type: 'Passport', name: 'Ali Raza' },
      { type: 'Degree', name: 'Ali Raza' },
    ])
    expect(a.reference.type).toBe('Passport')
    expect(a.score).toBe(100)
  })
  it('needs at least two documents', () => {
    expect(auditDocuments([{ type: 'CNIC', name: 'Ali' }]).score).toBeNull()
  })
  it('scoreBand thresholds', () => {
    expect([95, 80, 60, 30, null].map(scoreBand)).toEqual(['green', 'yellow', 'orange', 'red', 'none'])
  })
})

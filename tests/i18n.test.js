import { describe, it, expect } from 'vitest'
import { dict } from '../src/lib/i18n.js'

describe('i18n', () => {
  it('en and ur have the same keys', () => {
    expect(Object.keys(dict.ur).sort()).toEqual(Object.keys(dict.en).sort())
  })
})

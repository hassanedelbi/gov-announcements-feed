import { describe, expect, it } from 'vitest'
import { titleCase } from './title-case'

describe('titleCase', () => {
  it('capitalises the first letter of each word', () => {
    expect(titleCase('sunt aut facere repellat')).toBe(
      'Sunt Aut Facere Repellat',
    )
  })

  it('leaves the remaining letters of each word untouched', () => {
    expect(titleCase('qui est esse')).toBe('Qui Est Esse')
  })

  it('is idempotent on already title-cased text', () => {
    expect(titleCase('Government Announcements Feed')).toBe(
      'Government Announcements Feed',
    )
  })

  it('handles a single word', () => {
    expect(titleCase('health')).toBe('Health')
  })

  it('returns an empty string unchanged', () => {
    expect(titleCase('')).toBe('')
  })

  it('preserves single spacing between words', () => {
    expect(titleCase('a b c')).toBe('A B C')
  })

  it('collapses runs of whitespace between words', () => {
    expect(titleCase('road   works')).toBe('Road Works')
  })

  it('preserves embedded capitals and acronyms', () => {
    // Only the first letter of each whitespace-separated word is touched, so
    // an existing acronym keeps its casing rather than being lower-cased.
    expect(titleCase('COVID-19 booster clinic')).toBe('COVID-19 Booster Clinic')
    expect(titleCase('new RTA service')).toBe('New RTA Service')
  })
})

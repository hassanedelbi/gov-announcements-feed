import { describe, expect, it } from 'vitest'
import type { Post } from './map-post'
import { categoryFromId, isPost, isUrgentFromId, mapPost } from './map-post'

const post = (id: number, title = 'hello world', body = 'lorem'): Post => ({
  userId: 1,
  id,
  title,
  body,
})

describe('categoryFromId', () => {
  it('derives the category from id modulo 4', () => {
    expect(categoryFromId(4)).toBe('Health') // 4 % 4 === 0
    expect(categoryFromId(1)).toBe('Transport') // 1 % 4 === 1
    expect(categoryFromId(2)).toBe('Education') // 2 % 4 === 2
    expect(categoryFromId(3)).toBe('Infrastructure') // 3 % 4 === 3
  })
})

describe('isUrgentFromId', () => {
  it('is urgent when the id is divisible by 7', () => {
    expect(isUrgentFromId(7)).toBe(true)
    expect(isUrgentFromId(14)).toBe(true)
  })

  it('is not urgent otherwise', () => {
    expect(isUrgentFromId(1)).toBe(false)
    expect(isUrgentFromId(8)).toBe(false)
  })
})

describe('isPost', () => {
  it('accepts a well-formed post', () => {
    expect(isPost({ userId: 1, id: 1, title: 't', body: 'b' })).toBe(true)
  })

  it('rejects non-objects and missing or mistyped fields', () => {
    expect(isPost(null)).toBe(false)
    expect(isPost('nope')).toBe(false)
    expect(isPost({ id: '1', title: 't', body: 'b' })).toBe(false)
    expect(isPost({ id: 1, body: 'b' })).toBe(false)
  })
})

describe('mapPost', () => {
  it('maps a post to an announcement with a title-cased title', () => {
    expect(mapPost(post(1, 'sunt aut facere'))).toEqual({
      id: 1,
      title: 'Sunt Aut Facere',
      body: 'lorem',
      category: 'Transport',
      isUrgent: false,
    })
  })

  it('flags an urgent announcement when the id is divisible by 7', () => {
    const result = mapPost(post(28, 'health update'))
    expect(result.isUrgent).toBe(true) // 28 % 7 === 0
    expect(result.category).toBe('Health') // 28 % 4 === 0
  })

  it('keeps the body verbatim', () => {
    expect(mapPost(post(2, 'x', 'exact body')).body).toBe('exact body')
  })
})

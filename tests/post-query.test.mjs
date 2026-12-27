import test from 'node:test'
import assert from 'node:assert/strict'
import { MONTH_RE, buildPostsHref, parseMonth } from '../src/features/contents/post-query.ts'

test('parseMonth accepts valid YYYY-MM values and rejects invalid input', () => {
  assert.equal(parseMonth('2026-01'), '2026-01')
  assert.equal(parseMonth('2026-12'), '2026-12')
  assert.equal(parseMonth(' 2025-07 '), '2025-07')
  assert.equal(MONTH_RE.test('2026-06'), true)

  for (const invalid of [undefined, null, '', '   ', '2026-00', '2026-13', '2026-1', '26-01', '2026/01']) {
    assert.equal(parseMonth(invalid), undefined, `expected ${String(invalid)} to be rejected`)
  }
})

test('buildPostsHref constructs clean query strings and drops defaults', () => {
  assert.equal(buildPostsHref('/posts'), '/posts')
  assert.equal(buildPostsHref('/archive/posts', { sort: 'latest', page: 1 }), '/archive/posts')
  assert.equal(
    buildPostsHref('/archive/posts', { sort: 'oldest', month: '2026-03', tag: '随笔', page: 2 }),
    '/archive/posts?sort=oldest&month=2026-03&tag=%E9%9A%8F%E7%AC%94&page=2',
  )
  assert.equal(
    buildPostsHref('/posts', { month: 'invalid', tag: '  ', page: 0 }),
    '/posts',
  )
  assert.equal(
    buildPostsHref('/posts', { month: '2026-05', tag: ' 读书 ', page: 1.5 }),
    '/posts?month=2026-05&tag=%E8%AF%BB%E4%B9%A6',
  )
})

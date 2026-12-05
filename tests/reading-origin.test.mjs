import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_READING_RETURN_HREF,
  READING_ORIGIN_PARAM,
  articleHrefWithOrigin,
  parseReadingOrigin,
  readingOriginFromParams,
  readingReturnHref,
  readingReturnLabel,
  resultAnchorId,
  restoreAnchorFromHash,
  serializeReadingOrigin,
} from '../src/features/contents/reading-origin.ts'

test('origins round-trip through one explicit article link parameter', () => {
  const origins = [
    { route: '/', anchor: 'result-home-1' },
    { route: '/writing', query: { page: 3 }, anchor: 'result-list-2' },
    {
      route: '/search',
      query: { q: '数据库 索引', type: 'article', offset: 20 },
      anchor: 'result-hit-3',
    },
  ]
  origins.push({ route: '/search', query: { q: '读'.repeat(200) } })
  for (const origin of origins) {
    const href = articleHrefWithOrigin('/writing/slug', origin)
    const params = new URLSearchParams(href.split('?')[1])
    assert.equal([...params.keys()].join(), READING_ORIGIN_PARAM)
    assert.deepEqual(readingOriginFromParams({ from: params.get(READING_ORIGIN_PARAM) }), origin)
    assert.equal(readingReturnHref(origin), serializeReadingOrigin(origin))
  }
  assert.equal(
    articleHrefWithOrigin('/writing/slug', { route: '/writing', query: { page: 1 } }),
    '/writing/slug?from=%2Fwriting',
  )
  assert.equal(readingReturnHref({ route: '/', anchor: 'result-a' }), '/#result-a')
})

test('direct access and non-internal origins return to the article list', () => {
  const rejected = [
    undefined,
    null,
    '',
    '   ',
    'https://evil.example/writing',
    '//evil.example/writing',
    '/\\evil.example',
    'http:/writing',
    '/archive',
    '/%77riting',
    '/writing/../posts',
    '/search',
    '/search?type=article',
    '/search?q=%20%20',
    '/search?q=' + 'x'.repeat(201),
    ['/', '/writing'],
    '/'.padEnd(601, 'a'),
  ]
  for (const value of rejected) {
    const origin = parseReadingOrigin(value)
    assert.equal(origin, null, `expected ${String(value)} to be rejected`)
    assert.equal(readingReturnHref(origin), DEFAULT_READING_RETURN_HREF)
    assert.equal(readingReturnLabel(origin), '← 返回文章列表')
  }
  assert.equal(readingReturnLabel({ route: '/' }), '← 返回首页')
  assert.equal(readingReturnLabel({ route: '/search' }), '← 返回搜索结果')
})

test('reconstructed returns keep only allowlisted routes and parameters', () => {
  const rebuilt = [
    ['/writing?page=2&tag=x&sort=oldest&next=//evil.example', '/writing?page=2'],
    ['/writing?page=0', '/writing'],
    ['/writing?page=1e3', '/writing'],
    ['/writing?page=-2', '/writing'],
    ['/writing?page=99999999', '/writing?page=99999999'],
    ['/writing?page=2&page=9', '/writing?page=2'],
    ['/', '/'],
    ['/?q=db#result-1', '/#result-1'],
    ['/search?q=%20db%20&type=post&offset=40&page=2', '/search?q=db&type=post&offset=40'],
    ['/search?q=db&type=video', '/search?q=db'],
    ['/search?q=db&offset=0', '/search?q=db'],
    ['/search?q=db&offset=-5', '/search?q=db'],
    ['/search?q=db&offset=200001', '/search?q=db'],
    ['/search?q=db#result-hit-9', '/search?q=db#result-hit-9'],
    ['/writing#<script>', '/writing'],
    ['/writing?page=2#result-a%20b', '/writing?page=2'],
  ]
  for (const [value, expected] of rebuilt) {
    assert.equal(readingReturnHref(parseReadingOrigin(value)), expected, value)
  }
  assert.deepEqual(parseReadingOrigin('/writing?page=2&tag=x'), {
    route: '/writing',
    query: { page: 2 },
  })
  assert.deepEqual(parseReadingOrigin('/'), { route: '/' })
  assert.equal(
    serializeReadingOrigin({ route: '/writing', query: { page: 1, q: 'db' } }),
    '/writing',
  )
  assert.equal(
    serializeReadingOrigin({ route: '/search', query: { q: 'x'.repeat(250) } }),
    '/search?q=' + 'x'.repeat(200),
  )
})

test('only result anchors can be restored, and they match the row ids', () => {
  assert.equal(resultAnchorId('abc-123'), 'result-abc-123')
  assert.match(String(resultAnchorId('a b/../c')), /^result-[A-Za-z0-9_-]{1,120}$/)
  assert.equal(resultAnchorId('   '), undefined)
  assert.equal(resultAnchorId(undefined), undefined)
  assert.equal(resultAnchorId('x'.repeat(200)).length, 127)
  assert.equal(restoreAnchorFromHash('#result-abc_1'), 'result-abc_1')
  assert.equal(restoreAnchorFromHash('#reading-section-2'), undefined)
  assert.equal(restoreAnchorFromHash('#result-a%20b'), undefined)
  assert.equal(restoreAnchorFromHash('#result-%'), undefined)
  assert.equal(restoreAnchorFromHash('#'), undefined)
  assert.equal(restoreAnchorFromHash(''), undefined)
  assert.equal(restoreAnchorFromHash('result-abc'), undefined)
  const anchor = resultAnchorId('id with spaces')
  assert.equal(restoreAnchorFromHash(`#${anchor}`), anchor)
})

test('paths that already carry state are never rewritten', () => {
  assert.equal(articleHrefWithOrigin('/writing/slug?x=1', { route: '/' }), '/writing/slug?x=1')
  assert.equal(articleHrefWithOrigin('/writing/slug#top', { route: '/' }), '/writing/slug#top')
})

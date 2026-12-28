import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_POST_RETURN_HREF,
  DEFAULT_POST_RETURN_LABEL,
  DEFAULT_READING_RETURN_HREF,
  READING_ORIGIN_PARAM,
  contentHrefWithOrigin,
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
    const href = contentHrefWithOrigin('/writing/slug', origin)
    const params = new URLSearchParams(href.split('?')[1])
    assert.equal([...params.keys()].join(), READING_ORIGIN_PARAM)
    assert.deepEqual(readingOriginFromParams({ from: params.get(READING_ORIGIN_PARAM) }), origin)
    assert.equal(readingReturnHref(origin), serializeReadingOrigin(origin))
  }
  assert.equal(
    contentHrefWithOrigin('/writing/slug', { route: '/writing', query: { page: 1 } }),
    '/writing/slug?from=%2Fwriting',
  )
  assert.equal(readingReturnHref({ route: '/', anchor: 'result-a' }), '/#result-a')
})

test('post and archive origins round-trip on both detail paths', () => {
  const post = { route: '/posts', query: { page: 2, tag: '数据库' }, anchor: 'result-post-1' }
  const archive = {
    route: '/archive',
    query: {
      month: '2026-03',
      articlesSort: 'oldest',
      postsSort: 'title',
      articlesPage: 3,
      postsPage: 2,
      articlesCategory: '随笔',
      articlesTag: '索引',
    },
    anchor: 'result-archive-1',
  }
  for (const [path, origin] of [
    ['/posts/slug', post],
    ['/writing/slug', archive],
    ['/posts/slug', archive],
  ]) {
    const href = contentHrefWithOrigin(path, origin)
    const params = new URLSearchParams(href.split('?')[1])
    assert.equal([...params.keys()].join(), READING_ORIGIN_PARAM)
    assert.deepEqual(readingOriginFromParams({ from: params.get(READING_ORIGIN_PARAM) }), origin)
    assert.equal(readingReturnHref(origin), serializeReadingOrigin(origin))
  }
  // Defaults are dropped, so a default archive returns to the bare route.
  assert.equal(
    serializeReadingOrigin({
      route: '/archive',
      query: { articlesSort: 'latest', postsSort: 'latest', articlesPage: 1, postsPage: 1 },
    }),
    '/archive',
  )
  assert.deepEqual(parseReadingOrigin('/archive'), { route: '/archive' })
})

test('direct access and non-internal origins return to the deterministic list', () => {
  const rejected = [
    undefined,
    null,
    '',
    '   ',
    'https://evil.example/writing',
    '//evil.example/writing',
    '//evil.example/archive',
    '/\\evil.example',
    'http:/writing',
    '/writing/../posts',
    '/writing/%2e%2e/posts',
    '/posts/./writing',
    '/posts/',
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
  assert.equal(readingReturnLabel({ route: '/archive' }), '← 返回归档')
  assert.equal(readingReturnLabel({ route: '/posts' }), DEFAULT_POST_RETURN_LABEL)
  // A post opened directly returns to its own timeline, never to the articles.
  assert.equal(readingReturnHref(null, DEFAULT_POST_RETURN_HREF), '/posts')
  assert.equal(readingReturnLabel(null, DEFAULT_POST_RETURN_LABEL), DEFAULT_POST_RETURN_LABEL)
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
    // The post timeline keeps its page and tag, and nothing else.
    ['/posts?page=2&tag=%20db%20&sort=oldest&next=//evil.example', '/posts?page=2&tag=db'],
    ['/posts?page=1&tag=db', '/posts?tag=db'],
    ['/posts?page=0&tag=db', '/posts?tag=db'],
    ['/posts?tag=' + 'x'.repeat(101), '/posts'],
    ['/posts#result-post-2', '/posts#result-post-2'],
    // The archive keeps both threads' sort, page and filters, and nothing else.
    [
      '/archive?articlesSort=oldest&postsSort=title&articlesPage=3&postsPage=2',
      '/archive?articlesSort=oldest&postsSort=title&articlesPage=3&postsPage=2',
    ],
    [
      '/archive?articlesCategory=%20%E9%9A%8F%E7%AC%94%20&articlesTag=%E7%B4%A2%E5%BC%95',
      '/archive?articlesCategory=%E9%9A%8F%E7%AC%94&articlesTag=%E7%B4%A2%E5%BC%95',
    ],
    [
      '/archive?articlesSort=oldest&articlesPage=2&postsPage=0',
      '/archive?articlesSort=oldest&articlesPage=2',
    ],
    ['/archive?articlesSort=random&postsSort=1', '/archive'],
    ['/archive?articlesPage=1000001&postsPage=1000000', '/archive?postsPage=1000000'],
    ['/archive?articlesCategory=&articlesTag=%20%20', '/archive'],
    ['/archive?articlesTag=' + 'x'.repeat(101), '/archive'],
    ['/archive?month=2026-12&articlesCategory=%E9%9A%8F%E7%AC%94', '/archive?month=2026-12&articlesCategory=%E9%9A%8F%E7%AC%94'],
    ['/archive?month=2026-13', '/archive'],
    ['/archive?month=2026-00', '/archive'],
    ['/archive?month=invalid', '/archive'],
    ['/archive?next=//evil.example&q=db#result-archive-1', '/archive#result-archive-1'],
  ]
  for (const [value, expected] of rebuilt) {
    assert.equal(readingReturnHref(parseReadingOrigin(value)), expected, value)
  }
  assert.deepEqual(parseReadingOrigin('/writing?page=2&tag=x'), {
    route: '/writing',
    query: { page: 2 },
  })
  assert.deepEqual(parseReadingOrigin('/'), { route: '/' })
  assert.deepEqual(parseReadingOrigin('/posts?page=2&tag=x'), {
    route: '/posts',
    query: { page: 2, tag: 'x' },
  })
  assert.deepEqual(parseReadingOrigin('/archive?articlesSort=oldest&articlesPage=2'), {
    route: '/archive',
    query: { articlesSort: 'oldest', articlesPage: 2 },
  })
  assert.equal(
    serializeReadingOrigin({ route: '/writing', query: { page: 1, q: 'db' } }),
    '/writing',
  )
  assert.equal(
    serializeReadingOrigin({ route: '/search', query: { q: 'x'.repeat(250) } }),
    '/search?q=' + 'x'.repeat(200),
  )
  // An oversized filter never reaches the return link.
  assert.equal(
    serializeReadingOrigin({ route: '/posts', query: { tag: 'x'.repeat(101) } }),
    '/posts',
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

test('paths that already carry state, and non-detail paths, are never rewritten', () => {
  const origin = { route: '/' }
  assert.equal(contentHrefWithOrigin('/writing/slug?x=1', origin), '/writing/slug?x=1')
  assert.equal(contentHrefWithOrigin('/writing/slug#top', origin), '/writing/slug#top')
  assert.equal(contentHrefWithOrigin('/posts/slug?x=1', origin), '/posts/slug?x=1')
  assert.equal(contentHrefWithOrigin('/posts/slug#top', origin), '/posts/slug#top')
  // Lists, traversals and anything off-site keep their own href.
  assert.equal(contentHrefWithOrigin('/writing', origin), '/writing')
  assert.equal(contentHrefWithOrigin('/posts', origin), '/posts')
  assert.equal(contentHrefWithOrigin('/writing/..', origin), '/writing/..')
  assert.equal(contentHrefWithOrigin('/posts/../writing/slug', origin), '/posts/../writing/slug')
  assert.equal(
    contentHrefWithOrigin('https://evil.example/posts/slug', origin),
    'https://evil.example/posts/slug',
  )
  assert.equal(
    contentHrefWithOrigin('//evil.example/posts/slug', origin),
    '//evil.example/posts/slug',
  )
  // Only the two detail prefixes are annotated.
  assert.equal(contentHrefWithOrigin('/posts/slug', origin), '/posts/slug?from=%2F')
  assert.equal(contentHrefWithOrigin('/writing/slug', origin), '/writing/slug?from=%2F')
})

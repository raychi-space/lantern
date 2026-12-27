import test from 'node:test'
import assert from 'node:assert/strict'
import { splitInlinePostTags } from '../src/features/contents/post-tags.ts'
import { formatShanghaiDateTime, formatShanghaiMonthLabel } from '../src/shared/lib/date.ts'

test('splitInlinePostTags extracts trailing and inline hashtags while preserving punctuation', () => {
  const parts = splitInlinePostTags('晚上微调了纸感，#设计，还有 #ray-chi. 结束')
  assert.deepEqual(parts, [
    { type: 'text', value: '晚上微调了纸感，' },
    { type: 'tag', tag: '设计' },
    { type: 'text', value: '，还有 ' },
    { type: 'tag', tag: 'ray-chi' },
    { type: 'text', value: '. 结束' },
  ])
})

test('splitInlinePostTags ignores URL anchors without leading whitespace', () => {
  const parts = splitInlinePostTags('参考 https://example.com/a#section 和 #有效标签')
  assert.deepEqual(parts, [
    { type: 'text', value: '参考 https://example.com/a#section 和 ' },
    { type: 'tag', tag: '有效标签' },
  ])
})

test('Asia/Shanghai date time and month label remain stable under UTC', () => {
  // 2026-10-31T16:30:00Z == 2026-11-01 00:30 +08:00
  assert.equal(formatShanghaiDateTime('2026-10-31T16:30:00Z'), '2026/11/01 · 00:30')
  assert.equal(formatShanghaiMonthLabel('2026-09'), '2026 年 9 月')
  assert.equal(formatShanghaiMonthLabel('2026-12'), '2026 年 12 月')
  assert.equal(formatShanghaiMonthLabel('invalid'), 'invalid')
})

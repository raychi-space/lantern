import test from 'node:test'
import assert from 'node:assert/strict'
import { formatShanghaiDate, formatShanghaiZhDate } from '../src/shared/lib/date.ts'

test('LT-01: date formatter pins Asia/Shanghai regardless of host timezone', () => {
  // 2026-06-01T18:00:00Z is 2026-06-02 02:00:00 in Asia/Shanghai
  assert.equal(formatShanghaiDate('2026-06-01T18:00:00Z'), '2026-06-02')
  assert.match(formatShanghaiZhDate('2026-06-01T18:00:00Z'), /2026.*6.*2/)
  assert.equal(formatShanghaiDate('not-a-date'), '')
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {
  formatShanghaiSlashDate,
  formatShanghaiShortDate,
  formatShanghaiLongDate,
} from '../src/shared/lib/date.ts'

test('LT-01: shared date formatters pin Asia/Shanghai regardless of host timezone', () => {
  // 2026-06-01T18:00:00Z is 2026-06-02 02:00:00 in Asia/Shanghai
  assert.equal(formatShanghaiSlashDate('2026-06-01T18:00:00Z'), '2026/06/02')
  assert.match(formatShanghaiShortDate('2026-06-01T18:00:00Z'), /2026.*6.*2/)
  assert.match(formatShanghaiLongDate('2026-06-01T18:00:00Z'), /2026.*6.*2/)
  assert.equal(formatShanghaiSlashDate('not-a-date'), '')
})

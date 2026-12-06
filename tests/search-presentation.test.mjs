import test from 'node:test'
import assert from 'node:assert/strict'
import { invalidSearchMessage, snippetParts } from '../src/features/search/presentation.ts'

test('highlights separate query terms and keeps the original script, case and spacing', () => {
  const text = 'Alpha 的书页间，远处有风景；ＢＥＴＡ vs alphabet。'
  const parts = snippetParts(text, 'alpha beta 书页 风景')
  assert.equal(parts.map((part) => part.text).join(''), text)
  assert.deepEqual(parts.filter((part) => part.match).map((part) => part.text),
    ['Alpha', '书页', '风景', 'ＢＥＴＡ'])
})

test('highlights overlapping phrases and matches full words adjacent to CJK', () => {
  const parts = snippetParts('新书页间AI工具，email 模型。', '书页 页间 ai')
  assert.deepEqual(parts.filter((part) => part.match).map((part) => part.text), ['书页间AI'])
  assert.deepEqual(snippetParts('AI 模型', '   '), [{ text: 'AI 模型', match: false }])
})

test('an invalid query gives a correction even when its length and CJK runs are valid', () => {
  for (const q of ['a', 'AI书', 'AIあ', 'a'.repeat(201)])
    assert.match(invalidSearchMessage(q), /2～200/)
  for (const q of ['语'.repeat(42), 'ab '.repeat(41).trim()])
    assert.match(invalidSearchMessage(q), /缩短或简化/)
})

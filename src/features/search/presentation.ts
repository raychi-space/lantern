const cjk = '[\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}]'
const words = new RegExp(cjk + '+|(?:(?!' + cjk + ')[\\p{L}\\p{N}])+', 'gu')
const cjkWord = new RegExp('^' + cjk, 'u')
const isolatedCjk = new RegExp('(?<!' + cjk + ')' + cjk + '(?!' + cjk + ')', 'u')
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export function invalidSearchMessage(query: string) {
  if ([...query].length < 2 || query.length > 200 || isolatedCjk.test(query)) {
    return '请输入 2～200 个字符。汉字或假名需连续输入至少两个。'
  }
  return '请缩短或简化关键词后重试。'
}

const fold = (value: string) => value.normalize('NFKC').toLowerCase()

/** Compare normalized search terms while preserving the text returned by the API. */
export function snippetParts(text: string, query: string) {
  const terms = new Set(fold(query).match(words) ?? [])
  const phrases = [...terms].filter((term) => cjkWord.test(term))
  const characters = Array.from(graphemes.segment(text), ({ segment }) => ({
    text: segment,
    folded: fold(segment),
  }))
  const folded = characters.map((character) => character.folded).join('')
  const marked = new Uint8Array(folded.length)
  for (const match of folded.matchAll(words)) {
    const word = match[0]
    if (terms.has(word)) {
      marked.fill(1, match.index, match.index + word.length)
    } else if (cjkWord.test(word)) {
      for (const phrase of phrases) {
        for (let at = word.indexOf(phrase); at >= 0; at = word.indexOf(phrase, at + 1)) {
          marked.fill(1, match.index + at, match.index + at + phrase.length)
        }
      }
    }
  }

  let offset = 0
  const parts: { text: string; match: boolean }[] = []
  for (const character of characters) {
    const end = offset + character.folded.length
    const match = marked.subarray(offset, end).includes(1)
    const previous = parts.at(-1)
    if (previous?.match === match) previous.text += character.text
    else parts.push({ text: character.text, match })
    offset = end
  }
  return parts
}

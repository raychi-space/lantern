export type PostTextSegment = { type: 'text'; value: string } | { type: 'tag'; tag: string }

const HASHTAG_RE =
  /(^|[\s，。！？；：（）【】《》“”‘’、])#([^\s#,!?;:()[\]{}<>"'，。！？；：（）【】《》“”‘’、]+)/g

function trimTrailingDot(token: string): { tag: string; trailing: string } {
  let end = token.length
  while (end > 0 && token[end - 1] === '.') end--
  return { tag: token.slice(0, end), trailing: token.slice(end) }
}

function pushText(segments: PostTextSegment[], value: string) {
  if (!value) return
  const prev = segments[segments.length - 1]
  if (prev && prev.type === 'text') {
    prev.value += value
  } else {
    segments.push({ type: 'text', value })
  }
}

/**
 * Splits a plain text node (outside code blocks/inline code/headings/links)
 * into plain text segments and clickable inline #tag tokens.
 */
export function splitInlinePostTags(text: string): PostTextSegment[] {
  if (!text || !text.includes('#')) return text ? [{ type: 'text', value: text }] : []
  const segments: PostTextSegment[] = []
  let lastIndex = 0
  HASHTAG_RE.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = HASHTAG_RE.exec(text)) !== null) {
    const leading = match[1]
    const rawToken = match[2]
    const { tag, trailing } = trimTrailingDot(rawToken)
    if (!tag) continue
    const hashStart = match.index + leading.length
    pushText(segments, text.slice(lastIndex, hashStart))
    segments.push({ type: 'tag', tag })
    pushText(segments, trailing)
    lastIndex = match.index + match[0].length
  }
  pushText(segments, text.slice(lastIndex))
  return segments
}

/**
 * 文字处理：按句末标点切句。
 * 标点跟随上一句，句中的顿号与逗号不作为断点。
 * 用于「一句一行」的排版与逐句进场动效。
 */
export function splitSentences(text: string): string[] {
  const lines: string[] = []
  let buf = ''
  for (const ch of text) {
    buf += ch
    if ('。！？；'.includes(ch)) {
      const t = buf.trim()
      if (t) lines.push(t)
      buf = ''
    }
  }
  const tail = buf.trim()
  if (tail) lines.push(tail)
  return lines.length ? lines : [text]
}

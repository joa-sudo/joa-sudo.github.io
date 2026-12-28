import type { CSSProperties } from 'react'

interface Props {
  /** 要逐字呈现的文本 */
  text: string
  /** 附加在每个字上的类名 */
  className?: string
  /** 起始序号：多段文字连续错开时用 */
  offset?: number
}

/**
 * 逐字进场：每个字从下方微升并淡入，按阅读顺序错开落位。
 * 参考 showreel.design「Letter-by-letter title builds」的手法，
 * 到位后保持静止，留出阅读时间。
 */
export function KineticChars({ text, className, offset = 0 }: Props): JSX.Element {
  return (
    <>
      {Array.from(text).map((ch, i) => (
        <span
          key={i}
          className={`kinetic__ch${className ? ' ' + className : ''}`}
          style={{ '--i': offset + i } as CSSProperties}
        >
          {ch}
        </span>
      ))}
    </>
  )
}

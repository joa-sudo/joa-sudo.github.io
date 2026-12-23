import { SourceHotspot } from './SourceHotspot'

interface Props {
  children: React.ReactNode
  label?: string
}

/** 章节末尾的资料来源块：收在来源热点里，点击才展开 */
export function SourceNote({ children, label = '本节资料来源' }: Props) {
  return (
    <SourceHotspot label={label} className="source-note">
      <div className="source-note__body">{children}</div>
    </SourceHotspot>
  )
}

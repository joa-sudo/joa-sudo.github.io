import { useState } from 'react'

interface Props {
  children: React.ReactNode
  /** 热点按钮上的文字 */
  label?: string
  /** 受控模式：传入 open 与 onToggle 时由外部控制展开状态 */
  open?: boolean
  onToggle?: () => void
  className?: string
}

/**
 * 来源热点。
 *
 * 页面上的图注、署名、许可与资料出处统一收进一个可点击的小热点，
 * 点击后才展开；默认不显示来源文字，让画面先回到内容本身。
 */
export function SourceHotspot({ children, label = '来源', open, onToggle, className = '' }: Props) {
  const [internalOpen, setInternalOpen] = useState(false)
  const isOpen = open ?? internalOpen
  const toggle = () => {
    if (onToggle) onToggle()
    else setInternalOpen((o) => !o)
  }

  return (
    <div className={`source-hotspot${isOpen ? ' is-open' : ''}${className ? ' ' + className : ''}`}>
      <button
        type="button"
        className="source-hotspot__btn"
        onClick={toggle}
        aria-expanded={isOpen}
      >
        <span className="source-hotspot__dot" aria-hidden="true" />
        <span className="source-hotspot__label">{label}</span>
      </button>
      <div className="source-hotspot__panel">
        <div className="source-hotspot__panel-inner">{children}</div>
      </div>
    </div>
  )
}

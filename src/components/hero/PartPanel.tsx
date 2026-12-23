import type { Part } from '../../content/types'

interface Props {
  part: Part | null
  onClose: () => void
}

/**
 * 部件名称标签。
 *
 * 点击机身热点后，这里只出现该部件的名称与别名，
 * 不再展开结构作用、工作原理、操作与分析等细节。
 */
export function PartPanel({ part, onClose }: Props) {
  if (!part) return null

  return (
    <aside className="part-panel" aria-live="polite">
      <div className="part-panel__text">
        <h3 className="part-panel__name">{part.name}</h3>
        {part.alias && <p className="part-panel__alias">{part.alias}</p>}
      </div>
      <button
        type="button"
        className="part-panel__close"
        onClick={onClose}
        aria-label="关闭部件名称"
      >
        ×
      </button>
    </aside>
  )
}

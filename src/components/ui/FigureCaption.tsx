import type { FigureRef } from '../../content/types'

interface Props {
  figure: FigureRef
  /** 显示图号，如 "图2-3" */
  tag?: string
}

/** 图注：自绘图示与外部照片使用不同的措辞，避免混淆 */
export function FigureCaption({ figure, tag }: Props) {
  return (
    <figcaption className="figure__caption">
      {tag && <span className="figure__tag">{tag}</span>}
      <span className="figure__text">{figure.caption}</span>
      {figure.credit && (
            <span className="figure__credit">{figure.credit}</span>
          )}
    </figcaption>
  )
}

import { useState, type MouseEvent } from 'react'
import type { FigureRef } from '../../content/types'
import { SourceHotspot } from './SourceHotspot'

interface Props {
  figure: FigureRef
  /** 图号，如“图2-3” */
  tag?: string
  /** 图片是否已显影 */
  revealed: boolean
  /** 点击未显影的图框时触发 */
  onReveal?: () => void
  /** 未显影时的提示 */
  hint?: string
  /** 悬停时浮现的大字（参考 pendant-lamp 的 ghost 字样） */
  ghost?: string
  /** 只保留署名，不显示图号与图注正文 */
  bare?: boolean
  /** 只显示署名行：去掉来源热点、图号与图注正文 */
  creditOnly?: boolean
  className?: string
}

/** 图片加载失败时的占位说明 */
function FigureImage({ figure }: { figure: FigureRef }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <p className="figure__fallback">
        图片未能加载（{figure.src}）。该图对应的结构说明与出处见图注与来源热点。
      </p>
    )
  }
  return (
    <img
      className="figure__img"
      src={figure.src}
      loading="lazy"
      alt={figure.caption}
      onError={() => setFailed(true)}
    />
  )
}

/**
 * 可显影的图：默认只显示一个“点击显示照片”的暗框，
 * 由外部（章节标题文字）触发显影，图注与署名收在右下角的来源热点里。
 */
export function FigureReveal({
  figure,
  tag,
  revealed,
  onReveal,
  hint = '点击显示照片',
  ghost,
  bare = false,
  creditOnly = false,
  className = '',
}: Props) {
  const [sourceOpen, setSourceOpen] = useState(false)
  /** 图片显隐：单击切换，双击直接隐藏 */
  const [hidden, setHidden] = useState(false)

  /** 点击图框：单击切换显隐，双击（detail>=2）直接隐藏 */
  const onFrameClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!revealed) return
    if ((e.target as HTMLElement).closest('button, a')) return
    if (e.detail >= 2) {
      setHidden(true)
      return
    }
    setHidden((h) => !h)
  }

  return (
    <figure
      className={`figure figure--reveal${revealed ? ' is-revealed' : ''}${` ${className}`.trim()}`}
    >
      <div className="figure__frame" onClick={onFrameClick}>
        {ghost && <span className="figure__ghost" aria-hidden="true">{ghost}</span>}
        <div className="figure__blades" aria-hidden="true">
          <span />
          <span />
        </div>
        {revealed ? (
          hidden ? (
            <p className="figure__hidden">图片已隐藏 · 单击显示</p>
          ) : (
            <div className="figure__shot">
              <FigureImage figure={figure} />
            </div>
          )
        ) : (
          <button type="button" className="figure__lock" onClick={onReveal}>
            <span className="figure__lock-icon" aria-hidden="true" />
            <span className="figure__lock-text">{hint}</span>
          </button>
        )}
      </div>

      {creditOnly ? (
        figure.credit ? (
          <p className="figure__credit figure__credit--line">{figure.credit}</p>
        ) : null
      ) : (
      <SourceHotspot
        className="figure__source"
        open={sourceOpen}
        onToggle={() => setSourceOpen((o) => !o)}
      >
        <figcaption className="figure__caption">
          {!bare && tag && <span className="figure__tag">{tag}</span>}
          {!bare && <span className="figure__text">{figure.caption}</span>}
          {figure.credit && (
            <span className="figure__credit">{figure.credit}</span>
          )}
        </figcaption>
      </SourceHotspot>
      )}
    </figure>
  )
}

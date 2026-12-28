import { useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { splitSentences } from '../../lib/text'

/**
 * 编号索引板：一条可点选的编号目录，选中项在原位下方展开内容。
 *
 * 手法参考 showreel.design 的两类片段：
 * · Departures-board——信息按行排成表，行是唯一的内容单位
 * · Highlighted word stack——金色高亮沿着列表逐行跳动
 * 因此这里不用图形化仪表，而用「编号 + 名称 + 细线」的索引行，
 * 金色标记随选中项上下移动，展开内容按句一行行上滑。
 */

export interface BoardRow {
  /** 字段名，例如「对应功能」 */
  label: string
  /** 字段正文 */
  text: string
}

export interface BoardItem {
  id: string
  /** 索引行上的名称 */
  name: string
  /** 索引行右侧的 mono 小字 */
  meta?: string
  /** 展开区标题，没有则不显示 */
  title?: string
  rows: BoardRow[]
}

interface BoardProps {
  items: BoardItem[]
  /** 板顶小标签 */
  kicker: string
  className?: string
}

/** 两位补零的序号 */
function pad(n: number): string {
  return String(n).padStart(2, '0')
}

export function IndexBoard({ items, kicker, className }: BoardProps): JSX.Element {
  const [active, setActive] = useState<number | null>(0)
  const markerRef = useRef<HTMLSpanElement>(null)
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([])
  /** 标记当前所处的纵向位置，用于逐帧跟随 */
  const markerPos = useRef<number | null>(null)

  /**
   * 选中项变化时标记要跳到新的一行。
   * 展开与收起会改变行高，所以这里用 rAF 连续跟随实际排版位置，
   * 让金色标记像沿着列表滑下去，而不是瞬移。
   */
  useLayoutEffect(() => {
    let raf = 0
    const started = performance.now()
    const tick = () => {
      const el = active === null ? null : triggerRefs.current[active]
      const marker = markerRef.current
      if (el && marker) {
        const target = el.offsetTop
        const cur = markerPos.current === null ? target : markerPos.current
        const next = cur + (target - cur) * 0.3
        markerPos.current = Math.abs(target - next) < 0.4 ? target : next
        marker.style.transform = `translate3d(0, ${markerPos.current}px, 0)`
        marker.style.height = `${el.offsetHeight}px`
        marker.style.opacity = '1'
      } else if (marker) {
        marker.style.opacity = '0'
      }
      if (performance.now() - started < 900) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, items.length])

  /** 视口宽度变化会改变行高，重新对位一次 */
  useLayoutEffect(() => {
    const onResize = () => {
      markerPos.current = null
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const toggle = (i: number) => {
    setActive((cur) => (cur === i ? null : i))
  }

  return (
    <div className={className ? `ix ${className}` : 'ix'}>
      <div className="ix__bar">
        <span className="ix__kicker">{kicker}</span>
        <span className="ix__count">{pad(items.length)} 项</span>
      </div>

      <div className="ix__board">
        <div className="ix__list">
          <span className="ix__marker" ref={markerRef} aria-hidden="true" />

          <ul className="ix__items">
            {items.map((item, i) => {
              const open = active === i
              let lineIndex = 0
              return (
                <li className={`ix__item${open ? ' is-open' : ''}`} key={item.id}>
                  <button
                    type="button"
                    className="ix__trigger"
                    ref={(el) => {
                      triggerRefs.current[i] = el
                    }}
                    onClick={() => toggle(i)}
                    aria-expanded={open}
                  >
                    <span className="ix__no">{pad(i + 1)}</span>
                    <span className="ix__name">{item.name}</span>
                    {item.meta ? <span className="ix__meta">{item.meta}</span> : null}
                  </button>

                  <div className="ix__panel">
                    <div className="ix__panel-inner">
                      <div className="ix__card" key={open ? item.id : 'closed'}>
                        {item.title ? <h4 className="ix__title">{item.title}</h4> : null}
                        {item.rows.map((row) => (
                          <div className="ix__row" key={row.label}>
                            <span className="ix__label">{row.label}</span>
                            <p className="ix__text">
                              {splitSentences(row.text).map((line) => {
                                const idx = lineIndex++
                                return (
                                  <span className="ix__line" key={idx}>
                                    <span
                                      className="ix__line-in"
                                      style={{ '--i': idx } as CSSProperties}
                                    >
                                      {line}
                                    </span>
                                  </span>
                                )
                              })}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}

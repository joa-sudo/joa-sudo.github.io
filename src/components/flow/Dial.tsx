import { Fragment, useState } from 'react'
import type { CSSProperties } from 'react'

/**
 * 通用环形交互图：若干节点绕中心均分，节点可点击、可键盘聚焦。
 * 点击后右侧面板展开该节点对应的若干段文字，正文按阅读顺序逐字点亮。
 *
 * 体验章节的「控制方式」「机械反馈」「使用特点」共用这一套交互与排版语汇。
 * 闪光与展开为界面动效，非实机仿真。
 */

export interface DialRow {
  /** 段落的小标题，例如「对应功能」 */
  label: string
  /** 段落正文 */
  text: string
}

export interface DialNode {
  id: string
  /** 环形节点上的标签 */
  name: string
  /** 详情面板标题，默认与 name 相同 */
  title?: string
  /** 详情面板中的若干段 */
  rows: DialRow[]
}

interface DialProps {
  nodes: DialNode[]
  /** 空态左上角的标签，可省略 */
  emptyLabel?: string
  /** 空态下方的灰色副行 */
  emptyHint: string
  /** 中心大字 */
  hubKey: string
  /** 中心小字 */
  hubSub: string
  /** 节点标签每行最多字数 */
  labelChars?: number
  /** 节点圆半径（标签较长时可放大） */
  nodeR?: number
  /** 附加在根节点上的类名 */
  className?: string
}

const VB = 400
const CX = VB / 2
const CY = VB / 2
const ORBIT = 140
const HUB_R = 54

/** 节点坐标：从正上方开始，顺时针均分 */
function nodePos(i: number, total: number) {
  const angle = ((-90 + (360 / total) * i) * Math.PI) / 180
  return {
    x: CX + ORBIT * Math.cos(angle),
    y: CY + ORBIT * Math.sin(angle),
  }
}

/**
 * 节点标签换行：先按词切分，单个词过长时再按字数硬切，
 * 避免「ASA 感光度盘」这类标签挤出圆圈。
 */
function labelLines(name: string, max: number): string[] {
  const words = name.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  for (const w of words) {
    if (w.length <= max) {
      const last = lines[lines.length - 1]
      if (last !== undefined && (last + ' ' + w).length <= max) {
        lines[lines.length - 1] = last + ' ' + w
      } else {
        lines.push(w)
      }
    } else {
      for (let i = 0; i < w.length; i += max) lines.push(w.slice(i, i + max))
    }
  }
  return lines.length ? lines : [name]
}

/**
 * 正文按句拆行：一句话占一行，行内不再折断。
 * 句末标点跟随上一句，句中的顿号与逗号不作为断点。
 */
function splitLines(text: string): string[] {
  const lines: string[] = []
  let buf = ''
  for (const ch of text) {
    buf += ch
    if ('。！？；'.includes(ch)) {
      lines.push(buf.trim())
      buf = ''
    }
  }
  const tail = buf.trim()
  if (tail) lines.push(tail)
  return lines.length ? lines : [text]
}

/**
 * 正文按阅读顺序逐字点亮：
 * 每个字先以暗色出现，再按顺序转为正文色。
 */
function RevealText({ text }: { text: string }): JSX.Element {
  let index = 0
  return (
    <p className="dial__detail-body">
      {splitLines(text).map((line, li) => (
        <span className="dial__detail-line" key={li}>
          {Array.from(line).map((ch) => (
            <span
              key={index}
              className="dial__glyph"
              style={{ '--i': index++ } as CSSProperties}
            >
              {ch}
            </span>
          ))}
        </span>
      ))}
    </p>
  )
}

export function Dial({
  nodes,
  emptyLabel,
  emptyHint,
  hubKey,
  hubSub,
  labelChars = 4,
  nodeR = 34,
  className,
}: DialProps): JSX.Element {
  const [active, setActive] = useState<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  /** 每次点击自增，用于重放闪光动画 */
  const [flash, setFlash] = useState(0)

  const pick = (i: number) => {
    setActive(i)
    setFlash((n) => n + 1)
  }

  const current = active === null ? null : nodes[active]

  return (
    <div className={className ? `dial ${className}` : 'dial'}>
      <div className="dial__dial">
        <svg className="dial__svg" viewBox={`0 0 ${VB} ${VB}`} aria-hidden="true">
          {/* 外圈与轨道 */}
          <circle className="dial__orbit" cx={CX} cy={CY} r={ORBIT} />
          <circle className="dial__orbit dial__orbit--outer" cx={CX} cy={CY} r={ORBIT + nodeR + 10} />

          {/* 中心 */}
          <circle className="dial__hub" cx={CX} cy={CY} r={HUB_R} />
          <text className="dial__hub-k" x={CX} y={CY - 4}>
            {hubKey}
          </text>
          <text className="dial__hub-v" x={CX} y={CY + 18}>
            {hubSub}
          </text>

          {nodes.map((n, i) => {
            const p = nodePos(i, nodes.length)
            const a = ((-90 + (360 / nodes.length) * i) * Math.PI) / 180
            const on = active === i || hover === i
            const spokeOn = active === i
            const lines = labelLines(n.name, labelChars)
            const lineH = 15
            const startY = p.y + 4 - ((lines.length - 1) * lineH) / 2
            return (
              <g key={n.id}>
                <line
                  className={`dial__spoke${spokeOn ? ' dial__spoke--on' : ''}`}
                  x1={CX + Math.cos(a) * (HUB_R + 4)}
                  y1={CY + Math.sin(a) * (HUB_R + 4)}
                  x2={CX + Math.cos(a) * (ORBIT - nodeR - 4)}
                  y2={CY + Math.sin(a) * (ORBIT - nodeR - 4)}
                />
                {active === i && (
                  <circle
                    key={flash}
                    className="dial__flash"
                    cx={p.x}
                    cy={p.y}
                    r={nodeR}
                  />
                )}
                <circle
                  className={`dial__node${on ? ' dial__node--on' : ''}`}
                  cx={p.x}
                  cy={p.y}
                  r={nodeR}
                />
                <text
                  className={`dial__node-t${active === i ? ' dial__node-t--on' : ''}`}
                  x={p.x}
                  y={startY}
                >
                  {lines.map((ln, li) => (
                    <tspan key={li} x={p.x} dy={li === 0 ? 0 : lineH}>
                      {ln}
                    </tspan>
                  ))}
                </text>
              </g>
            )
          })}
        </svg>

        {/* 可点击热区（覆盖在 SVG 之上，保留键盘可达性） */}
        {nodes.map((n, i) => {
          const p = nodePos(i, nodes.length)
          return (
            <button
              key={n.id}
              type="button"
              className="dial__hit"
              style={{ left: `${(p.x / VB) * 100}%`, top: `${(p.y / VB) * 100}%` }}
              onClick={() => pick(i)}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              aria-label={`${n.name}：查看详情`}
              aria-pressed={active === i}
            />
          )
        })}
      </div>

      <div className="dial__panel" aria-live="polite">
        {current ? (
          <div key={current.id} className="dial__detail">
            <div className="dial__detail-head">
              <span className="dial__detail-index">
                {active === null ? 1 : active + 1} / {nodes.length}
              </span>
              <h4 className="dial__detail-title">{current.title ?? current.name}</h4>
            </div>
            {current.rows.map((r) => (
              <div className="dial__detail-row" key={r.label}>
                <span className="dial__detail-label">{r.label}</span>
                <RevealText text={r.text} />
              </div>
            ))}
          </div>
        ) : (
          <div className="dial__empty">
            {emptyLabel ? <span className="dial__empty-label">{emptyLabel}</span> : null}
            <h4 className="dial__empty-title">
              {nodes.map((n, i) => (
                <Fragment key={n.id}>
                  <span
                    className={
                      i === 0 ? 'dial__empty-name dial__empty-accent' : 'dial__empty-name'
                    }
                  >
                    {n.name}
                  </span>
                  {i < nodes.length - 1 ? <span className="dial__empty-sep"> · </span> : null}
                </Fragment>
              ))}
            </h4>
            <p className="dial__empty-text">{emptyHint}</p>
          </div>
        )}
      </div>
    </div>
  )
}

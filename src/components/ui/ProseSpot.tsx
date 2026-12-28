import { useState } from 'react'
import type { CSSProperties } from 'react'
import { splitSentences } from '../../lib/text'
import { Reveal } from './Reveal'

/** 研究正文：收在一个持续漂移的胶卷罐热点里，点热点才显影 */
const PROSE = [
  '我想研究的并不是机械如何困住人，而是机械结构如何为人的行为提供一种新的方式。',
  '以 Pentax MX 为例，它要求使用者手动过片、对焦和调整曝光参数，这确实让拍摄需要经历更多步骤。但与此同时，这些机械操作也让使用者能够更主动地参与拍摄过程，理解胶片输送、焦点调整和曝光控制之间的关系。',
  '所以，机械既可能对人的行为形成限制，也可能提供新的操作可能性。人并不是被动服从机械，而是在理解、适应和使用机械的过程中，与它形成互动关系。',
]

/**
 * 底纹词：取自正文本身的关键词，铺成一片淡淡的词墙。
 * 手法参考 showreel.design 的 Poster wall / Repeat-fill type：
 * 重复的字先成为底纹，真正要读的那几行才是亮着的那一层。
 */
const FIELD = [
  '机械', '使用者', '拍摄', '胶片', '对焦', '曝光',
  '过程', '关系', '手动', '判断', '参与', '限制',
]

export function ProseSpot(): JSX.Element {
  const [open, setOpen] = useState(false)
  /** 面板是否在场：收起时留出退场时间 */
  const [shown, setShown] = useState(false)

  const toggle = () => {
    if (open) {
      setOpen(false)
      setShown(false)
      return
    }
    setShown(true)
    setOpen(true)
  }

  let index = 0

  return (
    <Reveal>
      <div className="prose-spot">
        <button
          type="button"
          className={`prose-spot__trigger${open ? ' is-open' : ''}`}
          onClick={toggle}
          aria-expanded={open}
          aria-label="显影或隐去研究正文"
        >
          <img src="/img/film-canister.png" alt="" />
          <span className="prose-spot__label">
            {open ? '收起正文' : '显影正文'}
          </span>
        </button>
        <div
          className={`prose prose-spot__text${shown ? ' is-shown' : ''}${open ? ' is-open' : ''}`}
          aria-hidden={!shown}
        >
          <div className="prose-field" aria-hidden="true">
            {Array.from({ length: 220 }).map((_, i) => (
              <span key={i}>{FIELD[i % FIELD.length]}</span>
            ))}
          </div>
          <div className="prose-body">
            {PROSE.map((para, pi) => (
              <div className="prose__para" key={pi}>
                {splitSentences(para).map((sentence) => {
                  const i = index++
                  return (
                    <span className="prose-line" key={i}>
                      <span
                        className="prose-line__in"
                        style={{ '--i': i } as CSSProperties}
                      >
                        {sentence}
                      </span>
                    </span>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  )
}

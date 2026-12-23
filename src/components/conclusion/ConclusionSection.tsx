import { useState } from 'react'
import { conclusions } from '../../content/conclusion'
import { SectionHead } from '../ui/SectionHead'
import { Reveal } from '../ui/Reveal'

/** 第五部分：研究总结 */
export function ConclusionSection(): JSX.Element {
  /** 已展开的结论条目：正文默认收起，点标题才显影 */
  const [expanded, setExpanded] = useState<string[]>([])
  /** 研究总结正文：收进一个持续漂移的暗盒热点，点热点才显影 */
  const [proseOpen, setProseOpen] = useState(false)
  const toggleItem = (id: string) =>
    setExpanded((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))

  return (
    <>
      <SectionHead
        english="CONCLUSION"
        nowrap
        title="研究总结：机械结构如何影响人的摄影行为"
      />

      <Reveal>
        <div className="conclusion__list">
          {conclusions.map((c) => {
            const open = expanded.includes(c.index)
            return (
              <div className={`conclusion__item${open ? ' is-open' : ''}`} key={c.index}>
                <button
                  type="button"
                  className="conclusion__item-head"
                  onClick={() => toggleItem(c.index)}
                  aria-expanded={open}
                >
                  <span className="conclusion__item-index">{c.index}</span>
                  <span className="conclusion__item-title">{c.title}</span>
                  <span className="conclusion__item-toggle" aria-hidden="true">
                    {open ? '收起' : '展开'}
                  </span>
                </button>
                <div className="conclusion__item-reveal">
                  <div className="conclusion__item-detail">{c.detail}</div>
                </div>
              </div>
            )
          })}
        </div>
      </Reveal>

      <Reveal>
        <div className="conclusion__drift">
          <button
            type="button"
            className={`conclusion__spot${proseOpen ? ' is-open' : ''}`}
            onClick={() => setProseOpen((v) => !v)}
            aria-expanded={proseOpen}
            aria-label="显影或隐去研究总结正文"
          >
            <img src="/img/film-canister.png" alt="" />
            <span className="conclusion__spot-label">
              {proseOpen ? '收起正文' : '显影正文'}
            </span>
          </button>
          <div
            className={`prose conclusion__prose${proseOpen ? ' is-open' : ''}`}
            aria-hidden={!proseOpen}
          >
          <p>
            我想研究的并不是机械如何困住人，而是机械结构如何为人的行为提供一种新的方式。
          </p>
          <p>
            以 Pentax MX 为例，它要求使用者手动过片、对焦和调整曝光参数，这确实让拍摄需要经历更多步骤。
            但与此同时，这些机械操作也让使用者能够更主动地参与拍摄过程，
            理解胶片输送、焦点调整和曝光控制之间的关系。
          </p>
          <p>
            所以，机械既可能对人的行为形成限制，也可能提供新的操作可能性。
            人并不是被动服从机械，而是在理解、适应和使用机械的过程中，与它形成互动关系。
          </p>
          </div>
        </div>
      </Reveal>
    </>
  )
}

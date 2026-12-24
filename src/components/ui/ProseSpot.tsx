import { useState } from 'react'
import { Reveal } from './Reveal'

/** 研究正文：收在一个持续漂移的胶卷罐热点里，点热点才显影 */
export function ProseSpot(): JSX.Element {
  const [open, setOpen] = useState(false)

  return (
    <Reveal>
      <div className="prose-spot">
        <button
          type="button"
          className={`prose-spot__trigger${open ? ' is-open' : ''}`}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="显影或隐去研究正文"
        >
          <img src="/img/film-canister.png" alt="" />
          <span className="prose-spot__label">
            {open ? '收起正文' : '显影正文'}
          </span>
        </button>
        <div
          className={`prose prose-spot__text${open ? ' is-open' : ''}`}
          aria-hidden={!open}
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
  )
}

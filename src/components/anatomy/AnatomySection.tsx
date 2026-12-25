import { useState } from 'react'
import type { System } from '../../content/types'
import { systems } from '../../content/systems'
import { SectionHead } from '../ui/SectionHead'
import { FigureReveal } from '../ui/FigureReveal'
import { SourceNote } from '../ui/SourceNote'
import { Reveal } from '../ui/Reveal'
import {
  AdvanceDemo,
  OpticalPathDemo,
  RewindDemo,
  ShutterDemo,
  SplitFocusDemo,
} from '../demo'

/** 第二部分：Pentax MX 机械结构解剖 —— 五个系统与各自的原理示意 */
type DemoComponent = (props: { compact?: boolean; showNote?: boolean }) => JSX.Element

const DEMOS: Record<string, DemoComponent> = {
  shutter: ShutterDemo,
  advance: AdvanceDemo,
  rewind: RewindDemo,
  focus: SplitFocusDemo,
  viewfinder: OpticalPathDemo,
}

export function AnatomySection(): JSX.Element {
  const [activeId, setActiveId] = useState<System>('shutter')
  /** 已被点开过的系统：其照片才显影出来 */
  const [opened, setOpened] = useState<string[]>([])

  const system = systems.find((s) => s.id === activeId) ?? systems[0]
  const isOpen = opened.includes(system.id)

  /** 点击系统文字：切换系统并显影该系统的照片 */
  const openSystem = (id: System) => {
    setActiveId(id)
    setOpened((cur) => (cur.includes(id) ? cur : [...cur, id]))
  }

  const Demo = DEMOS[system.id]

  return (
    <>
      <SectionHead
        english="ANATOMY"
        title="相机机械结构解剖"
      />

      <div className="tabs anatomy__tabs" role="tablist" aria-label="五大机械系统">
        {systems.map((s) => {
          const active = s.id === system.id
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              id={`anatomy-tab-${s.id}`}
              aria-selected={active}
              aria-controls={`anatomy-panel-${s.id}`}
              className={`tabs__btn${active ? ' tabs__btn--active' : ''}`}
              onClick={() => openSystem(s.id)}
            >
              {s.index} {s.title}
            </button>
          )
        })}
      </div>

      <Reveal>
        <div
          className="anatomy__body"
          role="tabpanel"
          id={`anatomy-panel-${system.id}`}
          aria-labelledby={`anatomy-tab-${system.id}`}
        >
          <div className="anatomy__figures">
            {isOpen ? (
              <FigureReveal
                key={system.id}
                figure={system.figure}
                bare
                revealed
                ghost={system.title}
              />
            ) : (
              <button
                type="button"
                className="anatomy__locked"
                onClick={() => openSystem(system.id)}
              >
                <span className="anatomy__locked-index">{system.index}</span>
                <span className="anatomy__locked-title">{system.title}</span>
                <span className="anatomy__locked-hint">点击文字显示实证照片</span>
              </button>
            )}
          </div>
        </div>
      </Reveal>

      <div className="anatomy__demo">
        <div className="anatomy__demo-head">
          <div className="anatomy__demo-title">
            {system.title}　原理示意
          </div>
        </div>
        <Demo showNote={false} />
      </div>

      <SourceNote>{system.source}</SourceNote>
    </>
  )
}

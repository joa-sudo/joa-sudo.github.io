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

/** 第二部分：Pentax MX 机械结构解剖 —— 五个系统 + 四个统一标签 */
type PanelTab = 'parts' | 'process' | 'human' | 'analysis'

/** 各系统对应的交互原理示意 */
type DemoComponent = (props: { compact?: boolean; showNote?: boolean }) => JSX.Element

const DEMOS: Record<string, DemoComponent> = {
  shutter: ShutterDemo,
  advance: AdvanceDemo,
  rewind: RewindDemo,
  focus: SplitFocusDemo,
  viewfinder: OpticalPathDemo,
}

const PANEL_TABS: { id: PanelTab; label: string }[] = [
  { id: 'parts', label: '结构图' },
  { id: 'process', label: '工作过程' },
  { id: 'human', label: '人的操作' },
  { id: 'analysis', label: '设计分析' },
]

/** 部件名称中的英文别名，如“前帘（Opening curtain）” */
function aliasOf(name: string): string | null {
  const m = name.match(/[（(]([^)）]+)[)）]/)
  return m ? m[1] : null
}

export function AnatomySection(): JSX.Element {
  const [activeId, setActiveId] = useState<System>('shutter')
  /** 当前展开的分析层次：默认全部收起，点标签才展开 */
  const [panelTab, setPanelTab] = useState<PanelTab | null>(null)
  /** 已被点开过的系统：其照片才显影出来 */
  const [opened, setOpened] = useState<string[]>([])

  const system = systems.find((s) => s.id === activeId) ?? systems[0]
  const isOpen = opened.includes(system.id)

  /** 点击系统文字：切换系统并显影该系统的照片 */
  const openSystem = (id: System) => {
    if (id !== activeId) setPanelTab(null)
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
              <>
                <FigureReveal
                  key={system.id}
                  figure={system.figure}
                  tag={`图2-${system.index}`}
                  revealed
                  ghost={system.title}
                />

              </>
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

          <div className="anatomy__panel">
            <div className="anatomy__panel-head">
              <button
                type="button"
                className="anatomy__panel-title anatomy__panel-title--btn"
                onClick={() => openSystem(system.id)}
                aria-expanded={isOpen}
              >
                {system.index} {system.title}
              </button>
              <div className="anatomy__panel-sub">{system.subtitle}</div>
            </div>

            {isOpen ? (
              <>
            <div
              className="tabs anatomy__subtabs"
              role="tablist"
              aria-label={`${system.title}分析层次`}
            >
              {PANEL_TABS.map((t) => {
                const active = t.id === panelTab
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    id={`anatomy-subtab-${t.id}`}
                    aria-selected={active}
                    aria-controls={`anatomy-subpanel-${t.id}`}
                    className={`tabs__btn${active ? ' tabs__btn--active' : ''}`}
                    onClick={() => setPanelTab((cur) => (cur === t.id ? null : t.id))}
                  >
                    {t.label}
                  </button>
                )
              })}
            </div>

            {panelTab ? (
            <div
              role="tabpanel"
              id={`anatomy-subpanel-${panelTab}`}
              aria-labelledby={`anatomy-subtab-${panelTab}`}
              key={system.id + panelTab}
            >
              {panelTab === 'parts' && (
                <div className="anatomy__parts">
                  {system.parts.map((p, i) => {
                    const alias = aliasOf(p.name)
                    // 名称中的括号内容（如“前帘（Opening curtain）”）只保留一次英文别名
                    const name = p.name.replace(/[（(][^)）]*[)）]\s*/, '')
                    return (
                      <div className="anatomy__part" key={p.name}>
                        <div className="anatomy__part-n">
                          {String(i + 1)}
                        </div>
                        <div>
                          <span className="anatomy__part-name">{name}</span>
                          {alias && <span className="anatomy__part-alias">{alias}</span>}
                          <div className="anatomy__part-role">{p.role}</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {panelTab === 'process' && (
                <div className="anatomy__steps">
                  {system.process.map((s) => (
                    <div className="anatomy__step" key={s.step}>
                      <div className="anatomy__step-n">{s.step}</div>
                      <div>
                        <div className="anatomy__step-title">{s.title}</div>
                        <div className="anatomy__step-detail">{s.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {panelTab === 'human' && (
                <div className="anatomy__parts">
                  {system.human.map((h, i) => (
                    <div className="anatomy__part" key={h.action}>
                      <div className="anatomy__part-n">
                        {String(i + 1)}
                      </div>
                      <div>
                        <div className="anatomy__part-name">{h.action}</div>
                        <div className="anatomy__part-role">{h.effect}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {panelTab === 'analysis' && (
                <div className="anatomy__analysis">
                  {system.analysis.map((a) => (
                    <div className="anatomy__analysis-item" key={a.point}>
                      <div className="anatomy__analysis-point">{a.point}</div>
                      <div className="anatomy__analysis-detail">{a.detail}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            ) : (
              <p className="anatomy__layer-empty">
                点击上方标签，查看详情
              </p>
            )}
              </>
            ) : (
              <button
                type="button"
                className="anatomy__panel-locked"
                onClick={() => openSystem(system.id)}
              >
                <span className="anatomy__panel-locked-hint">
                  点击“{system.index} {system.title}”显示四个分析层次
                </span>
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

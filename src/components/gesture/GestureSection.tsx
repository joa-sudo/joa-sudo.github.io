import { useState } from 'react'
import { gestures } from '../../content/gestures'
import { SectionHead } from '../ui/SectionHead'
import { FigureReveal } from '../ui/FigureReveal'
import { SourceNote } from '../ui/SourceNote'
import { Reveal } from '../ui/Reveal'
import { GestureScene } from './GestureScene'

/** 第三部分：人的操作行为 —— 握持 / 旋转 / 按压 / 拨动 */
export function GestureSection(): JSX.Element {
  const [activeId, setActiveId] = useState<string>(gestures[0].id)
  /** 已被点开过的动作：其照片才显影出来 */
  const [opened, setOpened] = useState<string[]>([])
  const gesture = gestures.find((g) => g.id === activeId) ?? gestures[0]
  const isOpen = opened.includes(gesture.id)

  /** 点击动作文字：切换动作并显影该动作的照片 */
  const openGesture = (id: string) => {
    setActiveId(id)
    setOpened((cur) => (cur.includes(id) ? cur : [...cur, id]))
  }

  return (
    <>
      <SectionHead
        english="GESTURE"
        title="人的操作行为"
      />

      <div className="tabs gesture__tabs" role="tablist" aria-label="四类操作动作">
        {gestures.map((g) => {
          const active = g.id === gesture.id
          return (
            <button
              key={g.id}
              type="button"
              role="tab"
              id={`gesture-tab-${g.id}`}
              aria-selected={active}
              aria-controls={`gesture-panel-${g.id}`}
              className={`tabs__btn${active ? ' tabs__btn--active' : ''}`}
              onClick={() => openGesture(g.id)}
            >
              {g.index} {g.name}
            </button>
          )
        })}
      </div>

      <Reveal>
        <div
          className="gesture__body"
          role="tabpanel"
          id={`gesture-panel-${gesture.id}`}
          aria-labelledby={`gesture-tab-${gesture.id}`}
          key={gesture.id}
        >
          <div className="gesture__stage">
            <GestureScene gesture={gesture} />

            <div className="gesture__photo">
              {isOpen ? (
                <FigureReveal
                  key={gesture.id}
                  figure={gesture.illustration}
                  tag={`图3-${gesture.index}`}
                  revealed
                  ghost={gesture.name}
                />
              ) : (
                <button
                  type="button"
                  className="gesture__locked"
                  onClick={() => openGesture(gesture.id)}
                >
                  点击文字显示动作照片
                </button>
              )}
            </div>
          </div>

          <div className="gesture__side">
            <div className="gesture__panel">
              <div className="gesture__panel-title">对应机械结构</div>
              <div className="gesture__list">
                {gesture.structures.map((s) => (
                  <div className="gesture__item" key={s.name}>
                    <div className="gesture__item-name">{s.name}</div>
                    <div className="gesture__item-role">{s.role}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="gesture__panel">
              <div className="gesture__panel-title">动作产生的结果</div>
              <div className="gesture__list">
                {gesture.result.map((r) => (
                  <div className="gesture__item" key={r.title}>
                    <div className="gesture__item-title">{r.title}</div>
                    <div className="gesture__item-detail">{r.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      <div className="gesture__flow">
        {gesture.flow.map((f, i) => (
          <div className="gesture__flow-item" key={f.label}>
            <div className="gesture__flow-label">{f.label}</div>
            <div className="gesture__flow-detail">{f.detail}</div>
            {i < gesture.flow.length - 1 && (
              <span className="gesture__flow-arrow" aria-hidden="true" />
            )}
          </div>
        ))}
      </div>

      <SourceNote>{gesture.source}</SourceNote>
    </>
  )
}

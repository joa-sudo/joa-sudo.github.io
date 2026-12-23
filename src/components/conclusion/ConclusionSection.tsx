import { useState } from 'react'
import { conclusions, conclusionLayers } from '../../content/conclusion'
import { SectionHead } from '../ui/SectionHead'
import { FigureReveal } from '../ui/FigureReveal'
import { Reveal } from '../ui/Reveal'

interface Props {
  /** 点击总结层级时跳回前面对应的章节 */
  onJump: (sectionId: string) => void
}

/** 第五部分：研究总结 */
export function ConclusionSection({ onJump }: Props): JSX.Element {
  /** 已被点开的层级：其实证照片才显影出来 */
  const [opened, setOpened] = useState<string[]>([])
  /** 已展开的结论条目：正文默认收起，点标题才显影 */
  const [expanded, setExpanded] = useState<string[]>([])
  /** 研究总结正文：收进一个持续漂移的暗盒热点，点热点才显影 */
  const [proseOpen, setProseOpen] = useState(false)
  const toggleItem = (id: string) =>
    setExpanded((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))
  const toggle = (id: string) =>
    setOpened((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))

  return (
    <>
      <SectionHead
        english="CONCLUSION"
        nowrap
        title="研究总结：机械结构如何影响人的摄影行为"
      />

      <div className="conclusion__layers">
        {conclusionLayers.map((layer, i) => {
          const isOpen = opened.includes(layer.id)
          return (
            <div key={layer.id} className={`conclusion__layer${isOpen ? ' is-open' : ''}`}>
              <div className="conclusion__layer-head">
                <span className="conclusion__layer-n">{i + 1}</span>
                <span className="conclusion__layer-body">
                  <button
                    type="button"
                    className="conclusion__layer-label"
                    onClick={() => toggle(layer.id)}
                    aria-expanded={isOpen}
                  >
                    {layer.label}
                    <span className="conclusion__layer-hint">
                      {isOpen ? '收起照片' : '点击显示照片'}
                    </span>
                  </button>
                  <span className="conclusion__layer-detail">{layer.detail}</span>
                </span>
                <button
                  type="button"
                  className="conclusion__layer-jump"
                  onClick={() => onJump(layer.jump)}
                  aria-label={`跳回${layer.label}部分`}
                >
                  ↗
                </button>
              </div>
              {isOpen && (
                <FigureReveal
                  figure={layer.figure}
                  tag={`图5-${i + 1}`}
                  revealed
                  ghost={layer.label}
                />
              )}
              {i < conclusionLayers.length - 1 && (
                <div className="conclusion__arrow" aria-hidden="true">
                  ↓
                </div>
              )}
            </div>
          )
        })}
      </div>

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
            通过对 Pentax MX 胶片相机的机械结构与操作过程进行研究，可以发现，
            相机的机械设计并不仅仅承担实现摄影功能的任务，也在持续影响人的摄影行为。
          </p>
          <p>
            从过片杆带动胶片输送和机械上弦，到快门帘幕控制曝光，再到反光镜机构的升起与复位，
            多个机械系统共同构成了一次完整拍摄的工作循环。与这些内部机械结构相对应，
            使用者需要通过握持、旋转、按压和拨动等动作参与相机的工作。
          </p>
          <p>
            快门速度盘、光圈环、对焦环和过片杆等实体部件，
            将抽象的摄影参数和功能转化为可以直接感知和操作的界面。
            同时，取景器中的裂像和测光显示、机械部件的状态变化，
            以及胶片回卷时的反馈，都帮助使用者判断相机的工作状态。
          </p>
          <p>
            因此，Pentax MX 的设计价值不仅体现在机械结构的精密性上，
            更体现在它将内部机械运动、外部操作界面和人的摄影行为结合起来。
            相机不只是记录影像的工具，也是一个通过物质结构组织和引导人类行为的设计造物。
          </p>
          </div>
        </div>
      </Reveal>
    </>
  )
}

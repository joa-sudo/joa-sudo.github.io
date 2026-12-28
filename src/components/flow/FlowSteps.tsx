import { useState } from 'react'
import type { CSSProperties } from 'react'
import { flowSteps } from '../../content/flow'
import { splitSentences } from '../../lib/text'
import { MechanismStage } from './MechanismStage'

/**
 * 操作逻辑：一次拍摄的十步流程。
 *
 * 动效取自 showreel.design 的两条手法：
 * · 字先亮相再落进位置——每格的标签先亮出，标题下的金线随后画出
 * · 一次只动一个属性——四格按阅读顺序依次显影，不同时抢镜
 * 正文按句一行行上滑，与站内其他章节的「一句一行」语汇一致。
 */

const TOTAL = flowSteps.length

/** 同一步的四个解读层，按阅读顺序显影 */
const LAYERS = [
  { key: 'human', label: '人的动作' },
  { key: 'state', label: '相机状态' },
  { key: 'internal', label: '内部发生了什么' },
  { key: 'feedback', label: '状态反馈' },
] as const

export function FlowSteps(): JSX.Element {
  const [stepIndex, setStepIndex] = useState(0)
  const step = flowSteps[stepIndex]

  const prev = () => setStepIndex((i) => Math.max(0, i - 1))
  const next = () => setStepIndex((i) => Math.min(TOTAL - 1, i + 1))

  /** 左右方向键翻步；焦点在下拉框里时交给下拉框自己处理 */
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement
    if (t.tagName === 'SELECT' || t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') return
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      next()
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      prev()
    }
  }

  return (
    <div
      className="flow"
      tabIndex={0}
      role="group"
      aria-label={`拍摄流程，共 ${TOTAL} 步，可用左右方向键切换`}
      onKeyDown={onKeyDown}
    >
      <div className="flow__bar">
        <span className="flow__count" key={`c-${step.index}`}>
          {step.index} / {TOTAL}
        </span>
        <span className="flow__title" key={`t-${step.index}`}>
          {step.title}
        </span>
        <span className="flow__spacer" />
        <button
          type="button"
          className="flow__btn"
          onClick={prev}
          disabled={stepIndex === 0}
          aria-label="上一步"
        >
          上一步
        </button>
        <button
          type="button"
          className="flow__btn flow__btn--primary"
          onClick={next}
          disabled={stepIndex === TOTAL - 1}
          aria-label="下一步"
        >
          下一步
        </button>
        <label className="flow__jump">
          <span className="flow__jump-label">跳步</span>
          <select
            className="flow__select"
            value={stepIndex}
            onChange={(e) => setStepIndex(Number(e.target.value))}
            aria-label="跳转到指定步骤"
          >
            {flowSteps.map((s, i) => (
              <option key={s.index} value={i}>
                {s.index}　{s.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flow__steps">
        {flowSteps.map((s, i) => (
          <button
            key={s.index}
            type="button"
            className={`flow__pip${i === stepIndex ? ' flow__pip--active' : i < stepIndex ? ' flow__pip--done' : ''}`}
            onClick={() => setStepIndex(i)}
            title={`第 ${s.index} 步：${s.title}`}
            aria-label={`第 ${s.index} 步：${s.title}`}
            aria-current={i === stepIndex}
          />
        ))}
      </div>

      {/* 上：机构动作示意图（状态跨步骤累积，不重挂）
          下：四格解读（key 随步骤变化，显影动画每步重放） */}
      <div className="flow__body">
        <MechanismStage stepIndex={stepIndex} />

        <div className="flow__grid flow__grid--4" aria-live="polite" key={step.index}>
        {LAYERS.map((layer, ci) => (
          <div
            className="flow__cell"
            key={layer.key}
            style={{ '--ci': ci } as CSSProperties}
          >
            <span className="flow__cell-label">
              <span className="flow__cell-rule" />
              {layer.label}
            </span>
            <div className="flow__cell-body">
              {splitSentences(step[layer.key]).map((line, li) => (
                <span className="flow__line" key={li}>
                  <span
                    className="flow__line-in"
                    style={{ '--i': li } as CSSProperties}
                  >
                    {line}
                  </span>
                </span>
              ))}
            </div>
          </div>
        ))}
        </div>
      </div>
    </div>
  )
}

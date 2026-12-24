import { useState } from 'react'
import { controlModes, feedbackKinds, flowSteps } from '../../content/flow'
import { traits } from '../../content/traits'
import { Dial } from './Dial'
import { SectionHead } from '../ui/SectionHead'
import { SourceNote } from '../ui/SourceNote'
import { Reveal } from '../ui/Reveal'
import { ProseSpot } from '../ui/ProseSpot'

/** 第四部分：机械反馈与使用体验 */
const TOTAL = flowSteps.length

export function ExperienceSection(): JSX.Element {
  const [stepIndex, setStepIndex] = useState(0)
  const step = flowSteps[stepIndex]

  const prev = () => setStepIndex((i) => Math.max(0, i - 1))
  const next = () => setStepIndex((i) => Math.min(TOTAL - 1, i + 1))

  return (
    <>
      <SectionHead
        english="EXPERIENCE"
        title="机械反馈与使用体验"
      />

      {/* ── 操作逻辑：一次拍摄的十步流程 ── */}
      <div className="flow">
        <div className="flow__bar">
          <span className="flow__count">
            {step.index} / {TOTAL}
          </span>
          <span className="flow__title">{step.title}</span>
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
              aria-label={`第 ${s.index} 步：${s.title}`}
              aria-current={i === stepIndex}
            />
          ))}
        </div>

        <Reveal>
          <div className="flow__grid flow__grid--4" aria-live="polite" key={step.index}>
            <div className="flow__cell">
              <span className="flow__cell-label">人的动作</span>
              <div className="flow__cell-body">{step.human}</div>
            </div>
            <div className="flow__cell">
              <span className="flow__cell-label">相机状态</span>
              <div className="flow__cell-body">{step.state}</div>
            </div>
            <div className="flow__cell">
              <span className="flow__cell-label">内部发生了什么</span>
              <div className="flow__cell-body">{step.internal}</div>
            </div>
            <div className="flow__cell">
              <span className="flow__cell-label">状态反馈</span>
              <div className="flow__cell-body">{step.feedback}</div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* ── 控制方式：五个操作部件，环形节点点击展开 ── */}
      <h3 className="anatomy__panel-title">控制方式：使用者参与摄影决策</h3>
      <Dial
        nodes={controlModes.map((c) => ({
          id: c.id,
          name: c.name,
          rows: [
            { label: '旋转或按压', text: c.motion },
            { label: '对应功能', text: c.function },
            { label: '使用者的决策', text: c.decision },
          ],
        }))}
        emptyLabel="/控制方式/"
        emptyHint="点击左侧任一圆形节点，展开该部件如何工作，以及它把什么决定交给使用者。"
        hubKey="5"
        hubSub="操作部件"
        labelChars={5}
        nodeR={38}
        className="dial--wide"
      />

      {/* ── 机械反馈：三条反馈途径，环形节点点击展开 ── */}
      <h3 className="anatomy__panel-title">机械反馈：机器如何告诉使用者自己处于什么状态</h3>
      <Dial
        nodes={feedbackKinds.map((f) => ({
          id: f.id,
          name: f.kind,
          title: f.title,
          rows: [{ label: f.kind, text: f.body }],
        }))}
        emptyLabel="/机械反馈/"
        emptyHint="点击左侧任一圆形节点，展开机器用什么方式告诉使用者自己处于什么状态。"
        hubKey="3"
        hubSub="反馈途径"
      />

      {/* ── 使用特点：五个体验方式，环形节点点击展开 ── */}
      <h3 className="anatomy__panel-title">使用特点：机械结构带来的五个体验方式</h3>
      <Dial
        nodes={traits.map((t) => ({
          id: t.id,
          name: t.name,
          rows: [
            { label: 'PENTAX MX 的设计特点', text: t.feature },
            { label: '可能产生的使用影响', text: t.impact },
          ],
        }))}
        emptyLabel="/五体验方式/"
        emptyHint="点击左侧任一圆形节点，展开该体验方式背后的设计特点与使用影响。"
        hubKey="MX"
        hubSub="手动机械单反"
      />

      <SourceNote>
        <p>
          操作顺序与取景器显示内容依据 Pentax MX 原厂使用说明书相关页面。
        </p>
        <p>
          内部机构关系、上弦指示、回卷与反光镜缓冲泡棉依据 Sam Gustafson,
          How the Pentax MX Works, iFixit（CC BY-NC-SA），https://www.ifixit.com/Device/Pentax_MX。
          
        </p>
      </SourceNote>

      {/* ── 研究正文：收在漂移的胶卷罐热点里，点开才显影 ── */}
      <ProseSpot />
    </>
  )
}

import { controlModes, feedbackKinds } from '../../content/flow'
import { traits } from '../../content/traits'
import { IndexBoard } from './IndexBoard'
import { FlowSteps } from './FlowSteps'
import { SectionHead } from '../ui/SectionHead'
import { SourceNote } from '../ui/SourceNote'
import { ProseSpot } from '../ui/ProseSpot'

/** 第四部分：机械反馈与使用体验 */
export function ExperienceSection(): JSX.Element {
  return (
    <>
      <SectionHead
        english="EXPERIENCE"
        title="机械反馈与使用体验"
      />

      {/* ── 操作逻辑：一次拍摄的十步流程 ── */}
      <FlowSteps />

      {/* ── 控制方式：五个操作部件 ── */}
      <h3 className="anatomy__panel-title">控制方式：使用者参与摄影方式</h3>
      <IndexBoard
        kicker="操作部件"
        items={controlModes.map((c) => ({
          id: c.id,
          name: c.name,
          meta: c.motion,
          rows: [
            { label: '对应功能', text: c.function },
            { label: '使用者行动', text: c.decision },
          ],
        }))}
      />

      {/* ── 机械反馈：三条反馈途径 ── */}
      <h3 className="anatomy__panel-title">机械反馈：机器如何告诉使用者自己处于什么状态</h3>
      <IndexBoard
        kicker="反馈途径"
        items={feedbackKinds.map((f) => ({
          id: f.id,
          name: f.kind,
          title: f.title,
          rows: [{ label: '反馈方式', text: f.body }],
        }))}
      />

      {/* ── 使用特点：五个体验方式 ── */}
      <h3 className="anatomy__panel-title">使用特点：机械结构带来的五个体验方式</h3>
      <IndexBoard
        kicker="手动机械单反"
        items={traits.map((t) => ({
          id: t.id,
          name: t.name,
          rows: [
            { label: 'PENTAX MX 的设计特点', text: t.feature },
            { label: '可能产生的使用影响', text: t.impact },
          ],
        }))}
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

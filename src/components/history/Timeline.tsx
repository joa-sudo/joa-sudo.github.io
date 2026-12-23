import { useState } from 'react'
import { historyMeta, historyNodes } from '../../content/history'
import { SectionHead } from '../ui/SectionHead'
import { SourceHotspot } from '../ui/SourceHotspot'
import { Reveal } from '../ui/Reveal'

/** 第一部分：胶片相机的历史发展与机械结构演变 */
export function Timeline(): JSX.Element {
  const [activeId, setActiveId] = useState(historyNodes[0].id)
  const node = historyNodes.find((n) => n.id === activeId) ?? historyNodes[0]

  return (
    <>
      <SectionHead
        english="HISTORY"
        title={historyMeta.title}
      />

      <div className="timeline">
        <div className="timeline__track" aria-label="胶片相机历史时间轴">
          {historyNodes.map((n) => {
            const active = n.id === activeId
            return (
              <button
                key={n.id}
                type="button"
                className={`timeline__node${active ? ' timeline__node--active' : ''}`}
                aria-pressed={active}
                onClick={() => setActiveId(n.id)}
              >
                <span className="timeline__dot" aria-hidden="true" />
                <span className="timeline__year">{n.year}</span>
                <span className="timeline__era">{n.era}</span>
                <span className="timeline__machine">{n.machine}</span>
              </button>
            )
          })}
        </div>

        <Reveal>
          <div className="timeline__detail" key={node.id}>
            <div>
              <div className="timeline__impact">
                <span className="timeline__impact-label">对操作行为的影响</span>
                {node.impact}
              </div>
            </div>

            <div className="timeline__body">
              <h3 className="anatomy__panel-title">{node.title}</h3>
              <p className="anatomy__panel-sub">{node.era}　·　{node.machine}</p>
              {node.body.map((p) => (
                <p key={p.slice(0, 12)}>{p}</p>
              ))}
              <SourceHotspot label="本条来源" className="timeline__source">
                <p>{node.source}</p>
              </SourceHotspot>
            </div>
          </div>
        </Reveal>
      </div>
    </>
  )
}

import { encounterCompare, encounterClosing, type ArchivePhoto } from '../../content/encounter'
import { PhotoPlate } from './PhotoPlate'

interface Props {
  onOpen: (photo: ArchivePhoto) => void
}

/** 相遇之后：两种相遇，两种关系 */
export function EncounterCompare({ onOpen }: Props): JSX.Element {
  const [left, right] = encounterCompare

  return (
    <div className="cmp">
      <div className="cmp__cols">
        <div className="cmp__col cmp__col--left">
          <div className="cmp__plate">
            <PhotoPlate photo={left.photo} onOpen={onOpen} magnetic={false} />
          </div>
          <h3 className="cmp__name">
            {left.name}
            <span className="cmp__name-cn">{left.nameCn}</span>
          </h3>
          <p className="cmp__title">{left.title}</p>
          <dl className="cmp__rows">
            {left.rows.map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>
          <p className="cmp__q">{left.question}</p>
        </div>

        <div className="cmp__mid" aria-hidden="true">
          <span className="cmp__mid-line" />
          <span className="cmp__mid-text">观察世界 / 记录世界</span>
          <span className="cmp__mid-line" />
        </div>

        <div className="cmp__col cmp__col--right">
          <div className="cmp__plate">
            <PhotoPlate photo={right.photo} onOpen={onOpen} magnetic={false} />
          </div>
          <h3 className="cmp__name">
            {right.name}
            <span className="cmp__name-cn">{right.nameCn}</span>
          </h3>
          <p className="cmp__title">{right.title}</p>
          <dl className="cmp__rows">
            {right.rows.map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>
          <p className="cmp__q">{right.question}</p>
        </div>
      </div>

      <div className="cmp__closing">
        {encounterClosing.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  )
}

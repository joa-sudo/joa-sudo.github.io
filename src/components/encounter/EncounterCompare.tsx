import { encounterClosing } from '../../content/encounter'

/** 相遇之后：两种相遇，两种关系 */
export function EncounterCompare(): JSX.Element {
  return (
    <div className="cmp">
      <div className="cmp__closing">
        {encounterClosing.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  )
}

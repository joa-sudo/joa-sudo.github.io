import type { CSSProperties } from 'react'
import { encounterClosing } from '../../content/encounter'
import { useInView } from '../../hooks/useInView'

/** 相遇之后：两种相遇，两种关系 */
export function EncounterCompare(): JSX.Element {
  const { ref, inView } = useInView<HTMLDivElement>()

  return (
    <div ref={ref} className={`cmp${inView ? ' cmp--in' : ''}`}>
      <div className="cmp__closing">
        {encounterClosing.map((line, i) => (
          <p className="cmp__line" key={line}>
            <span
              className="cmp__line-in"
              style={{ '--i': i } as CSSProperties}
            >
              {line}
            </span>
          </p>
        ))}
      </div>
    </div>
  )
}

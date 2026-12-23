import { useInView } from '../../hooks/useInView'

interface Props {
  title: string
  /** 标题不换行 */
  nowrap?: boolean
  english: string
  lead?: string
  id?: string
}

export function SectionHead({ title, english, lead, id, nowrap }: Props) {
  const { ref, inView } = useInView<HTMLElement>(0.06)
  return (
    <header
      className={`section-head${inView ? ' section-head--in' : ''}${nowrap ? ' section-head--nowrap' : ''}`}
      id={id}
      ref={ref}
    >
      <div className="section-head__index">
        <span className="section-head__en">{english}</span>
      </div>
      <h2 className="section-head__title">{title}</h2>
      {lead && <p className="section-head__lead">{lead}</p>}
    </header>
  )
}

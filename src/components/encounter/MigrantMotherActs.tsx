import { useState } from 'react'
import { photoById, type ArchivePhoto } from '../../content/encounter'
import { PhotoPlate } from './PhotoPlate'

interface Act {
  title: string
  body: string
  photos: ArchivePhoto[]
  note?: string
}

interface Props {
  onOpen: (photo: ArchivePhoto) => void
}

const MOTHER = photoById('migrant-mother')
const SERIES: ArchivePhoto[] = [MOTHER, photoById('migrant-family-1')]

/** 《移民母亲》四幕：时代背景 → 相遇 → 拍摄 → 进入历史 */
export function MigrantMotherActs({ onOpen }: Props): JSX.Element {
  const [started, setStarted] = useState(false)
  const [act, setAct] = useState(0)

  const acts: Act[] = [
    {
      title: '第一幕 · 时代背景',
      body: '1930 年代经济大萧条，农业工人和移民家庭面临生活困境。美国政府相关机构组织摄影师记录这些群体的生活状况。',
      photos: [],
    },
    {
      title: '第二幕 · 相遇',
      body: 'Dorothea Lange 在尼波莫遇见 Florence Owens Thompson 及其孩子。她走近这位母亲，举起相机。',
      photos: [],
    },
    {
      title: '第三幕 · 拍摄',
      body: '这一组照片记录了同一次拍摄中的不同画面。本页不按拍摄先后排列，也不把不同资料中的曝光次数写成确定事实。',
      photos: SERIES,
    },
    {
      title: '第四幕 · 照片进入历史',
      body: '《移民母亲》成为大萧条时期重要的视觉记录，被反复引用、复制与讨论。今天研究这张照片，仍然绕不开当年那次相遇。',
      photos: [MOTHER],
    },
  ]

  const current = acts[act]

  if (!started) {
    return (
      <div className="acts">
        <div className="acts__intro">
          <p className="acts__lead">
            1936 年，加利福尼亚州尼波莫。一次为记录农业移民生活而进行的拍摄任务。
          </p>
          <button type="button" className="acts__start" onClick={() => setStarted(true)}>
            查看这次相遇
          </button>
        </div>
        <div className="acts__hero">
          <PhotoPlate photo={MOTHER} onOpen={onOpen} magnetic={false} />
        </div>
      </div>
    )
  }

  return (
    <div className="acts">
      <div className="acts__bar">
        <span className="acts__step">
          {act + 1} / {acts.length}
        </span>
        <span className="acts__name">{current.title}</span>
        <span className="acts__spacer" />
        {act < acts.length - 1 ? (
          <button type="button" className="acts__nav acts__nav--on" onClick={() => setAct((a) => a + 1)}>
            继续
          </button>
        ) : (
          <button
            type="button"
            className="acts__nav"
            onClick={() => {
              setAct(0)
              setStarted(false)
            }}
          >
            重看
          </button>
        )}
      </div>

      <p className="acts__body">{current.body}</p>

      {current.photos.length > 0 && (
        <div className="acts__plates">
          {current.photos.map((p) => (
            <PhotoPlate key={p.id} photo={p} onOpen={onOpen} magnetic={false} />
          ))}
        </div>
      )}

      {current.note && <p className="acts__note">{current.note}</p>}
    </div>
  )
}

import { useState } from 'react'
import {
  encounterImageNotice,
  encounterIndex,
  encounterIntro,
  encounterSources,
  langeStory,
  maierStory,
  type ArchivePhoto,
  type EncounterStory,
} from '../../content/encounter'
import { SectionHead } from '../ui/SectionHead'
import { SourceNote } from '../ui/SourceNote'
import { Reveal } from '../ui/Reveal'
import { PhotoWall } from './PhotoWall'
import { PhotoOverlay } from './PhotoOverlay'
import { ViewfinderCompare } from './ViewfinderCompare'
import { MigrantMotherActs } from './MigrantMotherActs'
import { EncounterCompare } from './EncounterCompare'

/** 一个故事块：背景 → 机械结构 → 交互 → 结论 → 照片墙 */
function StoryBlock({
  story,
  onOpen,
  interactive,
}: {
  story: EncounterStory
  onOpen: (photo: ArchivePhoto) => void
  interactive?: React.ReactNode
}) {
  return (
    <article className="story">
      <header className="story__head">
        <span className="story__index">{story.index}</span>
        <div className="story__id">
          <h3 className="story__name">
            {story.name}
            <span className="story__name-cn">{story.nameCn}</span>
          </h3>
          <p className="story__meta">
            {story.years}　{story.role}
          </p>
        </div>
      </header>

      <div className="story__cols">
        <section className="story__block">
          <h4 className="story__label">故事背景</h4>
          {story.background.map((p) => (
            <p key={p} className="story__p">
              {p}
            </p>
          ))}
        </section>
      </div>

      <section className="story__block story__block--mech">
        <h5 className="story__mech-title">{story.mechanism.title}</h5>
        <p className="story__p story__mech-body">{story.mechanism.body}</p>
        <ul className="story__points">
          {story.mechanism.points.map((pt) => (
            <li key={pt.name}>
              <span className="story__point-name">{pt.name}</span>
              <span className="story__point-detail">{pt.detail}</span>
            </li>
          ))}
        </ul>
      </section>

      {interactive && <section className="story__block story__block--demo">{interactive}</section>}

      <section className="story__block">
        <div className="story__narr story__narr--end">
          {story.conclusion.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      <section className="story__block">
        <PhotoWall photos={story.photos} onOpen={onOpen} />
      </section>
    </article>
  )
}

/** 「相遇」章节：相机与人的两次相遇 */
export function EncounterSection(): JSX.Element {
  const [openPhoto, setOpenPhoto] = useState<ArchivePhoto | null>(null)

  return (
    <>
      <SectionHead english="ENCOUNTER" title="相机与人的两次相遇" />

      <Reveal>
        <div className="enc__open">
          <p className="enc__intro">{encounterIntro}</p>
          <div className="enc__index">
            {encounterIndex.map((entry) => (
              <div className="enc__card" key={entry.id}>
                <span className="enc__card-idx">{entry.id === 'maier' ? '1' : '2'}</span>
                <h3 className="enc__card-name">
                  {entry.name}
                  <span className="enc__card-name-cn">{entry.nameCn}</span>
                </h3>
                <p className="enc__card-meta">
                  {entry.years}　{entry.role}
                </p>
                <dl className="enc__card-rows">
                  <div>
                    <dt>相机</dt>
                    <dd>{entry.camera}</dd>
                  </div>
                </dl>
                <p className="enc__card-premise">{entry.premise}</p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal>
        <StoryBlock story={maierStory} onOpen={setOpenPhoto} interactive={<ViewfinderCompare />} />
      </Reveal>

      <Reveal>
        <StoryBlock story={langeStory} onOpen={setOpenPhoto} interactive={<MigrantMotherActs onOpen={setOpenPhoto} />} />
      </Reveal>

      <Reveal>
        <section className="enc__after">
          <h4 className="story__label">相遇之后</h4>
          <EncounterCompare onOpen={setOpenPhoto} />
        </section>
      </Reveal>

      <SourceNote label="本章资料来源">
        <p>{encounterImageNotice}</p>
        <ul className="enc__sources">
          {encounterSources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.label}
              </a>
              <span>{s.note}</span>
            </li>
          ))}
        </ul>
      </SourceNote>

      <PhotoOverlay photo={openPhoto} onClose={() => setOpenPhoto(null)} />
    </>
  )
}

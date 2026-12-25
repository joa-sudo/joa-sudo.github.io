import { useState } from 'react'
import {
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
          {story.background.map((p) => (
            <p key={p} className="story__p">
              {p}
            </p>
          ))}
        </section>
      </div>

      <section className="story__block story__block--mech">
        <h5 className="story__mech-title">{story.mechanism.title}</h5>
        <p className="story__p story__mech-body">
          {story.mechanism.body
            .split(/(?<=。)/)
            .filter(Boolean)
            .map((s, i) => (
              <span key={i} className="story__mech-line">
                {s}
              </span>
            ))}
        </p>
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
                <h3 className="enc__card-name">
                  {entry.name}
                  <span className="enc__card-name-cn">{entry.nameCn}</span>
                </h3>
                <p className="enc__card-meta">
                  {entry.years}　{entry.role}
                </p>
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
        <StoryBlock story={langeStory} onOpen={setOpenPhoto} />
      </Reveal>

      <Reveal>
        <section className="enc__after">
          <EncounterCompare />
        </section>
      </Reveal>

      <SourceNote label="本章资料来源">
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

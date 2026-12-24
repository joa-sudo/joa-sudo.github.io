import { useEffect } from 'react'
import type { ArchivePhoto } from '../../content/encounter'

interface Props {
  photo: ArchivePhoto | null
  onClose: () => void
}

/** 照片信息：点击照片后出现图名、摄影者、年代、馆藏编号与来源 */
export function PhotoOverlay({ photo, onClose }: Props) {
  useEffect(() => {
    if (!photo) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [photo, onClose])

  if (!photo) return null

  return (
    <div className="photo-veil" role="dialog" aria-modal="true" aria-label={photo.title} onClick={onClose}>
      <div className="photo-card" onClick={(e) => e.stopPropagation()}>
        <div className="photo-card__field">
          {photo.src ? (
            <img className="plate__img" src={photo.src} alt={photo.title} />
          ) : (
            <span className="plate__mark">占位图</span>
          )}
        </div>
        <h3 className="photo-card__title">{photo.title}</h3>
        <dl className="photo-card__list">
          <div>
            <dt>摄影者</dt>
            <dd>{photo.photographer}</dd>
          </div>
          <div>
            <dt>年代</dt>
            <dd>{photo.year}</dd>
          </div>
          <div>
            <dt>来源</dt>
            <dd>{photo.source}</dd>
          </div>
          {photo.credit && (
            <div>
              <dt>馆藏编号</dt>
              <dd>{photo.credit}</dd>
            </div>
          )}
          <div>
            <dt>权利状态</dt>
            <dd>{photo.rights}</dd>
          </div>
        </dl>
        <a className="photo-card__link" href={photo.url} target="_blank" rel="noreferrer">
          查看来源页面
        </a>
        <button type="button" className="photo-card__close" onClick={onClose} aria-label="关闭">
          ×
        </button>
      </div>
    </div>
  )
}

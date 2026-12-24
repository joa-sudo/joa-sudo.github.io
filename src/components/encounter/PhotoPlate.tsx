import type { ArchivePhoto } from '../../content/encounter'

interface Props {
  photo: ArchivePhoto
  onOpen: (photo: ArchivePhoto) => void
  /** 是否参与照片墙的磁吸反应 */
  magnetic?: boolean
}

/**
 * 档案照片位。
 *
 * 有合法可用原图时显示原图，没有时显示一个标注清楚的占位框：
 * 不使用 AI 生成画面冒充历史照片，也不从搜索结果抓取图片。
 */
export function PhotoPlate({ photo, onOpen, magnetic = true }: Props) {
  return (
    <button
      type="button"
      className={'plate plate--' + photo.ratio + (photo.src ? ' plate--photo' : '')}
      data-magnetic={magnetic ? '1' : undefined}
      onClick={() => onOpen(photo)}
      aria-label={'查看照片信息：' + photo.title}
    >
      <span className="plate__field">
        {photo.src ? (
          <img className="plate__img" src={photo.src} alt={photo.title} loading="lazy" />
        ) : (
          <>
            <span className="plate__grain" />
            <span className="plate__mark">占位图</span>
            <span className="plate__wait">待补入授权原图</span>
          </>
        )}
      </span>
      <span className="plate__meta">
        <span className="plate__title">{photo.title}</span>
        <span className="plate__sub">{photo.photographer}</span>
        <span className="plate__sub">{photo.year}</span>
      </span>
    </button>
  )
}

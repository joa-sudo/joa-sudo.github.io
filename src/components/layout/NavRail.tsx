interface Props {
  items: { id: string; label: string }[]
  active: string
  onNavigate: (id: string) => void
}

/** 顶部横排导航：左侧品牌标，右侧章节索引，窄屏横向滚动 */
export function NavRail({ items, active, onNavigate }: Props) {
  return (
    <header className="topbar">
      <div className="topbar__inner">
        <div className="topbar__brand">
          <span className="topbar__brand-text">宾得MX</span>
          <span className="topbar__brand-sub">1976</span>
        </div>

        <nav className="topbar__nav" aria-label="章节导航">
          <ul className="topbar__list">
            {items.map((it) => (
              <li key={it.id}>
                <button
                  className={`topbar__item ${active === it.id ? 'topbar__item--active' : ''}`}
                  onClick={() => onNavigate(it.id)}
                  aria-current={active === it.id ? 'true' : undefined}
                >
                  <span className="topbar__label">{it.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

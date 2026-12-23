export function GrainOverlay() {
  return (
    <div className="grain" aria-hidden="true">
      <svg className="grain__svg" xmlns="http://www.w3.org/2000/svg">
        <filter id="mx-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#mx-grain)" />
      </svg>
    </div>
  )
}

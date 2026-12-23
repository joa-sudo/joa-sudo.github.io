import type { RefObject } from 'react'

import type { Part } from '../../content/types'
import type { PointerOffset } from '../../hooks/usePointerParallax'
import { CameraBody3D } from './CameraBody3D'
import { PartPanel } from './PartPanel'

interface Props {
  onSelectPart: (id: string) => void
  selectedPart: Part | null
  onClosePart: () => void
  /** 鼠标归一化偏移：模型据此朝鼠标方向微微偏转 */
  pointer?: RefObject<PointerOffset>
}

/** 首屏舞台：可旋转机身 + 部件说明面板 */
export function HeroStage({ onSelectPart, selectedPart, onClosePart, pointer }: Props) {
  return (
    <div className={`hero-stage${selectedPart ? ' has-part' : ''}`}>
      <div className="hero-stage__body">
        <CameraBody3D
          onSelect={onSelectPart}
          selectedId={selectedPart ? selectedPart.id : null}
          pointer={pointer}
        />
      </div>
      <div className="hero-stage__panel">
        <PartPanel part={selectedPart} onClose={onClosePart} />
      </div>
    </div>
  )
}

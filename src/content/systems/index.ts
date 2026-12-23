import type { System, SystemContent } from '../types'
import { shutterSystem } from './shutter'
import { advanceSystem } from './advance'
import { rewindSystem } from './rewind'
import { focusSystem } from './focus'
import { viewfinderSystem } from './viewfinder'

export const systems: SystemContent[] = [
  shutterSystem,
  advanceSystem,
  rewindSystem,
  focusSystem,
  viewfinderSystem,
]

/**
 * 五大系统的 id 索引表。
 * 类型标注为 Record<System, SystemContent>，以便调用方可以按 System 类型直接取值；
 * 实际内容仅覆盖快门、过片、回卷、对焦、取景这五项，body 相关内容不在本模块范围内。
 */
export const systemById = {
  shutter: shutterSystem,
  advance: advanceSystem,
  rewind: rewindSystem,
  focus: focusSystem,
  viewfinder: viewfinderSystem,
} as Record<System, SystemContent>

export { shutterSystem, advanceSystem, rewindSystem, focusSystem, viewfinderSystem }

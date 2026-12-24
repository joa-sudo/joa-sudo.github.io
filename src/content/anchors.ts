import type { Part } from './types'

/**
 * 机身部件的三维锚点。
 *
 * 坐标系（three.js 场景坐标，单位 mm，依据 Pentax MX 135.8 × 82.5 × 49.3 mm）：
 *   +X ＝ 机身左侧（回卷钮一侧，从相机正面看向机身时出现在画面右侧）
 *   +Y ＝ 向上
 *   +Z ＝ 机身正面（镜头朝向）
 * 机身自身右侧（快门速度盘、过片杆一侧）位于 -X，因此在正面视图中
 * 出现在画面左侧——与「宾得MX照片」实拍照片的左右关系一致。
 *
 * 锚点位置由实拍照片量取相对位置后归一到模型坐标，
 * 再按各部件的实体高度（旋钮、按键、镜头环等）调整到可见表面。
 *
 * 诚实性约束：位置依据使用者自有实拍照片与公开拆解资料判定，
 * 无法核实的细节在 parts.ts 中单独标注「待核实」，此处仅为几何示意。
 */

export interface Anchor3D {
  /** 锚点位置（机身本体坐标，mm） */
  p: [number, number, number]
  /** 表面外法线方向，用于判断热点是否朝向观察者 */
  n: [number, number, number]
}

export const anchors: Record<string, Anchor3D> = {
  // ── 正面 ──────────────────────────────────────────────
  'front-mx-badge': { p: [-45, 17, 25.3], n: [0, 0, 1] },
  'front-pentax-logo': { p: [4, 26.5, 11.3], n: [0, 0, 1] },
  'front-asahi-logo': { p: [4, 38.4, 8.2], n: [0, 0.75, 0.66] },
  'front-prism-hump': { p: [-8, 24, 11.3], n: [0, 0, 1] },
  'front-self-timer': { p: [-34, 5, 26.5], n: [0, 0, 1] },
  'front-lens-mount': { p: [26.5, -10, 26.5], n: [0.85, 0, 0.53] },
  'front-lens-model': { p: [-13, -12, 59.6], n: [0, 0, 1] },
  'front-lens-maker': { p: [15, 6, 59.6], n: [0, 0, 1] },
  'front-focus-ring': { p: [-20.5, -10, 46], n: [-1, 0, 0] },
  'front-aperture-ring': { p: [-17.5, -10, 32], n: [-1, 0, 0] },
  'front-lens-barrel': { p: [-4, -26, 59.6], n: [0, 0, 1] },
  'front-strap-lug-left': { p: [-66.5, 14, 0], n: [-1, 0, 0] },
  'front-strap-lug-right': { p: [66.5, 14, 0], n: [1, 0, 0] },
  'front-cocked-window': { p: [3, 31.4, 11.4], n: [0, 0, 1] },
  'front-leatherette': { p: [-48, -14, 25.1], n: [0, 0, 1] },

  // ── 顶盖 ──────────────────────────────────────────────
  'top-speed-dial': { p: [-27, 28.2, -10], n: [0, 1, 0] },
  'top-asa-dial': { p: [-34.5, 27.6, -14.5], n: [0, 1, 0] },
  'top-advance-lever': { p: [-46, 23.6, -6], n: [0, 1, 0] },
  'top-lever-cap': { p: [-59, 24.4, -16], n: [0.35, 0.8, -0.5] },
  'top-frame-counter': { p: [-50, 23, -1], n: [0, 1, 0] },
  'top-shutter-release': { p: [-42, 24, 2], n: [0, 1, 0] },
  'top-hot-shoe': { p: [4, 42.2, -4.5], n: [0, 1, 0] },
  'top-prism-cap': { p: [4, 41, -10.5], n: [0, 1, 0] },
  'top-rewind-shaft': { p: [50, 27.8, -10], n: [0, 1, 0] },
  'top-cocked-window': { p: [38, 22.9, 1.5], n: [0, 1, 0] },

  // ── 背面 ──────────────────────────────────────────────
  'back-hot-shoe': { p: [4, 42.2, -11.5], n: [0, 0.6, -0.8] },
  'back-eyepiece': { p: [4, 28, -26.4], n: [0, 0, -1] },
  'back-led': { p: [4, 30.5, -26.2], n: [0, 0, -1] },
  'back-film-door': { p: [4.5, -9, -26.1], n: [0, 0, -1] },
  'back-rewind-knob': { p: [50, 26.5, -14], n: [0.3, 0.5, -0.81] },
  'back-asa-pentax-engraving': { p: [-41, 17, -24.8], n: [0, 0, -1] },
  'back-memo-holder': { p: [4.5, -12, -26.6], n: [0, 0, -1] },

  // ── 侧面与底盖 ─────────────────────────────────────────
  'side-rewind-release': { p: [6, -41.6, -11], n: [0, -1, 0] },
  'side-body-frame': { p: [-67.5, -6, -6], n: [-1, 0, 0] },
  'side-prism-profile': { p: [22.4, 30, 0], n: [1, 0, 0] },
  'side-tripod-socket': { p: [-36, -41.6, -17], n: [0, -1, 0] },
  'side-battery-compartment': { p: [21, -41.6, -5], n: [0, -1, 0] },
  'side-motor-contacts': { p: [47, -41.6, 12], n: [0, -1, 0] },
  'side-serial-number': { p: [-29, -41.6, 11], n: [0, -1, 0] },
  'side-bottom-cover': { p: [-53, -41.6, -5], n: [0, -1, 0] },
}

/** 部件 id → 三维锚点 */
export function anchorOf(part: Part): Anchor3D | null {
  return anchors[part.id] ?? null
}

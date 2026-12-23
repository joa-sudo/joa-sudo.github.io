import type { Conclusion, FigureRef } from './types'
import { shutterSystem, advanceSystem, viewfinderSystem } from './systems'
import { gestures } from './gestures'

export const conclusions: Conclusion[] = [
  {
    index: '1',
    title: '机械结构决定了摄影行为的基本顺序',
    detail:
      '在 Pentax MX 上，一次完整拍摄必须依次经过装卷、过片上弦、设定感光度、设定快门速度、对焦、测光调光圈、曝光、再次过片与回卷卸卷。这一顺序不是使用习惯或说明书建议，而是由机内机构关系写定的：棘轮式输片的单向性规定了输片只能前进，帘幕必须被拉回才能释放，反光镜必须先完成储能才能复位。也就是说，摄影行为的顺序是机械结构的外显形式，而不是人与机器之间可以自由协商的约定。',
    jump: 'anatomy'
  },
  {
    index: '2',
    title: '机械联动将多个操作整合为一个动作',
    detail:
      '过片杆的一次扳动同时完成三件事：把下一格胶片输送到快门后方、把快门帘幕拉回待释放位置、为反光镜机构的弹簧重新储能。这三个准备动作分属输片、上弦与反光镜三个功能系统，却被齿轮与弹簧的联动压缩进同一个身体动作里。这类设计把使用者的操作负担从若干步骤削减为一次可重复的节奏，是机械产品用机构关系而非软件逻辑实现操作整合的典型路径。',
    jump: 'anatomy'
  },
  {
    index: '3',
    title: '实体操作界面把抽象参数转换为身体动作',
    detail:
      '快门速度、光圈、胶片感光度与焦点位置都是抽象的摄影参数，但在 Pentax MX 上它们分别由速度盘、光圈环、ASA 盘与对焦环承担，每个部件都有刻度、方向和行程。使用者不是输入一个数值，而是把一个实体旋钮转到可以读出的位置上，参数因此变成能被看见、触及并反复练习的身体动作。摄影决策在这里获得了物理的重量，它的实现程度也取决于使用者对这套动作的熟练程度。',
    jump: 'gesture'
  },
  {
    index: '4',
    title: '机械反馈帮助使用者理解相机的工作状态',
    detail:
      'Pentax MX 通过对焦屏的裂像与微棱镜、取景器中的 LED 测光指示与速度光圈读数、机身的上弦指示标记，以及回卷摇柄上逐渐减小的张力，提供了多种形式的机器状态信息。其中相当一部分反馈直接来自机械结构本身，而不是电子显示屏幕。这说明产品不必依赖复杂界面也能让人判断自己与机器各自处于什么位置，机械结构本身就可以构成一种可读的反馈语言。',
    jump: 'experience'
  }
]

export const conclusionLayers: {
  id: string
  label: string
  detail: string
  jump: string
  /** 该层级对应的实证照片，点击层级文字后才显影 */
  figure: FigureRef
}[] = [
  {
    id: 'layer-mechanics',
    label: '机械结构',
    figure: shutterSystem.figure,
    detail:
      '齿轮、弹簧、帘幕、反光镜、棘轮与镜组构成 Pentax MX 的物质基础，决定了哪些动作在物理上能够发生，以及它们必须以什么次序发生。',
    jump: 'anatomy'
  },
  {
    id: 'layer-linkage',
    label: '功能联动',
    figure: advanceSystem.figure,
    detail:
      '传动关系把分散在各系统中的零件组织成一条完整的工作链，使一次扳动能够同时完成输片、上弦与储能多项准备。',
    jump: 'anatomy'
  },
  {
    id: 'layer-human',
    label: '人的操作',
    figure: gestures[0].illustration,
    detail:
      '握持、旋转、按压与拨动把内部机构转译为可以重复的身体动作，构成人与机器之间唯一真实的接触界面。',
    jump: 'gesture'
  },
  {
    id: 'layer-feedback',
    label: '反馈与体验',
    figure: viewfinderSystem.figure,
    detail:
      '裂像、LED 指示、上弦标记与机械张力把机器状态反馈给使用者，形成以判断和节奏为核心的拍摄体验。',
    jump: 'experience'
  }
]

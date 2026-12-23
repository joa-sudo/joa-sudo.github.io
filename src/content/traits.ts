import type { Trait } from './types'

/**
 * 机械结构带来的五个体验方式。
 *
 * 每一条由一组“Pentax MX 的设计特点”与一条“可能产生的使用影响”构成：
 * 前者说明结构上做了什么，后者说明这会怎样改变人的行为。
 * 体验章节以环形图呈现：五个节点围绕中心，单击节点后展开对应文字。
 */
export const traits: Trait[] = [
  {
    id: 'participation',
    index: 1,
    name: '操作参与',
    feature: '需要手动过片、手动对焦、手动调节曝光',
    impact: '使用者参与更多的拍摄环节，摄影成为持续的身体任务',
  },
  {
    id: 'control',
    index: 2,
    name: '控制方式',
    feature: '通过彼此独立的实体旋钮调节参数，测光只提供信息',
    impact: '摄影参数与实体动作直接关联，决策权留在使用者手中',
  },
  {
    id: 'sequence',
    index: 3,
    name: '操作顺序',
    feature: '曝光之后必须重新过片才能进行下一次曝光',
    impact: '拍摄形成连续的操作循环，节奏由机械行程而非连拍速度决定',
  },
  {
    id: 'feedback',
    index: 4,
    name: '状态反馈',
    feature: '有裂像、微棱镜、LED 测光指示与上弦指示',
    impact: '使用者能够观察部分机器状态，减少盲拍',
  },
  {
    id: 'limit',
    index: 5,
    name: '机械限制',
    feature: '胶片数量有限，输片为单向，操作依赖机械系统',
    impact: '拍摄过程需要更多预先判断，失误难以即时补救',
  },
]

import type { SystemContent } from '../types'

export const rewindSystem: SystemContent = {
  id: 'rewind',
  index: '3',
  title: '回卷系统',
  subtitle: '把胶片送回暗盒的收尾机构',
  figure: {
    src: '/img/ifixit/bottom-cover.jpg',
    caption:
      '机身底盖：回卷释放按钮位于底板上，按下后经内部拨杆解除输片齿轮轴上的单向锁定，使胶片可以反向输送回暗盒。',
    credit:
      '图片：Sam Gustafson, How the Pentax MX Works, iFixit（回卷 Rewind 章节），CC BY-NC-SA。',
  },
  parts: [
    {
      name: '回卷摇柄（Rewind crank）',
      role: '可折叠的摇柄，使用者提起后连续旋转，通过机身顶部的回卷轴把旋转传入内部机构。',
    },
    {
      name: '回卷释放按钮（Rewind release button）',
      role: '位于机身底部，按下后解除输片齿轮轴上的单向锁定，是回卷动作的前置条件。',
    },
    {
      name: '回卷释放拨杆（Rewind release lever）',
      role: '机身内部的联动杆件，把底板上的按钮动作传递到输片齿轮轴的锁定机构上。',
    },
    {
      name: '输片齿轮轴（Sprocket shaft）',
      role: '拍摄时单向驱动胶片前进，锁定解除后可反向旋转，把胶片倒送回暗盒。',
    },
    {
      name: '收片轴与离合结构（Take-up spool and clutch）',
      role: '收片轴在拍摄时卷绕已曝光的胶片，其离合结构允许在回卷时反向配合，吸收胶片卷径变化带来的影响。',
    },
    {
      name: '胶卷暗盒（Film cartridge）',
      role: '胶片的原始容器，也是回卷的终点，片头被重新卷紧并收入暗盒后胶片才能安全取出。',
    },
    {
      name: '回卷传动齿轮组（Rewind gear train）',
      role: '把摇柄的旋转传递到收片一侧的动力路径，该组齿轮的具体构成与啮合方式待核实。',
      verify: '待核实',
    },
  ],
  process: [
    {
      step: '01',
      title: '胶片走到尽头',
      detail: '胶片全部通过输片齿轮轴，已曝光的部分卷绕在收片轴上，片头停在机身前端附近。',
    },
    {
      step: '02',
      title: '解除单向锁定',
      detail: '按下机身底部的回卷释放按钮，内部拨杆推开输片齿轮轴上的单向锁定，传动轴由此可以反向旋转。',
    },
    {
      step: '03',
      title: '起动摇柄并持续旋转',
      detail: '使用者提起顶部的回卷摇柄并连续转动，旋转经回卷传动传向收片一侧。',
    },
    {
      step: '04',
      title: '反向卷回',
      detail: '收片轴在离合结构的配合下反向转动，把已曝光的胶片从轴上退绕并倒着卷回暗盒。',
    },
    {
      step: '05',
      title: '以张力判断完成',
      detail:
        '当胶片前端从收片轴释放后，摇柄上的阻力减小，原厂说明书把这种张力变化列为判断胶片已回卷到位的依据之一。',
    },
    {
      step: '06',
      title: '机构复位',
      detail: '重新扳动过片杆后，回卷释放按钮随之复位，输片机构重新回到单向锁定的拍摄状态。',
    },
  ],
  human: [
    {
      action: '按下机身底部的回卷释放按钮',
      effect: '解除输片齿轮轴的单向锁定，为胶片反向输送创造条件。',
    },
    {
      action: '提起顶部的回卷摇柄并连续旋转',
      effect: '把已曝光的胶片从收片轴上倒卷回暗盒，完成一次拍摄的物质回收。',
    },
    {
      action: '在摇柄阻力明显减小时停止转动',
      effect: '说明书把张力减小作为胶片已回卷到位的判断依据之一，使用者据此确认回收完成。',
    },
    {
      action: '在未按下释放按钮时尝试回卷',
      effect: '单向锁定仍然有效，输片齿轮轴不接受反向驱动，摇柄无法带动胶片倒走。',
    },
    {
      action: '回卷结束后重新扳动过片杆',
      effect: '回卷释放按钮自动复位，输片机构恢复单向锁定，相机重新具备拍摄条件。',
    },
  ],
  source:
    '资料：Sam Gustafson, How the Pentax MX Works, iFixit，https://www.ifixit.com/Device/Pentax_MX，原厂说明书相关页',
}

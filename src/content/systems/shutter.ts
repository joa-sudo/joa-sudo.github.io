import type { SystemContent } from '../types'

export const shutterSystem: SystemContent = {
  id: 'shutter',
  index: '1',
  title: '快门系统',
  subtitle: '控制光线进入胶片的机械机构',
  figure: {
    src: '/img/ifixit/shutter-assembly.jpg',
    caption:
      '从机身取下的快门总成：横走式焦平面帘幕机构，前帘与后帘分别卷绕在两侧卷筒上，中部排列着控制帘幕释放的凸轮与齿轮组。',
    credit:
      '图片：Sam Gustafson, How the Pentax MX Works, iFixit（快门组装 Shutter Assembly 章节），CC BY-NC-SA。',
  },
  parts: [
    {
      name: '前帘（Opening curtain）',
      role: '快门释放后先行横越画幅、开始曝光的帘幕，上弦时由开口帘上弦齿轮拉回，并由锁扣保持在起始位置。',
    },
    {
      name: '后帘（Closing curtain）',
      role: '在后帘延迟机构规定的时刻释放，横越画幅遮断光线、结束曝光，上弦状态下被复位到等待释放的位置。',
    },
    {
      name: '帘幕卷轴与卷筒（Curtain rollers / curtain drums）',
      role: '卷绕并牵引帘幕沿导轨横走，卷筒与帘幕之间的扭转弹簧为帘幕运动提供能量。',
    },
    {
      name: '开口帘上弦齿轮（Opening curtain wind gear）',
      role: '由过片一侧的传动驱动，把前帘拉回上弦位置，相关紧固螺钉的位置见 opening-curtain-wind-gear-screw.jpg。',
    },
    {
      name: '开口帘锁扣（Opening curtain latch）',
      role: '扣住已经上弦的前帘，使其保持在画幅之前，直到按下快门按钮时解开。',
    },
    {
      name: '高速凸轮（High speed cam）',
      role: '在 1/60 秒至 1/1000 秒区间决定后帘的释放延迟，速度越高，两帘之间的缝隙越窄，1/1000 秒时形成沿画幅移动的狭窄缝隙。',
    },
    {
      name: '慢速调速器（Slow speed governor）',
      role: '在 1 秒至 1/30 秒区间工作，由两个杠杆的重叠程度设定后帘延迟，重叠越少则延迟越长。',
    },
    {
      name: '后帘延迟齿轮（Closing curtain delay gear）',
      role: '把速度盘设定的挡位转换为后帘的释放时刻，使后帘在规定延迟之后才启动。',
    },
  ],
  process: [
    {
      step: '01',
      title: '上弦与蓄能',
      detail:
        '扳动过片杆时，传动带动后帘上弦齿轮把两片帘幕复位到已上弦状态，卷筒内的扭转弹簧重新蓄能，帘幕机构进入待击发状态。',
    },
    {
      step: '02',
      title: '释放前帘',
      detail:
        '按下快门按钮，释放机构解开开口帘锁扣，前帘在弹簧作用下沿导轨横走，开始曝光。',
    },
    {
      step: '03',
      title: '高速区间的两帘配合',
      detail:
        '速度盘设定在 1/60 秒至 1/1000 秒时，高速凸轮决定后帘的释放延迟，在 1/60 秒前帘先横越整个画幅再释放后帘，1/1000 秒则两帘之间保留一道沿画幅移动的狭窄缝隙。',
    },
    {
      step: '04',
      title: '慢速区间的延迟',
      detail:
        '速度盘设定在 1 秒至 1/30 秒时，后帘释放改由慢速调速器控制，两个杠杆的重叠程度决定延迟长度，前帘完成行程后画面持续保持开启。',
    },
    {
      step: '05',
      title: '曝光结束',
      detail:
        '后帘横越画幅切断光线，曝光结束，两片帘幕停在画幅的另一侧，等待下一次过片把它们复位。',
    },
    {
      step: '06',
      title: '复位待发',
      detail:
        '再次扳动过片杆，后帘上弦齿轮与开口帘上弦齿轮把帘幕拉回起始位置，前帘重新被锁扣扣住，快门机构回到可再次击发的状态。',
    },
  ],
  human: [
    {
      action: '旋转快门速度盘，把指针拨到目标速度',
      effect: '速度盘的挡位通过机械联动改变高速凸轮与慢速调速器的相对位置，从而设定后帘释放的延迟。',
    },
    {
      action: '按下快门按钮',
      effect: '锁扣解除，前帘起跳开始曝光，后帘在速度盘设定的延迟之后跟随横越画幅。',
    },
    {
      action: '扳动过片杆完成一次上弦',
      effect: '两片帘幕被拉回初始位置并重新蓄能，使快门从击发后的状态回到可击发状态。',
    },
    {
      action: '在 1/1000 秒挡位拍摄运动中的主体',
      effect: '两帘之间只保留一道移动的窄缝，胶片上任何一点接受的光线都被压缩到极短时间。',
    },
    {
      action: '把速度盘从高速挡位移入慢速挡位',
      effect: '控制权从高速凸轮转交给慢速调速器，后帘释放由杠杆重叠量决定，曝光时间随之明显拉长。',
    },
  ],
  source:
    '资料：Sam Gustafson, How the Pentax MX Works, iFixit，https://www.ifixit.com/Device/Pentax_MX，原厂说明书相关页',
}

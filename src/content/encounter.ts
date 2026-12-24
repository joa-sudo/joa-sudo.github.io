/**
 * 「相遇」章节内容。
 *
 * 两位摄影师：Vivian Maier（禄来双反的取景结构）与
 * Dorothea Lange（《移民母亲》的一次拍摄）。
 *
 * 诚实性约束：
 * 1. 全部史实取自本章末尾列出的机构与档案资料，不做超出资料范围的断言。
 * 2. 关于《移民母亲》的曝光次数，机构资料与 Lange 回忆之间存在差异，
 *    本章只写"拍摄了一组照片"，不写具体次数。
 * 3. 每一张历史照片都标注图名、摄影者、年代、来源与权利状态。
 *    Dorothea Lange 一侧取自国会图书馆 FSA/OWI 公有领域底片。
 *    Vivian Maier 一侧的作品本身仍受版权保护，因此只使用自由许可的
 *    相关图片（肖像、展览现场、禄来双反相机实物），并在图注中写明，
 *    不使用 AI 生成画面冒充历史照片。
 */

/** 一张档案照片位 */
export interface ArchivePhoto {
  id: string
  /** 图名 */
  title: string
  /** 摄影者 */
  photographer: string
  /** 年代 */
  year: string
  /** 来源机构与链接 */
  source: string
  /** 来源链接 */
  url: string
  /** 权利状态说明 */
  rights: string
  /** 馆藏编号 / 署名 */
  credit?: string
  /** 本地图片路径，没有可用原图时留空，显示标注清楚的占位框 */
  src?: string
  /** 版面比例 */
  ratio: 'portrait' | 'landscape' | 'square'
}

export interface EncounterStory {
  id: string
  index: string
  name: string
  /** 中文译名 */
  nameCn: string
  years: string
  role: string
  /** 故事背景 */
  background: string[]
  /** 机械结构分析 */
  mechanism: {
    title: string
    body: string
    points: { name: string; detail: string }[]
  }
  /** 故事结论 */
  conclusion: string[]
  photos: ArchivePhoto[]
}

export const encounterIntro =
  '一次发生在街头，一位摄影师带着双镜头反光相机走进人群，一次发生在加州的一块田地里，一位摄影师为一位母亲按下了快门。两次相遇里，相机都先规定了身体的动作，再由身体决定看什么、拍什么。'

/** 章节开场：两位摄影师的档案条目 */
export const encounterIndex: {
  id: string
  name: string
  nameCn: string
  years: string
  role: string
  camera: string
  premise: string
}[] = [
  {
    id: 'maier',
    name: 'VIVIAN MAIER',
    nameCn: '薇薇安·迈尔',
    years: '1926—2009',
    role: '美国街头摄影师',
    camera: 'Rolleiflex 双镜头反光相机',
    premise: '相机如何改变一个人观察世界的方式。',
  },
  {
    id: 'lange',
    name: 'DOROTHEA LANGE',
    nameCn: '多罗西娅·兰格',
    years: '1895—1965',
    role: '美国纪实摄影师',
    camera: 'Graflex 相机',
    premise: '相机如何成为一个人记录他人和社会的工具。',
  },
]

const LOC_GUIDE = 'Library of Congress《Migrant Mother》研究指南'
const LOC_ITEM = 'Library of Congress Prints and Photographs Division, FSA/OWI Collection'
const MOMA = 'Museum of Modern Art 馆藏'
const COMMONS = 'Wikimedia Commons'

export const maierStory: EncounterStory = {
  id: 'maier',
  index: '1',
  name: 'VIVIAN MAIER',
  nameCn: '薇薇安·迈尔',
  years: '1926—2009',
  role: '美国街头摄影师',
  background: [
    'Vivian Maier 长期从事保姆与照护工作，在工作之余持续进行摄影。',
    '她在 1949 年前后开始摄影，最初使用 Kodak Brownie 箱式相机。1952 年，她购买了 Rolleiflex 双镜头反光相机。',
    '1956 年，她搬到芝加哥，此后长期在纽约、芝加哥等地拍摄街头生活。',
    '她留下了大量底片，但在生前并没有公开展示自己的摄影作品。2007 年，她的作品在储物空间的拍卖中逐渐被发现，随后才受到广泛关注。',
  ],
  mechanism: {
    title: 'Rolleiflex 双镜头反光相机的取景结构',
    body:
      '上方镜头负责把画面投射到机顶对焦屏，摄影者通过对焦屏观察并调整，下方镜头负责在胶片上完成曝光。两组镜头分置在同一机身上，摄影者的视线因此落在机顶，而不是画幅上。',
    points: [
      { name: '上方取景镜头', detail: '镜头朝上，把被摄景象投射到机顶对焦屏。' },
      { name: '下方拍摄镜头', detail: '镜头朝前，负责在胶片上完成曝光。' },
      { name: '机顶磨砂对焦屏', detail: '承接上方镜头的影像，摄影者从这里观察并判断是否合焦。' },
      { name: '腰平取景方式', detail: '相机悬在胸前或腰际，观察方向由眼前转向机顶。' },
      { name: '对焦旋钮', detail: '改变上下镜头之间的联动关系，让影像在对焦屏上合焦。' },
      { name: '快门释放机构', detail: '在合焦之后完成一次曝光。' },
    ],
  },
  conclusion: [
    '对于 Vivian Maier 而言，相机不仅是记录街道的工具。',
    '它的取景结构也参与了她观察世界的方式。',
    '同样是看向街道，不同的取景结构会带来不同的身体姿态和操作路径。',
    '机械并没有替她决定拍摄什么，却为她提供了不同的观察方式。',
  ],
  photos: [
    {
      id: 'maier-portrait',
      title: 'Vivian Maier 肖像（手持禄来双反相机）',
      photographer: 'MEDIODESCOCIDO',
      year: '2018年',
      source: COMMONS,
      url: 'https://commons.wikimedia.org/wiki/File:Vivian_Maier.jpg',
      rights: 'CC BY 2.0，署名后可自由使用',
      credit: 'File:Vivian Maier.jpg',
      src: '/img/commons/maier-portrait.jpg',
      ratio: 'portrait',
    },
    {
      id: 'maier-street-exhibit',
      title: 'Maier 的街头摄影作品在展览中陈列（弗朗茨·迈耶博物馆）',
      photographer: 'Erikamorartefoto',
      year: '2024年3月',
      source: COMMONS,
      url: 'https://commons.wikimedia.org/wiki/File:They_are_women_and_they_see_the_photos_of_Vivian_Maier.jpg',
      rights: 'CC BY-SA 4.0，署名后可自由使用，画面中的 Maier 作品版权归 Estate of Vivian Maier 所有',
      credit: 'File:They_are_women_and_they_see_the_photos_of_Vivian_Maier.jpg',
      src: '/img/commons/maier-street-exhibit.jpg',
      ratio: 'landscape',
    },
    {
      id: 'maier-exhibit',
      title: 'Maier 作品展览现场（纽约 Fotografiska 摄影博物馆）',
      photographer: 'Kenneth C. Zirkel',
      year: '2024年9月',
      source: COMMONS,
      url: 'https://commons.wikimedia.org/wiki/File:Unseen_Vivian_Maier_exhibit_at_Fotografiska_New_York.jpg',
      rights: 'CC BY-SA 4.0，署名后可自由使用，画面中的 Maier 作品版权归 Estate of Vivian Maier 所有',
      credit: 'File:Unseen_Vivian_Maier_exhibit_at_Fotografiska_New_York.jpg',
      src: '/img/commons/maier-exhibit.jpg',
      ratio: 'landscape',
    },
    {
      id: 'maier-leica',
      title: 'Maier 拥有的相机（莱卡 IIIc，展览现场）',
      photographer: 'Kenneth C. Zirkel',
      year: '2024年9月',
      source: COMMONS,
      url: 'https://commons.wikimedia.org/wiki/File:Leica_Camera_owned_by_Vivian_Maier_at_Fotografiska_New_York.jpg',
      rights: 'CC BY-SA 4.0，署名后可自由使用，据来源说明，该机为 Maier 收藏的莱卡 IIIc',
      credit: 'File:Leica_Camera_owned_by_Vivian_Maier_at_Fotografiska_New_York.jpg',
      src: '/img/commons/maier-leica.jpg',
      ratio: 'landscape',
    },
    {
      id: 'rolleiflex-multiview',
      title: '禄来双反相机多视角实物图（Rolleiflex Automat，1942）',
      photographer: 'Auge=mit',
      year: '2025年7月',
      source: COMMONS,
      url: 'https://commons.wikimedia.org/wiki/File:Rolleiflex_Automat_6x6_Display_u_Info_noBG.jpg',
      rights: 'CC BY-SA 4.0，署名后可自由使用，此为通用禄来双反相机实物图，非 Maier 藏品',
      credit: 'File:Rolleiflex_Automat_6x6_Display_u_Info_noBG.jpg',
      src: '/img/commons/rolleiflex-multiview.jpg',
      ratio: 'landscape',
    },
    {
      id: 'rolleiflex-camera',
      title: '禄来双反相机实物（博物馆藏品）',
      photographer: 'Cullen328（原始照片作者 Jim Heaphy）',
      year: '2019年2月',
      source: COMMONS,
      url: 'https://commons.wikimedia.org/wiki/File:Imogen_Cunningham_Rolleiflex.jpg',
      rights: 'CC BY-SA 3.0，署名后可自由使用，此为通用禄来双反相机实物图，非 Maier 藏品',
      credit: 'File:Imogen_Cunningham_Rolleiflex.jpg',
      src: '/img/commons/rolleiflex-camera.jpg',
      ratio: 'portrait',
    },
    {
      id: 'maier-exhibit-chicago',
      title: '《寻找薇薇安·迈尔》芝加哥展览现场，观众在展墙前观看 Maier 的作品',
      photographer: 'ChicagoGeek',
      year: '2011年',
      source: COMMONS,
      url: 'https://commons.wikimedia.org/wiki/File:Finding_Vivian_Maier.jpg',
      rights: 'CC BY-SA 2.0，署名后可自由使用；画面中的 Maier 作品版权归 Estate of Vivian Maier 所有',
      credit: 'File:Finding_Vivian_Maier.jpg',
      src: '/img/commons/maier-exhibit-chicago.jpg',
      ratio: 'landscape',
    },
    {
      id: 'maier-exhibit-sign',
      title: 'Maier 作品展览现场与展签（纽约 Fotografiska 摄影博物馆）',
      photographer: 'Kenneth C. Zirkel',
      year: '2024年9月',
      source: COMMONS,
      url: 'https://commons.wikimedia.org/wiki/File:Unseen_Vivian_Maier_at_Fotografiska_New_York.jpg',
      rights: 'CC BY-SA 4.0，署名后可自由使用；画面中的 Maier 作品版权归 Estate of Vivian Maier 所有',
      credit: 'File:Unseen_Vivian_Maier_at_Fotografiska_New_York.jpg',
      src: '/img/commons/maier-exhibit-sign.jpg',
      ratio: 'landscape',
    },
    {
      id: 'maier-portrait-painting',
      title: 'Vivian Maier 肖像画（开放日展览「Fiera! Donne che hanno cambiato il mondo」展出作品）',
      photographer: 'Hitrandil',
      year: '2025年7月',
      source: COMMONS,
      url: 'https://commons.wikimedia.org/wiki/File:Ritratto_Vivian_Maier.jpg',
      rights: 'CC BY-SA 4.0，署名后可自由使用',
      credit: 'File:Ritratto_Vivian_Maier.jpg',
      src: '/img/commons/maier-portrait-painting.jpg',
      ratio: 'square',
    },
    {
      id: 'rolleiflex-lenses',
      title: '禄来双反相机上下两组镜头特写（通用实物图）',
      photographer: 'Rama',
      year: '2005年12月',
      source: COMMONS,
      url: 'https://commons.wikimedia.org/wiki/File:Rolleiflex-p1020881.jpg',
      rights: 'CC BY-SA 2.0，署名后可自由使用；此为通用禄来双反相机实物图，非 Maier 藏品',
      credit: 'File:Rolleiflex-p1020881.jpg',
      src: '/img/commons/rolleiflex-lenses.jpg',
      ratio: 'portrait',
    },
    {
      id: 'rolleiflex-morning',
      title: '晨光中的禄来双反相机（通用实物图）',
      photographer: 'Encinalense',
      year: '2008年1月',
      source: COMMONS,
      url: 'https://commons.wikimedia.org/wiki/File:Rolleiflex_by_Yasica.jpg',
      rights: 'CC BY-SA 3.0，署名后可自由使用；此为通用禄来双反相机实物图，非 Maier 藏品',
      credit: 'File:Rolleiflex_by_Yasica.jpg',
      src: '/img/commons/rolleiflex-morning.jpg',
      ratio: 'landscape',
    },
    {
      id: 'rolleiflex-automat',
      title: '禄来双反相机正面实物图（Rolleiflex Automat Type 4，1951—1954）',
      photographer: 'Joe Haupt',
      year: '2017年7月',
      source: COMMONS,
      url: 'https://commons.wikimedia.org/wiki/File:Vintage_Rolleiflex_Automat_Type_4_TLR_Camera,_Xenar_75_3.5_Lens,_Serial_Number_1286857,_Made_In_Germany,_Circa_1951_-_1954_(8090067781).jpg',
      rights: 'CC BY 2.0，署名后可自由使用；此为通用禄来双反相机实物图，非 Maier 藏品',
      credit: 'File:Vintage Rolleiflex Automat Type 4 TLR Camera (8090067781).jpg',
      src: '/img/commons/rolleiflex-automat.jpg',
      ratio: 'portrait',
    },
  ],
}

export const langeStory: EncounterStory = {
  id: 'lange',
  index: '2',
  name: 'DOROTHEA LANGE',
  nameCn: '多罗西娅·兰格',
  years: '1895—1965',
  role: '美国纪实摄影师',
  background: [
    '1930 年代，美国经历经济大萧条。',
    'Dorothea Lange 受美国政府相关机构委托，记录农业工人、移民家庭和贫困群体的生活状况。',
    '1936 年，她在加利福尼亚州尼波莫遇见了 Florence Owens Thompson 及其孩子，并拍摄了后来广为人知的《移民母亲》。',
    '这张照片成为美国大萧条时期极具代表性的纪实摄影作品之一。',
  ],
  mechanism: {
    title: 'Graflex 与 4×5 英寸大画幅系统',
    body:
      '美国国会图书馆的资料指出，《移民母亲》这一组照片使用 Graflex 相机拍摄，原始底片为 4×5 英寸。大画幅系统意味着每一张曝光都要完成一次装片、构图、对焦与走片的完整流程，摄影师与机身之间的距离也相应被拉长。',
    points: [
      { name: '相机机身与镜头', detail: 'Graflex 机身配合大画幅镜头使用，属于大画幅单反系统。' },
      { name: '取景系统', detail: '通过机顶反射取景，摄影者的视线始终落在画幅上。' },
      { name: '对焦方式', detail: '在大画幅尺寸上用对焦机构确认合焦，对操作精度的要求更高。' },
      { name: '4×5 英寸片幅', detail: '单个画幅面积远大于 35mm 相机，一次曝光对应一整张大幅底片。' },
      { name: '快门与曝光操作', detail: '每次曝光之间需要完成走片与重新对焦，动作幅度明显大于 35mm 系统。' },
      { name: '摄影师与相机的身体关系', detail: '大画幅机身需要双手支撑并贴近胸腹，摄影师与被摄者之间的距离被放大。' },
    ],
  },
  conclusion: [
    '在这次相遇中，相机成为摄影师记录他人生活的工具。',
    '它不仅承担曝光和成像的功能，也参与了摄影师与被摄者之间的关系。',
    '相机帮助摄影师保存眼前的情景，而摄影师则通过自己的判断决定观察什么、靠近什么，以及如何呈现眼前的人。',
    '机械提供了记录的可能，但照片的意义并不完全由机械决定。',
  ],
  photos: [
    {
      id: 'lange-portrait',
      title: 'Dorothea Lange，移民安置署摄影师，摄于加州',
      photographer: 'Dorothea Lange（依国会图书馆说明卡题名，未经独立核实）',
      year: '1936年2月',
      source: LOC_ITEM,
      url: 'https://www.loc.gov/item/2017759800/',
      rights: 'FSA/OWI 黑白底片为公有领域，可自由使用，说明卡题名未经独立核实',
      credit: '负片编号 cph.3c28944',
      src: '/img/loc/lange-at-work.jpg',
      ratio: 'landscape',
    },
    {
      id: 'migrant-mother',
      title: '移民母亲（Migrant Mother，修版）',
      photographer: 'Dorothea Lange',
      year: '1936年3月',
      source: LOC_ITEM + '，' + MOMA,
      url: 'https://www.loc.gov/item/2017762891/',
      rights:
        'FSA/OWI 黑白底片为公有领域，可自由使用，MoMA 另藏有一张银盐相纸印本（馆藏号 331.1995），使用条件以各馆权利声明为准',
      credit: '底片编号 LC-USF34-9058-C，数字编号 fsa 8b29516，原始底片为 4×5 英寸硝酸片',
      src: '/img/loc/lange-migrant-mother.jpg',
      ratio: 'portrait',
    },
    {
      id: 'lange-1936-print',
      title: '《移民母亲》1936 年印本复制件（Midweek pictorial，1936年10月17日第 23 页，版面题「Look in her eyes!」）',
      photographer: 'Dorothea Lange（原照片由其拍摄，本图为 1936 年报刊印本复制件）',
      year: '1936年10月',
      source: LOC_ITEM,
      url: 'https://www.loc.gov/item/96518456/',
      rights:
        'LOC 条目页 Rights Advisory 为「See Rights and Restrictions Information Page」（https://www.loc.gov/rr/print/res/rights.html），Access Advisory 为「---」，未标注查阅限制；本图是 1936 年报刊印本复制件，使用前需依上述权利与限制说明页自行确认',
      credit:
        '资源编号 ppmsca.12901 / cph 3c17092，馆藏号 LOT 12024, box 4，原始题名为「Destitute peapickers in California, a 32 year old mother of seven children.」',
      src: '/img/loc/lange-1936-print.jpg',
      ratio: 'portrait',
    },
    {
      id: 'migrant-family-1',
      title: '移民农业工人的家庭：七个饥饿的孩子（尼波莫，1936年3月）',
      photographer: 'Dorothea Lange',
      year: '1936年3月',
      source: LOC_GUIDE,
      url: 'https://guides.loc.gov/migrant-mother',
      rights: 'FSA/OWI 黑白底片为公有领域，可自由使用',
      credit: '底片编号 LC-USF34-9093-C，官方图注「Destitute peapickers in California; a 32 year old mother of seven children. March 1936.」',
      src: '/img/loc/lange-series-2.jpg',
      ratio: 'landscape',
    },
    {
      id: 'migrant-family-2',
      title: '移民农业工人的家庭：七个没有食物的孩子（1936年3月）',
      photographer: 'Dorothea Lange',
      year: '1936年3月',
      source: LOC_GUIDE,
      url: 'https://guides.loc.gov/migrant-mother',
      rights: 'FSA/OWI 黑白底片为公有领域，可自由使用',
      credit: '底片编号 LC-USF34-9095',
      src: '/img/loc/lange-series-3.jpg',
      ratio: 'portrait',
    },
    {
      id: 'migrant-family-4',
      title: '移民农业工人的家庭：七个饥饿的孩子与他们的母亲（1936年3月）',
      photographer: 'Dorothea Lange',
      year: '1936年3月',
      source: LOC_GUIDE,
      url: 'https://guides.loc.gov/migrant-mother',
      rights: 'FSA/OWI 黑白底片为公有领域，可自由使用',
      credit: '翻印拷贝负片 LC-USZ62-58355，原始负片已遗失，原编号 LC-USF34-9098-C',
      src: '/img/loc/lange-series-5.jpg',
      ratio: 'landscape',
    },
    {
      id: 'graflex',
      title: 'J. F. Stowell 与 Graflex 相机',
      photographer: '摄影者待核实',
      year: '1909—1920年间',
      source: 'Library of Congress, National Photo Company Collection',
      url: 'https://www.loc.gov/item/2016821841/',
      rights: '国会图书馆声明其不主张该藏品的相关权利，使用前需自行评估第三方权利限制',
      credit: '玻璃干版负片编号 npcc 20292',
      src: '/img/loc/graflex-stowell.jpg',
      ratio: 'landscape',
    },
    {
      id: 'lange-moma-exhibit-panel',
      title: 'Dorothea Lange 回顾展导言展板与展板上的两幅作品（纽约现代艺术博物馆）',
      photographer: 'Rolf R. Petersen',
      year: '1966年1月',
      source: 'Library of Congress, Documentation of Exhibitions Collection',
      url: 'https://www.loc.gov/item/2002698272/',
      rights:
        'LOC 条目页 Rights Advisory 原文：「Rights status not evaluated. For general information see "Copyright and Other Restrictions..." (http://lcweb.loc.gov/rr/print/195_copr.html)」，Access Advisory 为「---」，未标注查阅限制',
      credit: '资源编号 ds.05433 / LC-USZ62-76054；官方摘要「Photograph shows two pictures hung on Dorothea Lange introductory title panel.」；展览于 1966 年 1 月 24 日至 3 月 27 日在纽约现代艺术博物馆举办',
      src: '/img/loc/lange-moma-exhibit-panel.jpg',
      ratio: 'landscape',
    },
    {
      id: 'lange-moma-exhibit-gallery',
      title: 'Dorothea Lange 回顾展全景（「The Last Ditch」与「Home」单元展品）',
      photographer: 'Rolf R. Petersen',
      year: '1966年1月',
      source: 'Library of Congress, Documentation of Exhibitions Collection',
      url: 'https://www.loc.gov/item/2014646083/',
      rights:
        'LOC 条目页 Rights Advisory 原文：「Rights status not evaluated. For general information see "Copyright and Other Restrictions...," https://www.loc.gov/rr/print/195_copr.html」，Access Advisory 为「---」，未标注查阅限制',
      credit: '资源编号 ds.05435；官方摘要「Photograph showing a general view of Dorothea Lange exhibition with images from the Last Ditch and Home exhibits.」；展览于 1966 年 1 月 24 日至 3 月 27 日在纽约现代艺术博物馆举办',
      src: '/img/loc/lange-moma-exhibit-gallery.jpg',
      ratio: 'landscape',
    },
    {
      id: 'lange-moma-exhibit-corridor',
      title: 'Dorothea Lange 回顾展序厅通道（局部可见「The New California」单元展品）',
      photographer: 'Rolf R. Petersen',
      year: '1966年1月',
      source: 'Library of Congress, Documentation of Exhibitions Collection',
      url: 'https://www.loc.gov/item/2002698271/',
      rights:
        'LOC 条目页 Rights Advisory 原文：「Rights status not evaluated. For general information see "Copyright and Other Restrictions..." (http://lcweb.loc.gov/rr/print/195_copr.html)」，Access Advisory 为「---」，未标注查阅限制',
      credit: '资源编号 ds.05432 / LC-USZ62-76053；官方摘要「Photograph showing the introductory corridor to the Dorothea Lange exhibit including a partial view of the images from the New California exhibit.」；展览于 1966 年 1 月 24 日至 3 月 27 日在纽约现代艺术博物馆举办',
      src: '/img/loc/lange-moma-exhibit-corridor.jpg',
      ratio: 'landscape',
    },
    {
      id: 'lange-moma-exhibit-corridor-panel',
      title: 'Dorothea Lange 回顾展序厅通道（中央墙面悬挂导言展板）',
      photographer: 'Rolf R. Petersen',
      year: '1966年1月',
      source: 'Library of Congress, Documentation of Exhibitions Collection',
      url: 'https://www.loc.gov/item/2014646084/',
      rights:
        'LOC 条目页 Rights Advisory 原文：「Rights status not evaluated. For general information see "Copyright and Other Restrictions...," https://www.loc.gov/rr/print/195_copr.html」，Access Advisory 为「---」，未标注查阅限制',
      credit: '资源编号 ds.05436；官方摘要「Photograph showing the introductory corridor leading to the Dorothea Lange exhibit; title panel hangs on center wall.」；展览于 1966 年 1 月 24 日至 3 月 27 日在纽约现代艺术博物馆举办',
      src: '/img/loc/lange-moma-exhibit-corridor-panel.jpg',
      ratio: 'landscape',
    },
    {
      id: 'lange-moma-exhibit-ireland-egypt',
      title: 'Dorothea Lange 回顾展全景（「Ireland」与「Egypt」单元展品）',
      photographer: 'Rolf R. Petersen',
      year: '1966年1月',
      source: 'Library of Congress, Documentation of Exhibitions Collection',
      url: 'https://www.loc.gov/item/2014646085/',
      rights:
        'LOC 条目页 Rights Advisory 原文：「Rights status not evaluated. For general information see "Copyright and Other Restrictions...," https://www.loc.gov/rr/print/195_copr.html」，Access Advisory 为「---」，未标注查阅限制',
      credit: '资源编号 ds.05437；官方摘要「Photograph showing a general view of Dorothea Lange exhibition with images from the Ireland and Egypt exhibits.」；展览于 1966 年 1 月 24 日至 3 月 27 日在纽约现代艺术博物馆举办',
      src: '/img/loc/lange-moma-exhibit-ireland-egypt.jpg',
      ratio: 'landscape',
    },
  ],
}

/** 按 id 取照片，避免增删照片后下标错位 */
export function photoById(id: string): ArchivePhoto {
  const found = [...maierStory.photos, ...langeStory.photos].find((p) => p.id === id)
  if (!found) throw new Error('未找到照片条目：' + id)
  return found
}

/** 相遇之后：两种相遇，两种关系 */
export const encounterCompare: {
  side: 'left' | 'right'
  title: string
  name: string
  nameCn: string
  rows: { label: string; value: string }[]
  question: string
  photo: ArchivePhoto
}[] = [
  {
    side: 'left',
    title: '观察世界',
    name: 'VIVIAN MAIER',
    nameCn: '薇薇安·迈尔',
    rows: [
      { label: '相机', value: 'Rolleiflex 双镜头反光相机' },
      { label: '主要研究方向', value: '取景方式' },
      { label: '身体行为', value: '低头观察、持机、调整焦点' },
      { label: '研究关键词', value: '观察、姿态、视角' },
    ],
    question: '机械结构如何改变人的观察方式？',
    photo: photoById('maier-portrait'),
  },
  {
    side: 'right',
    title: '记录世界',
    name: 'DOROTHEA LANGE',
    nameCn: '多罗西娅·兰格',
    rows: [
      { label: '相机', value: 'Graflex 相机' },
      { label: '主要研究方向', value: '纪实摄影与记录' },
      { label: '身体行为', value: '取景、调整、曝光' },
      { label: '研究关键词', value: '记录、判断、社会' },
    ],
    question: '机械工具如何参与人与被摄者之间的关系？',
    photo: photoById('migrant-mother'),
  },
]

export const encounterClosing = [
  'Vivian Maier 的故事让我们看到，相机的结构会影响人的观察姿态。',
  'Dorothea Lange 的故事让我们看到，相机如何成为人记录社会和他人的工具。',
  '两位摄影师的经历说明，相机不是孤立的机械产品。它始终处于人与身体、人与他人、人与社会的关系之中。',
]

/** 本章资料来源 */
export const encounterSources: { label: string; url: string; note: string }[] = [
  {
    label: 'Vivian Maier 官方生平',
    url: 'https://www.vivianmaier.com/about-vivian-maier/',
    note: '生平、1952 年购入 Rolleiflex、2007 年作品被发现等时间线',
  },
  {
    label: 'Vivian Maier 官方问答',
    url: 'https://www.vivianmaier.com/frequently-asked-questions/',
    note: '她实际使用过的相机型号与档案说明',
  },
  {
    label: 'Chicago History Museum 档案',
    url: 'https://artsandculture.google.com/story/zQXxXD-dn1hgIg',
    note: '芝加哥时期摄影档案',
  },
  {
    label: 'Library of Congress《Migrant Mother》研究指南',
    url: 'https://guides.loc.gov/migrant-mother',
    note: '拍摄背景、底片规格与照片序列说明',
  },
  {
    label: 'Library of Congress 图片介绍',
    url: 'https://guides.loc.gov/migrant-mother/images',
    note: '档案编号、权利声明与使用条件',
  },
  {
    label: 'Library of Congress《移民母亲》1936 年报刊印本条目',
    url: 'https://www.loc.gov/item/96518456/',
    note: 'Midweek pictorial 第 23 页印本复制件的著录信息与 Rights & Access 区块',
  },
  {
    label: 'Library of Congress 展览记录收藏（Documentation of Exhibitions Collection）',
    url: 'https://www.loc.gov/item/2002698272/',
    note: '1966 年纽约现代艺术博物馆 Dorothea Lange 回顾展的现场记录照片及其权利声明',
  },
  {
    label: 'Museum of Modern Art 馆藏',
    url: 'https://www.moma.org/collection/works/56478',
    note: '《移民母亲》的馆藏记录',
  },
  {
    label: 'Wikimedia Commons（Vivian Maier 相关自由许可图片）',
    url: 'https://commons.wikimedia.org/wiki/Category:Vivian_Maier',
    note: '肖像、展览现场与禄来双反相机实物图的许可与署名信息',
  },
]

export const encounterImageNotice =
  '本章照片分两类。Dorothea Lange 一侧以美国国会图书馆 Prints & Photographs Division 的 Farm Security Administration/Office of War Information 黑白底片藏品为主，该馆声明这些底片属于公有领域、可自由使用，每张都标了摄影者、年代与馆藏编号；这一侧另外收录一张 1936 年报刊印本复制件，以及五张由 Rolf R. Petersen 拍摄的 1966 年纽约现代艺术博物馆回顾展现场记录照片，它们的权利状态按各自 LOC 条目页的 Rights Advisory 原文标注，未作任何扩大解释。Vivian Maier 的摄影作品本身仍受版权保护，因此这一侧只使用自由许可的相关图片，包括她的肖像、展览现场陈列与禄来双反相机实物图，图注中逐张写明摄影者、年代与许可条款。页面不使用 AI 生成画面冒充历史照片。'

window.LEVELS = [
  { name: '试一试风', sky: 0, par: 3, hint: '滑动或按方向键吹风，让它们落在同一点', map: [
    'A-o-o-B'
  ] },
  { name: '留在路口', sky: 0, par: 4, hint: '风吹向同一边，没路的就在原地等', map: [
    'A-o   B',
    '  |   |',
    '  o-o-o'
  ] },
  { name: '擦肩', sky: 0, par: 5, hint: '', map: [
    'o-o-o B',
    '|   | |',
    'A o-o-o'
  ] },
  { name: '听见风铃', sky: 1, par: 6, hint: '经过金色风铃，全部点亮后再相遇', map: [
    'A-o-o-o-B',
    '    |    ',
    '    *    '
  ] },
  { name: '兵分两路', sky: 1, par: 6, hint: '', map: [
    '*   o-o-o',
    '|   |   |',
    'o-A-o-B-o',
    '    |    ',
    '    *    '
  ] },
  { name: '隔岸回声', sky: 1, par: 10, hint: '', map: [
    '    *    ',
    '    |    ',
    'o-o-o-o-o',
    '|   |   |',
    '* A-o-B o',
    '|       |',
    'o-o-o-o-o'
  ] },
  { name: '单行的风', sky: 2, par: 6, hint: '有箭头的线，只能顺着箭头走', map: [
    'A<o-o-o-B',
    '|     ^  ',
    'o-o>*>o  '
  ] },
  { name: '星河两岸', sky: 2, par: 9, hint: '', map: [
    '*<o-o   B',
    '|   |   |',
    'o   o>o-o',
    '|   |   |',
    'A-o-o   *'
  ] },
  { name: '夜航', sky: 2, par: 12, hint: '', map: [
    '    o-o-*  ',
    '    |   v  ',
    'A-o-o-o-o-B',
    '  ^   |    ',
    '  *-o-o    '
  ] },
  { name: '破晓', sky: 3, par: 13, hint: '', map: [
    '    *   o-o',
    '    |   ^ |',
    'A-o-o-o-o *',
    '  ^   v   |',
    '  o-o-o-o-o',
    '    |   |  ',
    '    *   B  '
  ] },
  { name: '寄往明天', sky: 3, par: 14, hint: '', map: [
    '    o>o-*    ',
    '    ^   |    ',
    'o-o-o   o-o-o',
    '|   |   v   |',
    '*<o-o-o-o-o-*',
    '  |   |   |  ',
    '  A   *   B  '
  ] },
  { name: '最后半步', sky: 3, par: 14, hint: '', map: [
    'o-*-o   o-*-o',
    '|   |   |   |',
    'o   o-o-o   o',
    '^     v     |',
    'A-o   *   o-B',
    '  |   |   |  ',
    '  o-o-o-o-o  ',
    '      |      ',
    '      *      '
  ] },
  // 下方为试玩版回声篇，原始排列用于迁移旧档。章节编排见 journey.js。
  { name: '慢一拍', sky: 4, echo: true, par: 3, hint: '白鸟听这一次的风，蓝鸟听上一次的风', map: [
    'A-o-*',
    '    |',
    'B-o-o'
  ] },
  { name: '留一阵风', sky: 4, echo: true, par: 8, hint: '就算白鸟没路，也能替蓝鸟存一阵风', map: [
    '*-o-o-o-*',
    '|   |   |',
    'B-o-o-o-o',
    '|       |',
    'o-A   o-o'
  ] },
  { name: '分岔的铃', sky: 5, echo: true, par: 10, hint: '看蓝鸟脚下的金光，预判它下一拍的落点', map: [
    'o-o<o   *',
    '|   |   |',
    'A   o>o-o',
    '|   |   |',
    'o-o-B   *'
  ] },
  { name: '替我听见', sky: 5, echo: true, par: 12, hint: '', map: [
    '*-*-o   o-o',
    '|   |   | |',
    'o   *>o-o A',
    '|     |   |',
    'o-o-o-o-o-o',
    '    |   |',
    '    o-B-o'
  ] },
  { name: '绕过海湾', sky: 6, echo: true, par: 16, hint: '', map: [
    'o-o-o   A-o-B',
    '|   |   |   |',
    'o   o-o-o   *',
    '|   ^   |   |',
    'o-o-*   o-o-o',
    '  |       |',
    '  *-*-o-o>o'
  ] },
  { name: '你站过的地方', sky: 6, echo: true, par: 20, hint: '', map: [
    'o-o   o   o-o',
    '| |   |   | |',
    '* o-o-o-o>o o',
    'v   |   |   |',
    'A-o-B   o-o-*',
    '    |   |',
    '  o-o-o-o-*',
    '  |       |',
    '  *-o-o-o-o'
  ] }
];


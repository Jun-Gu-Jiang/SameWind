window.FRAGILE = [
  { name: '一线风', sky: 9, par: 4, hint: '虚线只能走一次，走过就会断', map: [
    'A~o-o-B',
    '  | |',
    '  o-*'
  ] },
  { name: '原地等你', sky: 9, par: 6, hint: '让一只鸟停在断口，等另一只追上来', map: [
    'o-A-o-o-o',
    '|   |   |',
    '*   B   o',
    '|   |   |',
    'o~o-o-*-o'
  ] },
  { name: '独木桥', sky: 9, par: 7, hint: '过桥前，看看哪一边还有风铃', map: [
    'o-o-A   B',
    '|   |   |',
    'o   o~*-o',
    '|   |   |',
    '*-o-o   o'
  ] },
  { name: '同一瞬间', sky: 9, par: 8, hint: '', map: [
    '  o-o-o-o-o',
    '  |   |   |',
    'o-o   o   o-B',
    '|     |     ~',
    'o-A-* * o-o-o',
    '    ~ | |',
    '    o-o-o'
  ] },
  { name: '穿针引线', sky: 9, par: 10, hint: '', map: [
    '  A-o-o',
    '  |   |',
    'o-o   o~*',
    '|       ~',
    'o-o   o-B',
    '  |   |',
    '  *-o-o'
  ] },
  { name: '燕尾', sky: 9, par: 12, hint: '', map: [
    'o-o-A   o-*-o',
    '|   ~   v   |',
    'o   o-o~o   o',
    '|   |   |   |',
    'o-B-o   o-o-o',
    '    |   |',
    '    *-o-*'
  ] },
  { name: '悬灯', sky: 9, par: 15, hint: '', map: [
    '  o-A-o-B-o',
    '  |   |   |',
    '*-o   o   o-o',
    '|     |     |',
    'o~o~o-o-o-o-*',
    '  |       |',
    '  o-o   o-o',
    '    ^   |',
    '    *~o-o'
  ] },
  { name: '蓝鸟的歌', sky: 9, par: 15, hint: '', map: [
    '  o>o~o-o-o',
    '  |       |',
    'o-o       o-o',
    '|           |',
    '*   o-*-o   o',
    '|   |   |   |',
    'o-o~*   A-o~o',
    '    |   |',
    '    B-o-o'
  ] },
  { name: '岸的那头', sky: 9, par: 18, hint: '', map: [
    'o-o-*~o-o-o-A',
    '|     |     |',
    'o   o-o-o   *',
    '|   |   |   |',
    'o-o-*   B-o-o',
    '~           ~',
    'o-o       o-o',
    '  |       |',
    '  o-*-o-o-o'
  ] }
];

window.EXTRA_ECHO = [
  { name: '沙漏倒转', sky: 6, echo: true, par: 16, hint: '', map: [
    '*-o-o-o-B',
    '|       |',
    'A-o   o-o',
    '  ^   |',
    '  o-o-o',
    '  |   |',
    'o-o   o-*',
    '|       |',
    'o-*-o-o-o'
  ] },
  { name: '逐浪', sky: 6, echo: true, par: 18, hint: '', map: [
    '  o-*     o-*',
    '  | |     | |',
    '*<o o-o-o-A o',
    '|     |     |',
    'o-o-B-o-o-o-o',
    '    |   |',
    '  o-o   o-o',
    '  |       |',
    '  o-o-o-*-o'
  ] },
  { name: '心跳同拍', sky: 6, echo: true, par: 21, hint: '', map: [
    '  *-o   o-o',
    '  | |   | |',
    'o-o *-o-o o-A',
    '|   |   |   |',
    'o-* o-o-o o-o',
    '  |   |   |',
    '  o-o * *-B',
    '    | | ^',
    '    o-o-o'
  ] }
];

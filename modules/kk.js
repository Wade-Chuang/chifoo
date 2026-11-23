/* 啟賦小學堂 小工具：KK 音標（kk）
 * 三段 11 課：母音 → 子音 → 實戰（看音標念單字、重音、拼字陷阱）
 * 每課：認識（音標卡＋例字＋音標拼讀）→ 練習 10 題（聽音選音標／看音標選單字／看單字選音標／聽單字選音標／重音在哪）
 * 單音與單字音檔和自然發音共用 modules/phonics_audio/（make_phonics_audio.py 產生，會讀本檔的 K('字', …)）。
 * 依 modules/MODULE_SPEC.md：只用 api，不連外部服務、不用外部圖片。
 */
(function () {
  'use strict';

  /* ================= 音標資料 ================= */
  // 例字：K('字', '音標，用空白分開每個音；ˋ 放在重音節前面', 'emoji')
  function K(w, t, em) { return { w: w, t: t.replace(/ˋ/g, 'ˋ ').split(/ +/), em: em || '' }; }

  // 音標 → 音檔 key（和 make_phonics_audio.py 的 PH_IPA 一致）
  var KEY = {
    'æ': 'ae', 'ɛ': 'eh', 'ɪ': 'ih', 'ɑ': 'ah', 'ʌ': 'uh', 'i': 'ee', 'e': 'ay', 'o': 'oh', 'u': 'oo', 'ɔ': 'aw', 'ʊ': 'uu',
    'ə': 'ax', 'ɚ': 'axr', 'ɝ': 'er', 'aɪ': 'ie', 'aʊ': 'au', 'ɔɪ': 'oy',
    'p': 'p', 'b': 'b', 't': 't', 'd': 'd', 'k': 'k', 'g': 'g', 'f': 'f', 'v': 'v', 's': 's', 'z': 'z', 'h': 'h',
    'θ': 'th', 'ð': 'dh', 'ʃ': 'sh', 'ʒ': 'zh', 'tʃ': 'ch', 'dʒ': 'j', 'm': 'm', 'n': 'n', 'ŋ': 'ng', 'l': 'l', 'r': 'r', 'w': 'w', 'j': 'y'
  };
  var VOWELS = ['æ', 'ɛ', 'ɪ', 'ɑ', 'ʌ', 'i', 'e', 'o', 'u', 'ɔ', 'ʊ', 'ə', 'ɚ', 'ɝ', 'aɪ', 'aʊ', 'ɔɪ'];
  // 容易搞混的音標（出選項用）
  var CONF = {
    'æ': ['ɛ', 'ɑ', 'ʌ', 'e'], 'ɛ': ['æ', 'e', 'ɪ'], 'ɪ': ['i', 'ɛ', 'e'], 'ɑ': ['ʌ', 'æ', 'o'], 'ʌ': ['ɑ', 'æ', 'ʊ'],
    'i': ['ɪ', 'e', 'aɪ'], 'e': ['ɛ', 'i', 'aɪ'], 'o': ['ɔ', 'u', 'aʊ'], 'u': ['ʊ', 'o', 'ʌ'], 'ɔ': ['o', 'ʌ', 'ɑ'], 'ʊ': ['u', 'ʌ', 'o'],
    'ə': ['ʌ', 'ɪ', 'ɑ'], 'ɚ': ['ɝ', 'ə', 'ɑ'], 'ɝ': ['ɚ', 'ɑ', 'ɔ'], 'aɪ': ['e', 'i', 'ɔɪ'], 'aʊ': ['o', 'ɔɪ', 'aɪ'], 'ɔɪ': ['aɪ', 'aʊ', 'o'],
    'p': ['b', 't', 'f'], 'b': ['p', 'd', 'v'], 't': ['d', 'θ', 'k'], 'd': ['t', 'ð', 'g'], 'k': ['g', 't', 'tʃ'], 'g': ['k', 'd', 'dʒ'],
    'f': ['v', 'θ', 'p'], 'v': ['f', 'b', 'ð'], 's': ['z', 'θ', 'ʃ'], 'z': ['s', 'ð', 'dʒ'], 'h': ['f', 'k', 'w'],
    'θ': ['s', 'f', 'ð'], 'ð': ['d', 'z', 'θ'], 'ʃ': ['s', 'tʃ', 'ʒ'], 'ʒ': ['ʃ', 'dʒ', 'z'], 'tʃ': ['ʃ', 'dʒ', 't'], 'dʒ': ['tʃ', 'ʒ', 'g'],
    'm': ['n', 'ŋ', 'b'], 'n': ['m', 'ŋ', 'l'], 'ŋ': ['n', 'm', 'g'], 'l': ['r', 'n', 'w'], 'r': ['l', 'w', 'ɝ'], 'w': ['r', 'v', 'j'], 'j': ['dʒ', 'w', 'l']
  };
  // 聽起來幾乎一樣（美式口音），不出「聽音選音標」的對手
  var SAME_EAR = [['ə', 'ʌ'], ['ɚ', 'ɝ'], ['ɑ', 'ɔ']];

  var SYM = {
    'æ': { tip: '嘴巴張大、嘴角往兩邊拉，介於「ㄚ」和「ㄝ」之間', ex: [K('cat', 'k æ t', '🐱'), K('map', 'm æ p', '🗺️'), K('bag', 'b æ g', '👜')] },
    'ɛ': { tip: '嘴巴半開，像短短的「ㄝ」', ex: [K('bed', 'b ɛ d', '🛏️'), K('pen', 'p ɛ n', '🖊️'), K('ten', 't ɛ n', '🔟')] },
    'ɪ': { tip: '短短的「ㄧ」，嘴巴放鬆、不要拉長', ex: [K('sit', 's ɪ t', '🪑'), K('pig', 'p ɪ g', '🐷'), K('fish', 'f ɪ ʃ', '🐟')] },
    'ɑ': { tip: '嘴巴張大往下，像「ㄚ」', ex: [K('hot', 'h ɑ t', '🔥'), K('top', 't ɑ p', '🔝'), K('box', 'b ɑ k s', '📦')] },
    'ʌ': { tip: '嘴巴微開，短短的「ㄜ」', ex: [K('cup', 'k ʌ p', '🥤'), K('sun', 's ʌ n', '☀️'), K('bus', 'b ʌ s', '🚌')] },
    'i': { tip: '長長的「ㄧ」，嘴角往兩邊拉', ex: [K('see', 's i', '👀'), K('tree', 't r i', '🌳'), K('eat', 'i t', '🍽️')] },
    'e': { tip: '從「ㄝ」滑到「ㄧ」，像「ㄟ」', ex: [K('cake', 'k e k', '🎂'), K('name', 'n e m', '📛'), K('day', 'd e', '📅')] },
    'o': { tip: '從「ㄛ」滑到「ㄨ」，像「ㄡ」', ex: [K('go', 'g o', '🟢'), K('home', 'h o m', '🏠'), K('boat', 'b o t', '⛵')] },
    'u': { tip: '長長的「ㄨ」，嘴唇嘟圓', ex: [K('zoo', 'z u', '🦁'), K('moon', 'm u n', '🌙'), K('food', 'f u d', '🍱')] },
    'ɔ': { tip: '嘴巴張圓，像「ㄛ」', ex: [K('dog', 'd ɔ g', '🐶'), K('ball', 'b ɔ l', '⚽'), K('saw', 's ɔ', '🪚')] },
    'ʊ': { tip: '短短的「ㄨ」，嘴唇不用嘟太圓', ex: [K('book', 'b ʊ k', '📚'), K('foot', 'f ʊ t', '🦶'), K('look', 'l ʊ k', '👀')] },
    'ə': { tip: '輕輕的「ㄜ」，只出現在「不念重」的地方', ex: [K('banana', 'b ə ˋn æ n ə', '🍌'), K('sofa', 'ˋs o f ə', '🛋️'), K('lemon', 'ˋl ɛ m ə n', '🍋')] },
    'ɚ': { tip: '輕輕的「ㄦ」，在不念重的地方（常是字尾 -er）', ex: [K('tiger', 'ˋt aɪ g ɚ', '🐯'), K('water', 'ˋw ɔ t ɚ', '💧'), K('sister', 'ˋs ɪ s t ɚ', '👧')] },
    'ɝ': { tip: '重重的「ㄦ」，舌頭往後捲（ir、er、ur 常念這個）', ex: [K('bird', 'b ɝ d', '🐦'), K('girl', 'g ɝ l', '👧'), K('nurse', 'n ɝ s', '👩‍⚕️')] },
    'aɪ': { tip: '從「ㄚ」滑到「ㄧ」，像「ㄞ」', ex: [K('five', 'f aɪ v', '5️⃣'), K('bike', 'b aɪ k', '🚲'), K('my', 'm aɪ', '🙋')] },
    'aʊ': { tip: '從「ㄚ」滑到「ㄨ」，像「ㄠ」', ex: [K('cow', 'k aʊ', '🐮'), K('house', 'h aʊ s', '🏠'), K('out', 'aʊ t', '🚪')] },
    'ɔɪ': { tip: '從「ㄛ」滑到「ㄧ」', ex: [K('boy', 'b ɔɪ', '👦'), K('toy', 't ɔɪ', '🧸'), K('coin', 'k ɔɪ n', '🪙')] },
    'p': { tip: '雙唇彈開，只有氣、沒有聲音', ex: [K('pig', 'p ɪ g', '🐷'), K('cup', 'k ʌ p', '🥤')] },
    'b': { tip: '雙唇彈開，喉嚨有震動', ex: [K('bed', 'b ɛ d', '🛏️'), K('bus', 'b ʌ s', '🚌')] },
    't': { tip: '舌尖彈開，只有氣、沒有聲音', ex: [K('ten', 't ɛ n', '🔟'), K('hat', 'h æ t', '🎩')] },
    'd': { tip: '舌尖彈開，喉嚨有震動', ex: [K('dog', 'd ɔ g', '🐶'), K('red', 'r ɛ d', '🔴')] },
    'k': { tip: '舌根彈開，只有氣，像輕輕的「ㄎ」', ex: [K('kite', 'k aɪ t', '🪁'), K('duck', 'd ʌ k', '🦆')] },
    'g': { tip: '舌根彈開，喉嚨有震動，像「ㄍ」', ex: [K('go', 'g o', '🟢'), K('bag', 'b æ g', '👜')] },
    'f': { tip: '上排牙齒輕碰下唇，吹氣', ex: [K('fish', 'f ɪ ʃ', '🐟'), K('phone', 'f o n', '📱')] },
    'v': { tip: '上排牙齒輕碰下唇，喉嚨震動', ex: [K('van', 'v æ n', '🚐'), K('five', 'f aɪ v', '5️⃣')] },
    's': { tip: '像蛇吐氣的「ㄙ」', ex: [K('sun', 's ʌ n', '☀️'), K('city', 'ˋs ɪ t ɪ', '🏙️')] },
    'z': { tip: '像蜜蜂嗡嗡叫，喉嚨震動', ex: [K('zoo', 'z u', '🦁'), K('nose', 'n o z', '👃')] },
    'h': { tip: '輕輕哈一口氣', ex: [K('hat', 'h æ t', '🎩'), K('home', 'h o m', '🏠')] },
    'θ': { tip: '舌尖輕咬在上下牙齒中間，吹氣', ex: [K('three', 'θ r i', '3️⃣'), K('bath', 'b æ θ', '🛁')] },
    'ð': { tip: '舌尖輕咬在牙齒中間，喉嚨震動', ex: [K('this', 'ð ɪ s', '👉'), K('mother', 'ˋm ʌ ð ɚ', '👩')] },
    'ʃ': { tip: '嘴唇嘟起來，像叫人安靜的「噓」', ex: [K('ship', 'ʃ ɪ p', '🚢'), K('fish', 'f ɪ ʃ', '🐟')] },
    'ʒ': { tip: '和 ʃ 一樣的嘴形，但喉嚨要震動', ex: [K('measure', 'ˋm ɛ ʒ ɚ', '📏'), K('treasure', 'ˋt r ɛ ʒ ɚ', '💎')] },
    'tʃ': { tip: '嘴唇嘟起，像「ㄑ」', ex: [K('chair', 'tʃ ɛ r', '🪑'), K('lunch', 'l ʌ n tʃ', '🍱')] },
    'dʒ': { tip: '嘴唇嘟起，像「ㄐ」', ex: [K('jam', 'dʒ æ m', '🍓'), K('juice', 'dʒ u s', '🧃')] },
    'm': { tip: '閉上嘴巴，用鼻子哼', ex: [K('moon', 'm u n', '🌙'), K('mom', 'm ɑ m', '👩')] },
    'n': { tip: '舌尖頂上排牙齦，用鼻子哼', ex: [K('nose', 'n o z', '👃'), K('sun', 's ʌ n', '☀️')] },
    'ŋ': { tip: '舌根頂上去，用鼻子哼，像「ㄥ」的尾巴', ex: [K('sing', 's ɪ ŋ', '🎤'), K('king', 'k ɪ ŋ', '👑')] },
    'l': { tip: '舌尖頂住上排牙齦', ex: [K('leg', 'l ɛ g', '🦵'), K('ball', 'b ɔ l', '⚽')] },
    'r': { tip: '嘴唇嘟起，舌頭往後捲、不碰上面', ex: [K('red', 'r ɛ d', '🔴'), K('rain', 'r e n', '🌧️')] },
    'w': { tip: '嘴唇嘟圓再放開，像「ㄨ」', ex: [K('we', 'w i', '🙌'), K('web', 'w ɛ b', '🕸️')] },
    'j': { tip: '像「ㄧ」很快滑過去（KK 的 j 是 y 的音！）', ex: [K('yes', 'j ɛ s', '✅'), K('you', 'j u', '🫵')] }
  };

  var SEGS = [
    { id: 'a', name: '母音', icon: '🅰️', desc: '17 個母音：短母音、長母音、雙母音' },
    { id: 'b', name: '子音', icon: '🅱️', desc: '24 個子音：有聲、無聲、鼻音' },
    { id: 'c', name: '實戰', icon: '🎯', desc: '看音標念生字、重音、拼字陷阱' }
  ];
  var LESSONS = [
    { id: 'v1', seg: 'a', title: '短母音 æ ɛ ɪ ɑ ʌ', syms: ['æ', 'ɛ', 'ɪ', 'ɑ', 'ʌ'] },
    { id: 'v2', seg: 'a', title: '長母音 i e o u ɔ', syms: ['i', 'e', 'o', 'u', 'ɔ'] },
    { id: 'v3', seg: 'a', title: 'ʊ ə ɚ ɝ', syms: ['ʊ', 'ə', 'ɚ', 'ɝ'] },
    { id: 'v4', seg: 'a', title: '雙母音 aɪ aʊ ɔɪ', syms: ['aɪ', 'aʊ', 'ɔɪ'] },
    { id: 'c1', seg: 'b', title: 'p b t d k g', syms: ['p', 'b', 't', 'd', 'k', 'g'] },
    { id: 'c2', seg: 'b', title: 'f v s z h', syms: ['f', 'v', 's', 'z', 'h'] },
    { id: 'c3', seg: 'b', title: 'θ ð ʃ ʒ tʃ dʒ', syms: ['θ', 'ð', 'ʃ', 'ʒ', 'tʃ', 'dʒ'] },
    { id: 'c4', seg: 'b', title: 'm n ŋ l r w j', syms: ['m', 'n', 'ŋ', 'l', 'r', 'w', 'j'] },
    { id: 'm1', seg: 'c', title: '看音標念單字', kind: 'read', hint: '前面學過的音標全部混在一起，看音標就念得出來！',
      words: [K('cat', 'k æ t', '🐱'), K('pen', 'p ɛ n', '🖊️'), K('fish', 'f ɪ ʃ', '🐟'), K('box', 'b ɑ k s', '📦'), K('sun', 's ʌ n', '☀️'),
        K('tree', 't r i', '🌳'), K('cake', 'k e k', '🎂'), K('boat', 'b o t', '⛵'), K('moon', 'm u n', '🌙'), K('dog', 'd ɔ g', '🐶'),
        K('book', 'b ʊ k', '📚'), K('bird', 'b ɝ d', '🐦'), K('bike', 'b aɪ k', '🚲'), K('house', 'h aʊ s', '🏠'), K('coin', 'k ɔɪ n', '🪙'),
        K('ship', 'ʃ ɪ p', '🚢'), K('three', 'θ r i', '3️⃣'), K('jam', 'dʒ æ m', '🍓'), K('king', 'k ɪ ŋ', '👑'), K('lunch', 'l ʌ n tʃ', '🍱'),
        K('rain', 'r e n', '🌧️'), K('yes', 'j ɛ s', '✅'), K('frog', 'f r ɔ g', '🐸'), K('clock', 'k l ɑ k', '🕰️'), K('star', 's t ɑ r', '⭐'),
        K('fork', 'f ɔ r k', '🍴'), K('smile', 's m aɪ l', '😊'), K('snow', 's n o', '❄️')] },
    { id: 'm2', seg: 'c', title: '兩個音節與重音 ˋ', kind: 'stress', hint: '兩個音節以上的字，KK 用「ˋ」標在念重的音節前面。念重的地方要大聲一點、長一點。',
      words: [K('tiger', 'ˋt aɪ g ɚ', '🐯'), K('water', 'ˋw ɔ t ɚ', '💧'), K('sister', 'ˋs ɪ s t ɚ', '👧'), K('mother', 'ˋm ʌ ð ɚ', '👩'),
        K('father', 'ˋf ɑ ð ɚ', '👨'), K('lemon', 'ˋl ɛ m ə n', '🍋'), K('rabbit', 'ˋr æ b ɪ t', '🐰'), K('panda', 'ˋp æ n d ə', '🐼'),
        K('zebra', 'ˋz i b r ə', '🦓'), K('doctor', 'ˋd ɑ k t ɚ', '👨‍⚕️'), K('banana', 'b ə ˋn æ n ə', '🍌'), K('hotel', 'h o ˋt ɛ l', '🏨'),
        K('today', 't ə ˋd e', '📅'), K('about', 'ə ˋb aʊ t', ''), K('begin', 'b ɪ ˋg ɪ n', '🏁'), K('away', 'ə ˋw e', '👋')] },
    { id: 'm3', seg: 'c', title: '拼字和音標不一樣', kind: 'trap', hint: '英文有些字母不發音、有些字母念別的音。看音標就不會被拼字騙！',
      words: [K('phone', 'f o n', '📱'), K('know', 'n o', '💡'), K('knee', 'n i', '🦵'), K('write', 'r aɪ t', '✍️'), K('wrong', 'r ɔ ŋ', '❌'),
        K('lamb', 'l æ m', '🐑'), K('night', 'n aɪ t', '🌙'), K('hour', 'aʊ r', '⏰'), K('city', 'ˋs ɪ t ɪ', '🏙️'), K('laugh', 'l æ f', '😂'),
        K('two', 't u', '2️⃣'), K('one', 'w ʌ n', '1️⃣'), K('ghost', 'g o s t', '👻'), K('sugar', 'ˋʃ ʊ g ɚ', '🍬')],
      notes: { phone: 'ph 念 f', know: 'k 不發音', knee: 'k 不發音', write: 'w 不發音', wrong: 'w 不發音', lamb: 'b 不發音', night: 'gh 不發音',
        hour: 'h 不發音', city: 'c 念 s', laugh: 'gh 念 f', two: 'w 不發音', one: '開頭念 w', ghost: 'h 不發音', sugar: 's 念 ʃ' } }
  ];
  var LBYID = {};
  LESSONS.forEach(function (l, i) {
    l.idx = i; l.no = i + 1; LBYID[l.id] = l;
    if (!l.words) { // 音標課：例字＝每個音標的例字
      var seen = {}; l.words = [];
      l.syms.forEach(function (s) { SYM[s].ex.forEach(function (x) { if (!seen[x.w]) { seen[x.w] = 1; l.words.push(x); } }); });
    }
  });
  var ALL = {}; // 所有例字：字 → 音標
  LESSONS.forEach(function (l) { l.words.forEach(function (x) { ALL[x.w] = x; }); });
  Object.keys(SYM).forEach(function (s) { SYM[s].ex.forEach(function (x) { ALL[x.w] = x; }); });

  /* ================= 小工具 ================= */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(a) { var o = [], s = {}; a.forEach(function (x) { if (!s[x]) { s[x] = 1; o.push(x); } }); return o; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function kk(t) { return '[' + t.join('') + ']'; }
  function kkHl(t, sym) { return '[' + t.map(function (x) { return x === sym ? '<b class="kk-hl">' + esc(x) + '</b>' : esc(x); }).join('') + ']'; }
  function sameEar(a, b) { return SAME_EAR.some(function (p) { return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a); }); }
  function phonesOf(t) { return t.filter(function (x) { return x !== 'ˋ'; }); }

  // 把音標裡某一個音換成容易搞混的音，做出「假音標」
  function fakeTs(t, focus, n) {
    var out = [], real = kk(t), idx = [];
    t.forEach(function (x, i) { if (x !== 'ˋ' && (focus ? focus.indexOf(x) >= 0 : VOWELS.indexOf(x) >= 0)) idx.push(i); });
    if (!idx.length) t.forEach(function (x, i) { if (x !== 'ˋ') idx.push(i); });
    shuffle(idx).forEach(function (i) {
      (CONF[t[i]] || []).forEach(function (c) {
        if (sameEar(t[i], c)) return; // 聽起來一樣（也常是字典收的又音），不當錯的選項
        var f = t.slice(); f[i] = c; var s = kk(f);
        if (s !== real && out.indexOf(s) < 0) out.push(s);
      });
    });
    return shuffle(out).slice(0, n);
  }
  // 重音放錯位置的版本
  function moveStress(t) {
    var ph = phonesOf(t), cur = t.indexOf('ˋ'), out = [];
    ph.forEach(function (x, i) {
      if (VOWELS.indexOf(x) < 0) return;
      var st = i; while (st > 0 && VOWELS.indexOf(ph[st - 1]) < 0 && (st - 1 > 0 && VOWELS.indexOf(ph[st - 2]) < 0 ? false : true)) st--;
      // 音節開頭：母音前面最多帶一個子音
      st = i > 0 && VOWELS.indexOf(ph[i - 1]) < 0 ? i - 1 : i;
      var f = ph.slice(); f.splice(st, 0, 'ˋ');
      var s = kk(f); if (f.indexOf('ˋ') !== cur && out.indexOf(s) < 0 && s !== kk(t)) out.push(s);
    });
    return out;
  }

  /* ================= 出題 ================= */
  function qSym(l, s) { // 聽音選音標
    var pool = (CONF[s] || []).concat(l.syms).filter(function (x) { return x !== s && !sameEar(x, s); });
    var opts = shuffle([s].concat(shuffle(uniq(pool)).slice(0, 3)));
    return { type: 'sym', tag: '聽音選音標', prompt: '聽一聽，這是哪一個音標？', key: KEY[s], ans: s, opts: opts.map(function (x) { return { v: x, label: '[' + x + ']', ipa: 1 }; }) };
  }
  function wordPool(l, x) {
    var same = l.words.map(function (y) { return y.w; }).filter(function (w) { return w !== x.w; });
    var other = Object.keys(ALL).filter(function (w) { return w !== x.w && same.indexOf(w) < 0 && ALL[w].t.length === x.t.length; });
    return shuffle(same).concat(shuffle(other));
  }
  function qReadWord(l, x) { // 看音標選單字
    var d = uniq(wordPool(l, x)).slice(0, 3);
    return { type: 'read', tag: '看音標選單字', prompt: '這個音標是哪一個字？', show: kk(x.t), word: x.w, ans: x.w,
      opts: shuffle([x.w].concat(d)).map(function (w) { return { v: w, label: w, en: 1 }; }) };
  }
  function qWordKK(l, x, listen) { // 看（聽）單字選音標
    var focus = l.syms ? l.syms : null;
    var fk = fakeTs(x.t, focus, 3);
    var all = uniq([kk(x.t)].concat(fk));
    return { type: listen ? 'hear' : 'kk', tag: listen ? '聽單字選音標' : '看單字選音標', prompt: listen ? '聽一聽，這個字的音標是哪一個？' : '這個字的音標是哪一個？',
      word: x.w, em: x.em, ans: kk(x.t), opts: shuffle(all).map(function (s) { return { v: s, label: s, ipa: 1 }; }) };
  }
  function qStress(l, x) { // 重音在哪
    var wrong = moveStress(x.t);
    return { type: 'stress', tag: '重音在哪', prompt: '聽一聽，重音（ˋ）標在哪裡才對？', word: x.w, em: x.em, ans: kk(x.t),
      opts: shuffle([kk(x.t)].concat(shuffle(wrong).slice(0, 2))).map(function (s) { return { v: s, label: s, ipa: 1 }; }) };
  }
  function buildQuiz(l) {
    var qs = [], ws = shuffle(l.words);
    if (l.syms) {
      var ss = shuffle(l.syms.filter(function (s) { return KEY[s]; }));
      for (var i = 0; i < 4; i++) qs.push(qSym(l, ss[i % ss.length]));
      // 單字題：例字裡有本課音標的
      for (var j = 0; j < 3; j++) qs.push(qReadWord(l, ws[j % ws.length]));
      for (var k = 0; k < 3; k++) qs.push(qWordKK(l, ws[(k + 3) % ws.length], k === 2));
    } else if (l.kind === 'stress') {
      for (var a = 0; a < 5; a++) qs.push(qStress(l, ws[a]));
      for (var b = 5; b < 8; b++) qs.push(qReadWord(l, ws[b]));
      for (var c = 8; c < 10; c++) qs.push(qWordKK(l, ws[c], c === 9));
    } else {
      for (var d = 0; d < 4; d++) qs.push(qReadWord(l, ws[d]));
      for (var e = 4; e < 7; e++) qs.push(qWordKK(l, ws[e], false));
      for (var f = 7; f < 10; f++) qs.push(qWordKK(l, ws[f], true));
    }
    return shuffle(qs);
  }

  /* ================= 自我檢查（測試頁用） ================= */
  function selfCheck(rounds) {
    var err = [];
    Object.keys(SYM).forEach(function (s) {
      if (!KEY[s]) err.push('沒有音檔 key：' + s);
      if (!CONF[s]) err.push('沒有易混音標：' + s);
      SYM[s].ex.forEach(function (x) { if (x.t.indexOf(s) < 0) err.push('例字不含這個音標：' + s + ' / ' + x.w + ' ' + kk(x.t)); });
    });
    Object.keys(ALL).forEach(function (w) {
      var x = ALL[w];
      x.t.forEach(function (p) { if (p !== 'ˋ' && !KEY[p]) err.push('不認得的音標：' + w + ' ' + p); });
      var nv = phonesOf(x.t).filter(function (p) { return VOWELS.indexOf(p) >= 0; }).length;
      var ns = x.t.filter(function (p) { return p === 'ˋ'; }).length;
      if (nv >= 2 && ns !== 1) err.push('兩個音節以上要有一個重音：' + w);
      if (nv < 2 && ns) err.push('單音節不用標重音：' + w);
      if (!nv) err.push('沒有母音：' + w);
    });
    // 同一個字在不同地方音標要一樣
    var tmap = {};
    LESSONS.forEach(function (l) { l.words.forEach(function (x) { if (tmap[x.w] && tmap[x.w] !== kk(x.t)) err.push('音標不一致：' + x.w); tmap[x.w] = kk(x.t); }); });
    LESSONS.forEach(function (l) {
      if (l.words.length < 10 && !l.syms) err.push(l.id + ' 例字少於 10');
      for (var r = 0; r < rounds; r++) {
        var qs = buildQuiz(l);
        if (qs.length !== 10) err.push(l.id + ' 題數 ' + qs.length);
        qs.forEach(function (q) {
          var vs = q.opts.map(function (o) { return o.v; });
          if (uniq(vs).length !== vs.length) err.push(l.id + ' ' + q.type + ' 選項重複 ' + vs.join(','));
          if (vs.indexOf(q.ans) < 0) err.push(l.id + ' ' + q.type + ' 正解不在選項');
          if (vs.length < (q.type === 'stress' ? 2 : 3)) err.push(l.id + ' ' + q.type + ' 選項太少：' + (q.word || q.ans) + ' ' + vs.join(','));
          if (q.type === 'sym') vs.forEach(function (v) { if (v !== q.ans && sameEar(v, q.ans)) err.push(l.id + ' 聽音題有聽不出差別的選項 ' + vs.join(',')); });
          if (q.type === 'read') vs.forEach(function (v) { if (v !== q.ans && ALL[v] && kk(ALL[v].t) === q.show) err.push(l.id + ' 兩個字音標一樣 ' + v); });
        });
      }
    });
    return { errors: uniq(err), lessons: LESSONS.length, symbols: Object.keys(SYM).length, words: Object.keys(ALL).length };
  }

  /* ================= 樣式 ================= */
  var CSS = '' +
    '.cfx-kk{--kk-hot:#7B5CD6;--kk-sea:#1A86A8;--kk-sun:#FFB703;--kk-good:#2E9E5B;--kk-bad:#D9483B;max-width:960px;margin:0 auto;color:var(--ink);overflow-wrap:break-word;-webkit-tap-highlight-color:transparent}' +
    '.cfx-kk *{box-sizing:border-box}' +
    '.cfx-kk .en{font-family:"Segoe UI","Arial Rounded MT Bold",Arial,sans-serif;letter-spacing:.5px}' +
    '.cfx-kk .ipa{font-family:"Segoe UI","Noto Sans","Lucida Sans Unicode","DejaVu Sans","Arial Unicode MS",sans-serif;letter-spacing:1px}' +
    '.cfx-kk .kk-card{background:var(--paper,#fff);border:2px solid var(--line);border-radius:var(--r-l,22px);padding:14px;box-shadow:var(--shadow,0 4px 14px rgba(0,0,0,.08));margin-bottom:14px}' +
    '.cfx-kk .kk-sub{color:var(--muted);font-size:14px;font-weight:700;margin:0 0 8px;line-height:1.55}' +
    '.cfx-kk .btn{min-height:46px;touch-action:manipulation}' +
    '.cfx-kk .kk-sum{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.cfx-kk .kk-sum .t{flex:1;min-width:180px;font-weight:900;font-size:17px}' +
    '.cfx-kk .kk-sum small{display:block;color:var(--muted);font-size:13px;font-weight:700}' +
    '.cfx-kk .kk-bar{height:12px;border-radius:999px;background:var(--line);overflow:hidden;margin-top:6px}.cfx-kk .kk-bar i{display:block;height:100%;background:linear-gradient(90deg,#B9A6F0,var(--kk-hot));border-radius:999px}' +
    '.cfx-kk .kk-seg h4{margin:0;font-size:18px;font-weight:900;display:flex;gap:8px;align-items:center}.cfx-kk .kk-seg h4 .n{margin-left:auto;font-size:13px;color:var(--muted)}' +
    '.cfx-kk .kk-seg p{margin:2px 0 10px;color:var(--muted);font-size:13.5px;font-weight:700}' +
    '.cfx-kk .kk-lessons{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}' +
    '@media (max-width:380px){.cfx-kk .kk-lessons{grid-template-columns:1fr 1fr;gap:8px}}' +
    '.cfx-kk .kk-ls{position:relative;min-height:84px;border-radius:16px;border:2px solid var(--line);background:var(--paper2,#f6fbf9);font:inherit;color:var(--ink);cursor:pointer;padding:10px 8px 8px;text-align:center;box-shadow:0 3px 0 var(--line);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;touch-action:manipulation}' +
    '.cfx-kk .kk-ls b{font-size:17px;font-weight:900;line-height:1.25}.cfx-kk .kk-ls small{font-size:12px;font-weight:700;color:var(--muted)}' +
    '.cfx-kk .kk-ls.done{border-color:var(--kk-good)}.cfx-kk .kk-ls.next{border-color:var(--kk-hot);box-shadow:0 3px 0 var(--kk-hot)}' +
    '.cfx-kk .kk-ls .tag{position:absolute;top:-9px;right:6px;font-size:11px;font-weight:900;padding:1px 8px;border-radius:999px;background:var(--kk-hot);color:#fff}.cfx-kk .kk-ls.done .tag{background:var(--kk-good)}' +
    '.cfx-kk .kk-ls .st{color:var(--kk-sun);font-size:13px;letter-spacing:1px}' +
    '.cfx-kk .kk-head{display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap}.cfx-kk .kk-head .nm{flex:1;min-width:150px;font-weight:900;font-size:17px}' +
    '.cfx-kk .kk-head .nm small{display:block;color:var(--muted);font-size:12.5px;font-weight:700}' +
    '.cfx-kk .kk-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px}' +
    '.cfx-kk .kk-tabs button{min-height:48px;border-radius:14px;border:2px solid var(--line);background:var(--paper,#fff);font:inherit;font-weight:900;font-size:15.5px;color:var(--ink);cursor:pointer;touch-action:manipulation}' +
    '.cfx-kk .kk-tabs button[aria-selected="true"]{background:var(--ink);color:var(--bg,#fff);border-color:var(--ink)}' +
    '.cfx-kk .kk-hw{background:#FFF3C4;border:2px solid var(--kk-sun);border-radius:14px;padding:8px 12px;font-weight:800;margin-bottom:10px}' +
    '.cfx-kk .kk-hl{color:var(--kk-hot);font-weight:900}' +
    '.cfx-kk .kk-syms{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}' +
    '.cfx-kk .kk-sym{border:2px solid var(--line);border-radius:18px;padding:10px;background:var(--paper2,#f6fbf9)}' +
    '.cfx-kk .kk-sym .top{display:flex;align-items:center;gap:10px}' +
    '.cfx-kk .kk-sym .S{font-size:44px;font-weight:700;line-height:1.1;color:var(--kk-hot);min-width:86px;text-align:center}' +
    '.cfx-kk .kk-sym .tip{flex:1;font-size:13.5px;font-weight:700;color:var(--muted);line-height:1.5}' +
    '.cfx-kk .kk-ex{display:flex;flex-direction:column;gap:6px;margin-top:8px}' +
    '.cfx-kk .kk-w{display:flex;align-items:center;gap:6px;min-height:50px;border-radius:12px;border:2px solid var(--line);background:var(--paper,#fff);font:inherit;color:var(--ink);cursor:pointer;padding:4px 8px;text-align:left;touch-action:manipulation;width:100%}' +
    '.cfx-kk .kk-w .em{font-size:22px;width:28px;text-align:center;flex:none}' +
    '.cfx-kk .kk-w .wd{font-size:18px;font-weight:800;min-width:64px}' +
    '.cfx-kk .kk-w .ipa{font-size:18px;color:var(--kk-sea);font-weight:600}' +
    '.cfx-kk .kk-w .sp{margin-left:auto;font-size:13px;font-weight:800;color:var(--muted);white-space:nowrap}' +
    '.cfx-kk .kk-big{font-size:clamp(34px,10vw,56px);font-weight:700;color:var(--kk-hot);text-align:center;line-height:1.2}' +
    '.cfx-kk .kk-note{font-size:13px;color:var(--muted);font-weight:700;margin:10px 0 0;line-height:1.55}' +
    '.cfx-kk .kk-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:12px}.cfx-kk .kk-row .btn{flex:1;min-width:130px}' +
    '.cfx-kk .kk-stage{display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap;min-height:64px;margin:8px 0}' +
    '.cfx-kk .kk-tile{min-width:42px;height:56px;padding:0 8px;border-radius:12px;border:3px solid var(--line);background:var(--paper,#fff);display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:600;color:var(--muted);transition:transform .2s,background .2s,color .2s}' +
    '.cfx-kk .kk-tile.on{background:var(--kk-hot);border-color:var(--kk-hot);color:#fff;transform:translateY(-5px)}' +
    '.cfx-kk .kk-tile.lit{color:var(--ink);border-color:var(--kk-sun);background:#FFF6DA}' +
    '.cfx-kk .kk-tile.st{min-width:20px;border:0;background:none;color:var(--kk-bad);padding:0 2px}' +
    '.cfx-kk.rm .kk-tile{transition:none}.cfx-kk.rm .kk-tile.on{transform:none}' +
    '.cfx-kk .kk-cap{text-align:center;font-weight:900;color:var(--kk-sea);min-height:24px}' +
    '.cfx-kk .kk-prog{display:flex;align-items:center;gap:8px;margin-bottom:10px;font-weight:900}' +
    '.cfx-kk .kk-dots{display:flex;gap:4px;flex:1;flex-wrap:wrap}.cfx-kk .kk-dots i{width:14px;height:14px;border-radius:50%;background:var(--line)}' +
    '.cfx-kk .kk-dots i.ok{background:var(--kk-good)}.cfx-kk .kk-dots i.bad{background:var(--kk-bad)}.cfx-kk .kk-dots i.cur{outline:3px solid var(--kk-sea);outline-offset:1px}' +
    '.cfx-kk .kk-q{text-align:center}' +
    '.cfx-kk .kk-q .tg{display:inline-block;font-size:12.5px;font-weight:900;padding:2px 10px;border-radius:999px;background:color-mix(in srgb,var(--kk-hot) 14%,var(--paper,#fff));color:var(--kk-hot)}' +
    '.cfx-kk .kk-q .pr{font-size:18px;font-weight:900;margin:6px 0 10px}' +
    '.cfx-kk .kk-q .vis{display:flex;align-items:center;justify-content:center;gap:12px;min-height:84px;margin-bottom:10px;flex-wrap:wrap}' +
    '.cfx-kk .kk-q .emo{font-size:56px;line-height:1}.cfx-kk .kk-q .qw{font-size:clamp(34px,10vw,50px);font-weight:900}' +
    '.cfx-kk .kk-q .qk{font-size:clamp(36px,11vw,54px);font-weight:600;color:var(--kk-sea);padding:2px 16px;border:3px solid var(--kk-sea);border-radius:18px;background:var(--paper,#fff)}' +
    '.cfx-kk .kk-say{width:72px;height:72px;border-radius:50%;border:3px solid var(--kk-sea);background:var(--paper,#fff);font-size:32px;cursor:pointer;box-shadow:0 4px 0 var(--kk-sea);touch-action:manipulation}' +
    '.cfx-kk .kk-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:560px;margin:0 auto}' +
    '.cfx-kk .kk-opt{min-height:64px;border-radius:16px;border:2px solid var(--line);background:var(--paper,#fff);font:inherit;font-weight:800;font-size:24px;color:var(--ink);cursor:pointer;box-shadow:0 4px 0 var(--line);touch-action:manipulation;padding:6px}' +
    '.cfx-kk .kk-opt.ipa{font-weight:600;font-size:26px}' +
    '.cfx-kk .kk-opt.ok{background:var(--kk-good);border-color:var(--kk-good);color:#fff}.cfx-kk .kk-opt.bad{background:var(--kk-bad);border-color:var(--kk-bad);color:#fff}' +
    '.cfx-kk .kk-fb{min-height:30px;font-weight:900;font-size:17px;margin:12px 0 0;text-align:center}.cfx-kk .kk-fb.ok{color:var(--kk-good)}.cfx-kk .kk-fb.bad{color:var(--kk-bad)}' +
    '.cfx-kk .kk-res{text-align:center}.cfx-kk .kk-res .big{font-size:52px;font-weight:900;line-height:1.1}' +
    '.cfx-kk .kk-res .stars{font-size:38px;letter-spacing:4px;color:var(--kk-sun)}.cfx-kk .kk-res .stars .off{color:var(--line)}.cfx-kk .kk-res .msg{font-weight:800;margin:6px 0}' +
    '.cfx-kk .kk-miss{text-align:left;max-width:520px;margin:10px auto 0;padding-left:20px}.cfx-kk .kk-miss li{margin:4px 0;font-weight:700}';

  /* ================= 介面 ================= */
  var AUDIO_BASE = ((document.currentScript && document.currentScript.src) || '').replace(/[?#].*$/, '').replace(/[^\/]*$/, '') + 'phonics_audio/';

  function render(el, api) {
    api = api || {};
    var rm = !!api.reducedMotion;
    var store = function (k) { try { return api.store ? api.store(k) : null; } catch (e) { return null; } };
    var storeSet = function (k, v) { try { if (api.storeSet) api.storeSet(k, v); } catch (e) {} };
    var beep = function (ok) { try { if (api.beep) api.beep(ok); } catch (e) {} };
    var Z = function (t) { try { return api.Z ? api.Z(t) : esc(t); } catch (e) { return esc(t); } };
    var style = document.createElement('style'); style.textContent = CSS;
    var root = document.createElement('div'); root.className = 'cfx-kk' + (rm ? ' rm' : '');
    el.appendChild(style); el.appendChild(root);

    var timers = [], runId = 0, CLIPS = {}, playing = null;
    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    function stopAll() { runId++; timers.forEach(clearTimeout); timers = []; stopClip(); try { if (api.stopSpeak) api.stopSpeak(); } catch (e) {} }
    function clip(name) { if (!CLIPS[name]) { var a = new Audio(AUDIO_BASE + name + '.mp3'); a.preload = 'auto'; CLIPS[name] = a; } return CLIPS[name]; }
    function stopClip() { if (playing) playing.end('stop'); }
    function playClip(name) {
      return new Promise(function (ok) {
        if (!root.isConnected) return ok('stop');
        stopClip();
        var a = clip(name), done = false, t;
        function end(r) {
          if (done) return; done = true; clearTimeout(t); a.onended = a.onerror = null;
          if (playing && playing.a === a) playing = null;
          if (r === 'stop') { try { a.pause(); } catch (e) {} }
          ok(r);
        }
        playing = { a: a, end: end };
        a.onended = function () { end(true); }; a.onerror = function () { end('err'); };
        t = setTimeout(function () { end(true); }, 4000);
        try { a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function () { end('err'); }); } catch (e) { end('err'); }
      });
    }
    function sayWord(w) { // 錄好的音檔，播不出來才用瀏覽器語音
      try { if (api.stopSpeak) api.stopSpeak(); } catch (e) {}
      playClip('w_' + w).then(function (r) { if (r === 'err') { try { if (api.speak) api.speak(w, 'en'); } catch (e) {} } });
    }
    function saySym(s) { if (KEY[s]) playClip('p_' + KEY[s]); }

    function prog() { var p = store('prog'); return (p && typeof p === 'object') ? p : {}; }
    function nextLesson() { var p = prog(); for (var i = 0; i < LESSONS.length; i++) if (!(p[LESSONS[i].id] && p[LESSONS[i].id].done)) return LESSONS[i]; return null; }
    function starStr(n) { var s = ''; for (var i = 0; i < 3; i++) s += i < n ? '★' : '<span class="off">★</span>'; return s; }
    function starsOf(sc, tot) { var r = sc / tot; return r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.5 ? 1 : 0; }
    function segOf(l) { return SEGS.filter(function (s) { return s.id === l.seg; })[0]; }

    /* ---------- 首頁 ---------- */
    function home() {
      stopAll();
      var p = prog(), nx = nextLesson(), done = LESSONS.filter(function (l) { return p[l.id] && p[l.id].done; }).length;
      var h = '<div class="kk-card"><div class="kk-sum"><div class="t">' + Z('已完成 ' + done + ' / ' + LESSONS.length + ' 課') +
        '<small>' + Z('KK 音標是字典上「[ ]」裡的符號，告訴你這個字怎麼念。學會了，查到生字自己就會念！建議先學完「自然發音」再來。') + '</small>' +
        '<div class="kk-bar"><i style="width:' + Math.round(done / LESSONS.length * 100) + '%"></i></div></div>';
      if (nx) h += '<button class="btn primary" data-open="' + nx.id + '">▶ ' + Z(done ? '繼續：' : '從第一課開始：') + '<span class="ipa">' + esc(nx.title) + '</span></button>';
      else h += '<b>🏆 ' + Z('全部完成，太厲害了！') + '</b>';
      h += '</div></div>';
      SEGS.forEach(function (s, si) {
        var ls = LESSONS.filter(function (l) { return l.seg === s.id; }), dn = ls.filter(function (l) { return p[l.id] && p[l.id].done; }).length;
        h += '<div class="kk-card kk-seg"><h4><span aria-hidden="true">' + s.icon + '</span>' + Z('第' + '一二三'[si] + '段　' + s.name) + '<span class="n">' + dn + ' / ' + ls.length + '</span></h4><p>' + Z(s.desc) + '</p><div class="kk-lessons">';
        ls.forEach(function (l) {
          var pr = p[l.id], cls = pr && pr.done ? ' done' : (nx === l ? ' next' : ''), tag = pr && pr.done ? '完成' : (nx === l ? '建議' : '');
          h += '<button class="kk-ls' + cls + '" data-open="' + l.id + '">' + (tag ? '<span class="tag">' + tag + '</span>' : '') +
            '<small>#' + l.no + '</small><b class="ipa">' + esc(l.title) + '</b>' +
            (pr ? '<span class="st">' + starStr(starsOf(pr.best, pr.total || 10)) + '</span>' : '<small>' + l.words.length + ' ' + Z('個字') + '</small>') + '</button>';
        });
        h += '</div></div>';
      });
      root.innerHTML = h;
      root.querySelectorAll('[data-open]').forEach(function (b) { b.onclick = function () { openLesson(b.dataset.open); }; });
    }

    /* ---------- 課程頁 ---------- */
    var cur = null, tab = 'learn';
    function openLesson(id, t) { stopAll(); cur = LBYID[id] || LESSONS[0]; storeSet('last', cur.id); tab = t || 'learn'; drawLesson(); }
    function drawLesson() {
      stopAll();
      var l = cur, s = segOf(l);
      var h = '<div class="kk-head"><button class="btn" data-home>← ' + Z('課程') + '</button><div class="nm"><small>' + s.icon + ' ' + Z(s.name + '・#' + l.no) + '</small><span class="ipa">' + esc(l.title) + '</span></div></div>';
      if (hwLesson === l) h += '<div class="kk-hw">📒 ' + Z('作業：看完認識後，到「練習」做完 10 題就完成囉！') + '</div>';
      h += '<div class="kk-tabs" role="tablist"><button role="tab" data-tab="learn" aria-selected="' + (tab === 'learn') + '">' + Z('① 認識') + '</button><button role="tab" data-tab="practice" aria-selected="' + (tab === 'practice') + '">' + Z('② 練習') + '</button></div><div data-body></div>';
      root.innerHTML = h;
      root.querySelector('[data-home]').onclick = home;
      root.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { tab = b.dataset.tab; drawLesson(); }; });
      var body = root.querySelector('[data-body]');
      if (tab === 'learn') learn(body); else practice(body);
    }

    // 一個字的「音標拼讀」舞台：一個音一個音念 → 念整個字
    function stageHtml() { return '<div class="kk-card" data-stagecard hidden><div class="kk-cap" data-cap aria-live="polite"></div><div class="kk-stage" data-stage></div></div>'; }
    function spell(body, x) {
      stopAll();
      var card = body.querySelector('[data-stagecard]'), st = body.querySelector('[data-stage]'), cap = body.querySelector('[data-cap]');
      card.hidden = false;
      st.innerHTML = x.t.map(function (p) { return p === 'ˋ' ? '<span class="kk-tile ipa st" title="重音">ˋ</span>' : '<span class="kk-tile ipa" data-p="' + esc(p) + '">' + esc(p) + '</span>'; }).join('') +
        '<span style="font-size:26px;margin:0 6px">→</span><span class="en" style="font-size:30px;font-weight:900" data-sw></span>';
      card.scrollIntoView({ block: 'nearest', behavior: rm ? 'auto' : 'smooth' });
      var tok = runId, ts = [].slice.call(st.querySelectorAll('[data-p]')), i = 0;
      ts.forEach(function (t) { clip('p_' + KEY[t.dataset.p]); }); clip('w_' + x.w);
      cap.innerHTML = Z('一個音、一個音念：') + '<span class="ipa">' + esc(kk(x.t)) + '</span>';
      (function go() {
        if (tok !== runId || !root.isConnected) return;
        if (i >= ts.length) {
          later(function () {
            ts.forEach(function (t) { t.classList.remove('lit'); t.classList.add('on'); });
            st.querySelector('[data-sw]').textContent = x.w; cap.innerHTML = Z('合起來：') + '<span class="en">' + esc(x.w) + '</span>' + (x.em ? ' ' + x.em : '');
            sayWord(x.w);
          }, 400);
          return;
        }
        ts.forEach(function (t, j) { t.classList.toggle('on', j === i); t.classList.toggle('lit', j < i); });
        var k = KEY[ts[i].dataset.p]; i++;
        playClip('p_' + k).then(function (r) { if (tok === runId && r !== 'stop') later(go, 450); });
      })();
      st.onclick = function (e) { var t = e.target.closest('[data-p]'); if (t) { stopAll(); saySym(t.dataset.p); } };
    }

    function wordBtn(x, sym) {
      return '<button class="kk-w" data-spell="' + esc(x.w) + '"><span class="em" aria-hidden="true">' + (x.em || '🔤') + '</span><span class="wd en">' + esc(x.w) + '</span>' +
        '<span class="ipa">' + (sym ? kkHl(x.t, sym) : esc(kk(x.t))) + '</span><span class="sp">▶ ' + Z('拼讀') + '</span></button>';
    }
    function learn(body) {
      var l = cur, h = '';
      if (l.syms) {
        h += '<div class="kk-card"><p class="kk-sub">' + Z('按大大的音標聽這個音；按例字會一個音一個音念給你聽，再合成整個字。紫色是這課的音標。') + '</p><div class="kk-syms">';
        l.syms.forEach(function (s) {
          var x = SYM[s];
          h += '<div class="kk-sym"><div class="top"><button class="btn S ipa" data-sym="' + esc(s) + '" aria-label="聽 ' + esc(s) + ' 的音">[' + esc(s) + ']</button><div class="tip">' + Z(x.tip) + '</div></div><div class="kk-ex">';
          x.ex.forEach(function (e) { h += wordBtn(e, s); });
          h += '</div></div>';
        });
        h += '</div><p class="kk-note">' + Z('注音只是幫你抓個大概，真正的音要多聽幾次、跟著念。' + (l.id === 'c1' || l.id === 'c2' ? 'p、t、k、h 這幾個音本來就很短、只有一點氣。' : '')) + '</p></div>';
      } else {
        h += '<div class="kk-card"><p class="kk-sub">' + Z(l.hint) + '</p>';
        if (l.kind === 'stress') h += '<div class="kk-big ipa">[ˋtaɪgɚ]</div><p class="kk-note" style="text-align:center">' + Z('tiger：ˋ 在 t 前面，所以 ti 念重，ger 念輕') + '</p>';
        h += '<div class="kk-ex">';
        l.words.forEach(function (x) {
          h += wordBtn(x) + (l.notes && l.notes[x.w] ? '<div class="kk-note" style="margin:-2px 0 4px 42px">💡 ' + Z(l.notes[x.w]) + '</div>' : '');
        });
        h += '</div></div>';
      }
      h += stageHtml();
      h += '<div class="kk-row"><button class="btn primary" data-go>' + Z('我學會了，去練習 →') + '</button></div>';
      body.innerHTML = h;
      body.querySelectorAll('[data-sym]').forEach(function (b) { b.onclick = function () { stopAll(); saySym(b.dataset.sym); }; });
      body.querySelectorAll('[data-spell]').forEach(function (b) { b.onclick = function () { spell(body, ALL[b.dataset.spell]); }; });
      body.querySelector('[data-go]').onclick = function () { tab = 'practice'; drawLesson(); };
    }

    /* ---------- 練習 ---------- */
    function practice(body) {
      var l = cur, qs = buildQuiz(l), qi = 0, res = [], locked = false;
      function play(q) { if (q.type === 'sym') playClip('p_' + q.key); else if (q.type === 'hear' || q.type === 'stress') sayWord(q.word); }
      function drawQ() {
        stopAll(); locked = false;
        var q = qs[qi];
        var h = '<div class="kk-card"><div class="kk-prog"><span>' + (qi + 1) + ' / ' + qs.length + '</span><div class="kk-dots">';
        qs.forEach(function (x, i) { h += '<i class="' + (i < res.length ? (res[i] ? 'ok' : 'bad') : (i === qi ? 'cur' : '')) + '"></i>'; });
        h += '</div></div><div class="kk-q"><span class="tg">' + Z(q.tag) + '</span><div class="pr">' + Z(q.prompt) + '</div><div class="vis">';
        if (q.type === 'read') h += '<span class="qk ipa">' + esc(q.show) + '</span>';
        else if (q.type === 'kk') h += (q.em ? '<span class="emo" aria-hidden="true">' + q.em + '</span>' : '') + '<span class="qw en">' + esc(q.word) + '</span>';
        else if (q.type === 'stress') h += (q.em ? '<span class="emo" aria-hidden="true">' + q.em + '</span>' : '') + '<span class="qw en">' + esc(q.word) + '</span><button class="kk-say" data-replay aria-label="再聽一次">🔊</button>';
        else h += '<button class="kk-say" data-replay aria-label="再聽一次">🔊</button>';
        h += '</div><div class="kk-opts">';
        q.opts.forEach(function (o) { h += '<button class="kk-opt' + (o.ipa ? ' ipa' : ' en') + '" data-v="' + esc(o.v) + '">' + esc(o.label) + '</button>'; });
        h += '</div><div class="kk-fb" data-fb aria-live="polite"></div><div class="kk-row" data-nextrow hidden><button class="btn primary" data-next>' + Z(qi < qs.length - 1 ? '下一題 →' : '看成績') + '</button></div></div></div>';
        body.innerHTML = h;
        var rp = body.querySelector('[data-replay]'); if (rp) rp.onclick = function () { play(q); };
        body.querySelectorAll('[data-v]').forEach(function (b) { b.onclick = function () { answer(b.dataset.v); }; });
        body.querySelector('[data-next]').onclick = function () { qi++; if (qi < qs.length) drawQ(); else result(); };
        if (q.type === 'sym' || q.type === 'hear' || q.type === 'stress') later(function () { play(q); }, 300);
      }
      function answer(v) {
        if (locked) return; locked = true;
        var q = qs[qi], ok = v === q.ans; res.push(ok); beep(ok);
        body.querySelectorAll('[data-v]').forEach(function (b) { b.disabled = true; if (b.dataset.v === q.ans) b.classList.add('ok'); else if (b.dataset.v === v) b.classList.add('bad'); });
        var fb = body.querySelector('[data-fb]'), x = ALL[q.word || q.ans];
        fb.className = 'kk-fb ' + (ok ? 'ok' : 'bad');
        fb.innerHTML = (ok ? '⭕ ' + Z('答對了！') : '❌ ' + Z('正確答案：')) + ' ' +
          (q.type === 'sym' ? '<span class="ipa">[' + esc(q.ans) + ']</span>' + (SYM[q.ans] ? '　' + Z(SYM[q.ans].tip) : '') :
            x ? '<span class="en">' + esc(x.w) + '</span> <span class="ipa">' + esc(kk(x.t)) + '</span>' : '');
        body.querySelector('[data-nextrow]').hidden = false;
        if (q.type === 'sym') later(function () { playClip('p_' + q.key); }, 350);
        else if (x) later(function () { sayWord(x.w); }, 350);
      }
      function result() {
        stopAll();
        var score = res.filter(Boolean).length, total = qs.length, st = starsOf(score, total);
        var p = prog(), old = p[l.id];
        p[l.id] = { best: Math.max(score, old ? old.best : 0), total: total, done: !!(old && old.done) || score >= Math.ceil(total * 0.7) };
        storeSet('prog', p);
        var rd = store('rewardDay') || {}, msg = '', give = 0;
        if (st > 0) {
          if (rd[l.id] !== today()) { rd[l.id] = today(); storeSet('rewardDay', rd); give = st; msg = '得到 ' + st + ' 顆星星！'; if (st === 3 && !rm) try { if (api.confetti) api.confetti(); } catch (e) {} }
          else msg = '這課今天已經拿過星星了，明天再來拿；也可以換下一課。';
        } else msg = '答對 5 題以上就有星星，再試一次吧！';
        var isHw = !!(hwLesson && hwLesson === l);
        if (give > 0 || isHw) {
          try { if (api.reward) api.reward({ stars: give, xp: score, reason: 'KK 音標 #' + l.no + '：' + l.title + ' 答對 ' + score + ' / ' + total + ' 題' }); } catch (e) {}
          if (isHw) msg += ' 📒 作業完成！';
        }
        var h = '<div class="kk-card kk-res"><div class="big">' + score + ' / ' + total + '</div><div class="stars">' + starStr(st) + '</div><div class="msg">' + Z(msg) + '</div>';
        var miss = qs.filter(function (q, i) { return !res[i]; });
        if (miss.length) {
          h += '<ul class="kk-miss">';
          miss.forEach(function (q) {
            var x = ALL[q.word || q.ans];
            h += '<li>' + Z(q.tag + '：') + (q.type === 'sym' ? '<span class="ipa">[' + esc(q.ans) + ']</span> <button class="btn" style="min-height:44px;padding:4px 10px" data-ps="' + esc(q.ans) + '">🔊</button>' :
              '<span class="en">' + esc(x.w) + '</span> <span class="ipa">' + esc(kk(x.t)) + '</span> <button class="btn" style="min-height:44px;padding:4px 10px" data-pw="' + esc(x.w) + '">🔊</button>') + '</li>';
          });
          h += '</ul>';
        }
        var nx = LESSONS[l.idx + 1];
        h += '<div class="kk-row"><button class="btn" data-retry>↻ ' + Z('再練一次') + '</button>' + (nx ? '<button class="btn primary" data-nxt>' + Z('下一課') + ' →</button>' : '') + '<button class="btn" data-home2>' + Z('回課程') + '</button></div></div>';
        body.innerHTML = h;
        body.querySelectorAll('[data-ps]').forEach(function (b) { b.onclick = function () { saySym(b.dataset.ps); }; });
        body.querySelectorAll('[data-pw]').forEach(function (b) { b.onclick = function () { sayWord(b.dataset.pw); }; });
        body.querySelector('[data-retry]').onclick = function () { practice(body); };
        body.querySelector('[data-home2]').onclick = home;
        var n2 = body.querySelector('[data-nxt]'); if (n2) n2.onclick = function () { openLesson(nx.id); };
      }
      drawQ();
      body.__kk = { qs: qs, answer: answer, result: result, res: res };
    }

    root.__nav = { home: home, open: openLesson, body: function () { return root.querySelector('[data-body]'); } };
    var hwLevel = (api.hw && +api.hw.level > 0) ? +api.hw.level : 0;
    var hwLesson = hwLevel ? LESSONS[hwLevel - 1] : null;
    if (hwLesson) openLesson(hwLesson.id);
    else { home(); if (hwLevel) try { if (api.toast) api.toast('找不到第 ' + hwLevel + ' 課，請選一課練習'); } catch (e) {} }
    return function cleanup() { stopAll(); root.remove(); style.remove(); };
  }

  (window.CFX = window.CFX || []).push({
    id: 'kk',
    title: 'KK 音標',
    icon: '🔡',
    grades: [3, 4, 5, 6],
    subject: '英語',
    desc: '看懂字典的音標，生字自己會念',
    render: render,
    selfCheck: selfCheck,
    _lessons: LESSONS
  });
})();

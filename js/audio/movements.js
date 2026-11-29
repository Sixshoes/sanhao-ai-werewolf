/**
 * 七樂章動態配樂定義、四大樂理曲集（MUSIC_SUITES）與 MIDI 音高轉換
 * v26.2.0 音樂人級多曲集和聲對位升級（保留 MOVEMENTS 原譜相容，新增清茗雅集／雨夜茶館爵士／書院弦歌室內樂）
 */
"use strict";

// ==================== ADAPTIVE POLYPHONIC SOUNDTRACK & REVERB ENGINE ====================
function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

// 初代多聲部清透原譜（100% 保留既有結構與參數相容）
const MOVEMENTS = {
  twilight: {
    name: "01 暮色山城（大廳主題）",
    chordsLabel: "Dadd9 — Bm11 — Gmaj9 — Asus4",
    barChords: ["Dadd9", "Bm11", "Gmaj9", "Asus4"],
    theoryTag: "D 自然大調五聲・清透原譜",
    bpm: 76,
    pads: [
      [50, 57, 64, 66],
      [47, 54, 62, 64],
      [43, 50, 57, 59],
      [45, 52, 57, 62]
    ],
    arps: [
      [62, 69, 76, 78, 74, 69, 66, 64],
      [59, 66, 74, 76, 78, 74, 71, 69],
      [55, 62, 69, 71, 74, 71, 69, 66],
      [57, 64, 69, 74, 73, 69, 64, 57]
    ],
    bells: [
      [81, null, null, null, null, null, 78, null],
      [null, null, null, null, 74, null, null, null],
      [78, null, null, null, null, null, 76, null],
      [null, null, 76, null, 73, null, null, null]
    ],
    melody: [
      [74, null, 76, null, 78, null, null, null],
      [74, null, 73, null, 69, null, null, null],
      [71, null, 74, null, 76, null, 74, null],
      [73, null, 71, null, 69, null, null, null],
      [78, null, 81, null, 83, null, 81, null],
      [78, null, 76, null, 74, null, null, null],
      [74, null, 76, null, 78, null, 81, null],
      [76, null, 74, null, 74, null, null, null]
    ],
    drums: [0, 0, 0, 0, 0, 0, 0, 0]
  },
  night: {
    name: "02 深夜迷霧（天黑懸疑）",
    chordsLabel: "Bm9 — Gmaj7#11 — Em9 — F#7sus4",
    barChords: ["Bm9", "Gmaj7(#11)", "Em9", "F#7sus4"],
    theoryTag: "B 自然小調／Lydian #11",
    bpm: 62,
    pads: [
      [35, 42, 50, 54],
      [31, 38, 47, 54],
      [28, 35, 43, 50],
      [30, 37, 42, 47]
    ],
    arps: [
      [47, null, 54, null, 59, null, 54, null],
      [43, null, 50, null, 57, null, 54, null],
      [40, null, 47, null, 54, null, 50, null],
      [42, null, 49, null, 54, null, 52, null]
    ],
    bells: [
      [78, null, 74, 73, 71, null, null, 66],
      [79, null, 78, null, 73, 74, null, null],
      [76, null, 71, null, 67, 66, null, null],
      [78, null, 76, null, 73, null, 70, null]
    ],
    melody: [
      [71, null, null, null, 74, null, null, null],
      [73, null, null, null, 71, null, 69, null],
      [67, null, null, null, 71, null, null, null],
      [70, null, null, null, 66, null, null, null],
      [74, null, 73, null, 71, null, null, null],
      [76, null, 74, null, 73, null, null, null],
      [71, null, 67, null, 66, null, 67, null],
      [70, null, 71, null, 73, null, null, null]
    ],
    drums: [1, 0, 2, 0, 0, 0, 0, 0]
  },
  day: {
    name: "03 晨光論道（白天推理）",
    chordsLabel: "Gmaj7 — A6 — Bm7 — Dadd9",
    barChords: ["Gmaj7", "A6", "Bm7", "Dadd9"],
    theoryTag: "IV — V — vi — I 晨光進行",
    bpm: 96,
    pads: [
      [43, 50, 59, 66],
      [45, 52, 61, 66],
      [47, 54, 62, 66],
      [50, 57, 64, 66]
    ],
    arps: [
      [55, 62, 71, 69, 67, 62, 66, 67],
      [57, 64, 73, 71, 69, 64, 66, 69],
      [59, 66, 74, 73, 71, 66, 69, 71],
      [50, 57, 66, 64, 62, 69, 71, 69]
    ],
    bells: [
      [null, null, 79, null, null, null, 78, null],
      [null, null, 81, null, null, null, 76, null],
      [78, null, null, null, 74, null, null, null],
      [null, null, 78, null, 81, null, null, null]
    ],
    melody: [
      [74, null, 76, null, 78, null, null, null],
      [81, null, 78, null, 76, null, null, null],
      [74, null, 71, null, 74, null, 76, null],
      [78, null, 76, null, 74, null, null, null],
      [81, null, 83, null, 86, null, 83, null],
      [81, null, 78, null, 76, null, null, null],
      [74, null, 76, null, 78, null, 81, null],
      [78, null, 76, null, 74, null, null, null]
    ],
    drums: [1, 0, 0, 3, 0, 0, 3, 0]
  },
  sheriff: {
    name: "04 上警爭鋒（警徽競選）",
    chordsLabel: "Dmaj7 — F#m7 — Bm9 — Asus4",
    barChords: ["Dmaj7", "F#m7", "Bm9", "Asus4"],
    theoryTag: "I — iii — vi — Vsus4 昂揚進行",
    bpm: 104,
    pads: [
      [50, 57, 61, 66],
      [42, 49, 57, 61],
      [47, 54, 61, 62],
      [45, 52, 57, 62]
    ],
    arps: [
      [62, 66, 69, 73, 69, 66, 74, 69],
      [54, 61, 66, 69, 66, 61, 73, 69],
      [59, 66, 71, 73, 71, 66, 74, 71],
      [57, 64, 69, 74, 73, 69, 64, 57]
    ],
    bells: [
      [86, null, null, null, 81, null, null, null],
      [85, null, null, null, 81, null, null, null],
      [83, null, null, 81, 78, null, null, null],
      [81, null, 79, null, 78, null, null, null]
    ],
    melody: [
      [74, null, 78, null, 81, null, null, null],
      [85, null, 81, null, 78, null, null, null],
      [74, null, 76, null, 78, null, 81, null],
      [76, null, null, 74, 73, null, null, null],
      [81, null, 85, null, 86, null, 85, null],
      [81, null, 78, null, 76, null, null, null],
      [74, null, 78, null, 81, null, 83, null],
      [81, null, 78, null, 74, null, null, null]
    ],
    drums: [1, 0, 3, 0, 1, 0, 3, 3]
  },
  vote: {
    name: "05 公投對決（高張力表決）",
    chordsLabel: "Bm — A — Gmaj7 — F#7",
    barChords: ["Bm", "A", "Gmaj7", "F#7"],
    theoryTag: "B 和聲小調下行低音對決",
    bpm: 116,
    pads: [
      [35, 47, 54, 59],
      [33, 45, 52, 57],
      [31, 43, 50, 55],
      [30, 42, 49, 54]
    ],
    arps: [
      [47, 54, 59, 62, 59, 54, 62, 66],
      [45, 52, 57, 61, 57, 52, 61, 64],
      [43, 50, 55, 59, 55, 50, 59, 62],
      [42, 49, 54, 58, 54, 49, 58, 61]
    ],
    bells: [
      [71, null, null, 74, null, null, 73, null],
      [69, null, null, 73, null, null, 71, null],
      [67, null, null, 71, null, null, 69, null],
      [66, null, null, 70, null, null, 73, null]
    ],
    melody: [
      [71, null, 74, null, 73, null, 71, null],
      [69, null, 73, null, 71, null, 69, null],
      [67, null, 71, null, 69, null, 67, null],
      [66, null, 70, null, 73, null, null, null],
      [78, null, 74, null, 73, null, 71, null],
      [76, null, 73, null, 71, null, 69, null],
      [74, null, 71, null, 69, null, 67, null],
      [73, null, 74, null, 70, null, null, null]
    ],
    drums: [1, 0, 3, 1, 0, 3, 1, 3]
  },
  matchpoint: {
    name: "06 茶涼聽牌（決死快鼓）",
    chordsLabel: "F#m — Em — Dmaj7 — C#7",
    barChords: ["F#m", "Em", "Dmaj7", "C#7"],
    theoryTag: "F# 弗里幾亞／和聲小調急板",
    bpm: 138,
    pads: [
      [42, 49, 54, 57],
      [40, 47, 52, 55],
      [38, 45, 50, 54],
      [37, 44, 49, 53]
    ],
    arps: [
      [54, 57, 61, 66, 61, 57, 64, 61],
      [52, 55, 59, 64, 59, 55, 62, 59],
      [50, 54, 57, 62, 57, 54, 61, 57],
      [49, 53, 56, 61, 56, 53, 60, 56]
    ],
    bells: [
      [78, null, 76, null, 73, null, 76, null],
      [76, null, 74, null, 71, null, 74, null],
      [74, null, 73, null, 69, null, 73, null],
      [73, null, 71, null, 68, null, 73, 76]
    ],
    melody: [
      [78, null, 76, 73, 76, null, 78, null],
      [76, null, 74, 71, 74, null, 76, null],
      [74, null, 73, 69, 73, null, 74, null],
      [73, null, 71, 68, 73, null, null, null],
      [81, null, 78, 76, 78, null, 81, null],
      [79, null, 76, 74, 76, null, 79, null],
      [78, null, 74, 73, 74, null, 78, null],
      [77, null, 73, 71, 73, null, 76, null]
    ],
    drums: [1, 3, 1, 3, 1, 2, 1, 3]
  },
  finale: {
    name: "07 雲開見月（終局謝幕）",
    chordsLabel: "Dmaj9 — Gmaj9 — Em9 — Asus4",
    barChords: ["Dmaj9", "Gmaj9", "Em9", "Asus4"],
    theoryTag: "D 大調九和弦溫暖終止式",
    bpm: 80,
    pads: [
      [50, 57, 62, 66],
      [43, 50, 59, 66],
      [40, 47, 55, 62],
      [45, 52, 57, 64]
    ],
    arps: [
      [50, 57, 62, 64, 66, 69, 74, 78],
      [43, 50, 55, 59, 62, 66, 71, 74],
      [40, 47, 52, 55, 59, 62, 67, 71],
      [45, 52, 57, 62, 64, 69, 74, 76]
    ],
    bells: [
      [86, null, null, null, 81, null, null, null],
      [83, null, null, null, 78, null, null, null],
      [79, null, null, null, 74, null, null, null],
      [81, null, 80, null, 81, null, null, null]
    ],
    melody: [
      [74, null, 78, null, 81, null, null, null],
      [83, null, 81, null, 78, null, null, null],
      [76, null, 79, null, 78, null, 74, null],
      [76, null, null, null, 73, null, null, null],
      [78, null, 81, null, 86, null, null, null],
      [83, null, 81, null, 78, null, 74, null],
      [76, null, 74, null, 71, null, 74, null],
      [76, null, 74, null, 74, null, null, null]
    ],
    drums: [1, 0, 0, 0, 2, 0, 0, 0]
  }
};

// ==================== v26.2.0 MUSICIAN-GRADE MULTI-REPERTOIRE SUITES ====================
// Drum codes: 0=rest, 1=deep(堂鼓/Kick), 2=ghost-deep, 3=wood(木魚/茶板), 4=rim(清脆鼓邊), 5=brush(爵士鋼刷)
const MUSIC_SUITES = {
  classic: {
    id: "classic",
    label: "山城原譜",
    subLabel: "清透五聲・八小節賦格",
    swing: 0.50,
    strumMs: 12,
    enableMelodyFromBar: 1,
    movements: MOVEMENTS
  },

  qingming: {
    id: "qingming",
    label: "清茗雅集",
    subLabel: "宮商羽調・四五度疊置",
    swing: 0.51,
    strumMs: 16,
    enableMelodyFromBar: 0,
    movements: {
      twilight: {
        name: "01 暮色松風（清茗宮調）",
        chordsLabel: "D6/9 — F#m7(11) — Gmaj9(#11) — Asus4(add9)",
        barChords: ["D6/9", "F#m7(11)", "Gmaj9(#11)", "Asus4(add9)"],
        theoryTag: "D 宮調雅樂・四度疊置開離配置",
        bpm: 74,
        bass: [
          [38, null, null, null, 45, null, null, null],
          [42, null, null, null, 49, null, null, null],
          [43, null, null, null, 50, null, null, null],
          [45, null, null, null, 52, null, 49, null]
        ],
        pads: [
          [54, 59, 64, 69],
          [52, 57, 61, 66],
          [54, 59, 61, 69],
          [52, 57, 62, 66]
        ],
        arps: [
          [62, 66, 69, 74, null, 76, 74, 69],
          [61, 66, 69, 73, null, 76, 73, 66],
          [59, 62, 66, 73, null, 74, 71, 66],
          [57, 62, 64, 69, 74, null, 69, 64]
        ],
        bells: [
          [86, null, null, null, 81, null, null, null],
          [null, null, 85, null, null, null, 78, null],
          [83, null, null, null, 85, null, null, null],
          [81, null, null, 76, null, null, null, null]
        ],
        melody: [
          [null, null, 74, null, 76, 78, 81, null],
          [78, null, 76, null, 73, null, null, null],
          [null, null, 71, 74, 78, null, 76, null],
          [74, null, 69, null, null, null, null, null],
          [null, null, 81, null, 83, 81, 78, null],
          [76, null, 78, null, 73, null, null, null],
          [71, null, 73, 74, 78, null, 76, null],
          [74, null, null, null, 74, null, null, null]
        ],
        drums: [0, 0, 0, 0, 3, 0, 0, 0]
      },
      night: {
        name: "02 夜雨聽泉（羽調變徵）",
        chordsLabel: "Bm(add9) — Gmaj7(#11) — Em9 — F#7sus4(b9)",
        barChords: ["Bm(add9)", "Gmaj7(#11)", "Em9", "F#7sus4(b9)"],
        theoryTag: "B 羽調加變徵・導音半音解決",
        bpm: 60,
        bass: [
          [35, null, null, null, 42, null, null, null],
          [31, null, null, null, 38, null, null, null],
          [40, null, null, null, 47, null, null, null],
          [30, null, null, null, 37, null, 42, null]
        ],
        pads: [
          [54, 57, 61, 62],
          [54, 59, 61, 66],
          [55, 59, 62, 66],
          [52, 59, 61, 67]
        ],
        arps: [
          [59, null, 62, 66, null, 61, 59, null],
          [55, null, 59, 61, null, 66, 62, null],
          [52, null, 59, 62, null, 66, 59, null],
          [54, null, 59, 61, null, 67, 66, null]
        ],
        bells: [
          [83, null, null, 78, null, null, 73, null],
          [85, null, null, 83, null, null, 78, null],
          [79, null, null, 78, null, null, 74, null],
          [79, null, 78, null, 73, null, 70, null]
        ],
        melody: [
          [null, null, 71, null, 73, 74, 78, null],
          [73, null, null, null, 71, null, 69, null],
          [67, null, 71, null, 74, null, 71, null],
          [70, null, 71, null, 66, null, null, null],
          [78, null, 76, null, 74, null, 73, null],
          [74, null, 73, null, 71, null, 66, null],
          [67, null, 71, null, 74, null, 76, null],
          [73, null, 70, null, 71, null, null, null]
        ],
        drums: [1, 0, 0, 0, 2, 0, 3, 0]
      },
      day: {
        name: "03 晴窗煮茗（徵調清談）",
        chordsLabel: "Gmaj9 — A6/9 — Bm11 — D6/9/F#",
        barChords: ["Gmaj9", "A6/9", "Bm11", "D6/9/F#"],
        theoryTag: "G 徵調轉位低音順階上行",
        bpm: 92,
        bass: [
          [43, null, null, 50, 43, null, 50, null],
          [45, null, null, 52, 45, null, 52, null],
          [47, null, null, 54, 47, null, 45, null],
          [42, null, null, 50, 45, null, 42, null]
        ],
        pads: [
          [54, 59, 62, 69],
          [54, 59, 61, 64],
          [54, 57, 62, 64],
          [54, 59, 62, 64]
        ],
        arps: [
          [59, 62, 66, 69, null, 71, 69, 66],
          [61, 64, 66, 69, null, 73, 69, 66],
          [59, 62, 66, 71, null, 74, 71, 66],
          [62, 66, 69, 74, null, 73, 69, 66]
        ],
        bells: [
          [83, null, null, null, 78, null, null, null],
          [85, null, null, null, 81, null, null, null],
          [86, null, null, null, 81, null, null, null],
          [81, null, 78, null, 74, null, null, null]
        ],
        melody: [
          [71, null, 74, 76, 78, null, 74, null],
          [76, null, 73, null, 69, null, null, null],
          [71, null, 74, null, 78, 81, 78, null],
          [76, null, 74, null, 69, null, null, null],
          [83, null, 81, 78, 76, null, 74, null],
          [76, null, 78, 81, 73, null, null, null],
          [71, null, 74, 76, 78, null, 81, null],
          [78, null, 76, null, 74, null, null, null]
        ],
        drums: [1, 0, 3, 0, 2, 0, 4, 0]
      },
      sheriff: {
        name: "04 竹院論劍（商調昂揚）",
        chordsLabel: "Dmaj9 — E9sus4 — F#m11 — A13sus4",
        barChords: ["Dmaj9", "E9sus4", "F#m11", "A13sus4"],
        theoryTag: "Dorian II9sus4 調式互換昂揚進行",
        bpm: 102,
        bass: [
          [38, null, 45, null, 38, null, 45, null],
          [40, null, 47, null, 40, null, 47, null],
          [42, null, 49, null, 42, null, 49, null],
          [45, null, 52, null, 45, 47, 49, null]
        ],
        pads: [
          [54, 57, 61, 64],
          [54, 57, 59, 62],
          [52, 57, 61, 64],
          [55, 59, 62, 66]
        ],
        arps: [
          [62, 66, 69, 73, 74, null, 69, 66],
          [62, 66, 69, 71, 74, null, 71, 66],
          [61, 64, 69, 73, 76, null, 73, 69],
          [59, 62, 67, 71, 74, 73, 69, 64]
        ],
        bells: [
          [86, null, null, null, 81, null, null, null],
          [86, null, null, 83, 78, null, null, null],
          [85, null, null, null, 81, null, null, null],
          [83, null, 81, null, 78, null, null, null]
        ],
        melody: [
          [74, null, 78, 81, 85, null, 81, null],
          [83, null, 81, 78, 74, null, null, null],
          [73, null, 76, 78, 81, null, 76, null],
          [79, null, 78, 74, 76, null, null, null],
          [86, null, 85, 81, 78, null, 81, null],
          [83, null, 81, 78, 76, null, 74, null],
          [73, null, 76, 81, 85, null, 81, null],
          [79, null, 78, null, 74, null, null, null]
        ],
        drums: [1, 0, 3, 0, 1, 0, 4, 3]
      },
      vote: {
        name: "05 明鏡問心（雅樂羽調對峙）",
        chordsLabel: "Bm11 — Amaj9/C# — Gmaj7(#11) — F#7(b13)",
        barChords: ["Bm11", "Amaj9/C#", "Gmaj7(#11)", "F#7(b13)"],
        theoryTag: "反向對位：低音上行 vs 導音下行",
        bpm: 114,
        bass: [
          [35, null, 42, 35, null, 42, 47, null],
          [37, null, 45, 37, null, 45, 49, null],
          [43, null, 50, 43, null, 50, 47, null],
          [42, null, 49, 42, null, 46, 49, null]
        ],
        pads: [
          [54, 57, 62, 64],
          [56, 59, 61, 64],
          [54, 59, 61, 66],
          [52, 58, 62, 66]
        ],
        arps: [
          [59, 62, 66, 69, 66, 62, 71, 66],
          [61, 64, 68, 71, 68, 64, 73, 68],
          [59, 62, 66, 73, 69, 66, 74, 69],
          [58, 62, 66, 70, 66, 62, 73, 70]
        ],
        bells: [
          [83, null, null, 78, null, null, 74, null],
          [80, null, null, 76, null, null, 73, null],
          [78, null, null, 73, null, null, 74, null],
          [78, null, null, 74, null, null, 70, null]
        ],
        melody: [
          [71, null, 74, 78, 76, null, 74, null],
          [76, null, 80, 76, 73, null, 71, null],
          [74, null, 73, 71, 78, null, 74, null],
          [70, null, 74, 73, 66, null, null, null],
          [83, null, 78, 74, 76, null, 78, null],
          [80, null, 76, 73, 71, null, 68, null],
          [71, null, 73, 74, 78, null, 74, null],
          [73, null, 70, null, 71, null, null, null]
        ],
        drums: [1, 0, 4, 1, 0, 3, 1, 4]
      },
      matchpoint: {
        name: "06 驚濤聽牌（羽調急板）",
        chordsLabel: "F#m11 — Dmaj7(#11) — Bm9 — C#7(b9)",
        barChords: ["F#m11", "Dmaj7(#11)", "Bm9", "C#7(b9)"],
        theoryTag: "F# 小調切分急板・屬七降九張力",
        bpm: 134,
        bass: [
          [42, 42, 49, 42, 54, 49, 42, 40],
          [38, 38, 45, 38, 50, 45, 38, 37],
          [35, 35, 42, 35, 47, 42, 35, 38],
          [37, 37, 44, 37, 49, 44, 41, 44]
        ],
        pads: [
          [52, 57, 61, 64],
          [54, 57, 61, 68],
          [54, 57, 61, 62],
          [53, 59, 61, 62]
        ],
        arps: [
          [54, 61, 64, 69, 64, 61, 66, 61],
          [54, 61, 66, 68, 66, 61, 69, 66],
          [54, 59, 62, 66, 62, 59, 69, 62],
          [53, 59, 62, 68, 62, 59, 65, 59]
        ],
        bells: [
          [78, null, 81, null, 76, null, 78, null],
          [80, null, 78, null, 73, null, 78, null],
          [74, null, 78, null, 73, null, 74, null],
          [77, null, 74, null, 73, null, 68, null]
        ],
        melody: [
          [78, null, 81, 78, 76, null, 73, null],
          [80, null, 78, 76, 73, null, 74, null],
          [71, null, 74, 78, 76, null, 74, null],
          [73, null, 74, 71, 68, null, null, null],
          [85, null, 81, 78, 80, null, 81, null],
          [80, null, 78, 74, 73, null, 78, null],
          [74, null, 78, 81, 78, null, 74, null],
          [77, null, 74, 73, 78, null, null, null]
        ],
        drums: [1, 4, 3, 1, 2, 4, 1, 3]
      },
      finale: {
        name: "07 雲開茶暖（宮調終章）",
        chordsLabel: "Dmaj9 — Bm11 — Gmaj9(#11) — A13sus4",
        barChords: ["Dmaj9", "Bm11", "Gmaj9(#11)", "A13sus4"],
        theoryTag: "D 宮調寬廣九和弦圓滿解決",
        bpm: 78,
        bass: [
          [38, null, null, null, 45, null, null, null],
          [47, null, null, null, 42, null, null, null],
          [43, null, null, null, 50, null, null, null],
          [45, null, null, null, 52, null, 45, null]
        ],
        pads: [
          [54, 57, 61, 64],
          [54, 57, 62, 64],
          [54, 59, 61, 66],
          [55, 59, 62, 66]
        ],
        arps: [
          [62, 66, 69, 73, 74, 76, 78, null],
          [59, 62, 66, 69, 73, 74, 76, null],
          [55, 59, 62, 66, 73, 74, 78, null],
          [57, 62, 66, 69, 74, 73, 69, null]
        ],
        bells: [
          [86, null, null, null, 81, null, null, null],
          [85, null, null, null, 78, null, null, null],
          [83, null, null, null, 85, null, null, null],
          [81, null, 78, null, 74, null, null, null]
        ],
        melody: [
          [74, null, 78, null, 81, 85, 86, null],
          [85, null, 81, null, 78, null, 74, null],
          [71, null, 74, 78, 85, null, 83, null],
          [81, null, 78, null, 76, null, null, null],
          [78, null, 81, null, 86, null, 85, null],
          [81, null, 78, null, 74, null, null, null],
          [71, null, 74, 76, 78, null, 81, null],
          [76, null, 74, null, 74, null, null, null]
        ],
        drums: [1, 0, 0, 0, 5, 0, 0, 0]
      }
    }
  },

  jazz: {
    id: "jazz",
    label: "雨夜茶館",
    subLabel: "爵士七九・Swing 56%",
    swing: 0.56,
    strumMs: 14,
    enableMelodyFromBar: 0,
    movements: {
      twilight: {
        name: "01 微醺焙茶（Neo-Soul 爵士）",
        chordsLabel: "Dmaj9 — C#m7(b5)/F#7(b13) — Bm9 — Gm9/C13",
        barChords: ["Dmaj9", "F#7(b13)", "Bm9", "C13 (Backdoor)"],
        theoryTag: "無根音導音配置＋後門終止式 (bVII13 → Imaj9)",
        bpm: 82,
        bass: [
          [38, null, 42, null, 45, null, 49, null],
          [37, null, 43, null, 42, null, 46, null],
          [47, null, 45, null, 42, null, 44, null],
          [43, null, 46, null, 36, null, 37, null]
        ],
        pads: [
          [54, 57, 61, 64],
          [52, 58, 62, 66],
          [50, 57, 61, 66],
          [52, 58, 62, 69]
        ],
        arps: [
          [66, null, 64, 61, null, 69, 66, null],
          [64, null, 62, 58, null, 66, 62, null],
          [61, null, 62, 66, null, 69, 66, null],
          [62, null, 65, 69, null, 64, 62, null]
        ],
        bells: [
          [null, null, 76, null, null, 73, null, null],
          [null, null, 74, null, null, 70, null, null],
          [null, null, 73, null, null, 74, null, null],
          [null, null, 77, null, 76, null, 74, null]
        ],
        melody: [
          [null, 78, 76, 73, 74, null, 69, null],
          [null, 76, 74, 70, 71, null, null, null],
          [null, 73, 74, 78, 76, 73, 71, null],
          [70, null, 74, 76, 73, null, null, null],
          [null, 81, 78, 76, 73, null, 74, null],
          [null, 79, 78, 74, 70, null, 74, null],
          [73, null, 74, 78, 81, null, 78, null],
          [77, null, 76, 74, 73, null, null, null]
        ],
        drums: [1, 0, 5, 4, 2, 0, 5, 0]
      },
      night: {
        name: "02 午夜藍調（Noir Ballad）",
        chordsLabel: "Bm9 — E9(#11) — Gmaj9 — F#7(#9b13)",
        barChords: ["Bm9", "E9(#11)", "Gmaj9", "F#7(#9b13)"],
        theoryTag: "Lydian Dominant #11 ＋ Altered 屬七變化延伸",
        bpm: 66,
        bass: [
          [35, null, null, 42, 47, null, 42, null],
          [40, null, null, 47, 44, null, 40, null],
          [43, null, null, 50, 47, null, 43, null],
          [42, null, null, 49, 46, null, 37, null]
        ],
        pads: [
          [54, 57, 61, 62],
          [56, 59, 62, 66],
          [54, 59, 62, 69],
          [52, 58, 62, 69]
        ],
        arps: [
          [61, null, 62, 66, null, 69, 66, null],
          [62, null, 66, 70, null, 68, 66, null],
          [62, null, 66, 69, null, 71, 66, null],
          [62, null, 69, 70, null, 66, 58, null]
        ],
        bells: [
          [78, null, null, null, 73, null, null, null],
          [78, null, null, 76, 70, null, null, null],
          [81, null, null, null, 78, null, null, null],
          [81, null, 74, null, 70, null, null, null]
        ],
        melody: [
          [null, null, 73, 74, 78, null, 73, null],
          [70, null, 74, null, 68, null, null, null],
          [null, null, 71, 74, 81, null, 78, null],
          [74, null, 69, 70, 66, null, null, null],
          [78, null, 81, 78, 74, null, 73, null],
          [76, null, 78, 70, 74, null, null, null],
          [71, null, 74, 78, 81, null, 79, null],
          [78, null, 74, 70, 71, null, null, null]
        ],
        drums: [1, 0, 5, 0, 0, 5, 4, 0]
      },
      day: {
        name: "03 午後拿鐵（Bossa-Swing 推理）",
        chordsLabel: "Gmaj9 — F#7(b13) — Bm9 — E13",
        barChords: ["Gmaj9", "F#7(b13)", "Bm9", "E13"],
        theoryTag: "IVmaj9 — V7/vi — vi9 — II13 爵士茶館循環",
        bpm: 94,
        bass: [
          [43, null, 47, null, 50, null, 45, null],
          [42, null, 46, null, 49, null, 48, null],
          [47, null, 42, null, 45, null, 47, null],
          [40, null, 44, null, 47, null, 42, null]
        ],
        pads: [
          [54, 59, 62, 69],
          [52, 58, 62, 66],
          [54, 57, 61, 66],
          [56, 59, 62, 69]
        ],
        arps: [
          [62, null, 66, 69, null, 66, 62, null],
          [62, null, 66, 70, null, 66, 64, null],
          [61, null, 62, 66, null, 69, 66, null],
          [62, null, 68, 69, null, 66, 62, null]
        ],
        bells: [
          [null, 81, null, null, 78, null, null, null],
          [null, 78, null, null, 74, null, null, null],
          [null, 78, null, null, 73, null, null, null],
          [null, 81, null, 76, null, 74, null, null]
        ],
        melody: [
          [78, null, 74, 71, 69, null, 71, null],
          [74, null, 70, 73, 66, null, null, null],
          [73, null, 74, 78, 81, null, 78, null],
          [76, null, 73, 68, 71, null, null, null],
          [81, null, 78, 74, 78, null, 83, null],
          [82, null, 78, 74, 73, null, null, null],
          [74, null, 78, 81, 78, null, 76, null],
          [73, null, 76, 74, 71, null, null, null]
        ],
        drums: [1, 5, 4, 5, 2, 5, 4, 5]
      },
      sheriff: {
        name: "04 警徽即興（Upbeat Jazz-Funk）",
        chordsLabel: "Em9 — A13 — F#m11 — B7(b9b13)",
        barChords: ["Em9", "A13", "F#m11", "B7(b9b13)"],
        theoryTag: "ii9 — V13 — iii11 — VI7(alt) 經典 Turnaround",
        bpm: 106,
        bass: [
          [40, null, 43, null, 47, null, 44, null],
          [45, null, 49, null, 52, null, 43, null],
          [42, null, 45, null, 49, null, 46, null],
          [47, null, 51, null, 42, null, 41, null]
        ],
        pads: [
          [55, 59, 62, 66],
          [55, 61, 64, 66],
          [52, 57, 61, 64],
          [51, 57, 60, 67]
        ],
        arps: [
          [59, 62, null, 66, 64, null, 62, 59],
          [61, 64, null, 66, 69, null, 66, 61],
          [57, 61, null, 64, 69, null, 64, 61],
          [57, 60, null, 63, 67, null, 63, 60]
        ],
        bells: [
          [78, null, null, 74, null, null, 79, null],
          [78, null, null, 73, null, null, 76, null],
          [81, null, null, 76, null, null, 73, null],
          [79, null, null, 75, null, 72, null, null]
        ],
        melody: [
          [74, 76, null, 78, 79, null, 74, null],
          [78, 76, null, 73, 69, null, null, null],
          [73, 76, null, 81, 78, null, 76, null],
          [75, null, 79, 75, 72, null, null, null],
          [79, null, 78, 74, 76, null, 79, null],
          [81, null, 78, 76, 73, null, null, null],
          [76, null, 81, 78, 76, null, 73, null],
          [75, null, 72, 71, 67, null, null, null]
        ],
        drums: [1, 5, 4, 1, 5, 4, 2, 5]
      },
      vote: {
        name: "05 半音追擊（三全音代理下行）",
        chordsLabel: "Bm9 — Bb9(#11) — Amaj9 — Ab7(#11)",
        barChords: ["Bm9", "Bb9(#11)", "Amaj9", "Ab7(#11)"],
        theoryTag: "半音下行 Walking Bass ＋ 三全音代理屬七",
        bpm: 118,
        bass: [
          [47, null, 42, null, 45, null, 47, null],
          [46, null, 41, null, 44, null, 46, null],
          [45, null, 40, null, 44, null, 45, null],
          [44, null, 39, null, 42, null, 46, null]
        ],
        pads: [
          [54, 57, 61, 62],
          [52, 56, 60, 62],
          [56, 59, 61, 64],
          [54, 58, 60, 62]
        ],
        arps: [
          [61, 62, null, 66, 69, null, 66, 62],
          [60, 62, null, 64, 68, null, 64, 60],
          [59, 61, null, 64, 68, null, 64, 61],
          [58, 60, null, 62, 66, null, 62, 60]
        ],
        bells: [
          [78, null, null, 73, null, null, 74, null],
          [76, null, null, 72, null, null, 74, null],
          [76, null, null, 73, null, null, 71, null],
          [74, null, null, 72, null, null, 78, null]
        ],
        melody: [
          [73, null, 74, 78, 76, null, 74, null],
          [76, null, 74, 72, 68, null, null, null],
          [73, null, 76, 80, 76, null, 73, null],
          [74, null, 72, 70, 74, null, null, null],
          [81, null, 78, 74, 73, null, 74, null],
          [80, null, 76, 74, 72, null, null, null],
          [76, null, 73, 71, 73, null, 76, null],
          [78, null, 74, 72, 70, null, null, null]
        ],
        drums: [1, 5, 4, 1, 5, 4, 1, 5]
      },
      matchpoint: {
        name: "06 終盤融合（Modal Jazz-Fusion）",
        chordsLabel: "F#m9 — Gmaj7(#11) — Em9 — F7(#11)",
        barChords: ["F#m9", "Gmaj7(#11)", "Em9", "F7(#11)"],
        theoryTag: "Chick Corea 風小調與 bII7(#11) 雙三全音張力",
        bpm: 136,
        swing: 0.52,
        bass: [
          [42, 42, 49, 42, 45, 42, 49, 42],
          [43, 43, 50, 43, 47, 43, 50, 42],
          [40, 40, 47, 40, 43, 40, 47, 40],
          [41, 41, 48, 41, 47, 45, 43, 41]
        ],
        pads: [
          [52, 57, 61, 68],
          [54, 59, 61, 66],
          [55, 59, 62, 66],
          [53, 57, 59, 63]
        ],
        arps: [
          [61, 64, 68, 69, 68, 64, 73, 68],
          [61, 66, 69, 71, 69, 66, 73, 69],
          [59, 62, 66, 71, 66, 62, 69, 66],
          [59, 63, 67, 71, 67, 63, 69, 65]
        ],
        bells: [
          [80, null, 76, null, 73, null, 80, null],
          [83, null, 78, null, 73, null, 81, null],
          [78, null, 74, null, 71, null, 78, null],
          [79, null, 75, null, 71, null, 77, null]
        ],
        melody: [
          [80, null, 78, 76, 73, null, 76, null],
          [78, null, 81, 78, 73, null, null, null],
          [74, null, 78, 76, 71, null, 74, null],
          [79, null, 77, 75, 71, null, null, null],
          [85, null, 81, 80, 76, null, 80, null],
          [83, null, 81, 78, 73, null, 78, null],
          [78, null, 76, 74, 71, null, 74, null],
          [77, null, 75, 71, 73, null, null, null]
        ],
        drums: [1, 5, 4, 1, 5, 4, 1, 4]
      },
      finale: {
        name: "07 散場餘韻（小調下屬溫柔解決）",
        chordsLabel: "Gmaj9 — Gm6/9 — F#m11/B7(b9) — Em9/A13(b9)",
        barChords: ["Gmaj9", "Gm6/9", "F#m11 → B7(b9)", "Em9 → A13(b9)"],
        theoryTag: "IVmaj9 → ivm6/9 小調下屬借用與溫暖終止",
        bpm: 76,
        bass: [
          [43, null, null, null, 50, null, null, null],
          [43, null, null, null, 46, null, null, null],
          [42, null, null, null, 47, null, null, null],
          [40, null, null, null, 45, null, 38, null]
        ],
        pads: [
          [54, 59, 62, 69],
          [52, 58, 62, 69],
          [52, 57, 60, 66],
          [55, 58, 61, 66]
        ],
        arps: [
          [59, 62, 66, 69, null, 74, 69, 66],
          [58, 62, 64, 69, null, 74, 69, 64],
          [57, 61, 64, 66, null, 72, 66, 63],
          [59, 62, 66, 69, null, 67, 66, 61]
        ],
        bells: [
          [86, null, null, null, 81, null, null, null],
          [86, null, null, null, 82, null, null, null],
          [81, null, null, null, 75, null, null, null],
          [78, null, 76, null, 74, null, null, null]
        ],
        melody: [
          [74, null, 78, 81, 83, null, 81, null],
          [82, null, 81, 79, 74, null, null, null],
          [76, null, 81, 78, 75, null, 72, null],
          [74, null, 76, 73, 74, null, null, null],
          [83, null, 81, 78, 74, null, 78, null],
          [82, null, 79, 76, 74, null, null, null],
          [73, null, 76, 78, 75, null, 78, null],
          [76, null, 73, null, 74, null, null, null]
        ],
        drums: [1, 0, 5, 0, 2, 0, 5, 0]
      }
    }
  },

  chamber: {
    id: "chamber",
    label: "書院弦歌",
    subLabel: "新古典鋼琴・獨奏提琴",
    swing: 0.50,
    strumMs: 18,
    enableMelodyFromBar: 0,
    movements: {
      twilight: {
        name: "01 薄暮書院（斜線和弦室內樂）",
        chordsLabel: "Gmaj9 — A/G — F#m7(11) — Bm9",
        barChords: ["Gmaj9", "A/G (Lydian Slash)", "F#m7(11)", "Bm9"],
        theoryTag: "坂本龍一／久石讓風 G 持續低音斜線和聲",
        bpm: 72,
        bass: [
          [43, null, null, null, 50, null, null, null],
          [43, null, null, null, 50, null, null, null],
          [42, null, null, null, 49, null, null, null],
          [35, null, null, null, 42, null, 47, null]
        ],
        pads: [
          [54, 59, 62, 69],
          [57, 61, 64, 69],
          [52, 57, 61, 64],
          [54, 57, 61, 62]
        ],
        arps: [
          [55, 62, 66, 71, 74, 71, 66, 62],
          [55, 61, 64, 69, 73, 69, 64, 61],
          [54, 61, 64, 69, 73, 69, 64, 61],
          [47, 54, 61, 62, 69, 66, 62, 59]
        ],
        bells: [
          [83, null, null, null, 78, null, null, null],
          [85, null, null, null, 81, null, null, null],
          [81, null, null, null, 76, null, null, null],
          [78, null, null, 74, 73, null, null, null]
        ],
        melody: [
          [null, null, 78, null, 81, 83, 78, null],
          [81, null, 85, null, 81, null, 76, null],
          [78, null, 76, null, 73, null, 69, null],
          [74, null, 73, null, 71, null, null, null],
          [78, null, 83, null, 86, 85, 81, null],
          [85, null, 81, null, 76, null, null, null],
          [78, null, 81, null, 76, 73, 69, null],
          [73, null, 74, null, 71, null, null, null]
        ],
        drums: [0, 0, 0, 0, 0, 0, 0, 0]
      },
      night: {
        name: "02 殘燭賦格（半音下行夏康舞曲）",
        chordsLabel: "Em9 — Bm/D — Cmaj7(#11) — B7(b9)",
        barChords: ["Em9", "Bm/D", "Cmaj7(#11)", "B7(b9)"],
        theoryTag: "巴洛克嘆息低音下行 (E → D → C → B) 與提琴獨奏",
        bpm: 58,
        bass: [
          [40, null, null, null, 47, null, null, null],
          [38, null, null, null, 47, null, null, null],
          [36, null, null, null, 43, null, null, null],
          [35, null, null, null, 42, null, 35, null]
        ],
        pads: [
          [55, 59, 62, 66],
          [54, 59, 62, 66],
          [55, 59, 64, 66],
          [54, 57, 60, 63]
        ],
        arps: [
          [52, 59, 66, 67, null, 66, 59, 55],
          [50, 59, 62, 66, null, 62, 59, 54],
          [48, 55, 64, 66, null, 64, 59, 55],
          [47, 54, 60, 63, null, 60, 57, 54]
        ],
        bells: [
          [79, null, null, null, 78, null, null, null],
          [78, null, null, null, 74, null, null, null],
          [78, null, null, null, 76, null, null, null],
          [75, null, 72, null, 71, null, null, null]
        ],
        melody: [
          [71, null, 78, null, 79, 78, 76, null],
          [74, null, 78, null, 71, null, null, null],
          [72, null, 76, null, 78, 79, 76, null],
          [75, null, 72, null, 71, null, null, null],
          [83, null, 79, null, 78, null, 76, null],
          [78, null, 74, null, 71, null, null, null],
          [76, null, 78, null, 79, 76, 72, null],
          [75, null, 72, null, 71, null, null, null]
        ],
        drums: [1, 0, 0, 0, 2, 0, 0, 0]
      },
      day: {
        name: "03 晨霧弦歌（第一轉位抒情進行）",
        chordsLabel: "Dmaj9/F# — Gmaj9 — A13sus4 — Bm11",
        barChords: ["Dmaj9/F#", "Gmaj9", "A13sus4", "Bm11"],
        theoryTag: "F# → G → A → B 順階上行低音與十度分解鋼琴",
        bpm: 90,
        bass: [
          [42, null, null, 50, 42, null, 50, null],
          [43, null, null, 50, 43, null, 50, null],
          [45, null, null, 52, 45, null, 52, null],
          [47, null, null, 54, 45, null, 42, null]
        ],
        pads: [
          [54, 57, 61, 64],
          [54, 59, 62, 69],
          [55, 59, 62, 66],
          [54, 57, 62, 64]
        ],
        arps: [
          [54, 62, 66, 73, 74, 69, 66, 62],
          [55, 62, 66, 71, 74, 71, 66, 62],
          [57, 64, 67, 71, 74, 71, 67, 64],
          [59, 66, 69, 73, 74, 69, 66, 62]
        ],
        bells: [
          [85, null, null, null, 81, null, null, null],
          [83, null, null, null, 78, null, null, null],
          [81, null, null, null, 76, null, null, null],
          [78, null, 76, null, 74, null, null, null]
        ],
        melody: [
          [78, null, 81, null, 76, 74, 73, null],
          [74, null, 78, null, 71, null, null, null],
          [74, null, 76, 78, 81, null, 78, null],
          [76, null, 74, null, 73, null, null, null],
          [85, null, 86, 85, 81, null, 78, null],
          [83, null, 81, 78, 74, null, null, null],
          [76, null, 78, 81, 83, null, 81, null],
          [78, null, 76, null, 74, null, null, null]
        ],
        drums: [1, 0, 0, 4, 0, 0, 3, 0]
      },
      sheriff: {
        name: "04 冠冕序曲（室內樂斷奏推進）",
        chordsLabel: "Bm9 — Gmaj7(#11) — Dmaj9/F# — F#7(#9)",
        barChords: ["Bm9", "Gmaj7(#11)", "Dmaj9/F#", "F#7(#9)"],
        theoryTag: "新古典斷奏弦樂＋屬七升九和弦戲劇推進",
        bpm: 100,
        bass: [
          [35, null, 47, null, 35, null, 47, null],
          [31, null, 43, null, 31, null, 43, null],
          [42, null, 50, null, 42, null, 50, null],
          [30, null, 42, null, 37, null, 42, null]
        ],
        pads: [
          [54, 57, 61, 62],
          [54, 59, 61, 66],
          [54, 57, 61, 64],
          [52, 58, 61, 69]
        ],
        arps: [
          [59, 62, 66, 73, 74, 66, 62, 59],
          [59, 62, 66, 73, 71, 66, 62, 59],
          [57, 61, 66, 73, 74, 66, 61, 57],
          [58, 61, 66, 69, 70, 66, 61, 58]
        ],
        bells: [
          [85, null, null, null, 78, null, null, null],
          [85, null, null, null, 83, null, null, null],
          [86, null, null, null, 81, null, null, null],
          [81, null, 78, null, 70, null, null, null]
        ],
        melody: [
          [73, null, 74, 78, 81, null, 78, null],
          [83, null, 78, 74, 73, null, null, null],
          [74, null, 76, 81, 85, null, 81, null],
          [81, null, 78, 74, 70, null, null, null],
          [86, null, 85, 81, 78, null, 74, null],
          [83, null, 81, 78, 73, null, null, null],
          [74, null, 78, 81, 85, null, 81, null],
          [81, null, 78, 70, 73, null, null, null]
        ],
        drums: [1, 0, 4, 0, 1, 0, 4, 3]
      },
      vote: {
        name: "05 主音持續低音審判（Tonic Pedal）",
        chordsLabel: "Bm(add9) — Gmaj7/B — Em9/B — F#7(b9)/A#",
        barChords: ["Bm(add9)", "Gmaj7/B", "Em9/B", "F#7(b9)/A#"],
        theoryTag: "B 持續低音張力累積 → A# 減七導音解決",
        bpm: 112,
        bass: [
          [35, null, 47, 35, null, 47, 35, null],
          [35, null, 47, 35, null, 47, 35, null],
          [35, null, 47, 35, null, 47, 35, null],
          [34, null, 46, 34, null, 46, 42, null]
        ],
        pads: [
          [54, 57, 61, 62],
          [54, 59, 62, 67],
          [55, 59, 62, 66],
          [52, 58, 61, 67]
        ],
        arps: [
          [59, 62, 66, 73, 66, 62, 74, 66],
          [59, 62, 67, 71, 67, 62, 74, 67],
          [59, 62, 66, 71, 66, 62, 67, 62],
          [58, 61, 67, 70, 67, 61, 66, 61]
        ],
        bells: [
          [85, null, null, 78, null, null, 74, null],
          [83, null, null, 79, null, null, 74, null],
          [79, null, null, 78, null, null, 71, null],
          [79, null, null, 78, null, null, 70, null]
        ],
        melody: [
          [74, null, 73, 71, 78, null, 74, null],
          [79, null, 78, 74, 71, null, null, null],
          [76, null, 74, 71, 67, null, 71, null],
          [70, null, 73, 79, 78, null, null, null],
          [83, null, 81, 78, 74, null, 78, null],
          [83, null, 79, 78, 74, null, null, null],
          [79, null, 78, 76, 71, null, 74, null],
          [79, null, 78, 73, 70, null, null, null]
        ],
        drums: [1, 0, 4, 1, 0, 4, 1, 3]
      },
      matchpoint: {
        name: "06 弦急終盤（屬音持續急板）",
        chordsLabel: "F#m(add9) — Dmaj7/F# — Bm9/F# — C#7(b9)/E#",
        barChords: ["F#m(add9)", "Dmaj7/F#", "Bm9/F#", "C#7(b9)/E#"],
        theoryTag: "F# 屬音鎖定與 E# 導音半音推頂",
        bpm: 132,
        bass: [
          [42, 42, 54, 42, 42, 54, 42, 42],
          [42, 42, 50, 42, 42, 50, 42, 42],
          [42, 42, 47, 42, 42, 47, 42, 42],
          [41, 41, 49, 41, 44, 49, 44, 41]
        ],
        pads: [
          [52, 57, 61, 68],
          [54, 57, 61, 66],
          [54, 59, 61, 62],
          [53, 59, 61, 62]
        ],
        arps: [
          [57, 61, 68, 69, 68, 61, 73, 68],
          [57, 61, 66, 69, 66, 61, 73, 66],
          [59, 62, 66, 73, 66, 62, 71, 62],
          [59, 62, 68, 73, 68, 62, 65, 59]
        ],
        bells: [
          [80, null, 81, null, 76, null, 80, null],
          [78, null, 81, null, 74, null, 78, null],
          [74, null, 78, null, 73, null, 74, null],
          [77, null, 74, null, 73, null, 68, null]
        ],
        melody: [
          [80, null, 81, 76, 73, null, 76, null],
          [78, null, 81, 74, 73, null, null, null],
          [74, null, 78, 73, 71, null, 74, null],
          [77, null, 74, 73, 68, null, null, null],
          [85, null, 81, 80, 76, null, 81, null],
          [86, null, 81, 78, 74, null, 78, null],
          [83, null, 78, 74, 73, null, 76, null],
          [77, null, 80, 74, 73, null, null, null]
        ],
        drums: [1, 4, 3, 1, 2, 4, 1, 4]
      },
      finale: {
        name: "07 月照長廊（終幕室內慢板）",
        chordsLabel: "Gmaj9 — Gm6/9 — Dmaj9/F# — Em9/Asus4",
        barChords: ["Gmaj9", "Gm6/9", "Dmaj9/F#", "Em9 → Asus4"],
        theoryTag: "電影感大調轉同主音小下屬溫柔謝幕",
        bpm: 76,
        bass: [
          [43, null, null, null, 50, null, null, null],
          [43, null, null, null, 46, null, null, null],
          [42, null, null, null, 50, null, null, null],
          [40, null, null, null, 45, null, 38, null]
        ],
        pads: [
          [54, 59, 62, 69],
          [52, 58, 62, 69],
          [54, 57, 61, 66],
          [52, 57, 62, 64]
        ],
        arps: [
          [55, 62, 66, 71, 74, 78, 74, 71],
          [55, 62, 64, 70, 74, 79, 74, 70],
          [54, 62, 66, 69, 73, 78, 73, 69],
          [52, 59, 64, 69, 74, 73, 69, 64]
        ],
        bells: [
          [86, null, null, null, 81, null, null, null],
          [86, null, null, null, 82, null, null, null],
          [85, null, null, null, 78, null, null, null],
          [81, null, 76, null, 74, null, null, null]
        ],
        melody: [
          [78, null, 81, null, 83, 86, 81, null],
          [82, null, 79, null, 74, null, null, null],
          [78, null, 81, null, 85, 81, 78, null],
          [76, null, 74, null, 73, null, null, null],
          [83, null, 86, null, 81, null, 78, null],
          [82, null, 79, null, 76, null, 74, null],
          [78, null, 76, null, 73, 74, 78, null],
          [76, null, 74, null, 74, null, null, null]
        ],
        drums: [1, 0, 0, 0, 2, 0, 0, 0]
      }
    }
  }
};

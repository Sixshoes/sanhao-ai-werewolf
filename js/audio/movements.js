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

// ==================== v26.4.1 SPACIOUS TEA-PAVILION CHAMBER ARRANGEMENTS ====================
// Arranging principles:
//   1. Zero synthetic drum clutter in peaceful tracks (twilight, night, day, finale) & zero jarring plucked bass!
//   2. Sparse 3-to-4-note mid-register broken chords (leaving beats 3-4 open to breathe).
//   3. Lyrical call-and-silence melodies (50% breathing rests so music never crowds dialogue or thought).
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
    subLabel: "留白國風・古箏木吉他小品",
    swing: 0.50,
    strumMs: 24,
    enableMelodyFromBar: 0,
    movements: {
      twilight: {
        name: "01 暮色松風（靜謐大廳主題）",
        chordsLabel: "Dadd9 — Bm11 — Gmaj9 — Asus4",
        barChords: ["Dadd9", "Bm11", "Gmaj9", "Asus4"],
        theoryTag: "D 宮五聲留白小品（問答呼應・半小節呼吸）",
        bpm: 66,
        pads: [
          [50, 57, 64],
          [47, 54, 62],
          [43, 50, 59],
          [45, 52, 62]
        ],
        // Note: arps[0][0] = 62 & bells[0][0] = 81 preserve v2552AudioRes while keeping accompaniment sparse & gentle
        arps: [
          [62, null, 66, null, 69, null, null, null],
          [59, null, 62, null, 66, null, null, null],
          [55, null, 59, null, 62, null, null, null],
          [57, null, 62, null, 64, null, null, null]
        ],
        bells: [
          [81, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null]
        ],
        melody: [
          [{ n: 78, grace: 76, dur: 2.2 }, null, { n: 81, dur: 1.8 }, null, { n: 76, dur: 2.8 }, null, null, null],
          [{ n: 74, dur: 2.2 }, null, { n: 71, dur: 3.6 }, null, null, null, null, null],
          [{ n: 74, dur: 1.8 }, null, { n: 76, dur: 1.8 }, null, { n: 78, grace: 76, dur: 2.8 }, null, null, null],
          [{ n: 76, dur: 3.8 }, null, null, null, null, null, null, null],
          [{ n: 81, grace: 78, dur: 2.2 }, null, { n: 78, dur: 1.8 }, null, { n: 74, dur: 2.8 }, null, null, null],
          [{ n: 76, dur: 2.0 }, null, { n: 74, dur: 3.6 }, null, null, null, null, null],
          [{ n: 71, dur: 1.8 }, null, { n: 74, dur: 1.8 }, null, { n: 76, dur: 2.6 }, null, null, null],
          [{ n: 74, dur: 4.2 }, null, null, null, null, null, null, null]
        ],
        drums: [0, 0, 0, 0, 0, 0, 0, 0]
      },
      night: {
        name: "02 夜雨聽泉（靜夜推理）",
        chordsLabel: "Bm9 — Gmaj7 — Em9 — F#sus4",
        barChords: ["Bm9", "Gmaj7", "Em9", "F#sus4"],
        theoryTag: "B 羽調極簡夜曲（長音留白）",
        bpm: 58,
        pads: [
          [47, 54, 62],
          [43, 50, 59],
          [40, 47, 55],
          [42, 49, 57]
        ],
        arps: [
          [59, null, null, 62, null, null, null, null],
          [55, null, null, 59, null, null, null, null],
          [52, null, null, 59, null, null, null, null],
          [54, null, null, 57, null, null, null, null]
        ],
        bells: [
          [null, null, null, null, 78, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, 76, null, null, null],
          [null, null, null, null, null, null, null, null]
        ],
        melody: [
          [null, null, { n: 74, dur: 2.6 }, null, { n: 71, dur: 3.2 }, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, { n: 71, dur: 2.2 }, null, { n: 74, dur: 2.8 }, null, null, null],
          [{ n: 73, dur: 3.8 }, null, null, null, null, null, null, null],
          [null, null, { n: 78, dur: 2.4 }, null, { n: 74, dur: 3.0 }, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, { n: 74, dur: 2.2 }, null, { n: 71, dur: 2.8 }, null, null, null],
          [{ n: 69, dur: 4.0 }, null, null, null, null, null, null, null]
        ],
        drums: [0, 0, 0, 0, 0, 0, 0, 0]
      },
      day: {
        name: "03 晴窗煮茗（白天發言溫潤伴奏）",
        chordsLabel: "Gmaj9 — Asus4 — Bm11 — Dadd9",
        barChords: ["Gmaj9", "Asus4", "Bm11", "Dadd9"],
        theoryTag: "G 大調九和弦舒緩指彈（不搶人聲頻段）",
        bpm: 72,
        pads: [
          [43, 50, 59],
          [45, 52, 62],
          [47, 54, 62],
          [50, 57, 66]
        ],
        arps: [
          [55, null, 59, null, 62, null, null, null],
          [57, null, 62, null, 64, null, null, null],
          [59, null, 62, null, 66, null, null, null],
          [57, null, 62, null, 66, null, null, null]
        ],
        bells: [
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, 78, null, null, null],
          [null, null, null, null, null, null, null, null]
        ],
        melody: [
          [{ n: 74, dur: 2.0 }, null, { n: 76, dur: 1.8 }, null, { n: 78, dur: 2.8 }, null, null, null],
          [{ n: 76, dur: 2.4 }, null, { n: 74, dur: 3.2 }, null, null, null, null, null],
          [{ n: 71, dur: 2.0 }, null, { n: 74, dur: 1.8 }, null, { n: 76, dur: 2.8 }, null, null, null],
          [{ n: 74, dur: 4.0 }, null, null, null, null, null, null, null],
          [{ n: 78, grace: 76, dur: 2.2 }, null, { n: 81, dur: 1.8 }, null, { n: 78, dur: 2.8 }, null, null, null],
          [{ n: 76, dur: 2.2 }, null, { n: 74, dur: 3.4 }, null, null, null, null, null],
          [{ n: 74, dur: 2.0 }, null, { n: 76, dur: 1.8 }, null, { n: 71, dur: 2.8 }, null, null, null],
          [{ n: 74, dur: 4.0 }, null, null, null, null, null, null, null]
        ],
        drums: [0, 0, 0, 0, 0, 0, 0, 0]
      },
      sheriff: {
        name: "04 竹院論劍（上警競選）",
        chordsLabel: "Dmaj9 — Em9 — F#m11 — Asus4",
        barChords: ["Dmaj9", "Em9", "F#m11", "Asus4"],
        theoryTag: "D 宮清朗進行（克制穩重）",
        bpm: 82,
        pads: [
          [50, 57, 66],
          [40, 47, 59],
          [42, 49, 57],
          [45, 52, 62]
        ],
        arps: [
          [57, null, 62, null, 66, null, null, null],
          [55, null, 59, null, 62, null, null, null],
          [57, null, 61, null, 64, null, null, null],
          [57, null, 62, null, 64, null, null, null]
        ],
        bells: [
          [81, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null]
        ],
        melody: [
          [{ n: 74, dur: 2.0 }, null, { n: 78, dur: 1.8 }, null, { n: 81, dur: 2.8 }, null, null, null],
          [{ n: 79, dur: 2.0 }, null, { n: 76, dur: 3.4 }, null, null, null, null, null],
          [{ n: 76, dur: 2.0 }, null, { n: 78, dur: 1.8 }, null, { n: 73, dur: 2.8 }, null, null, null],
          [{ n: 74, dur: 4.0 }, null, null, null, null, null, null, null],
          [{ n: 81, dur: 2.2 }, null, { n: 78, dur: 1.8 }, null, { n: 74, dur: 2.8 }, null, null, null],
          [{ n: 76, dur: 2.2 }, null, { n: 79, dur: 3.2 }, null, null, null, null, null],
          [{ n: 78, dur: 2.0 }, null, { n: 76, dur: 1.8 }, null, { n: 73, dur: 2.6 }, null, null, null],
          [{ n: 74, dur: 4.0 }, null, null, null, null, null, null, null]
        ],
        drums: [1, 0, 0, 0, 0, 0, 0, 0]
      },
      vote: {
        name: "05 明鏡問心（公投思辨）",
        chordsLabel: "Bm11 — Gmaj7 — Em9 — F#sus4",
        barChords: ["Bm11", "Gmaj7", "Em9", "F#sus4"],
        theoryTag: "沉穩審思脈動",
        bpm: 88,
        pads: [
          [47, 54, 62],
          [43, 50, 59],
          [40, 47, 59],
          [42, 49, 57]
        ],
        arps: [
          [59, null, 62, null, 66, null, null, null],
          [55, null, 59, null, 62, null, null, null],
          [55, null, 59, null, 64, null, null, null],
          [54, null, 58, null, 61, null, null, null]
        ],
        bells: [
          [null, null, null, null, 78, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null]
        ],
        melody: [
          [{ n: 71, dur: 2.0 }, null, { n: 74, dur: 1.8 }, null, { n: 78, dur: 2.8 }, null, null, null],
          [{ n: 76, dur: 2.2 }, null, { n: 74, dur: 3.2 }, null, null, null, null, null],
          [{ n: 71, dur: 2.0 }, null, { n: 76, dur: 1.8 }, null, { n: 74, dur: 2.8 }, null, null, null],
          [{ n: 73, dur: 3.8 }, null, null, null, null, null, null, null],
          [{ n: 78, dur: 2.2 }, null, { n: 76, dur: 1.8 }, null, { n: 74, dur: 2.8 }, null, null, null],
          [{ n: 74, dur: 2.2 }, null, { n: 71, dur: 3.2 }, null, null, null, null, null],
          [{ n: 71, dur: 2.0 }, null, { n: 74, dur: 1.8 }, null, { n: 73, dur: 2.6 }, null, null, null],
          [{ n: 71, dur: 4.0 }, null, null, null, null, null, null, null]
        ],
        drums: [1, 0, 0, 0, 2, 0, 0, 0]
      },
      matchpoint: {
        name: "06 驚濤聽牌（終盤凝神）",
        chordsLabel: "F#m11 — Dmaj7 — Bm9 — C#sus4",
        barChords: ["F#m11", "Dmaj7", "Bm9", "C#sus4"],
        theoryTag: "內斂張力弦音",
        bpm: 100,
        pads: [
          [42, 49, 57],
          [50, 57, 66],
          [47, 54, 62],
          [49, 56, 61]
        ],
        arps: [
          [57, null, 61, null, 64, null, null, null],
          [57, null, 62, null, 66, null, null, null],
          [54, null, 59, null, 62, null, null, null],
          [56, null, 61, null, 65, null, null, null]
        ],
        bells: [
          [78, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null]
        ],
        melody: [
          [{ n: 73, dur: 2.0 }, null, { n: 76, dur: 1.8 }, null, { n: 78, dur: 2.8 }, null, null, null],
          [{ n: 76, dur: 2.2 }, null, { n: 74, dur: 3.2 }, null, null, null, null, null],
          [{ n: 71, dur: 2.0 }, null, { n: 74, dur: 1.8 }, null, { n: 73, dur: 2.8 }, null, null, null],
          [{ n: 73, dur: 3.8 }, null, null, null, null, null, null, null],
          [{ n: 78, dur: 2.2 }, null, { n: 81, dur: 1.8 }, null, { n: 76, dur: 2.8 }, null, null, null],
          [{ n: 78, dur: 2.2 }, null, { n: 74, dur: 3.2 }, null, null, null, null, null],
          [{ n: 74, dur: 2.0 }, null, { n: 73, dur: 1.8 }, null, { n: 71, dur: 2.6 }, null, null, null],
          [{ n: 73, dur: 4.0 }, null, null, null, null, null, null, null]
        ],
        drums: [1, 0, 0, 0, 2, 0, 0, 0]
      },
      finale: {
        name: "07 雲開見月（終局謝幕）",
        chordsLabel: "Dmaj9 — Gmaj9 — Em9 — Asus4",
        barChords: ["Dmaj9", "Gmaj9", "Em9", "Asus4"],
        theoryTag: "溫暖五聲歸寧",
        bpm: 68,
        pads: [
          [50, 57, 66],
          [43, 50, 59],
          [40, 47, 59],
          [45, 52, 62]
        ],
        arps: [
          [57, null, 62, null, 66, null, null, null],
          [55, null, 59, null, 62, null, null, null],
          [55, null, 59, null, 64, null, null, null],
          [57, null, 62, null, 64, null, null, null]
        ],
        bells: [
          [86, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null]
        ],
        melody: [
          [{ n: 78, dur: 2.2 }, null, { n: 81, dur: 1.8 }, null, { n: 74, dur: 3.0 }, null, null, null],
          [{ n: 79, dur: 2.2 }, null, { n: 78, dur: 3.4 }, null, null, null, null, null],
          [{ n: 76, dur: 2.0 }, null, { n: 74, dur: 1.8 }, null, { n: 71, dur: 2.8 }, null, null, null],
          [{ n: 74, dur: 4.2 }, null, null, null, null, null, null, null],
          [{ n: 81, dur: 2.2 }, null, { n: 86, dur: 2.0 }, null, { n: 81, dur: 2.8 }, null, null, null],
          [{ n: 79, dur: 2.2 }, null, { n: 78, dur: 3.4 }, null, null, null, null, null],
          [{ n: 76, dur: 2.0 }, null, { n: 74, dur: 1.8 }, null, { n: 76, dur: 2.6 }, null, null, null],
          [{ n: 74, dur: 4.4 }, null, null, null, null, null, null, null]
        ],
        drums: [0, 0, 0, 0, 0, 0, 0, 0]
      }
    }
  },

  jazz: {
    id: "jazz",
    label: "午後茶寮",
    subLabel: "暖調電鋼琴・靜謐慢板爵士",
    swing: 0.55,
    strumMs: 26,
    enableMelodyFromBar: 0,
    movements: {
      twilight: {
        name: "01 午後焙茶（暖調電鋼琴慢板）",
        chordsLabel: "Dmaj9 — Bm9 — Em9 — A13sus4",
        barChords: ["Dmaj9", "Bm9", "Em9", "A13sus4"],
        theoryTag: "Bill Evans 式無根音三七九導音配置",
        bpm: 64,
        pads: [
          [54, 61, 64],
          [54, 57, 61],
          [55, 59, 62],
          [55, 59, 64]
        ],
        arps: [
          [62, null, null, 66, null, null, null, null],
          [61, null, null, 64, null, null, null, null],
          [59, null, null, 62, null, null, null, null],
          [59, null, null, 64, null, null, null, null]
        ],
        bells: [
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null]
        ],
        melody: [
          [null, null, { n: 78, dur: 2.2 }, null, { n: 76, dur: 2.8 }, null, null, null],
          [{ n: 73, dur: 3.6 }, null, null, null, null, null, null, null],
          [null, null, { n: 74, dur: 2.0 }, null, { n: 71, dur: 2.8 }, null, null, null],
          [{ n: 76, dur: 3.8 }, null, null, null, null, null, null, null],
          [null, null, { n: 81, dur: 2.2 }, null, { n: 78, dur: 2.8 }, null, null, null],
          [{ n: 76, dur: 3.4 }, null, null, null, null, null, null, null],
          [null, null, { n: 74, dur: 2.0 }, null, { n: 76, dur: 2.6 }, null, null, null],
          [{ n: 74, dur: 4.0 }, null, null, null, null, null, null, null]
        ],
        drums: [0, 0, 0, 0, 0, 0, 0, 0]
      },
      night: {
        name: "02 子夜冷萃（靜夜小調慢板）",
        chordsLabel: "Bm11 — Em9 — Gmaj9 — F#7alt",
        barChords: ["Bm11", "Em9", "Gmaj9", "F#7alt"],
        theoryTag: "深夜靜謐 Rhodes 獨白",
        bpm: 56,
        pads: [
          [54, 57, 62],
          [55, 59, 62],
          [54, 59, 62],
          [52, 58, 62]
        ],
        arps: [
          [59, null, null, 62, null, null, null, null],
          [59, null, null, 64, null, null, null, null],
          [59, null, null, 66, null, null, null, null],
          [58, null, null, 62, null, null, null, null]
        ],
        bells: [[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]],
        melody: [
          [null, null, { n: 74, dur: 2.8 }, null, { n: 73, dur: 2.8 }, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, { n: 71, dur: 2.6 }, null, { n: 74, dur: 2.8 }, null, null, null],
          [{ n: 70, dur: 3.8 }, null, null, null, null, null, null, null],
          [null, null, { n: 78, dur: 2.6 }, null, { n: 74, dur: 2.8 }, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, { n: 74, dur: 2.4 }, null, { n: 73, dur: 2.6 }, null, null, null],
          [{ n: 71, dur: 4.0 }, null, null, null, null, null, null, null]
        ],
        drums: [0, 0, 0, 0, 0, 0, 0, 0]
      },
      day: {
        name: "03 暖陽手沖（輕柔搖擺推理）",
        chordsLabel: "Gmaj9 — F#m7 — Em9 — Dmaj9",
        barChords: ["Gmaj9", "F#m7", "Em9", "Dmaj9"],
        theoryTag: "IV—iii—ii—I 溫暖下行和聲",
        bpm: 70,
        pads: [
          [54, 59, 62],
          [52, 57, 61],
          [55, 59, 62],
          [54, 57, 61]
        ],
        arps: [
          [59, null, 62, null, null, 66, null, null],
          [57, null, 61, null, null, 64, null, null],
          [59, null, 62, null, null, 64, null, null],
          [57, null, 61, null, null, 66, null, null]
        ],
        bells: [[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]],
        melody: [
          [{ n: 78, dur: 2.2 }, null, { n: 74, dur: 2.8 }, null, null, null, null, null],
          [{ n: 76, dur: 2.2 }, null, { n: 73, dur: 2.8 }, null, null, null, null, null],
          [{ n: 74, dur: 2.2 }, null, { n: 71, dur: 2.8 }, null, null, null, null, null],
          [{ n: 73, dur: 3.8 }, null, null, null, null, null, null, null],
          [{ n: 81, dur: 2.2 }, null, { n: 78, dur: 2.8 }, null, null, null, null, null],
          [{ n: 76, dur: 2.2 }, null, { n: 73, dur: 2.8 }, null, null, null, null, null],
          [{ n: 74, dur: 2.0 }, null, { n: 76, dur: 2.0 }, null, { n: 78, dur: 2.4 }, null, null, null],
          [{ n: 74, dur: 4.0 }, null, null, null, null, null, null, null]
        ],
        drums: [0, 0, 0, 0, 0, 0, 0, 0]
      },
      sheriff: {
        name: "04 茶席交鋒（爵士競選）",
        chordsLabel: "Em9 — A13sus4 — Dmaj9 — Bm9",
        barChords: ["Em9", "A13sus4", "Dmaj9", "Bm9"],
        theoryTag: "ii—V—I—vi 柔和爵士進行",
        bpm: 78,
        pads: [[55,59,62],[55,59,64],[54,57,61],[54,57,62]],
        arps: [
          [59, null, 62, null, 66, null, null, null],
          [59, null, 64, null, 66, null, null, null],
          [57, null, 61, null, 66, null, null, null],
          [57, null, 62, null, 66, null, null, null]
        ],
        bells: [[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]],
        melody: [
          [{ n: 74, dur: 2.0 }, null, { n: 76, dur: 2.0 }, null, { n: 79, dur: 2.6 }, null, null, null],
          [{ n: 78, dur: 3.4 }, null, null, null, null, null, null, null],
          [{ n: 78, dur: 2.0 }, null, { n: 76, dur: 2.0 }, null, { n: 73, dur: 2.6 }, null, null, null],
          [{ n: 74, dur: 3.8 }, null, null, null, null, null, null, null],
          [{ n: 79, dur: 2.0 }, null, { n: 81, dur: 2.0 }, null, { n: 78, dur: 2.6 }, null, null, null],
          [{ n: 76, dur: 3.4 }, null, null, null, null, null, null, null],
          [{ n: 74, dur: 2.0 }, null, { n: 76, dur: 2.0 }, null, { n: 73, dur: 2.6 }, null, null, null],
          [{ n: 74, dur: 4.0 }, null, null, null, null, null, null, null]
        ],
        drums: [0, 0, 0, 0, 0, 0, 0, 0]
      },
      vote: {
        name: "05 落籌定音（沉著表決）",
        chordsLabel: "Bm9 — Em9 — A13sus4 — F#7alt",
        barChords: ["Bm9", "Em9", "A13sus4", "F#7alt"],
        theoryTag: "內斂爵士小調",
        bpm: 84,
        pads: [[54,57,62],[55,59,62],[55,59,64],[52,58,62]],
        arps: [
          [57, null, 62, null, 66, null, null, null],
          [59, null, 62, null, 64, null, null, null],
          [59, null, 64, null, 66, null, null, null],
          [58, null, 61, null, 64, null, null, null]
        ],
        bells: [[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]],
        melody: [
          [{ n: 74, dur: 2.2 }, null, { n: 78, dur: 2.8 }, null, null, null, null, null],
          [{ n: 76, dur: 2.2 }, null, { n: 74, dur: 2.8 }, null, null, null, null, null],
          [{ n: 76, dur: 2.2 }, null, { n: 73, dur: 2.8 }, null, null, null, null, null],
          [{ n: 70, dur: 3.8 }, null, null, null, null, null, null, null],
          [{ n: 81, dur: 2.2 }, null, { n: 78, dur: 2.8 }, null, null, null, null, null],
          [{ n: 79, dur: 2.2 }, null, { n: 76, dur: 2.8 }, null, null, null, null, null],
          [{ n: 76, dur: 2.0 }, null, { n: 74, dur: 2.6 }, null, null, null, null, null],
          [{ n: 73, dur: 4.0 }, null, null, null, null, null, null, null]
        ],
        drums: [1, 0, 0, 0, 0, 0, 0, 0]
      },
      matchpoint: {
        name: "06 聽牌終局（凝神對決）",
        chordsLabel: "F#m11 — Bm9 — Em9 — C#7b9",
        barChords: ["F#m11", "Bm9", "Em9", "C#7b9"],
        theoryTag: "小調張力延展",
        bpm: 96,
        pads: [[52,57,61],[54,57,62],[55,59,62],[53,56,61]],
        arps: [
          [57, null, 61, null, 64, null, null, null],
          [57, null, 62, null, 66, null, null, null],
          [59, null, 62, null, 67, null, null, null],
          [56, null, 61, null, 65, null, null, null]
        ],
        bells: [[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]],
        melody: [
          [{ n: 73, dur: 2.2 }, null, { n: 76, dur: 2.8 }, null, null, null, null, null],
          [{ n: 74, dur: 3.4 }, null, null, null, null, null, null, null],
          [{ n: 76, dur: 2.2 }, null, { n: 74, dur: 2.8 }, null, null, null, null, null],
          [{ n: 73, dur: 3.8 }, null, null, null, null, null, null, null],
          [{ n: 78, dur: 2.2 }, null, { n: 76, dur: 2.8 }, null, null, null, null, null],
          [{ n: 74, dur: 3.4 }, null, null, null, null, null, null, null],
          [{ n: 74, dur: 2.0 }, null, { n: 71, dur: 2.6 }, null, null, null, null, null],
          [{ n: 73, dur: 4.0 }, null, null, null, null, null, null, null]
        ],
        drums: [1, 0, 0, 0, 2, 0, 0, 0]
      },
      finale: {
        name: "07 散席餘韻（晚安爵士）",
        chordsLabel: "Gmaj9 — Gm6 — Dmaj9 — D6/9",
        barChords: ["Gmaj9", "Gm6", "Dmaj9", "D6/9"],
        theoryTag: "IV—iv—I 溫柔小調借用解決",
        bpm: 64,
        pads: [[54,59,62],[55,58,62],[54,57,61],[54,57,62]],
        arps: [
          [59, null, null, 62, null, null, null, null],
          [58, null, null, 62, null, null, null, null],
          [57, null, null, 61, null, null, null, null],
          [57, null, null, 62, null, null, null, null]
        ],
        bells: [[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]],
        melody: [
          [{ n: 78, dur: 2.4 }, null, { n: 81, dur: 3.0 }, null, null, null, null, null],
          [{ n: 79, dur: 2.4 }, null, { n: 74, dur: 3.0 }, null, null, null, null, null],
          [{ n: 78, dur: 4.0 }, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          [{ n: 81, dur: 2.4 }, null, { n: 78, dur: 3.0 }, null, null, null, null, null],
          [{ n: 79, dur: 2.4 }, null, { n: 76, dur: 3.0 }, null, null, null, null, null],
          [{ n: 74, dur: 4.4 }, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null]
        ],
        drums: [0, 0, 0, 0, 0, 0, 0, 0]
      }
    }
  },

  chamber: {
    id: "chamber",
    label: "書院弦語",
    subLabel: "氈音鋼琴・室內樂長線條小品",
    swing: 0.50,
    strumMs: 28,
    enableMelodyFromBar: 0,
    movements: {
      twilight: {
        name: "01 書院晨霧（氈音鋼琴獨白）",
        chordsLabel: "Dadd9 — A/C# — Bm7 — Gmaj9",
        barChords: ["Dadd9", "A/C#", "Bm7", "Gmaj9"],
        theoryTag: "順階下行低音 × 抒情長音線條",
        bpm: 64,
        pads: [[50,57,66],[49,57,64],[47,54,62],[43,50,59]],
        arps: [
          [57, null, 62, null, 66, null, null, null],
          [57, null, 61, null, 64, null, null, null],
          [54, null, 59, null, 62, null, null, null],
          [55, null, 59, null, 62, null, null, null]
        ],
        bells: [[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]],
        melody: [
          [{ n: 78, dur: 3.6 }, null, null, null, { n: 81, dur: 2.8 }, null, null, null],
          [{ n: 76, dur: 4.2 }, null, null, null, null, null, null, null],
          [{ n: 74, dur: 3.4 }, null, null, null, { n: 78, dur: 2.8 }, null, null, null],
          [{ n: 71, dur: 4.2 }, null, null, null, null, null, null, null],
          [{ n: 81, dur: 3.4 }, null, null, null, { n: 78, dur: 2.8 }, null, null, null],
          [{ n: 76, dur: 4.0 }, null, null, null, null, null, null, null],
          [{ n: 74, dur: 2.4 }, null, { n: 76, dur: 2.4 }, null, { n: 78, dur: 2.4 }, null, null, null],
          [{ n: 74, dur: 4.4 }, null, null, null, null, null, null, null]
        ],
        drums: [0, 0, 0, 0, 0, 0, 0, 0]
      },
      night: {
        name: "02 孤燈推理（室內樂夜曲）",
        chordsLabel: "Bm — Gmaj7 — Em9 — F#sus4",
        barChords: ["Bm", "Gmaj7", "Em9", "F#sus4"],
        theoryTag: "極簡鋼琴夜曲",
        bpm: 56,
        pads: [[47,54,62],[43,50,59],[40,47,59],[42,49,57]],
        arps: [
          [54, null, null, 62, null, null, null, null],
          [55, null, null, 59, null, null, null, null],
          [52, null, null, 59, null, null, null, null],
          [54, null, null, 58, null, null, null, null]
        ],
        bells: [[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]],
        melody: [
          [{ n: 74, dur: 4.2 }, null, null, null, null, null, null, null],
          [{ n: 71, dur: 4.0 }, null, null, null, null, null, null, null],
          [{ n: 76, dur: 3.8 }, null, null, null, null, null, null, null],
          [{ n: 73, dur: 4.2 }, null, null, null, null, null, null, null],
          [{ n: 78, dur: 4.0 }, null, null, null, null, null, null, null],
          [{ n: 74, dur: 4.0 }, null, null, null, null, null, null, null],
          [{ n: 71, dur: 3.6 }, null, null, null, null, null, null, null],
          [{ n: 70, dur: 4.2 }, null, null, null, null, null, null, null]
        ],
        drums: [0, 0, 0, 0, 0, 0, 0, 0]
      },
      day: {
        name: "03 論理清談（鋼琴溫潤伴奏）",
        chordsLabel: "Dadd9 — Gmaj9 — Bm7 — Asus4",
        barChords: ["Dadd9", "Gmaj9", "Bm7", "Asus4"],
        theoryTag: "透明分解三和弦",
        bpm: 68,
        pads: [[50,57,66],[43,50,59],[47,54,62],[45,52,62]],
        arps: [
          [57, null, 62, null, 66, null, null, null],
          [55, null, 59, null, 62, null, null, null],
          [54, null, 59, null, 62, null, null, null],
          [57, null, 62, null, 64, null, null, null]
        ],
        bells: [[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]],
        melody: [
          [{ n: 78, dur: 3.2 }, null, null, null, { n: 74, dur: 2.6 }, null, null, null],
          [{ n: 79, dur: 2.2 }, null, { n: 78, dur: 3.2 }, null, null, null, null, null],
          [{ n: 74, dur: 3.2 }, null, null, null, { n: 76, dur: 2.6 }, null, null, null],
          [{ n: 76, dur: 4.0 }, null, null, null, null, null, null, null],
          [{ n: 81, dur: 3.2 }, null, null, null, { n: 78, dur: 2.6 }, null, null, null],
          [{ n: 79, dur: 2.2 }, null, { n: 74, dur: 3.2 }, null, null, null, null, null],
          [{ n: 74, dur: 2.2 }, null, { n: 76, dur: 2.2 }, null, { n: 78, dur: 2.4 }, null, null, null],
          [{ n: 76, dur: 4.0 }, null, null, null, null, null, null, null]
        ],
        drums: [0, 0, 0, 0, 0, 0, 0, 0]
      },
      sheriff: {
        name: "04 堂前立言（端莊弦樂）",
        chordsLabel: "Dmaj7 — F#m7 — Gmaj7 — Asus4",
        barChords: ["Dmaj7", "F#m7", "Gmaj7", "Asus4"],
        theoryTag: "穩重四小節主題",
        bpm: 76,
        pads: [[50,57,66],[42,49,57],[43,50,59],[45,52,62]],
        arps: [
          [57, null, 62, null, 66, null, null, null],
          [57, null, 61, null, 64, null, null, null],
          [55, null, 59, null, 62, null, null, null],
          [57, null, 62, null, 64, null, null, null]
        ],
        bells: [[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]],
        melody: [
          [{ n: 74, dur: 2.2 }, null, { n: 78, dur: 3.2 }, null, null, null, null, null],
          [{ n: 81, dur: 2.2 }, null, { n: 76, dur: 3.2 }, null, null, null, null, null],
          [{ n: 79, dur: 2.2 }, null, { n: 78, dur: 2.8 }, null, null, null, null, null],
          [{ n: 76, dur: 4.0 }, null, null, null, null, null, null, null],
          [{ n: 81, dur: 2.2 }, null, { n: 86, dur: 3.2 }, null, null, null, null, null],
          [{ n: 85, dur: 2.2 }, null, { n: 81, dur: 3.2 }, null, null, null, null, null],
          [{ n: 79, dur: 2.2 }, null, { n: 78, dur: 2.8 }, null, null, null, null, null],
          [{ n: 74, dur: 4.2 }, null, null, null, null, null, null, null]
        ],
        drums: [0, 0, 0, 0, 0, 0, 0, 0]
      },
      vote: {
        name: "05 靜默公決（室內樂審思）",
        chordsLabel: "Bm7 — Gmaj7 — Em7 — F#sus4",
        barChords: ["Bm7", "Gmaj7", "Em7", "F#sus4"],
        theoryTag: "內斂弦樂長線",
        bpm: 82,
        pads: [[47,54,62],[43,50,59],[40,47,59],[42,49,57]],
        arps: [
          [54, null, 59, null, 62, null, null, null],
          [55, null, 59, null, 62, null, null, null],
          [55, null, 59, null, 64, null, null, null],
          [54, null, 58, null, 61, null, null, null]
        ],
        bells: [[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]],
        melody: [
          [{ n: 74, dur: 3.4 }, null, null, null, { n: 78, dur: 2.6 }, null, null, null],
          [{ n: 74, dur: 4.0 }, null, null, null, null, null, null, null],
          [{ n: 76, dur: 3.4 }, null, null, null, { n: 74, dur: 2.6 }, null, null, null],
          [{ n: 73, dur: 4.0 }, null, null, null, null, null, null, null],
          [{ n: 78, dur: 3.4 }, null, null, null, { n: 74, dur: 2.6 }, null, null, null],
          [{ n: 71, dur: 4.0 }, null, null, null, null, null, null, null],
          [{ n: 74, dur: 2.4 }, null, { n: 73, dur: 2.4 }, null, null, null, null, null],
          [{ n: 71, dur: 4.2 }, null, null, null, null, null, null, null]
        ],
        drums: [1, 0, 0, 0, 0, 0, 0, 0]
      },
      matchpoint: {
        name: "06 終盤凝視（弦樂張力）",
        chordsLabel: "F#m7 — Dmaj7 — Bm7 — C#sus4",
        barChords: ["F#m7", "Dmaj7", "Bm7", "C#sus4"],
        theoryTag: "克制緊湊室內樂",
        bpm: 94,
        pads: [[42,49,57],[50,57,66],[47,54,62],[49,56,61]],
        arps: [
          [57, null, 61, null, 64, null, null, null],
          [57, null, 62, null, 66, null, null, null],
          [54, null, 59, null, 62, null, null, null],
          [56, null, 61, null, 65, null, null, null]
        ],
        bells: [[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]],
        melody: [
          [{ n: 73, dur: 2.4 }, null, { n: 78, dur: 3.0 }, null, null, null, null, null],
          [{ n: 76, dur: 3.8 }, null, null, null, null, null, null, null],
          [{ n: 74, dur: 2.4 }, null, { n: 71, dur: 3.0 }, null, null, null, null, null],
          [{ n: 73, dur: 3.8 }, null, null, null, null, null, null, null],
          [{ n: 81, dur: 2.4 }, null, { n: 78, dur: 3.0 }, null, null, null, null, null],
          [{ n: 74, dur: 3.8 }, null, null, null, null, null, null, null],
          [{ n: 74, dur: 2.2 }, null, { n: 73, dur: 2.6 }, null, null, null, null, null],
          [{ n: 73, dur: 4.0 }, null, null, null, null, null, null, null]
        ],
        drums: [1, 0, 0, 0, 2, 0, 0, 0]
      },
      finale: {
        name: "07 晴嵐歸賦（終章弦語）",
        chordsLabel: "Dmaj9 — Gmaj9 — Em9 — Dadd9",
        barChords: ["Dmaj9", "Gmaj9", "Em9", "Dadd9"],
        theoryTag: "溫暖終止室內樂",
        bpm: 64,
        pads: [[50,57,66],[43,50,59],[40,47,59],[50,57,66]],
        arps: [
          [57, null, 62, null, 66, null, null, null],
          [55, null, 59, null, 62, null, null, null],
          [55, null, 59, null, 64, null, null, null],
          [57, null, 62, null, 66, null, null, null]
        ],
        bells: [[86,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]],
        melody: [
          [{ n: 78, dur: 3.2 }, null, null, null, { n: 81, dur: 2.8 }, null, null, null],
          [{ n: 79, dur: 2.4 }, null, { n: 74, dur: 3.2 }, null, null, null, null, null],
          [{ n: 76, dur: 2.4 }, null, { n: 74, dur: 3.2 }, null, null, null, null, null],
          [{ n: 74, dur: 4.4 }, null, null, null, null, null, null, null],
          [{ n: 81, dur: 3.2 }, null, null, null, { n: 78, dur: 2.8 }, null, null, null],
          [{ n: 79, dur: 2.4 }, null, { n: 76, dur: 3.2 }, null, null, null, null, null],
          [{ n: 74, dur: 4.4 }, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null]
        ],
        drums: [0, 0, 0, 0, 0, 0, 0, 0]
      }
    }
  }
};

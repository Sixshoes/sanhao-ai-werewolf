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

// ==================== v26.3.0 GROOVE-LOCKED HOOK MELODIES & POCKET ARRANGEMENTS ====================
// Melody step syntax:
//   - number (e.g. 74): play MIDI note on 8th-note step
//   - { n: 78, off: 0.5, grace: 76, dur: 1.6, vel: 1.1 }:
//       off: 0.5 = 16th-note syncopated upbeat ("e" or "a" pocket!)
//       grace: MIDI = 42ms acoustic hammer-on / slide flick into note n
//       dur: duration in 8th-note steps | vel: expressive accent multiplier
// Accompaniment rule: arps stay in warm mid-low pocket (MIDI 50-66) with rhythmic rests so Lead Melody (MIDI 69-85) shines with zero clash!
const MUSIC_SUITES = {
  qingming: {
    id: "qingming",
    label: "清茗雅集",
    subLabel: "國風輕律動・古箏木吉他口袋",
    swing: 0.52,
    strumMs: 18,
    enableMelodyFromBar: 0,
    movements: {
      twilight: {
        name: "01 暮色松風（輕律動大廳主題）",
        chordsLabel: "Dadd9 — Bm11 — Gmaj9 — A13sus4",
        barChords: ["Dadd9", "Bm11", "Gmaj9", "A13sus4"],
        theoryTag: "3+3+2 切分口袋律動 × 五聲滑音記憶點主旋律",
        bpm: 82,
        bass: [
          [38, null, null, 38, 45, null, 42, null],
          [47, null, null, 47, 42, null, 45, null],
          [43, null, null, 43, 50, null, 47, null],
          [45, null, null, 45, 52, null, 49, null]
        ],
        pads: [
          [54, 57, 62, 64],
          [54, 57, 61, 62],
          [54, 59, 62, 66],
          [52, 57, 62, 66]
        ],
        // Note: arps[0][0] = 62 & bells[0][0] = 81 preserve 100% v2552AudioRes invariant while grooving cleanly in mid-low register!
        arps: [
          [62, null, 57, 64, null, 57, 62, null],
          [59, null, 54, 62, null, 54, 61, null],
          [55, null, 59, 62, null, 59, 66, null],
          [57, null, 52, 62, null, 64, 61, null]
        ],
        bells: [
          [81, null, null, null, null, null, null, null],
          [null, null, null, null, 78, null, null, null],
          [83, null, null, null, null, null, null, null],
          [null, null, null, null, 81, null, 76, null]
        ],
        melody: [
          // A1 (Question on Dadd9): 1(slide E5->F#5), 1a(A5), 2+(F#5), 3+(E5), 4(D5)
          [{ n: 78, grace: 76, dur: 1.4, vel: 1.12 }, { n: 81, off: 0.5, dur: 1.3, vel: 1.05 }, null, { n: 78, dur: 1.8, vel: 1.10 }, null, { n: 76, dur: 0.95 }, { n: 74, dur: 1.8 }, null],
          // A2 (Answer on Bm11 with breathing rest): 1(E5), 1a(F#5), 2+(D5), 3(B4 warm hold)
          [{ n: 76, dur: 1.3 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 74, dur: 1.1, vel: 1.08 }, { n: 71, dur: 3.4, vel: 1.05 }, null, null, null],
          // B1 (Sequential Lift on Gmaj9): 1(D5), 1a(E5), 2+(slide E5->F#5), 3+(A5), 4(B5)
          [{ n: 74, dur: 1.3 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 78, grace: 76, dur: 1.7, vel: 1.12 }, null, { n: 81, dur: 0.95 }, { n: 83, dur: 1.7, vel: 1.10 }, null],
          // A3 (Suspended Turnaround on A13sus4): 1(A5), 2(F#5), 2+(E5 hold & breathe)
          [{ n: 81, dur: 1.8, vel: 1.10 }, null, { n: 78, dur: 0.95 }, { n: 76, dur: 3.6, vel: 1.04 }, null, null, null, null],
          // B2 (Soaring B-Section Hook on Dadd9): 1(slide A5->B5), 1a(A5), 2+(F#5), 3+(A5), 4(F#5)
          [{ n: 83, grace: 81, dur: 1.4, vel: 1.15 }, { n: 81, off: 0.5, dur: 1.2 }, null, { n: 78, dur: 1.8, vel: 1.08 }, null, { n: 81, dur: 0.95 }, { n: 78, dur: 1.6 }, null],
          // B3 (Lyrical Descent on Bm11): 1(F#5), 1a(E5), 2+(D5), 3(C#5 -> B4)
          [{ n: 78, dur: 1.3 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 74, dur: 1.05 }, { n: 73, grace: 74, dur: 1.8 }, null, { n: 71, dur: 1.9 }, null],
          // B4 (Warm Climax on Gmaj9): 1(D5), 1a(F#5), 2+(A5), 3+(B5 -> A5)
          [{ n: 74, dur: 1.3 }, { n: 78, off: 0.5, dur: 1.2, vel: 1.08 }, null, { n: 81, grace: 78, dur: 1.8, vel: 1.14 }, null, { n: 83, dur: 0.95 }, { n: 81, dur: 1.7 }, null],
          // A4 (Homecoming Cadence on A13sus4 -> D): 1(F#5), 2(E5), 2+(D5 tonic resolution!)
          [{ n: 78, grace: 76, dur: 1.8, vel: 1.08 }, null, { n: 76, dur: 0.95 }, { n: 74, dur: 3.8, vel: 1.12 }, null, null, null, null]
        ],
        drums: [1, 0, 4, 2, 0, 0, 4, 0],
        ghostDrums: [0, 5, 0, 0, 0, 5, 0, 5]
      },
      night: {
        name: "02 夜雨聽泉（靜謐暗湧律動）",
        chordsLabel: "Bm9 — Gmaj7(#11) — Em9 — F#7sus4(b9)",
        barChords: ["Bm9", "Gmaj7(#11)", "Em9", "F#7sus4(b9)"],
        theoryTag: "低音心跳切分 × B 羽調懸疑留白動機",
        bpm: 68,
        bass: [
          [35, null, null, 35, 42, null, null, null],
          [31, null, null, 31, 38, null, null, null],
          [40, null, null, 40, 47, null, null, null],
          [30, null, null, 37, 42, null, 37, null]
        ],
        pads: [
          [54, 57, 61, 62],
          [54, 59, 61, 66],
          [55, 59, 62, 66],
          [52, 58, 61, 67]
        ],
        arps: [
          [59, null, 54, 62, null, 57, null, null],
          [55, null, 59, 61, null, 59, null, null],
          [52, null, 55, 59, null, 62, null, null],
          [54, null, 58, 61, null, 58, null, null]
        ],
        bells: [
          [null, null, null, null, 78, null, null, null],
          [null, null, null, null, 85, null, null, null],
          [null, null, null, null, 79, null, null, null],
          [null, null, null, null, 78, null, 70, null]
        ],
        melody: [
          [{ n: 78, grace: 74, dur: 2.2, vel: 1.06 }, null, null, { n: 76, dur: 1.2 }, { n: 74, dur: 2.8 }, null, null, null],
          [{ n: 73, dur: 1.8 }, null, { n: 74, off: 0.5, dur: 1.1 }, { n: 71, dur: 3.4 }, null, null, null, null],
          [{ n: 71, dur: 1.4 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 76, dur: 1.8, vel: 1.08 }, null, { n: 71, dur: 1.8 }, null, null],
          [{ n: 73, grace: 71, dur: 2.0 }, null, { n: 70, dur: 3.8, vel: 1.05 }, null, null, null, null, null],
          [{ n: 83, grace: 78, dur: 2.0, vel: 1.12 }, null, null, { n: 81, dur: 1.1 }, { n: 78, dur: 2.6 }, null, null, null],
          [{ n: 78, dur: 1.5 }, null, { n: 76, off: 0.5, dur: 1.1 }, { n: 73, dur: 3.2 }, null, null, null, null],
          [{ n: 74, dur: 1.4 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 79, dur: 1.9, vel: 1.10 }, null, { n: 78, dur: 1.6 }, null, null],
          [{ n: 76, dur: 1.6 }, null, { n: 73, dur: 1.4 }, { n: 71, dur: 3.6, vel: 1.08 }, null, null, null, null]
        ],
        drums: [1, 0, 0, 2, 4, 0, 0, 0],
        ghostDrums: [0, 0, 5, 0, 0, 0, 5, 0]
      },
      day: {
        name: "03 晴窗煮茗（白天推理輕快口袋）",
        chordsLabel: "Gmaj9 — A6/9 — Bm11 — D6/9/F#",
        barChords: ["Gmaj9", "A6/9", "Bm11", "D6/9/F#"],
        theoryTag: "指彈木吉他切分口袋 × 明朗五聲呼應旋律",
        bpm: 94,
        bass: [
          [43, null, null, 43, 50, null, 43, null],
          [45, null, null, 45, 52, null, 45, null],
          [47, null, null, 47, 54, null, 45, null],
          [42, null, null, 42, 50, null, 45, null]
        ],
        pads: [
          [54, 59, 62, 66],
          [54, 57, 61, 64],
          [54, 57, 62, 64],
          [54, 59, 62, 64]
        ],
        arps: [
          [55, null, 59, 62, null, 59, 66, null],
          [57, null, 61, 64, null, 61, 64, null],
          [59, null, 54, 62, null, 57, 64, null],
          [54, null, 57, 62, null, 57, 64, null]
        ],
        bells: [
          [null, null, null, null, 83, null, null, null],
          [null, null, null, null, 81, null, null, null],
          [null, null, null, null, 78, null, null, null],
          [null, null, 81, null, null, null, 74, null]
        ],
        melody: [
          [{ n: 74, grace: 71, dur: 1.3, vel: 1.10 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 78, dur: 1.7, vel: 1.12 }, null, { n: 74, dur: 0.95 }, { n: 71, dur: 1.6 }, null],
          [{ n: 73, grace: 71, dur: 1.3 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 73, dur: 1.2 }, { n: 69, dur: 3.2 }, null, null, null],
          [{ n: 71, dur: 1.3 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 78, grace: 76, dur: 1.8, vel: 1.12 }, null, { n: 81, dur: 0.95 }, { n: 78, dur: 1.6 }, null],
          [{ n: 76, dur: 1.6 }, null, { n: 74, dur: 1.0 }, { n: 74, dur: 3.4 }, null, null, null, null],
          [{ n: 83, grace: 81, dur: 1.4, vel: 1.15 }, { n: 81, off: 0.5, dur: 1.2 }, null, { n: 78, dur: 1.7, vel: 1.10 }, null, { n: 76, dur: 0.95 }, { n: 74, dur: 1.6 }, null],
          [{ n: 76, dur: 1.3 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 81, dur: 1.4, vel: 1.10 }, { n: 76, dur: 3.0 }, null, null, null],
          [{ n: 74, dur: 1.3 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 78, grace: 76, dur: 1.7, vel: 1.12 }, null, { n: 81, dur: 0.95 }, { n: 78, dur: 1.6 }, null],
          [{ n: 76, grace: 78, dur: 1.6 }, null, { n: 73, dur: 1.0 }, { n: 74, dur: 3.5, vel: 1.10 }, null, null, null, null]
        ],
        drums: [1, 0, 4, 1, 0, 0, 4, 0],
        ghostDrums: [0, 5, 0, 0, 5, 5, 0, 5]
      },
      sheriff: {
        name: "04 竹院論劍（上警昂揚切分）",
        chordsLabel: "Dmaj9 — E9sus4 — F#m11 — A13sus4",
        barChords: ["Dmaj9", "E9sus4", "F#m11", "A13sus4"],
        theoryTag: "Dorian 上行律動 × 號角式記憶點主題",
        bpm: 102,
        bass: [
          [38, null, 38, 45, null, 38, 45, null],
          [40, null, 40, 47, null, 40, 47, null],
          [42, null, 42, 49, null, 42, 49, null],
          [45, null, 45, 52, null, 45, 49, null]
        ],
        pads: [
          [54, 57, 61, 64],
          [54, 57, 59, 62],
          [52, 57, 61, 64],
          [55, 59, 62, 66]
        ],
        arps: [
          [54, null, 57, 62, null, 61, 57, null],
          [54, null, 59, 62, null, 59, 57, null],
          [52, null, 57, 61, null, 64, 61, null],
          [55, null, 59, 62, null, 64, 59, null]
        ],
        bells: [
          [86, null, null, null, null, null, null, null],
          [null, null, null, 83, null, null, null, null],
          [85, null, null, null, null, null, null, null],
          [null, null, 81, null, 78, null, null, null]
        ],
        melody: [
          [{ n: 74, dur: 1.2, vel: 1.12 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 81, grace: 78, dur: 2.2, vel: 1.15 }, null, null, { n: 78, dur: 1.4 }, null],
          [{ n: 79, grace: 78, dur: 1.3 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 74, dur: 3.4, vel: 1.06 }, null, null, null, null],
          [{ n: 73, dur: 1.2 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 81, grace: 78, dur: 2.0, vel: 1.14 }, null, { n: 78, dur: 1.0 }, { n: 76, dur: 1.5 }, null],
          [{ n: 78, dur: 1.5 }, null, { n: 76, dur: 1.0 }, { n: 74, dur: 3.4 }, null, null, null, null],
          [{ n: 81, dur: 1.2, vel: 1.14 }, { n: 85, off: 0.5, dur: 1.2 }, null, { n: 86, grace: 85, dur: 2.2, vel: 1.18 }, null, null, { n: 81, dur: 1.4 }, null],
          [{ n: 83, dur: 1.3 }, { n: 81, off: 0.5, dur: 1.2 }, null, { n: 78, dur: 3.2 }, null, null, null, null],
          [{ n: 76, dur: 1.2 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 81, dur: 1.8, vel: 1.12 }, null, { n: 83, dur: 0.95 }, { n: 81, dur: 1.5 }, null],
          [{ n: 78, grace: 81, dur: 1.6 }, null, { n: 76, dur: 1.0 }, { n: 74, dur: 3.5, vel: 1.12 }, null, null, null, null]
        ],
        drums: [1, 0, 4, 1, 2, 0, 4, 3],
        ghostDrums: [0, 5, 0, 0, 0, 5, 0, 0]
      },
      vote: {
        name: "05 明鏡問心（表決緊湊切分）",
        chordsLabel: "Bm11 — Amaj9/C# — Gmaj7(#11) — F#7(b13)",
        barChords: ["Bm11", "Amaj9/C#", "Gmaj7(#11)", "F#7(b13)"],
        theoryTag: "反向對位低音 × 緊湊切分追問動機",
        bpm: 112,
        bass: [
          [35, null, 35, 42, null, 35, 47, null],
          [37, null, 37, 45, null, 37, 49, null],
          [43, null, 43, 50, null, 43, 47, null],
          [42, null, 42, 49, null, 46, 49, null]
        ],
        pads: [
          [54, 57, 62, 64],
          [56, 59, 61, 64],
          [54, 59, 61, 66],
          [52, 58, 62, 66]
        ],
        arps: [
          [54, null, 59, 62, null, 59, 64, null],
          [56, null, 59, 61, null, 59, 64, null],
          [54, null, 59, 61, null, 62, 66, null],
          [52, null, 58, 62, null, 61, 58, null]
        ],
        bells: [
          [null, null, null, 78, null, null, null, null],
          [null, null, null, 76, null, null, null, null],
          [null, null, null, 78, null, null, null, null],
          [null, null, null, 70, null, null, 73, null]
        ],
        melody: [
          [{ n: 71, dur: 1.1, vel: 1.10 }, { n: 74, off: 0.5, dur: 1.1 }, null, { n: 78, grace: 76, dur: 1.8, vel: 1.14 }, null, { n: 76, dur: 0.95 }, { n: 74, dur: 1.5 }, null],
          [{ n: 73, dur: 1.2 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 73, dur: 3.2 }, null, null, null, null],
          [{ n: 71, dur: 1.1 }, { n: 74, off: 0.5, dur: 1.1 }, null, { n: 73, dur: 1.6, vel: 1.10 }, null, { n: 74, dur: 0.95 }, { n: 78, dur: 1.5 }, null],
          [{ n: 76, dur: 1.5 }, null, { n: 74, dur: 1.0 }, { n: 70, dur: 3.2, vel: 1.10 }, null, null, null, null],
          [{ n: 83, grace: 78, dur: 1.2, vel: 1.16 }, { n: 81, off: 0.5, dur: 1.1 }, null, { n: 78, dur: 1.7, vel: 1.12 }, null, { n: 76, dur: 0.95 }, { n: 74, dur: 1.5 }, null],
          [{ n: 76, dur: 1.2 }, { n: 80, off: 0.5, dur: 1.2 }, null, { n: 76, dur: 3.0 }, null, null, null, null],
          [{ n: 74, dur: 1.1 }, { n: 78, off: 0.5, dur: 1.1 }, null, { n: 81, dur: 1.7, vel: 1.14 }, null, { n: 78, dur: 0.95 }, { n: 74, dur: 1.5 }, null],
          [{ n: 73, dur: 1.5 }, null, { n: 70, dur: 1.1 }, { n: 71, dur: 3.4, vel: 1.12 }, null, null, null, null]
        ],
        drums: [1, 0, 4, 1, 0, 4, 1, 3],
        ghostDrums: [0, 5, 0, 5, 0, 5, 0, 5]
      },
      matchpoint: {
        name: "06 驚濤聽牌（終盤疾風律動）",
        chordsLabel: "F#m11 — Dmaj7(#11) — Bm9 — C#7(b9)",
        barChords: ["F#m11", "Dmaj7(#11)", "Bm9", "C#7(b9)"],
        theoryTag: "疾風切分低音 × F# 小調高張力記憶點",
        bpm: 130,
        bass: [
          [42, null, 42, 49, null, 42, 54, 49],
          [38, null, 38, 45, null, 38, 50, 45],
          [35, null, 35, 42, null, 35, 47, 42],
          [37, null, 37, 44, null, 41, 44, 49]
        ],
        pads: [
          [52, 57, 61, 64],
          [54, 57, 61, 66],
          [54, 57, 61, 62],
          [53, 59, 61, 62]
        ],
        arps: [
          [54, null, 57, 61, null, 57, 64, null],
          [54, null, 57, 61, null, 62, 66, null],
          [54, null, 59, 62, null, 59, 61, null],
          [53, null, 59, 61, null, 62, 59, null]
        ],
        bells: [
          [81, null, null, 78, null, null, null, null],
          [null, null, null, 80, null, null, null, null],
          [78, null, null, 74, null, null, null, null],
          [77, null, null, 73, null, null, 68, null]
        ],
        melody: [
          [{ n: 78, dur: 1.1, vel: 1.15 }, { n: 81, off: 0.5, dur: 1.1 }, null, { n: 78, dur: 1.4 }, { n: 76, dur: 1.1 }, null, { n: 73, dur: 1.5 }, null],
          [{ n: 74, dur: 1.1 }, { n: 78, off: 0.5, dur: 1.1 }, null, { n: 76, dur: 3.0 }, null, null, null, null],
          [{ n: 74, dur: 1.1 }, { n: 78, off: 0.5, dur: 1.1 }, null, { n: 81, dur: 1.6, vel: 1.14 }, null, { n: 78, dur: 0.95 }, { n: 74, dur: 1.4 }, null],
          [{ n: 77, dur: 1.5, vel: 1.12 }, null, { n: 74, dur: 1.0 }, { n: 73, dur: 3.2 }, null, null, null, null],
          [{ n: 85, grace: 81, dur: 1.2, vel: 1.18 }, { n: 81, off: 0.5, dur: 1.1 }, null, { n: 78, dur: 1.6 }, null, { n: 80, dur: 0.95 }, { n: 81, dur: 1.5 }, null],
          [{ n: 80, dur: 1.2 }, { n: 78, off: 0.5, dur: 1.1 }, null, { n: 74, dur: 3.0 }, null, null, null, null],
          [{ n: 74, dur: 1.1 }, { n: 78, off: 0.5, dur: 1.1 }, null, { n: 81, dur: 1.6, vel: 1.14 }, null, { n: 78, dur: 0.95 }, { n: 76, dur: 1.4 }, null],
          [{ n: 77, dur: 1.5 }, null, { n: 73, dur: 1.1 }, { n: 78, dur: 3.2, vel: 1.15 }, null, null, null, null]
        ],
        drums: [1, 0, 4, 1, 2, 4, 1, 3],
        ghostDrums: [0, 5, 0, 5, 0, 5, 0, 5]
      },
      finale: {
        name: "07 雲開茶暖（謝幕溫暖搖擺）",
        chordsLabel: "Dmaj9 — Bm11 — Gmaj9 — A13sus4",
        barChords: ["Dmaj9", "Bm11", "Gmaj9", "A13sus4"],
        theoryTag: "溫暖木吉他指彈 × 圓滿歸返主題",
        bpm: 78,
        bass: [
          [38, null, null, 38, 45, null, null, null],
          [47, null, null, 47, 42, null, null, null],
          [43, null, null, 43, 50, null, null, null],
          [45, null, null, 45, 52, null, 38, null]
        ],
        pads: [
          [54, 57, 61, 64],
          [54, 57, 62, 64],
          [54, 59, 62, 66],
          [55, 59, 62, 66]
        ],
        arps: [
          [54, null, 57, 62, null, 64, 61, null],
          [54, null, 57, 62, null, 64, 59, null],
          [55, null, 59, 62, null, 66, 62, null],
          [55, null, 59, 62, null, 64, 57, null]
        ],
        bells: [
          [86, null, null, null, null, null, null, null],
          [null, null, null, null, 81, null, null, null],
          [83, null, null, null, null, null, null, null],
          [null, null, 81, null, 74, null, null, null]
        ],
        melody: [
          [{ n: 74, grace: 71, dur: 1.4 }, { n: 78, off: 0.5, dur: 1.3 }, null, { n: 81, grace: 78, dur: 2.2, vel: 1.12 }, null, null, { n: 78, dur: 1.5 }, null],
          [{ n: 76, dur: 1.4 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 71, dur: 3.5 }, null, null, null, null],
          [{ n: 71, dur: 1.4 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 78, grace: 76, dur: 2.0, vel: 1.12 }, null, { n: 81, dur: 1.0 }, { n: 83, dur: 1.6 }, null],
          [{ n: 81, dur: 1.8 }, null, { n: 78, dur: 1.0 }, { n: 76, dur: 3.5 }, null, null, null, null],
          [{ n: 86, grace: 83, dur: 1.5, vel: 1.14 }, { n: 85, off: 0.5, dur: 1.2 }, null, { n: 81, dur: 2.0 }, null, { n: 78, dur: 1.4 }, null, null],
          [{ n: 78, dur: 1.4 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 74, dur: 3.4 }, null, null, null, null],
          [{ n: 71, dur: 1.4 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 78, dur: 1.8, vel: 1.10 }, null, { n: 76, dur: 1.0 }, { n: 74, dur: 1.6 }, null],
          [{ n: 76, grace: 74, dur: 1.6 }, null, { n: 74, dur: 4.2, vel: 1.12 }, null, null, null, null, null]
        ],
        drums: [1, 0, 5, 0, 2, 0, 5, 0],
        ghostDrums: [0, 5, 0, 0, 0, 5, 0, 0]
      }
    }
  },

  jazz: {
    id: "jazz",
    label: "雨夜茶館",
    subLabel: "Lo-Fi Neo-Soul 電鋼琴・Swing 57%",
    swing: 0.57,
    strumMs: 16,
    enableMelodyFromBar: 0,
    movements: {
      twilight: {
        name: "01 微醺焙茶（Coffee-Talk 風爵士口袋）",
        chordsLabel: "Dmaj9 — F#7(b13) — Bm9 — Gm9/C13",
        barChords: ["Dmaj9", "F#7(b13)", "Bm9", "C13 (Backdoor)"],
        theoryTag: "Neo-Soul 電鋼琴切分口袋 ＋ 後門終止藍調滑音",
        bpm: 84,
        bass: [
          [38, null, null, 42, 45, null, 49, null],
          [42, null, null, 46, 49, null, 46, null],
          [47, null, null, 45, 42, null, 44, null],
          [43, null, 46, null, 36, null, 37, null]
        ],
        pads: [
          [54, 57, 61, 64],
          [52, 58, 62, 66],
          [50, 57, 61, 66],
          [52, 58, 62, 69]
        ],
        arps: [
          [54, null, 61, 64, null, 57, null, null],
          [52, null, 58, 62, null, 58, null, null],
          [54, null, 57, 61, null, 62, null, null],
          [52, null, 58, 62, null, 64, null, null]
        ],
        bells: [
          [null, null, null, 81, null, null, null, null],
          [null, null, null, 78, null, null, null, null],
          [null, null, null, 78, null, null, null, null],
          [null, null, null, 81, null, null, 76, null]
        ],
        melody: [
          [{ n: 78, grace: 77, dur: 1.4, vel: 1.12 }, { n: 76, off: 0.5, dur: 1.1 }, null, { n: 73, dur: 1.7, vel: 1.08 }, null, { n: 74, dur: 1.0 }, { n: 69, dur: 1.6 }, null],
          [{ n: 74, grace: 73, dur: 1.4 }, { n: 70, off: 0.5, dur: 1.3 }, null, { n: 66, dur: 3.4 }, null, null, null, null],
          [{ n: 73, grace: 71, dur: 1.3 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 78, dur: 1.8, vel: 1.12 }, null, { n: 76, dur: 0.95 }, { n: 73, dur: 1.6 }, null],
          [{ n: 74, dur: 1.4 }, { n: 77, off: 0.5, dur: 1.2, vel: 1.10 }, null, { n: 76, dur: 3.4 }, null, null, null, null],
          [{ n: 81, grace: 80, dur: 1.4, vel: 1.15 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 76, dur: 1.7 }, null, { n: 73, dur: 1.0 }, { n: 74, dur: 1.6 }, null],
          [{ n: 79, grace: 78, dur: 1.4 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 70, dur: 3.2 }, null, null, null, null],
          [{ n: 73, dur: 1.3 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 78, grace: 76, dur: 1.8, vel: 1.12 }, null, { n: 81, dur: 1.0 }, { n: 78, dur: 1.5 }, null],
          [{ n: 77, dur: 1.5 }, null, { n: 76, dur: 1.0 }, { n: 74, dur: 3.5, vel: 1.10 }, null, null, null, null]
        ],
        drums: [1, 0, 4, 1, 0, 5, 4, 0],
        ghostDrums: [0, 5, 0, 0, 5, 0, 0, 5]
      },
      night: {
        name: "02 午夜藍調（Noir Lo-Fi 夜曲）",
        chordsLabel: "Bm9 — E9(#11) — Gmaj9 — F#7(#9b13)",
        barChords: ["Bm9", "E9(#11)", "Gmaj9", "F#7(#9b13)"],
        theoryTag: "深夜爵士低音搖擺 × 藍調五聲滑音",
        bpm: 68,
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
          [54, null, 57, 61, null, 62, null, null],
          [56, null, 59, 62, null, 66, null, null],
          [54, null, 59, 62, null, 66, null, null],
          [52, null, 58, 62, null, 61, null, null]
        ],
        bells: [
          [null, null, null, null, 78, null, null, null],
          [null, null, null, null, 76, null, null, null],
          [null, null, null, null, 81, null, null, null],
          [null, null, null, 74, null, null, 70, null]
        ],
        melody: [
          [{ n: 74, grace: 73, dur: 2.0, vel: 1.08 }, null, { n: 78, off: 0.5, dur: 1.3 }, { n: 73, dur: 2.8 }, null, null, null, null],
          [{ n: 76, grace: 74, dur: 1.6 }, null, { n: 70, dur: 3.4 }, null, null, null, null, null],
          [{ n: 71, dur: 1.4 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 81, grace: 78, dur: 2.2, vel: 1.12 }, null, { n: 78, dur: 1.6 }, null, null],
          [{ n: 74, dur: 1.6 }, null, { n: 70, dur: 3.6 }, null, null, null, null, null],
          [{ n: 81, grace: 78, dur: 1.8, vel: 1.12 }, null, { n: 78, off: 0.5, dur: 1.2 }, { n: 74, dur: 2.6 }, null, null, null, null],
          [{ n: 76, dur: 1.5 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 68, dur: 3.2 }, null, null, null, null],
          [{ n: 71, dur: 1.4 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 78, dur: 1.9 }, null, { n: 79, dur: 1.4 }, null, null],
          [{ n: 78, dur: 1.5 }, null, { n: 73, dur: 1.2 }, { n: 71, dur: 3.4, vel: 1.10 }, null, null, null, null]
        ],
        drums: [1, 0, 5, 2, 4, 0, 5, 0],
        ghostDrums: [0, 5, 0, 0, 0, 5, 0, 0]
      },
      day: {
        name: "03 午後拿鐵（Bossa-Soul 輕快推理）",
        chordsLabel: "Gmaj9 — F#7(b13) — Bm9 — E13",
        barChords: ["Gmaj9", "F#7(b13)", "Bm9", "E13"],
        theoryTag: "Bossa 切分吉他 × Neo-Soul 九度記憶點",
        bpm: 94,
        bass: [
          [43, null, null, 43, 50, null, 45, null],
          [42, null, null, 42, 49, null, 46, null],
          [47, null, null, 47, 42, null, 45, null],
          [40, null, null, 40, 47, null, 44, null]
        ],
        pads: [
          [54, 59, 62, 69],
          [52, 58, 62, 66],
          [54, 57, 61, 66],
          [56, 59, 62, 69]
        ],
        arps: [
          [54, null, 59, 62, null, 59, 64, null],
          [52, null, 58, 62, null, 58, 62, null],
          [54, null, 57, 61, null, 57, 62, null],
          [56, null, 59, 62, null, 59, 64, null]
        ],
        bells: [
          [null, null, null, 81, null, null, null, null],
          [null, null, null, 78, null, null, null, null],
          [null, null, null, 78, null, null, null, null],
          [null, null, null, 81, null, 76, null, null]
        ],
        melody: [
          [{ n: 78, grace: 76, dur: 1.3, vel: 1.12 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 71, dur: 1.8 }, null, { n: 74, dur: 1.0 }, { n: 78, dur: 1.5 }, null],
          [{ n: 76, dur: 1.3 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 70, dur: 3.3 }, null, null, null, null],
          [{ n: 73, grace: 71, dur: 1.3 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 78, dur: 1.8, vel: 1.12 }, null, { n: 81, dur: 1.0 }, { n: 78, dur: 1.5 }, null],
          [{ n: 76, grace: 78, dur: 1.6 }, null, { n: 73, dur: 1.1 }, { n: 71, dur: 3.2 }, null, null, null, null],
          [{ n: 81, grace: 78, dur: 1.3, vel: 1.15 }, { n: 83, off: 0.5, dur: 1.2 }, null, { n: 78, dur: 1.8 }, null, { n: 74, dur: 1.0 }, { n: 78, dur: 1.5 }, null],
          [{ n: 79, dur: 1.3 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 73, dur: 3.3 }, null, null, null, null],
          [{ n: 74, dur: 1.3 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 81, dur: 1.8, vel: 1.14 }, null, { n: 78, dur: 1.0 }, { n: 76, dur: 1.5 }, null],
          [{ n: 76, dur: 1.5 }, null, { n: 74, dur: 1.0 }, { n: 73, dur: 3.4 }, null, null, null, null]
        ],
        drums: [1, 5, 4, 1, 0, 5, 4, 5],
        ghostDrums: [0, 5, 0, 5, 0, 5, 0, 0]
      },
      sheriff: {
        name: "04 警徽即興（Jazz-Funk 律動口袋）",
        chordsLabel: "Em9 — A13 — F#m11 — B7(b9b13)",
        barChords: ["Em9", "A13", "F#m11", "B7(b9b13)"],
        theoryTag: "ii9 — V13 — iii11 — VI7(alt) 放克切分",
        bpm: 104,
        bass: [
          [40, null, 40, 43, null, 47, 44, null],
          [45, null, 45, 49, null, 52, 43, null],
          [42, null, 42, 45, null, 49, 46, null],
          [47, null, 47, 51, null, 42, 41, null]
        ],
        pads: [
          [55, 59, 62, 66],
          [55, 61, 64, 66],
          [52, 57, 61, 64],
          [51, 57, 60, 67]
        ],
        arps: [
          [55, null, 59, 62, null, 59, 66, null],
          [55, null, 61, 64, null, 61, 66, null],
          [52, null, 57, 61, null, 57, 64, null],
          [51, null, 57, 60, null, 63, 60, null]
        ],
        bells: [
          [null, null, null, 78, null, null, null, null],
          [null, null, null, 76, null, null, null, null],
          [null, null, null, 81, null, null, null, null],
          [null, null, null, 75, null, null, 72, null]
        ],
        melody: [
          [{ n: 74, dur: 1.2, vel: 1.12 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 79, grace: 78, dur: 1.8, vel: 1.12 }, null, { n: 76, dur: 1.0 }, { n: 74, dur: 1.5 }, null],
          [{ n: 78, dur: 1.3 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 73, dur: 3.2 }, null, null, null, null],
          [{ n: 73, dur: 1.2 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 81, grace: 78, dur: 1.9, vel: 1.14 }, null, { n: 78, dur: 1.0 }, { n: 76, dur: 1.5 }, null],
          [{ n: 75, grace: 74, dur: 1.6 }, null, { n: 72, dur: 1.1 }, { n: 71, dur: 3.2 }, null, null, null, null],
          [{ n: 79, grace: 78, dur: 1.2, vel: 1.15 }, { n: 83, off: 0.5, dur: 1.2 }, null, { n: 81, dur: 1.8 }, null, { n: 78, dur: 1.0 }, { n: 76, dur: 1.5 }, null],
          [{ n: 81, dur: 1.3 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 73, dur: 3.2 }, null, null, null, null],
          [{ n: 76, dur: 1.2 }, { n: 81, off: 0.5, dur: 1.2 }, null, { n: 78, dur: 1.8 }, null, { n: 76, dur: 1.0 }, { n: 73, dur: 1.5 }, null],
          [{ n: 75, dur: 1.5 }, null, { n: 72, dur: 1.1 }, { n: 71, dur: 3.4, vel: 1.12 }, null, null, null, null]
        ],
        drums: [1, 5, 4, 1, 5, 4, 2, 5],
        ghostDrums: [0, 5, 0, 5, 0, 5, 0, 5]
      },
      vote: {
        name: "05 半音追擊（三全音代理下行）",
        chordsLabel: "Bm9 — Bb9(#11) — Amaj9 — Ab7(#11)",
        barChords: ["Bm9", "Bb9(#11)", "Amaj9", "Ab7(#11)"],
        theoryTag: "半音下行低音口袋 ＋ 爵士切分追擊",
        bpm: 114,
        bass: [
          [47, null, 42, 47, null, 42, 45, null],
          [46, null, 41, 46, null, 41, 44, null],
          [45, null, 40, 45, null, 40, 44, null],
          [44, null, 39, 44, null, 42, 46, null]
        ],
        pads: [
          [54, 57, 61, 62],
          [52, 56, 60, 62],
          [56, 59, 61, 64],
          [54, 58, 60, 62]
        ],
        arps: [
          [54, null, 57, 61, null, 62, 57, null],
          [52, null, 56, 60, null, 62, 56, null],
          [56, null, 59, 61, null, 64, 59, null],
          [54, null, 58, 60, null, 62, 58, null]
        ],
        bells: [
          [null, null, null, 78, null, null, null, null],
          [null, null, null, 76, null, null, null, null],
          [null, null, null, 76, null, null, null, null],
          [null, null, null, 74, null, null, 78, null]
        ],
        melody: [
          [{ n: 74, dur: 1.2, vel: 1.12 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 76, dur: 1.7 }, null, { n: 73, dur: 1.0 }, { n: 74, dur: 1.5 }, null],
          [{ n: 76, dur: 1.3 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 72, dur: 3.2 }, null, null, null, null],
          [{ n: 73, dur: 1.2 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 80, dur: 1.8, vel: 1.12 }, null, { n: 76, dur: 1.0 }, { n: 73, dur: 1.5 }, null],
          [{ n: 74, dur: 1.5 }, null, { n: 72, dur: 1.1 }, { n: 70, dur: 3.2 }, null, null, null, null],
          [{ n: 81, grace: 78, dur: 1.2, vel: 1.16 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 74, dur: 1.7 }, null, { n: 73, dur: 1.0 }, { n: 74, dur: 1.5 }, null],
          [{ n: 80, dur: 1.3 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 72, dur: 3.2 }, null, null, null, null],
          [{ n: 76, dur: 1.2 }, { n: 73, off: 0.5, dur: 1.2 }, null, { n: 71, dur: 1.7 }, null, { n: 73, dur: 1.0 }, { n: 76, dur: 1.5 }, null],
          [{ n: 78, dur: 1.5 }, null, { n: 74, dur: 1.1 }, { n: 72, dur: 3.3 }, null, null, null, null]
        ],
        drums: [1, 5, 4, 1, 5, 4, 1, 5],
        ghostDrums: [0, 5, 0, 5, 0, 5, 0, 5]
      },
      matchpoint: {
        name: "06 終盤融合（Modal Jazz-Fusion）",
        chordsLabel: "F#m9 — Gmaj7(#11) — Em9 — F7(#11)",
        barChords: ["F#m9", "Gmaj7(#11)", "Em9", "F7(#11)"],
        theoryTag: "緊湊融合爵士切分 × 雙三全音張力",
        bpm: 130,
        swing: 0.53,
        bass: [
          [42, null, 42, 49, null, 42, 45, 49],
          [43, null, 43, 50, null, 43, 47, 50],
          [40, null, 40, 47, null, 40, 43, 47],
          [41, null, 41, 48, null, 45, 43, 41]
        ],
        pads: [
          [52, 57, 61, 66],
          [54, 59, 61, 66],
          [55, 59, 62, 66],
          [53, 57, 59, 63]
        ],
        arps: [
          [52, null, 57, 61, null, 57, 64, null],
          [54, null, 59, 61, null, 59, 66, null],
          [55, null, 59, 62, null, 59, 66, null],
          [53, null, 57, 59, null, 63, 59, null]
        ],
        bells: [
          [80, null, null, 76, null, null, null, null],
          [81, null, null, 78, null, null, null, null],
          [78, null, null, 74, null, null, null, null],
          [79, null, null, 75, null, null, 71, null]
        ],
        melody: [
          [{ n: 80, dur: 1.1, vel: 1.14 }, { n: 78, off: 0.5, dur: 1.1 }, null, { n: 76, dur: 1.6 }, null, { n: 73, dur: 1.0 }, { n: 76, dur: 1.4 }, null],
          [{ n: 78, dur: 1.2 }, { n: 81, off: 0.5, dur: 1.2 }, null, { n: 73, dur: 3.1 }, null, null, null, null],
          [{ n: 74, dur: 1.1 }, { n: 78, off: 0.5, dur: 1.1 }, null, { n: 76, dur: 1.6 }, null, { n: 71, dur: 1.0 }, { n: 74, dur: 1.4 }, null],
          [{ n: 79, dur: 1.5 }, null, { n: 75, dur: 1.1 }, { n: 71, dur: 3.2 }, null, null, null, null],
          [{ n: 85, grace: 81, dur: 1.2, vel: 1.16 }, { n: 81, off: 0.5, dur: 1.1 }, null, { n: 80, dur: 1.6 }, null, { n: 76, dur: 1.0 }, { n: 80, dur: 1.4 }, null],
          [{ n: 83, dur: 1.2 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 73, dur: 3.1 }, null, null, null, null],
          [{ n: 78, dur: 1.1 }, { n: 76, off: 0.5, dur: 1.1 }, null, { n: 74, dur: 1.6 }, null, { n: 71, dur: 1.0 }, { n: 74, dur: 1.4 }, null],
          [{ n: 77, dur: 1.5 }, null, { n: 75, dur: 1.1 }, { n: 73, dur: 3.2 }, null, null, null, null]
        ],
        drums: [1, 5, 4, 1, 5, 4, 1, 4],
        ghostDrums: [0, 5, 0, 5, 0, 5, 0, 5]
      },
      finale: {
        name: "07 散場餘韻（小下屬溫柔解決）",
        chordsLabel: "Gmaj9 — Gm6/9 — F#m11/B7(b9) — Em9/A13(b9)",
        barChords: ["Gmaj9", "Gm6/9", "F#m11 → B7(b9)", "Em9 → A13(b9)"],
        theoryTag: "IVmaj9 → ivm6/9 爵士茶館晚安曲",
        bpm: 76,
        bass: [
          [43, null, null, 43, 50, null, null, null],
          [43, null, null, 43, 46, null, null, null],
          [42, null, null, 42, 47, null, null, null],
          [40, null, null, 40, 45, null, 38, null]
        ],
        pads: [
          [54, 59, 62, 69],
          [52, 58, 62, 69],
          [52, 57, 60, 66],
          [55, 58, 61, 66]
        ],
        arps: [
          [54, null, 59, 62, null, 66, null, null],
          [52, null, 58, 62, null, 64, null, null],
          [52, null, 57, 61, null, 60, null, null],
          [55, null, 59, 62, null, 61, null, null]
        ],
        bells: [
          [86, null, null, null, null, null, null, null],
          [null, null, null, null, 82, null, null, null],
          [81, null, null, null, null, null, null, null],
          [null, null, 76, null, 74, null, null, null]
        ],
        melody: [
          [{ n: 78, grace: 74, dur: 1.5 }, { n: 81, off: 0.5, dur: 1.3 }, null, { n: 83, dur: 2.2, vel: 1.12 }, null, null, { n: 81, dur: 1.4 }, null],
          [{ n: 82, dur: 1.5 }, { n: 79, off: 0.5, dur: 1.3 }, null, { n: 74, dur: 3.4 }, null, null, null, null],
          [{ n: 76, dur: 1.4 }, { n: 81, off: 0.5, dur: 1.3 }, null, { n: 78, dur: 1.8 }, null, { n: 75, dur: 1.2 }, { n: 72, dur: 1.5 }, null],
          [{ n: 74, dur: 1.6 }, null, { n: 73, dur: 1.1 }, { n: 74, dur: 3.4 }, null, null, null, null],
          [{ n: 83, grace: 81, dur: 1.5, vel: 1.14 }, { n: 81, off: 0.5, dur: 1.3 }, null, { n: 78, dur: 2.0 }, null, { n: 74, dur: 1.4 }, null, null],
          [{ n: 82, dur: 1.5 }, { n: 79, off: 0.5, dur: 1.3 }, null, { n: 74, dur: 3.4 }, null, null, null, null],
          [{ n: 73, dur: 1.4 }, { n: 76, off: 0.5, dur: 1.3 }, null, { n: 78, dur: 1.8 }, null, { n: 75, dur: 1.1 }, { n: 78, dur: 1.5 }, null],
          [{ n: 76, dur: 1.6 }, null, { n: 73, dur: 1.1 }, { n: 74, dur: 3.8, vel: 1.12 }, null, null, null, null]
        ],
        drums: [1, 0, 5, 0, 2, 0, 5, 0],
        ghostDrums: [0, 5, 0, 0, 0, 5, 0, 0]
      }
    }
  },

  chamber: {
    id: "chamber",
    label: "書院弦歌",
    subLabel: "久石讓／坂本風氈音鋼琴敘事",
    swing: 0.51,
    strumMs: 20,
    enableMelodyFromBar: 0,
    movements: {
      twilight: {
        name: "01 薄暮書院（氈音鋼琴主題曲）",
        chordsLabel: "Gmaj9 — A/G — F#m7(11) — Bm9",
        barChords: ["Gmaj9", "A/G (Lydian Slash)", "F#m7(11)", "Bm9"],
        theoryTag: "G 持續低音斜線和聲 × 附點歌唱性鋼琴主題",
        bpm: 78,
        bass: [
          [43, null, null, 50, 43, null, 50, null],
          [43, null, null, 50, 43, null, 50, null],
          [42, null, null, 49, 42, null, 49, null],
          [35, null, null, 42, 47, null, 42, null]
        ],
        pads: [
          [54, 59, 62, 66],
          [57, 61, 64, 66],
          [52, 57, 61, 64],
          [54, 57, 61, 62]
        ],
        arps: [
          [55, null, 59, 62, null, 59, 66, null],
          [55, null, 61, 64, null, 61, 64, null],
          [54, null, 57, 61, null, 57, 64, null],
          [54, null, 57, 62, null, 61, 57, null]
        ],
        bells: [
          [83, null, null, null, null, null, null, null],
          [null, null, null, null, 85, null, null, null],
          [81, null, null, null, null, null, null, null],
          [null, null, null, 74, null, null, null, null]
        ],
        melody: [
          [{ n: 78, dur: 2.6, vel: 1.10 }, null, null, { n: 81, dur: 1.1 }, { n: 83, dur: 2.0, vel: 1.12 }, null, { n: 78, dur: 1.6 }, null],
          [{ n: 81, dur: 2.6, vel: 1.12 }, null, null, { n: 85, dur: 1.1 }, { n: 76, dur: 3.4 }, null, null, null],
          [{ n: 78, dur: 1.4 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 73, dur: 2.0 }, null, { n: 74, dur: 1.0 }, { n: 76, dur: 1.5 }, null],
          [{ n: 74, dur: 2.2 }, null, { n: 73, dur: 1.1 }, { n: 71, dur: 3.6 }, null, null, null, null],
          [{ n: 83, grace: 78, dur: 2.6, vel: 1.14 }, null, null, { n: 85, dur: 1.1 }, { n: 86, dur: 2.0, vel: 1.16 }, null, { n: 81, dur: 1.6 }, null],
          [{ n: 85, dur: 2.4 }, null, null, { n: 81, dur: 1.1 }, { n: 76, dur: 3.4 }, null, null, null],
          [{ n: 78, dur: 1.4 }, { n: 81, off: 0.5, dur: 1.2 }, null, { n: 76, dur: 1.9 }, null, { n: 73, dur: 1.0 }, { n: 74, dur: 1.5 }, null],
          [{ n: 73, dur: 2.0 }, null, { n: 74, dur: 1.1 }, { n: 71, dur: 3.6, vel: 1.10 }, null, null, null, null]
        ],
        drums: [1, 0, 0, 2, 0, 0, 4, 0],
        ghostDrums: [0, 5, 0, 0, 0, 5, 0, 0]
      },
      night: {
        name: "02 殘燭賦格（下行夏康夜曲）",
        chordsLabel: "Em9 — Bm/D — Cmaj7(#11) — B7(b9)",
        barChords: ["Em9", "Bm/D", "Cmaj7(#11)", "B7(b9)"],
        theoryTag: "E → D → C → B 嘆息低音 × 氈音鋼琴獨白",
        bpm: 64,
        bass: [
          [40, null, null, 47, 40, null, null, null],
          [38, null, null, 47, 38, null, null, null],
          [36, null, null, 43, 36, null, null, null],
          [35, null, null, 42, 35, null, null, null]
        ],
        pads: [
          [55, 59, 62, 66],
          [54, 59, 62, 66],
          [55, 59, 64, 66],
          [54, 57, 60, 63]
        ],
        arps: [
          [52, null, 55, 59, null, 62, null, null],
          [50, null, 54, 59, null, 62, null, null],
          [48, null, 55, 59, null, 64, null, null],
          [47, null, 54, 57, null, 60, null, null]
        ],
        bells: [
          [null, null, null, null, 79, null, null, null],
          [null, null, null, null, 78, null, null, null],
          [null, null, null, null, 78, null, null, null],
          [null, null, null, 75, null, null, 71, null]
        ],
        melody: [
          [{ n: 79, grace: 78, dur: 2.6, vel: 1.10 }, null, null, { n: 78, dur: 1.1 }, { n: 76, dur: 2.6 }, null, null, null],
          [{ n: 78, dur: 2.2 }, null, { n: 74, dur: 1.2 }, { n: 71, dur: 3.4 }, null, null, null, null],
          [{ n: 76, dur: 2.4 }, null, null, { n: 78, dur: 1.1 }, { n: 79, dur: 2.0, vel: 1.12 }, null, { n: 76, dur: 1.5 }, null],
          [{ n: 75, dur: 2.2 }, null, { n: 72, dur: 1.2 }, { n: 71, dur: 3.5 }, null, null, null, null],
          [{ n: 83, dur: 2.6, vel: 1.14 }, null, null, { n: 79, dur: 1.1 }, { n: 78, dur: 2.6 }, null, null, null],
          [{ n: 78, dur: 2.2 }, null, { n: 74, dur: 1.2 }, { n: 71, dur: 3.4 }, null, null, null, null],
          [{ n: 76, dur: 1.5 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 79, dur: 1.9 }, null, { n: 76, dur: 1.1 }, { n: 72, dur: 1.5 }, null],
          [{ n: 75, dur: 2.0 }, null, { n: 72, dur: 1.2 }, { n: 71, dur: 3.6, vel: 1.10 }, null, null, null, null]
        ],
        drums: [1, 0, 0, 0, 2, 0, 0, 0],
        ghostDrums: [0, 0, 5, 0, 0, 0, 5, 0]
      },
      day: {
        name: "03 晨霧弦歌（順階上行鋼琴律動）",
        chordsLabel: "Dmaj9/F# — Gmaj9 — A13sus4 — Bm11",
        barChords: ["Dmaj9/F#", "Gmaj9", "A13sus4", "Bm11"],
        theoryTag: "F# → G → A → B 順階低音 × 清亮鋼琴主題",
        bpm: 92,
        bass: [
          [42, null, null, 42, 50, null, 42, null],
          [43, null, null, 43, 50, null, 43, null],
          [45, null, null, 45, 52, null, 45, null],
          [47, null, null, 47, 54, null, 45, null]
        ],
        pads: [
          [54, 57, 61, 64],
          [54, 59, 62, 66],
          [55, 59, 62, 66],
          [54, 57, 62, 64]
        ],
        arps: [
          [54, null, 57, 61, null, 57, 64, null],
          [55, null, 59, 62, null, 59, 66, null],
          [55, null, 59, 62, null, 64, 59, null],
          [54, null, 57, 62, null, 64, 57, null]
        ],
        bells: [
          [null, null, null, null, 85, null, null, null],
          [null, null, null, null, 83, null, null, null],
          [null, null, null, null, 81, null, null, null],
          [null, null, 78, null, null, null, 74, null]
        ],
        melody: [
          [{ n: 78, dur: 2.2, vel: 1.10 }, null, { n: 81, dur: 1.0 }, { n: 76, dur: 1.8 }, null, { n: 74, dur: 1.0 }, { n: 73, dur: 1.5 }, null],
          [{ n: 74, dur: 2.2 }, null, { n: 78, dur: 1.1 }, { n: 71, dur: 3.4 }, null, null, null, null],
          [{ n: 74, dur: 1.3 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 78, dur: 1.8, vel: 1.12 }, null, { n: 81, dur: 1.0 }, { n: 78, dur: 1.5 }, null],
          [{ n: 76, dur: 2.0 }, null, { n: 74, dur: 1.1 }, { n: 73, dur: 3.4 }, null, null, null, null],
          [{ n: 85, dur: 2.2, vel: 1.15 }, null, { n: 86, dur: 1.0 }, { n: 81, dur: 1.9 }, null, { n: 78, dur: 1.5 }, null, null],
          [{ n: 83, dur: 2.2 }, null, { n: 81, dur: 1.1 }, { n: 74, dur: 3.4 }, null, null, null, null],
          [{ n: 76, dur: 1.3 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 81, dur: 1.8, vel: 1.12 }, null, { n: 83, dur: 1.0 }, { n: 81, dur: 1.5 }, null],
          [{ n: 78, dur: 2.0 }, null, { n: 76, dur: 1.1 }, { n: 74, dur: 3.5, vel: 1.12 }, null, null, null, null]
        ],
        drums: [1, 0, 4, 1, 0, 0, 4, 0],
        ghostDrums: [0, 5, 0, 0, 5, 5, 0, 0]
      },
      sheriff: {
        name: "04 冠冕序曲（新古典推進律動）",
        chordsLabel: "Bm9 — Gmaj7(#11) — Dmaj9/F# — F#7(#9)",
        barChords: ["Bm9", "Gmaj7(#11)", "Dmaj9/F#", "F#7(#9)"],
        theoryTag: "八分音符低音推進 × 戲劇性主題跳進",
        bpm: 100,
        bass: [
          [35, null, 47, 35, null, 47, 35, null],
          [31, null, 43, 31, null, 43, 31, null],
          [42, null, 50, 42, null, 50, 42, null],
          [30, null, 42, 37, null, 42, 46, null]
        ],
        pads: [
          [54, 57, 61, 62],
          [54, 59, 61, 66],
          [54, 57, 61, 64],
          [52, 58, 61, 66]
        ],
        arps: [
          [54, null, 57, 62, null, 57, 61, null],
          [54, null, 59, 61, null, 59, 66, null],
          [54, null, 57, 61, null, 57, 64, null],
          [52, null, 58, 61, null, 58, 66, null]
        ],
        bells: [
          [85, null, null, null, null, null, null, null],
          [null, null, null, null, 83, null, null, null],
          [86, null, null, null, null, null, null, null],
          [null, null, 78, null, 70, null, null, null]
        ],
        melody: [
          [{ n: 73, dur: 1.2 }, { n: 74, off: 0.5, dur: 1.2 }, null, { n: 78, dur: 2.0, vel: 1.12 }, null, { n: 81, dur: 1.0 }, { n: 78, dur: 1.5 }, null],
          [{ n: 83, dur: 2.2, vel: 1.14 }, null, { n: 78, dur: 1.1 }, { n: 73, dur: 3.2 }, null, null, null, null],
          [{ n: 74, dur: 1.2 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 81, dur: 2.0, vel: 1.14 }, null, { n: 85, dur: 1.0 }, { n: 81, dur: 1.5 }, null],
          [{ n: 78, dur: 2.0 }, null, { n: 74, dur: 1.1 }, { n: 70, dur: 3.2 }, null, null, null, null],
          [{ n: 86, dur: 2.2, vel: 1.16 }, null, { n: 85, dur: 1.0 }, { n: 81, dur: 1.8 }, null, { n: 78, dur: 1.5 }, null, null],
          [{ n: 83, dur: 2.2 }, null, { n: 78, dur: 1.1 }, { n: 73, dur: 3.2 }, null, null, null, null],
          [{ n: 74, dur: 1.2 }, { n: 78, off: 0.5, dur: 1.2 }, null, { n: 81, dur: 1.9 }, null, { n: 85, dur: 1.0 }, { n: 81, dur: 1.5 }, null],
          [{ n: 78, dur: 2.0 }, null, { n: 70, dur: 1.1 }, { n: 73, dur: 3.3 }, null, null, null, null]
        ],
        drums: [1, 0, 4, 1, 0, 0, 4, 3],
        ghostDrums: [0, 5, 0, 0, 5, 5, 0, 0]
      },
      vote: {
        name: "05 主音持續低音審判（Tonic Pedal）",
        chordsLabel: "Bm(add9) — Gmaj7/B — Em9/B — F#7(b9)/A#",
        barChords: ["Bm(add9)", "Gmaj7/B", "Em9/B", "F#7(b9)/A#"],
        theoryTag: "B 持續低音切分 × 導音半音推頂",
        bpm: 112,
        bass: [
          [35, null, 35, 47, null, 35, 47, null],
          [35, null, 35, 47, null, 35, 47, null],
          [35, null, 35, 47, null, 35, 47, null],
          [34, null, 34, 46, null, 34, 42, null]
        ],
        pads: [
          [54, 57, 61, 62],
          [54, 59, 62, 67],
          [55, 59, 62, 66],
          [52, 58, 61, 67]
        ],
        arps: [
          [54, null, 57, 62, null, 61, 57, null],
          [55, null, 59, 62, null, 67, 59, null],
          [55, null, 59, 62, null, 66, 59, null],
          [52, null, 58, 61, null, 67, 58, null]
        ],
        bells: [
          [null, null, null, 78, null, null, null, null],
          [null, null, null, 79, null, null, null, null],
          [null, null, null, 78, null, null, null, null],
          [null, null, null, 70, null, null, 73, null]
        ],
        melody: [
          [{ n: 74, dur: 1.2, vel: 1.12 }, { n: 73, off: 0.5, dur: 1.1 }, null, { n: 78, dur: 1.8, vel: 1.12 }, null, { n: 74, dur: 1.0 }, { n: 71, dur: 1.5 }, null],
          [{ n: 79, dur: 2.0, vel: 1.14 }, null, { n: 78, dur: 1.1 }, { n: 74, dur: 3.2 }, null, null, null, null],
          [{ n: 76, dur: 1.2 }, { n: 74, off: 0.5, dur: 1.1 }, null, { n: 71, dur: 1.8 }, null, { n: 74, dur: 1.0 }, { n: 76, dur: 1.5 }, null],
          [{ n: 79, dur: 1.8, vel: 1.12 }, null, { n: 78, dur: 1.1 }, { n: 70, dur: 3.2 }, null, null, null, null],
          [{ n: 83, dur: 2.0, vel: 1.16 }, null, { n: 81, dur: 1.0 }, { n: 78, dur: 1.8 }, null, { n: 74, dur: 1.5 }, null, null],
          [{ n: 83, dur: 2.0 }, null, { n: 79, dur: 1.1 }, { n: 74, dur: 3.2 }, null, null, null, null],
          [{ n: 79, dur: 1.2 }, { n: 78, off: 0.5, dur: 1.1 }, null, { n: 76, dur: 1.8 }, null, { n: 71, dur: 1.0 }, { n: 74, dur: 1.5 }, null],
          [{ n: 79, dur: 1.8 }, null, { n: 73, dur: 1.1 }, { n: 70, dur: 3.3 }, null, null, null, null]
        ],
        drums: [1, 0, 4, 1, 0, 4, 1, 3],
        ghostDrums: [0, 5, 0, 5, 0, 5, 0, 5]
      },
      matchpoint: {
        name: "06 弦急終盤（屬音持續急板）",
        chordsLabel: "F#m(add9) — Dmaj7/F# — Bm9/F# — C#7(b9)/E#",
        barChords: ["F#m(add9)", "Dmaj7/F#", "Bm9/F#", "C#7(b9)/E#"],
        theoryTag: "F# 持續低音疾馳 × 鋼琴切分高潮",
        bpm: 130,
        bass: [
          [42, null, 42, 54, null, 42, 54, 42],
          [42, null, 42, 50, null, 42, 50, 42],
          [42, null, 42, 47, null, 42, 47, 42],
          [41, null, 41, 49, null, 44, 49, 41]
        ],
        pads: [
          [52, 57, 61, 66],
          [54, 57, 61, 66],
          [54, 59, 61, 62],
          [53, 59, 61, 62]
        ],
        arps: [
          [52, null, 57, 61, null, 57, 64, null],
          [54, null, 57, 61, null, 57, 66, null],
          [54, null, 59, 62, null, 59, 66, null],
          [53, null, 59, 61, null, 62, 59, null]
        ],
        bells: [
          [81, null, null, 76, null, null, null, null],
          [78, null, null, 81, null, null, null, null],
          [74, null, null, 78, null, null, null, null],
          [77, null, null, 73, null, null, 68, null]
        ],
        melody: [
          [{ n: 80, dur: 1.1, vel: 1.14 }, { n: 81, off: 0.5, dur: 1.1 }, null, { n: 76, dur: 1.6 }, null, { n: 73, dur: 1.0 }, { n: 76, dur: 1.4 }, null],
          [{ n: 78, dur: 1.2 }, { n: 81, off: 0.5, dur: 1.2 }, null, { n: 73, dur: 3.1 }, null, null, null, null],
          [{ n: 74, dur: 1.1 }, { n: 78, off: 0.5, dur: 1.1 }, null, { n: 73, dur: 1.6 }, null, { n: 71, dur: 1.0 }, { n: 74, dur: 1.4 }, null],
          [{ n: 77, dur: 1.6 }, null, { n: 74, dur: 1.1 }, { n: 68, dur: 3.2 }, null, null, null, null],
          [{ n: 85, dur: 1.2, vel: 1.16 }, { n: 81, off: 0.5, dur: 1.1 }, null, { n: 80, dur: 1.6 }, null, { n: 76, dur: 1.0 }, { n: 81, dur: 1.4 }, null],
          [{ n: 86, dur: 1.2 }, { n: 81, off: 0.5, dur: 1.2 }, null, { n: 74, dur: 3.1 }, null, null, null, null],
          [{ n: 83, dur: 1.1 }, { n: 78, off: 0.5, dur: 1.1 }, null, { n: 74, dur: 1.6 }, null, { n: 73, dur: 1.0 }, { n: 76, dur: 1.4 }, null],
          [{ n: 77, dur: 1.6 }, null, { n: 74, dur: 1.1 }, { n: 73, dur: 3.2 }, null, null, null, null]
        ],
        drums: [1, 0, 4, 1, 2, 4, 1, 4],
        ghostDrums: [0, 5, 0, 5, 0, 5, 0, 5]
      },
      finale: {
        name: "07 月照長廊（終幕抒情慢板）",
        chordsLabel: "Gmaj9 — Gm6/9 — Dmaj9/F# — Em9/Asus4",
        barChords: ["Gmaj9", "Gm6/9", "Dmaj9/F#", "Em9 → Asus4"],
        theoryTag: "電影感同主音小下屬 × 溫暖鋼琴謝幕",
        bpm: 76,
        bass: [
          [43, null, null, 50, 43, null, null, null],
          [43, null, null, 46, 43, null, null, null],
          [42, null, null, 50, 42, null, null, null],
          [40, null, null, 45, 38, null, null, null]
        ],
        pads: [
          [54, 59, 62, 66],
          [52, 58, 62, 69],
          [54, 57, 61, 66],
          [52, 57, 62, 64]
        ],
        arps: [
          [55, null, 59, 62, null, 66, null, null],
          [55, null, 58, 62, null, 64, null, null],
          [54, null, 57, 61, null, 66, null, null],
          [52, null, 57, 62, null, 64, null, null]
        ],
        bells: [
          [86, null, null, null, null, null, null, null],
          [null, null, null, null, 82, null, null, null],
          [85, null, null, null, null, null, null, null],
          [null, null, 76, null, 74, null, null, null]
        ],
        melody: [
          [{ n: 78, dur: 2.4, vel: 1.10 }, null, null, { n: 81, dur: 1.1 }, { n: 83, dur: 2.0, vel: 1.12 }, null, { n: 81, dur: 1.5 }, null],
          [{ n: 82, dur: 2.4, vel: 1.12 }, null, null, { n: 79, dur: 1.1 }, { n: 74, dur: 3.4 }, null, null, null],
          [{ n: 78, dur: 1.4 }, { n: 81, off: 0.5, dur: 1.2 }, null, { n: 85, dur: 2.0, vel: 1.12 }, null, { n: 81, dur: 1.0 }, { n: 78, dur: 1.5 }, null],
          [{ n: 76, dur: 2.2 }, null, { n: 74, dur: 1.1 }, { n: 73, dur: 3.4 }, null, null, null, null],
          [{ n: 83, dur: 2.4, vel: 1.14 }, null, null, { n: 86, dur: 1.1 }, { n: 81, dur: 2.0 }, null, { n: 78, dur: 1.5 }, null],
          [{ n: 82, dur: 2.4 }, null, null, { n: 79, dur: 1.1 }, { n: 74, dur: 3.4 }, null, null, null],
          [{ n: 78, dur: 1.4 }, { n: 76, off: 0.5, dur: 1.2 }, null, { n: 73, dur: 1.8 }, null, { n: 74, dur: 1.1 }, { n: 78, dur: 1.5 }, null],
          [{ n: 76, dur: 2.0 }, null, { n: 74, dur: 4.0, vel: 1.12 }, null, null, null, null, null]
        ],
        drums: [1, 0, 5, 0, 2, 0, 5, 0],
        ghostDrums: [0, 5, 0, 0, 0, 5, 0, 0]
      }
    }
  },

  classic: {
    id: "classic",
    label: "山城原譜",
    subLabel: "初代清透五聲・無獨奏純伴奏",
    swing: 0.50,
    strumMs: 14,
    enableMelodyFromBar: 99,
    movements: MOVEMENTS
  }
};

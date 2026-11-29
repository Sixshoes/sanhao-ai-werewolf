#!/usr/bin/env node
/**
 * 三好AI狼人殺 — 五層自動化系統驗證統一執行器（v26.5.0 含說明書版號自動同步與 AI 配樂音檔自動索引）
 * 1. Python 後端語法編譯檢查
 * 2. Python 後端安全性 / ETag / API / TTS 輸入驗證單元測試
 * 3. 前端靜態檢查 / 10 VRMs / GLSL Shader / UI 易操作性 / 匿名與快捷鍵煙霧測試
 * 4. 60 局多規模多奇局全規則亂數壓力與不變量測試
 * 5. v9.0 反作弊盲視隔離與反事實不變性證明測試（496 項 A/B 檢核）
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);

// [Auto-Step A] Sync docs/*.md version strings automatically with sw.js SHELL_CACHE version
try {
  const swTxt = fs.readFileSync("sw.js", "utf8");
  const verMatch = swTxt.match(/sanhao-shell-(v\d+\.\d+\.\d+)/);
  if (verMatch && verMatch[1]) {
    const activeVer = verMatch[1];
    for (const docRel of ["docs/作品說明書.md", "docs/三分鐘Demo影片腳本.md"]) {
      if (fs.existsSync(docRel)) {
        const prevDoc = fs.readFileSync(docRel, "utf8");
        const nextDoc = prevDoc.replace(/v2(?:5\.9\.0|6\.\d+(?:\.\d+)?)/g, activeVer);
        if (nextDoc !== prevDoc && (docRel !== "docs/作品說明書.md" || nextDoc.length <= 5000)) {
          fs.writeFileSync(docRel, nextDoc, "utf8");
          console.log(`[DOC-SYNC] 已自動同步 ${docRel} 版號至 ${activeVer}`);
        }
      }
    }
  }
} catch (e) {
  // Ignore if docs/ is absent in lightweight CI environments
}

// [Auto-Step B] Scan assets/bgm/ for AI-generated audio files (.mp3 / .m4a / .ogg / .wav) and write manifest.json
try {
  const bgmDir = path.join(ROOT, "assets", "bgm");
  fs.mkdirSync(bgmDir, { recursive: true });
  const audioFiles = fs.readdirSync(bgmDir)
    .filter((f) => !f.startsWith(".") && !f.includes(".tmp") && /\.(mp3|m4a|ogg|wav)$/i.test(f))
    .sort()
    .map((f) => `assets/bgm/${f}`);

  const pickTrack = (rx) => audioFiles.find((rel) => rx.test(path.basename(rel, path.extname(rel)))) || null;
  let manifestPayload;
  if (audioFiles.length === 0) {
    manifestPayload = { version: 1, hasGeneratedBgm: false, files: [], tracks: {} };
  } else {
    const peace = pickTrack(/twilight|lobby|peace|tea|calm|qingming|茶|清茗|書院|晨|暮|靜/i) || pickTrack(/day|白|日|晝/i) || audioFiles[0];
    const dayT = pickTrack(/day|discussion|talk|品茗|白|日|晝/i) || peace;
    const sheriffT = pickTrack(/sheriff|elect|主茗|推舉/i) || dayT;
    const nightT = pickTrack(/night|dark|moon|mist|夜|暗|霧|月/i) || pickTrack(/tension|suspense|vote|緊|懸|疑/i) || (audioFiles[1] || peace);
    const voteT = pickTrack(/vote|judge|trial|tension|投|決|審|緊/i) || nightT;
    const mpT = pickTrack(/matchpoint|climax|final_battle|賽點|決戰|高潮/i) || voteT;
    const finT = pickTrack(/finale|end|win|outro|clear|終|勝|圓滿|歸/i) || peace;
    manifestPayload = {
      version: 1,
      hasGeneratedBgm: true,
      files: audioFiles,
      tracks: {
        twilight: peace,
        day: dayT,
        sheriff: sheriffT,
        night: nightT,
        vote: voteT,
        matchpoint: mpT,
        finale: finT
      }
    };
    console.log(`[BGM-SYNC] 已自動綁定 ${audioFiles.length} 首 AI 生成配樂檔 -> assets/bgm/manifest.json`);
  }
  fs.writeFileSync(path.join(bgmDir, "manifest.json"), JSON.stringify(manifestPayload, null, 2) + "\n", "utf8");
} catch (e) {
  console.warn("[BGM-SYNC] 略過自動索引:", e && e.message ? e.message : e);
}

const pyBin = fs.existsSync(".venv/Scripts/python.exe")
  ? ".venv/Scripts/python.exe"
  : fs.existsSync(".venv/bin/python")
    ? ".venv/bin/python"
    : process.platform === "win32"
      ? "python"
      : "python3";
const steps = [
  { name: "[1/5] Python 後端語法編譯檢查", cmd: pyBin, args: ["-m", "py_compile", "server.py"] },
  { name: "[2/5] 後端安全性 / ETag / API 單元測試", cmd: pyBin, args: ["-m", "unittest", "tests/test_server.py", "-v"] },
  { name: "[3/5] 靜態檢查 / 10 VRMs / GLSL / UI 操作與快捷鍵煙霧測試", cmd: process.execPath, args: ["tests/smoke.mjs"] },
  { name: "[4/5] 60 局全流程多角色亂數壓力與不變量測試", cmd: process.execPath, args: ["tests/fuzz.mjs"] },
  { name: "[5/5] v9.0 反作弊盲視隔離與反事實不變性證明測試", cmd: process.execPath, args: ["tests/anti_cheat.mjs"] }
];

const totalStart = performance.now();
for (const step of steps) {
  const t0 = performance.now();
  console.log(`\n=== ${step.name} ===`);
  execFileSync(step.cmd, step.args, { stdio: "inherit" });
  const elapsedMs = Math.round(performance.now() - t0);
  console.log(`[PASS] ${step.name} (${elapsedMs} ms)`);
}

const totalMs = Math.round(performance.now() - totalStart);
console.log(`\n[ALL 5 VERIFICATION LAYERS PASSED in ${totalMs} ms]`);

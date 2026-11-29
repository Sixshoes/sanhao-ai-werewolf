# AI_AGENT_SPEC: 《三好・清茗茶席》v25.5.3 (420ede4) 驗收結果與 v25.5.4 收尾修補規格書

- **REPO**: [Sixshoes/sanhao-ai-werewolf](https://github.com/Sixshoes/sanhao-ai-werewolf)
- **BASE_HEAD_VERIFIED**: Commit [`420ede440ab5307d52107ab5024d83bc1b99a8c7`](https://github.com/Sixshoes/sanhao-ai-werewolf/commit/420ede440ab5307d52107ab5024d83bc1b99a8c7)（接續 [`19c1e2c94b503cabe1a47a02c10ddcd5a2656413`](https://github.com/Sixshoes/sanhao-ai-werewolf/commit/19c1e2c94b503cabe1a47a02c10ddcd5a2656413)，對照[主幹提交紀錄](https://github.com/Sixshoes/sanhao-ai-werewolf/commits/main/)）
- **TARGET_RELEASE**: `v25.5.4`（封版收斂目標）

## 0. `19c1e2c..420ede4` 已驗收通過項目（禁止回退）

經逐行審查 [`19c1e2c`](https://github.com/Sixshoes/sanhao-ai-werewolf/commit/19c1e2c94b503cabe1a47a02c10ddcd5a2656413) 與 [`420ede4`](https://github.com/Sixshoes/sanhao-ai-werewolf/commit/420ede440ab5307d52107ab5024d83bc1b99a8c7)，以下項目皆已正確落地且無節點洩漏，施工時嚴禁回退：

1. **初代清透多聲部 BGM 復原與 60ms 秒響啟動**：`js/audio/movements.js` 與 `js/audio/soundtrack.js` 已完整復原初代 `voicePluck` 雙振盪器琶音與 `voiceBell` 鐘琴原譜、移除悶音濾波器，並保留 `0.06s`（60ms）`fastStart` 漸入與 `120ms` 延遲建置 `buildHallReverb(2.1)`（具備 `selfReverb.ctx === initCtx` 保護與 `onended` `.disconnect()` 釋放）。
2. **v25.5.3 七項修補全數到位**：`hud.js:327` 普通狼人 `hidePlayerRole` 防洩漏括號、`voice.js:1694-1740` Track A 首次逾時與總預算分離、`day-speech.js:780-823` `opts.highPriority` 跨過玩家席預取、`api/gemini.js` 與 `api/tts.js` IPv6 `[::1]` 解析、`orchestrator.getEpoch()` 與 `tailOpts` 聲線對齊、`last-words.js` `state._lwCueTimer` 集中清理，以及 `canvas-events.js` 禁自刀提示與 `components.css` `#heroShowcaseSub` 對比色皆已修妥。

## 1. 目前 `420ede4` 剩餘待修 Bug 總表（共 6 項，修完即可封版）

| 編號 | 等級 | 目標檔案與行號 | 核心故障現象 | 引入或關聯提交 |
| :--- | :--- | :--- | :--- | :--- |
| REM-01 | P1 | `sw.js:2-3` | `19c1e2c` 已升版 `v25.5.3`，隨後 `420ede4` 修改 `soundtrack.js` 與 `movements.js` 卻未再遞增 `sw.js` 快取版號，曾開過 `19c1e2c` 的裝置會讀到舊版古箏快取而非復原版鐘琴 BGM | [`420ede4`](https://github.com/Sixshoes/sanhao-ai-werewolf/commit/420ede440ab5307d52107ab5024d83bc1b99a8c7) |
| REM-02 | P1 | `js/main.js:279-302, 322-339` | `controllerchange` 未保護 `GAME_OVER` 階段，玩家或評審觀看賽後結算複盤時遇背景 SW 更新會直接強制 `reload()` 洗掉畫面；`fallbackVer` 尾端每分鐘變動導致跨分鐘防重載鎖失效 | [`a17012d`](https://github.com/Sixshoes/sanhao-ai-werewolf/commit/a17012d83763a2f81d6ac540f186c5f59d6eeb8e) |
| REM-03 | P1 | `js/game/night.js:597-599, 611-620, 1252-1256` | `speakHost` 回呼賦值 `state.stepTimer` 前未呼叫 `clearStepTimer()` 產生無法取消的孤兒安全計時器；玩家任預言家時 `host_night` 僅等 `1250ms` 截斷語音；安全計時器未檢查 `voice.paused` | [`5f66f26`](https://github.com/Sixshoes/sanhao-ai-werewolf/commit/5f66f2604f42450b95a40f0a82900e1d57165437) |
| REM-04 | P1 | `js/audio/voice.js:1676-1677, 1809, 2043-2055` | 分段語音 `bridgeMs` 等待期按暫停會裸 `return` 丟失剩餘分段且不觸發 `onDone`；進 `playChunkAt` 瞬間暫停會誤觸發 `finishRemainingFallback` 改播機械音；殘留 `is38Direct` 等死碼 | [`5f66f26`](https://github.com/Sixshoes/sanhao-ai-werewolf/commit/5f66f2604f42450b95a40f0a82900e1d57165437) + [`2dc33a0`](https://github.com/Sixshoes/sanhao-ai-werewolf/commit/2dc33a0037236ca30b58fed9935affe804f43b5e) |
| REM-05 | P1 | `js/game/voting.js:107-117, 864-879` | `runVoteFlightSequence` 第 864 行漏檢 `!ff` 導致快轉時仍播流放宣判語音；第 112–117 行 `4500ms` 計票安全計時器未檢查 `voice.paused`；第 107 行缺 `typeof voice` 保護 | [`a17012d`](https://github.com/Sixshoes/sanhao-ai-werewolf/commit/a17012d83763a2f81d6ac540f186c5f59d6eeb8e) |
| REM-06 | P2 | `js/ui/spotlight.js:361`、`js/ui/flow.js:1061`、`js/audio/soundtrack.js:236-260` | `spotlight.js:361` 後半裸呼 `voice.speaking`；`flow.js:1061` 角色試聽漏傳 `seatId: s.id`；`soundtrack.js` `unlock()` 在 `suspended` 連點時重複掛載多個 `.then(startWhenReady)` | [`a17012d`](https://github.com/Sixshoes/sanhao-ai-werewolf/commit/a17012d83763a2f81d6ac540f186c5f59d6eeb8e) + [`420ede4`](https://github.com/Sixshoes/sanhao-ai-werewolf/commit/420ede440ab5307d52107ab5024d83bc1b99a8c7) |

## 2. 按目標檔案分組施工指令（Single-Pass File Patches）

請以單一 Orchestrator 依序修改以下檔案（嚴禁啟動 `/swarm` 並行寫檔，全站嚴守 **0 Emoji**）：

### FILE 01: `js/main.js`（修復 REM-02）

1. **第 `279–302` 行 `resolveDynamicSwVersion`**：
   - 移除逾時回退值尾端每分鐘變動的 `Math.floor(Date.now() / 60000)`，改為穩定字串 `(ctrl && ctrl.scriptURL ? ctrl.scriptURL : "sw") + ":fallback"`，防止 `sessionStorage` 單次重載鎖 `"sanhao_sw_reloaded:" + swVer` 跨分鐘失效。
2. **第 `322–339` 行 `controllerchange` 監聽**：
   - 現行 `const inActiveMatch = Boolean(state.match && state.match.started && phase !== "LOBBY" && phase !== "GAME_OVER");` 在 `GAME_OVER` 結算複盤畫面會回傳 `false` 並立即觸發 `performGuardedSwReload()` 洗掉畫面。
   - **修補規則**：改為 `const inMatchOrReview = Boolean(state.match && state.match.started && phase !== "LOBBY");`，只要仍在對局或賽後結算畫面一律設 `state._pendingSwUpdateReload = true`，待玩家返回大廳（`resetMatchToLobby`）時再重整。

### FILE 02: `js/game/night.js`（修復 REM-03）

1. **第 `597–599`、`620` 行（預言家玩家入夜主持語音防截斷）**：
   - 第 `597–599` 行：當玩家為存活預言家且 `typeof voice !== "undefined" && typeof voice.speakHost === "function" && voice.canSpeak()` 時，不要用固定 `scheduleNightStep(finishAiWolfStep, 1250)` 在 1.25 秒腰斬主持語音；改比照第 `611–617` 行的回呼機制，於 `speakHost` 完成回呼內先 `clearStepTimer()` 再 `state.stepTimer = scheduleNightStep(finishAiWolfStep, 220)`，外層配 `{ preserveWait: true }` 安全計時器（若 `voice.paused` 則延後輪詢）。
   - 第 `620` 行：將裸呼叫 `voice.canSpeak()` 補齊為 `typeof voice !== "undefined" && typeof voice.canSpeak === "function" && voice.canSpeak()`。
2. **第 `611–615` 行與第 `1252–1256` 行（回收孤兒安全計時器）**：
   - 在第 `612` 行（`runWolfOnce` 回呼）與第 `1254` 行（`launchDawnLw` 回呼）賦值 `state.stepTimer = ...` 之前，**先執行 `clearStepTimer();`** 清除外層 `5200ms`／`6500ms` 安全計時器，並將第 `1254–1256` 行的裸 `setTimeout` 改用帶世代防呆的 `scheduleNightStep`（且外層安全計時器在 `voice.paused` 為真時延後重排，不強制搶跑）。

### FILE 03: `js/audio/voice.js`（修復 REM-04）

1. **清理殘留未使用變數**：
   - 檢查並移除 `postOnce` 外層殘留未使用的 `controller` / `timer` 宣告，以及 `directModels` 附近殘留的 `const is38Direct = directModelId.indexOf("gemini-3.8-") === 0;` 死碼。
2. **修正分段語音（Chunked TTS）暫停續播與防誤降級（約第 `2043–2075` 行區間）**：
   - 當 `seq !== self.utteranceSeq`（已切下一句或停止）時直接 `return;`，不可呼叫 `finishRemainingFallback(nextIdx)`。
   - 在 `await new Promise(...)`（`bridgeMs` 橋接等待）結束後，或呼叫 `playChunkAt(nextIdx, nextBuf)` 前，若 `self.paused === true` 且 `seq === self.utteranceSeq`：必須將待播分段與 `onDone` 保存至 `self._resumePendingChunk` 待恢復播放時接續，**不可直接裸 `return` 丟失後續分段與 `onDone`，亦不可因 `paused` 導致 `playChunkAt` 回傳 `false` 而誤觸發 `finishRemainingFallback(nextIdx)` 改播機械瀏覽器語音**。

### FILE 04: `js/game/voting.js`（修復 REM-05）

1. **第 `107–110` 行**：將 `if (!ffVote) voice.speakHost(hostVoteLine);` 補齊為 `if (!ffVote && typeof voice !== "undefined" && typeof voice.speakHost === "function") voice.speakHost(hostVoteLine);`。
2. **第 `112–117` 行**：外層 `4500ms` 計票安全計時器觸發時，若 `typeof voice !== "undefined" && voice.paused`，延後重排而非強制執行 `triggerVoteTally`。
3. **第 `864–879` 行 `runVoteFlightSequence`**：
   - 第 `864` 行補上 `!ff &&` 條件（快轉模式不播報 `verdictLine`）。
   - 為 `finishNow` 加上單次執行鎖（避免 `speakHost` 回呼的 `260ms` 計時器與外層 `finalHoldMs` 計時器重複觸發），且外層 `finalHoldMs` 計時器在 `voice.paused` 時延後等待。

### FILE 05: `js/ui/spotlight.js`、`js/ui/flow.js`、`js/audio/soundtrack.js`（修復 REM-06）

1. **`js/ui/spotlight.js:361`**：
   ```js
   const hasVoice = typeof voice !== "undefined" && voice;
   pill.textContent = (hasVoice && voice.paused) ? "已暫停" : (isTyping ? "發言中" : ((hasVoice && voice.speaking) ? "語音中" : "已講畢"));
   ```
2. **`js/ui/flow.js:1061`**：角色試聽補傳座位編號 `{ seatId: s.id, isAudition: true }`。
3. **`js/audio/soundtrack.js:236-260`**：在 `unlock()` 處理 `this.ctx.state === "suspended"` 時加上 `this._unlockingPromise` 去重鎖（避免連點註冊多個 `.then(startWhenReady)` 重複執行 `applyVolumes`），並於停用或重建 `AudioContext` 處同步 `clearTimeout(this._reverbInitTimer)`。

### FILE 06: `sw.js` 與版號同步（修復 REM-01，升版 `v25.5.4`）

- 將 `sw.js` 的 `SHELL_CACHE` 升為 `"sanhao-shell-v25.5.4"`（確保所有曾開啟 `19c1e2c` 的瀏覽器立即換成 `420ede4` 復原的初代鐘琴琶音 `soundtrack.js` 與 `movements.js`），並同步更新 `js/ui/feedback.js`、`README.md`、`docs/作品說明書.md` 與 `docs/三分鐘Demo影片腳本.md` 版號至 `v25.5.4`。

## 3. 自動化驗收門檻（Verification Gate）

1. 於 `tests/smoke.mjs` 補入斷言：
   - 確認 `js/main.js` 中 `GAME_OVER` 階段不會立即觸發 `performGuardedSwReload()`。
   - 確認 `js/game/night.js` 中 `speakHost` 回呼重設 `state.stepTimer` 前皆有 `clearStepTimer()`。
   - 確認 `js/game/voting.js` 的 `runVoteFlightSequence` 具 `!ff` 語音防呆，且 `sw.js` 版號為 `v25.5.4`。
2. 執行全套五層測試確認全數綠燈後提交推送：
   ```bash
   node tests/run_all.mjs
   python3 -m unittest discover -s tests -p "test_*.py"
   ```
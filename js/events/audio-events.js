/**
 * 配樂混音器、四大樂理曲集切換、即時頻譜、器樂試聽、環境音景與語音音場事件（v26.2.0）
 */
"use strict";

function bindAudioVoiceEvents() {
  // Auto-start warm BGM on user's first gesture; keep capture listeners armed until AudioContext is truly running!
  const firstGestureEvents = ["pointerdown", "pointerup", "click", "touchend", "keydown"];
  let firstGestureUnlocked = false;
  function removeFirstGestureListeners() {
    if (firstGestureUnlocked) return;
    firstGestureUnlocked = true;
    firstGestureEvents.forEach(function (evName) {
      window.removeEventListener(evName, onFirstGesture, true);
    });
  }
  function finalizeGestureIfRunning() {
    if (typeof sound !== "undefined" && sound && sound.ctx && sound.ctx.state === "running") {
      removeFirstGestureListeners();
      return true;
    }
    return false;
  }
  function onFirstGesture() {
    if (firstGestureUnlocked) return;
    const unlockRes = (typeof sound !== "undefined" && typeof sound.unlock === "function") ? sound.unlock() : null;
    if (finalizeGestureIfRunning()) return;
    if (unlockRes && typeof unlockRes.then === "function") {
      unlockRes.then(function () {
        finalizeGestureIfRunning();
      }).catch(function () {});
    }
  }
  firstGestureEvents.forEach(function (evName) {
    window.addEventListener(evName, onFirstGesture, true);
  });

  const spectrumPeaks = new Float32Array(28);

  function drawMusicSpectrum() {
    const modal = el("modalMusic");
    if (!modal || modal.classList.contains("hidden")) {
      sound.spectrumRAF = null;
      return;
    }
    const c = el("musicSpectrumCanvas");
    if (c) {
      const rect = c.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (c.width !== Math.floor(rect.width * dpr) || c.height !== Math.floor(rect.height * dpr)) {
        c.width = Math.max(200, Math.floor(rect.width * dpr));
        c.height = Math.max(44, Math.floor(rect.height * dpr));
      }
      const ctx = c.getContext("2d");
      const w = c.width, h = c.height;
      ctx.clearRect(0, 0, w, h);
      const bars = 28;
      const data = new Uint8Array(32);
      if (sound.analyser && !sound.muted && !sound.bgmPaused) {
        sound.analyser.getByteFrequencyData(data);
      }
      const gap = 2.5 * dpr;
      const bw = (w - gap * (bars - 1)) / bars;
      for (let i = 0; i < bars; i++) {
        const val = data[i] || 0;
        const bh = Math.max(2.5 * dpr, (val / 255) * (h - 6 * dpr));
        if (bh > spectrumPeaks[i]) spectrumPeaks[i] = bh;
        else spectrumPeaks[i] = Math.max(2.5 * dpr, spectrumPeaks[i] - 0.85 * dpr);
        const x = i * (bw + gap);
        const y = h - bh;
        ctx.fillStyle = i < 9 ? "rgba(245, 158, 11, 0.88)" : (i < 19 ? "rgba(52, 211, 153, 0.88)" : "rgba(56, 189, 248, 0.88)");
        ctx.fillRect(x, y, bw, bh);
        // Peak-hold cap line
        const py = Math.max(1, h - spectrumPeaks[i] - 1.5 * dpr);
        ctx.fillStyle = "rgba(253, 230, 138, 0.72)";
        ctx.fillRect(x, py, bw, Math.max(1.2, 1.4 * dpr));
      }
      if (sound.voiceAnalyser && !sound.muted && typeof voice !== "undefined" && voice.speaking && typeof ctx.beginPath === "function" && typeof ctx.lineTo === "function") {
        const waveData = sound.voiceAnalyserData || new Uint8Array(64);
        sound.voiceAnalyser.getByteTimeDomainData(waveData);
        ctx.beginPath();
        ctx.lineWidth = Math.max(1.5, 1.5 * dpr);
        ctx.strokeStyle = "rgba(167, 243, 208, 0.94)";
        const stepLen = Math.max(1, waveData.length);
        for (let wi = 0; wi < stepLen; wi++) {
          const wx = (wi / Math.max(1, stepLen - 1)) * w;
          const norm = ((waveData[wi] - 128) / 128);
          const wy = clamp(h * 0.5 + norm * (h * 0.42), 2, h - 2);
          if (wi === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }
    }
    sound.spectrumRAF = requestAnimationFrame(drawMusicSpectrum);
  }

  function switchMusicModalTab(tabKey) {
    const isVoice = (tabKey === "voice");
    if (el("btnMusicTabScore")) el("btnMusicTabScore").classList.toggle("is-active", !isVoice);
    if (el("btnMusicTabVoice")) el("btnMusicTabVoice").classList.toggle("is-active", isVoice);
    if (el("musicTabPanelScore")) el("musicTabPanelScore").classList.toggle("hidden", isVoice);
    if (el("musicTabPanelVoice")) el("musicTabPanelVoice").classList.toggle("hidden", !isVoice);
  }

  if (el("btnMusicTabScore")) {
    el("btnMusicTabScore").addEventListener("click", function () {
      switchMusicModalTab("score");
    });
  }
  if (el("btnMusicTabVoice")) {
    el("btnMusicTabVoice").addEventListener("click", function () {
      switchMusicModalTab("voice");
    });
  }

  function syncMuteButtonsUi() {
    const lbl = el("muteToggleLabel");
    if (lbl) lbl.textContent = sound.muted ? "音效:關" : "音效:開";
    else if (el("btnToggleMute")) el("btnToggleMute").textContent = sound.muted ? "音效:關" : "音效:開";
    sound.updateEqIndicator();
    sound.refreshMusicModalLabels();
  }

  function toggleMasterMute() {
    sound.unlock();
    sound.muted = !sound.muted;
    if (sound.muted) {
      sound.stopSequencer();
      if (typeof sound.syncAmbientBed === "function") sound.syncAmbientBed(false);
    } else {
      if (!sound.bgmPaused) sound.startSequencer();
      if (typeof sound.syncAmbientBed === "function") sound.syncAmbientBed(false);
    }
    sound.applyVolumes();
    syncMuteButtonsUi();
    saveUserPrefs();
  }

  el("btnOpenMusicModal").addEventListener("click", function () {
    sound.unlock();
    if (typeof syncPrefsToControls === "function") syncPrefsToControls();
    sound.refreshMusicModalLabels(sound.barIdx % 4);
    el("modalMusic").classList.remove("hidden");
    if (!sound.spectrumRAF) sound.spectrumRAF = requestAnimationFrame(drawMusicSpectrum);
  });
  el("btnCloseMusicModal").addEventListener("click", function () {
    el("modalMusic").classList.add("hidden");
    if (sound.spectrumRAF) {
      cancelAnimationFrame(sound.spectrumRAF);
      sound.spectrumRAF = null;
    }
  });

  if (el("btnBgmPlayToggle")) {
    el("btnBgmPlayToggle").addEventListener("click", function () {
      sound.unlock();
      if (sound.muted) {
        sound.muted = false;
        sound.bgmPaused = false;
      } else {
        sound.bgmPaused = !sound.bgmPaused;
      }
      if (sound.bgmPaused) {
        sound.stopSequencer();
      } else {
        if (sound.bgmVol <= 0.02) {
          sound.bgmVol = 0.60;
          if (el("sliderBgmVol")) el("sliderBgmVol").value = "60";
          if (el("bgmVolLabel")) el("bgmVolLabel").textContent = "60%";
        }
        sound.startSequencer();
      }
      sound.applyVolumes({ fastStart: true });
      syncMuteButtonsUi();
      saveUserPrefs();
    });
  }

  if (el("btnModalMuteToggle")) {
    el("btnModalMuteToggle").addEventListener("click", toggleMasterMute);
  }

  if (el("btnImportLocalBgm") && el("inputLocalBgmFile")) {
    el("btnImportLocalBgm").addEventListener("click", function () {
      sound.unlock();
      el("inputLocalBgmFile").click();
    });
    el("inputLocalBgmFile").addEventListener("change", function () {
      const f = el("inputLocalBgmFile").files && el("inputLocalBgmFile").files[0];
      if (f && typeof sound.importLocalBgmFile === "function") {
        sound.importLocalBgmFile(f);
      }
      el("inputLocalBgmFile").value = "";
    });
  }

  if (el("btnToggleBgmEngine")) {
    el("btnToggleBgmEngine").addEventListener("click", function () {
      sound.unlock();
      if (sound.bgmEngineMode === "file") {
        sound.bgmEngineMode = "synth";
        if (typeof sound.stopGeneratedBgmFile === "function") sound.stopGeneratedBgmFile(true);
        sound.startSequencer();
      } else {
        sound.bgmEngineMode = "file";
        if (sound.hasGeneratedBgmAvailable()) {
          if (sound.muted) sound.muted = false;
          sound.bgmPaused = false;
          if (sound.bgmVol <= 0.02) {
            sound.bgmVol = 0.60;
            if (el("sliderBgmVol")) el("sliderBgmVol").value = "60";
            if (el("bgmVolLabel")) el("bgmVolLabel").textContent = "60%";
          }
          sound.applyVolumes({ fastStart: true });
          sound.startSequencer();
          sound.syncGeneratedBgmPlayback();
          syncMuteButtonsUi();
        } else if (typeof showToast === "function") {
          showToast("尚未放入 MP3 至 assets/bgm/，可先點「選取 MP3 試聽」載入音檔", "amber");
        }
      }
      sound.refreshMusicModalLabels();
    });
  }


  // 4-Suite Switcher (清茗雅集 / 雨夜茶館 / 書院弦歌 / 山城原譜)
  const suiteFallbackMap = {
    btnSuiteQingming: "qingming",
    btnSuiteJazz: "jazz",
    btnSuiteChamber: "chamber",
    btnSuiteClassic: "classic"
  };
  const suiteIds = ["btnSuiteQingming", "btnSuiteJazz", "btnSuiteChamber", "btnSuiteClassic"];
  suiteIds.forEach(function (id) {
    if (!el(id)) return;
    el(id).addEventListener("click", function () {
      sound.unlock();
      const nextSuite = el(id).getAttribute("data-suite") || suiteFallbackMap[id] || "classic";
      sound.suite = nextSuite;
      sound.bgmEngineMode = "synth";
      if (typeof sound.stopGeneratedBgmFile === "function") sound.stopGeneratedBgmFile(false);
      if (sound.muted) sound.muted = false;
      sound.bgmPaused = false;
      if (sound.bgmVol <= 0.02) {
        sound.bgmVol = 0.60;
        if (el("sliderBgmVol")) el("sliderBgmVol").value = "60";
        if (el("bgmVolLabel")) el("bgmVolLabel").textContent = "60%";
      }
      sound.currentTrack = sound.resolveTargetTrack();
      sound.stepIdx = 0;
      sound.barIdx = 0;
      sound.applyVolumes({ fastStart: true });
      sound.startSequencer();
      suiteIds.forEach(function (other) {
        if (el(other)) el(other).classList.toggle("is-active", other === id);
      });
      syncMuteButtonsUi();
      saveUserPrefs();
    });
  });

  // 4-Timbre Physical Instrument Switcher + Instant Chord Preview
  const timbreFallbackMap = {
    btnTimbreZen: "zen",
    btnTimbreGuqin: "guqin",
    btnTimbreFolk: "folk",
    btnTimbreCinema: "cinema"
  };
  const timbreIds = ["btnTimbreZen", "btnTimbreGuqin", "btnTimbreFolk", "btnTimbreCinema"];
  timbreIds.forEach(function (id) {
    if (!el(id)) return;
    el(id).addEventListener("click", function () {
      sound.unlock();
      sound.timbre = el(id).getAttribute("data-timbre") || timbreFallbackMap[id] || "zen";
      timbreIds.forEach(function (other) {
        if (el(other)) el(other).classList.toggle("is-active", other === id);
      });
      if (typeof sound.previewTimbreChord === "function") {
        sound.previewTimbreChord(sound.timbre);
      }
      saveUserPrefs();
    });
  });

  // 7-Movement Selector
  const trackFallbackMap = {
    btnTrackAuto: "auto",
    btnTrackTwilight: "twilight",
    btnTrackNight: "night",
    btnTrackDay: "day",
    btnTrackSheriff: "sheriff",
    btnTrackVote: "vote",
    btnTrackMatchpoint: "matchpoint",
    btnTrackFinale: "finale"
  };
  const trackIds = ["btnTrackAuto", "btnTrackTwilight", "btnTrackNight", "btnTrackDay", "btnTrackSheriff", "btnTrackVote", "btnTrackMatchpoint", "btnTrackFinale"];
  trackIds.forEach(function (id) {
    if (!el(id)) return;
    el(id).addEventListener("click", function () {
      sound.unlock();
      const mode = el(id).getAttribute("data-track") || trackFallbackMap[id] || "auto";
      sound.trackMode = mode;
      if (sound.bgmPaused) sound.bgmPaused = false;
      sound.currentTrack = sound.resolveTargetTrack();
      sound.stepIdx = 0;
      sound.barIdx = 0;
      sound.applyVolumes({ fastStart: true });
      sound.startSequencer();
      trackIds.forEach(function (other) {
        if (el(other)) el(other).classList.toggle("is-active", other === id);
      });
      saveUserPrefs();
    });
  });

  // 3-Channel Faders + Single-Click Channel Mute Memory
  let savedVoiceVol = 0.86;
  el("sliderBgmVol").addEventListener("input", function () {
    sound.unlock();
    const v = parseInt(el("sliderBgmVol").value, 10) || 0;
    sound.bgmVol = v / 100;
    if (v > 0) {
      sound._savedBgmVol = sound.bgmVol;
      if (sound.bgmPaused) {
        sound.bgmPaused = false;
        sound.startSequencer();
      } else if (!sound.seqTimer && !sound.muted) {
        sound.startSequencer();
      }
    }
    el("bgmVolLabel").textContent = v + "%";
    sound.applyVolumes({ fastStart: true });
    saveUserPrefs();
  });

  if (el("btnQuickMuteBgm")) {
    el("btnQuickMuteBgm").addEventListener("click", function () {
      sound.unlock();
      if (sound.bgmVol > 0.01) {
        sound._savedBgmVol = sound.bgmVol;
        sound.bgmVol = 0;
      } else {
        sound.bgmVol = sound._savedBgmVol > 0.05 ? sound._savedBgmVol : 0.60;
        sound.bgmPaused = false;
        if (!sound.seqTimer && !sound.muted) sound.startSequencer();
      }
      const pct = Math.round(sound.bgmVol * 100);
      if (el("sliderBgmVol")) el("sliderBgmVol").value = String(pct);
      if (el("bgmVolLabel")) el("bgmVolLabel").textContent = pct + "%";
      sound.applyVolumes({ fastStart: true });
      saveUserPrefs();
    });
  }

  el("sliderVoiceVol").addEventListener("input", function () {
    sound.unlock();
    const v = parseInt(el("sliderVoiceVol").value, 10) || 0;
    voice.volume = v / 100;
    if (v > 0) savedVoiceVol = voice.volume;
    if (voice.activeAudioGain) {
      voice.activeAudioGain.gain.value = clamp(voice.volume, 0, 1);
    }
    el("voiceVolLabel").textContent = v + "%";
    if (v === 0 && voice.speaking) {
      voice.stop();
      if (typeof maybeScheduleAutoAdvanceAfterSpeech === "function") maybeScheduleAutoAdvanceAfterSpeech();
    }
    saveUserPrefs();
  });

  if (el("btnQuickMuteVoice")) {
    el("btnQuickMuteVoice").addEventListener("click", function () {
      sound.unlock();
      if (voice.volume > 0.01) {
        savedVoiceVol = voice.volume;
        voice.volume = 0;
        if (voice.speaking) voice.stop();
      } else {
        voice.volume = savedVoiceVol > 0.05 ? savedVoiceVol : 0.86;
      }
      if (voice.activeAudioGain) voice.activeAudioGain.gain.value = clamp(voice.volume, 0, 1);
      const pct = Math.round(voice.volume * 100);
      if (el("sliderVoiceVol")) el("sliderVoiceVol").value = String(pct);
      if (el("voiceVolLabel")) el("voiceVolLabel").textContent = pct + "%";
      saveUserPrefs();
    });
  }

  el("sliderSfxVol").addEventListener("input", function () {
    sound.unlock();
    const v = parseInt(el("sliderSfxVol").value, 10) || 0;
    sound.sfxVol = v / 100;
    if (v > 0) sound._savedSfxVol = sound.sfxVol;
    el("sfxVolLabel").textContent = v + "%";
    sound.applyVolumes();
    if (v > 0 && typeof sound.previewSfxTick === "function") {
      sound.previewSfxTick();
    }
    saveUserPrefs();
  });

  if (el("btnQuickMuteSfx")) {
    el("btnQuickMuteSfx").addEventListener("click", function () {
      sound.unlock();
      if (sound.sfxVol > 0.01) {
        sound._savedSfxVol = sound.sfxVol;
        sound.sfxVol = 0;
      } else {
        sound.sfxVol = sound._savedSfxVol > 0.05 ? sound._savedSfxVol : 0.75;
      }
      const pct = Math.round(sound.sfxVol * 100);
      if (el("sliderSfxVol")) el("sliderSfxVol").value = String(pct);
      if (el("sfxVolLabel")) el("sfxVolLabel").textContent = pct + "%";
      sound.applyVolumes();
      if (pct > 0 && typeof sound.previewSfxTick === "function") sound.previewSfxTick();
      saveUserPrefs();
    });
  }

  ["btnAccentTw", "btnAccentMulti"].forEach(function (id) {
    if (!el(id)) return;
    el(id).addEventListener("click", function () {
      sound.unlock();
      voice.accentMode = el(id).getAttribute("data-accent") === "tw" ? "tw" : "anime";
      ["btnAccentTw", "btnAccentMulti"].forEach(function (other) {
        if (el(other)) el(other).classList.toggle("is-active", other === id);
      });
      saveUserPrefs();
      auditionPersonaVoice("小澄");
    });
  });

  ["btnEngineAuto", "btnEngineLocal", "btnEngineGemini"].forEach(function (id) {
    if (!el(id)) return;
    el(id).addEventListener("click", function () {
      sound.unlock();
      const fallbackPref = id === "btnEngineGemini" ? "gemini" : (id === "btnEngineLocal" ? "local" : "auto");
      const pref = el(id).getAttribute("data-vengine") || fallbackPref;
      voice.enginePref = (pref === "local" || pref === "gemini") ? pref : "auto";
      ["btnEngineAuto", "btnEngineLocal", "btnEngineGemini"].forEach(function (other) {
        if (el(other)) el(other).classList.toggle("is-active", other === id);
      });
      voice.updateEngineStatusUi();
      saveUserPrefs();
      const hasPersonal = Boolean(typeof state !== "undefined" && state.geminiApiKey);
      const hasCloud = Boolean(typeof voice.isCloudGeminiTtsActive === "function" && voice.isCloudGeminiTtsActive());
      if (voice.enginePref === "gemini" && !hasPersonal && !hasCloud) {
        if (typeof showToast === "function") {
          showToast("請先在 AI 設定填入 Gemini API Key，目前已自動使用免費本地神經語音兜底", "amber");
        }
      } else if (voice.enginePref === "gemini" && hasCloud && !hasPersonal && typeof showToast === "function") {
        showToast("已切換為雲端 Gemini 3.8 真人氣口語音", "emerald");
      }
      auditionPersonaVoice("暖暖");
    });
  });

  if (el("btnToggleLiveBackchannel")) {
    el("btnToggleLiveBackchannel").addEventListener("click", function () {
      sound.unlock();
      voice.liveBackchannel = !voice.liveBackchannel;
      el("btnToggleLiveBackchannel").classList.toggle("is-active", voice.liveBackchannel);
      el("btnToggleLiveBackchannel").textContent = "圓桌座位插話反應：" + (voice.liveBackchannel ? "開" : "關");
      if (voice.liveBackchannel && typeof sound.playTableReactionSfx === "function") {
        sound.playTableReactionSfx("agree");
      }
      saveUserPrefs();
    });
  }

  if (el("btnToggleHumanBreath")) {
    el("btnToggleHumanBreath").addEventListener("click", function () {
      sound.unlock();
      voice.humanBreath = !voice.humanBreath;
      el("btnToggleHumanBreath").classList.toggle("is-active", voice.humanBreath);
      el("btnToggleHumanBreath").textContent = "真人換氣＋木亭音場：" + (voice.humanBreath ? "開" : "關");
      // Immediately update active Web Audio room reverb send so Dry vs Wooden Pavilion is instant!
      if (typeof sound.applyPersonaVoiceChain === "function") {
        sound.applyPersonaVoiceChain(voice.activePersonaName || "阿竹", "normal", 7, "standard");
      }
      saveUserPrefs();
      auditionPersonaVoice("阿竹");
    });
  }

  if (el("btnToggleAmbience")) {
    el("btnToggleAmbience").addEventListener("click", function () {
      sound.unlock();
      sound.ambientEnabled = !sound.ambientEnabled;
      el("btnToggleAmbience").classList.toggle("is-active", sound.ambientEnabled);
      el("btnToggleAmbience").textContent = "山城茶席環境音景：" + (sound.ambientEnabled ? "開（松風・茶沸・清鈴）" : "關");
      sound.applyVolumes();
      if (typeof sound.syncAmbientBed === "function") {
        sound.syncAmbientBed(sound.ambientEnabled);
      }
      saveUserPrefs();
    });
  }

  ["btnVoiceRateSlow", "btnVoiceRateDefault", "btnVoiceRateFast"].forEach(function (id) {
    el(id).addEventListener("click", function () {
      sound.unlock();
      const r = parseFloat(el(id).getAttribute("data-vrate")) || 0.96;
      if (typeof voice.setRate === "function") {
        voice.setRate(r);
      } else {
        voice.rate = r;
        saveUserPrefs();
      }
      ["btnVoiceRateSlow", "btnVoiceRateDefault", "btnVoiceRateFast"].forEach(function (other) {
        el(other).classList.toggle("is-active", other === id);
      });
      if (!state.match || !state.match.started || state.match.phase === "LOBBY") {
        auditionPersonaVoice(activeAuditionPersona || "暖暖");
      }
    });
  });

  let cozyAuditionTimers = [];
  let activeAuditionPersona = null;
  function clearCozyAuditionTimers() {
    cozyAuditionTimers.forEach(function (t) { clearTimeout(t); });
    cozyAuditionTimers = [];
  }

  function clearAuditionStripHighlight() {
    activeAuditionPersona = null;
    if (el("voiceAuditionStrip")) {
      el("voiceAuditionStrip").querySelectorAll("[data-audition]").forEach(function (b) {
        b.classList.remove("is-auditioning");
      });
    }
  }

  function stopVoiceAuditionCleanly() {
    clearCozyAuditionTimers();
    clearAuditionStripHighlight();
    if (typeof voice.stop === "function") voice.stop();
  }

  if (el("btnStopVoiceSample")) {
    el("btnStopVoiceSample").addEventListener("click", function () {
      stopVoiceAuditionCleanly();
    });
  }

  function playCozyAudition(seatId) {
    clearCozyAuditionTimers();
    const sampleChars = ["清", "茗", "茶", "席", "請", "諸", "君", "明", "鑒"];
    sampleChars.forEach(function (ch, idx) {
      const tid = setTimeout(function () {
        const nextC = idx === sampleChars.length - 1 ? "。" : (idx === 3 ? "，" : "");
        sound.playCozySyllable(seatId, ch.charCodeAt(0) + idx * 5, ch, nextC);
        if (idx === sampleChars.length - 1) clearAuditionStripHighlight();
      }, idx * 105);
      cozyAuditionTimers.push(tid);
    });
  }

  function auditionPersonaVoice(personaName, auditionOpts) {
    sound.unlock();
    if (!voice.enabled) {
      voice.enabled = true;
      el("voiceToggleLabel").textContent = voice.getModeLabel();
    }
    const lines = {
      "你":   "欸我剛順了一遍大家講的話喔，中間有幾句前後兜不太起來耶，這輪我們先投最可疑的那位吧。",
      "暖暖": "欸大家先喝口熱茶別吵架嘛…可是老實說，剛剛那樣刺刺的口氣聽了有點毛毛的耶，這輪先請他去旁邊冷靜一下囉。",
      "小澄": "欸等一下，我剛對了一下大家講的時間點，這邊前後根本兜不起來啊，照刪去法看這輪我先投他喔。",
      "阿松": "欸老松講句實在話吼，剛剛聽半天都在繞圈子沒講重點，聽起來超心虛啊，這輪別分票直接抓狼啦。",
      "星兒": "欸等一下啦…你們剛聽那段不會覺得哪裡怪怪的嗎？我聽完真的起雞皮疙瘩耶，直覺他超像在演的！",
      "小雲": "欸慢著，我剛邊聽邊記了一下喔，前面講的跟後面講的根本對不起來啊，這很明顯在帶風向吧。",
      "阿竹": "且慢，一盞凍頂未涼，席間破綻已浮茶面矣。小生便以此茶敬奉諸君明辨。",
      "晨晨": "欸不是啊兄弟們，剛剛那段破綻也太大了吧，講話一直閃重點還想帶節奏，我這票直接鎖死投他啦！",
      "墨白": "觀此席間，破綻昭然。此人言辭閃爍，實乃酸民狼無疑。言盡於此，請公決之。",
      "晴嵐": "細聆諸君方才清談，唯有此人弦外生躁、宮商失序。妾身願護茶席清音不濁，還請諸君明鑒。",
      "阿朗": "欸等一下，這邏輯說不通吧？連半點實際證據都沒拿出來就急著扣帽子，這輪照證據看我建議先出他。",
      "柚子": "等一下喔，你剛剛前面講得超篤定，現在被追問又突然縮回去，前後態度差太多了吧，這輪我先投他。",
      "主持": "天黑請閉眼，山城入夜，請各位靜待神秘行動。"
    };
    activeAuditionPersona = personaName;
    if (el("voiceAuditionStrip")) {
      el("voiceAuditionStrip").querySelectorAll("[data-audition]").forEach(function (b) {
        b.classList.toggle("is-auditioning", b.getAttribute("data-audition") === personaName);
      });
    }
    const effKey = typeof voice.resolvePersonaKey === "function" ? voice.resolvePersonaKey(personaName) : personaName;
    const prof = PERSONA_VOICE_PROFILES[effKey] || PERSONA_VOICE_PROFILES["暖暖"];
    if (voice.mode === "cozy") {
      playCozyAudition(prof.seatHint || 3);
      if (!(auditionOpts && auditionOpts.skipCozySchedule) && typeof maybeScheduleAutoAdvanceAfterSpeech === "function") {
        maybeScheduleAutoAdvanceAfterSpeech();
      }
    } else {
      clearCozyAuditionTimers();
      voice.speak(personaName, lines[personaName] || lines["暖暖"], personaName === "主持" ? "host_night" : "normal", function () {
        if (activeAuditionPersona === personaName) clearAuditionStripHighlight();
      }, { isAudition: true });
    }
  }

  ["btnVoiceModeHybrid", "btnVoiceModeNatural", "btnVoiceModeCozy"].forEach(function (id) {
    if (!el(id)) return;
    el(id).addEventListener("click", function () {
      sound.unlock();
      const m = el(id).getAttribute("data-vmode") || "hybrid";
      voice.mode = m;
      voice.enabled = true;
      el("voiceToggleLabel").textContent = voice.getModeLabel();
      ["btnVoiceModeHybrid", "btnVoiceModeNatural", "btnVoiceModeCozy"].forEach(function (other) {
        if (el(other)) el(other).classList.toggle("is-active", other === id);
      });
      voice.refreshVoices();
      saveUserPrefs();
      let cozyHandledAdvance = false;
      if (m === "cozy") {
        const savedCozyDone = voice._activeOnDone;
        voice.stop();
        if (typeof savedCozyDone === "function") {
          savedCozyDone();
          cozyHandledAdvance = true;
        }
      }
      auditionPersonaVoice("暖暖", { skipCozySchedule: cozyHandledAdvance });
    });
  });

  if (el("voiceAuditionStrip")) {
    el("voiceAuditionStrip").querySelectorAll("[data-audition]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const pName = btn.getAttribute("data-audition") || "暖暖";
        if (activeAuditionPersona === pName && (voice.speaking || cozyAuditionTimers.length > 0)) {
          stopVoiceAuditionCleanly();
          return;
        }
        auditionPersonaVoice(pName);
      });
    });
  }

  ["btnPlayerGenderF", "btnPlayerGenderM"].forEach(function (id) {
    if (!el(id)) return;
    el(id).addEventListener("click", function () {
      sound.unlock();
      const g = el(id).getAttribute("data-pgender") === "m" ? "m" : "f";
      state.playerGender = g;
      ["btnPlayerGenderF", "btnPlayerGenderM"].forEach(function (other) {
        if (el(other)) el(other).classList.toggle("is-active", other === id);
      });
      saveUserPrefs();
      if (typeof stage3dTextures !== "undefined" && typeof stage3dTextures.clearVrmPortrait === "function") {
        stage3dTextures.clearVrmPortrait("你");
      }
      if (typeof stage3d !== "undefined" && typeof stage3d.syncSeatAvatars === "function" && typeof getStageSeatListFor3D === "function") {
        stage3d.syncSeatAvatars(getStageSeatListFor3D());
      }
      if (typeof updateAllUI === "function") updateAllUI();
      if (typeof showToast === "function") {
        showToast("已切換主角造型與聲線：" + (g === "m" ? "男主角・男聲" : "女主角・女聲"), "emerald");
      }
      auditionPersonaVoice("你");
    });
  });

  ["btnPortraitStyleVrm", "btnPortraitStylePainted"].forEach(function (id) {
    if (!el(id)) return;
    el(id).addEventListener("click", function () {
      sound.unlock();
      const st = el(id).getAttribute("data-pstyle") === "painted" ? "painted" : "vrm3d";
      state.portraitStyle = st;
      ["btnPortraitStyleVrm", "btnPortraitStylePainted"].forEach(function (other) {
        if (el(other)) el(other).classList.toggle("is-active", other === id);
      });
      saveUserPrefs();
      if (typeof updateAllUI === "function") updateAllUI();
      if (typeof syncSpeakerBannerVisuals === "function" && typeof getSeat === "function") {
        const sp = state.activeSpeakerId ? getSeat(state.activeSpeakerId) : null;
        const bEl = el("spotlightSpeakerBadge");
        const tEl = el("spotlightTraitTag");
        syncSpeakerBannerVisuals(sp, bEl ? bEl.textContent : "", tEl ? tEl.textContent : "", Boolean(state.typewriter && state.typewriter.active));
      }
      if (typeof showToast === "function") {
        showToast(st === "vrm3d" ? "已切換為「3D 模型頭像」" : "已切換為「電影工筆立繪」", "emerald");
      }
    });
  });

  el("selectDeviceVoice").addEventListener("change", function () {
    sound.unlock();
    const chosenUri = el("selectDeviceVoice").value || "auto";
    voice.selectedVoiceUri = chosenUri;
    saveUserPrefs();
    if ((voice.mode === "tts" || voice.mode === "hybrid") && voice.enabled) {
      clearCozyAuditionTimers();
      // When user explicitly picks a device OS voice, preview THAT exact browser voice so they hear what they selected!
      if (chosenUri !== "auto" && typeof voice.speakLocalBrowserTts === "function" && voice.isSupported()) {
        voice.stop();
        const seqNow = ++voice.utteranceSeq;
        const profNow = PERSONA_VOICE_PROFILES["暖暖"];
        voice.speakLocalBrowserTts(seqNow, profNow, "已切換為這組系統備援聲線，祝你推理順利。", "normal", false, null, { seatId: 6, personaKey: "暖暖" });
      } else {
        voice.speak("暖暖", "已切回自動挑選聲線，祝你推理順利！", "normal", undefined, { isAudition: true });
      }
    }
  });

  el("btnTestVoiceSample").addEventListener("click", function () {
    auditionPersonaVoice(activeAuditionPersona || "暖暖");
  });

  el("btnToggleVoice").addEventListener("click", function () {
    sound.unlock();
    voice.enabled = !voice.enabled;
    el("voiceToggleLabel").textContent = voice.getModeLabel();
    saveUserPrefs();
    if (!voice.enabled) {
      voice.stop();
      maybeScheduleAutoAdvanceAfterSpeech();
    } else if ((state.match.phase === "DAY_SPEECH" || state.match.phase === "LAST_WORDS_SPEECH" || (state.match.phase === "SHERIFF_ELECTION" && state.match.sheriffElectionCtx && state.match.sheriffElectionCtx.stage === "speech")) && state.typewriter.fullText) {
      const sp = state.activeSpeakerId ? getSeat(state.activeSpeakerId) : null;
      if (voice.canSpeak()) {
        if (!sp) {
          voice.speakHost(state.typewriter.fullText, function () {
            maybeScheduleAutoAdvanceAfterSpeech();
          });
        } else {
          voice.speakCharacter(sp, state.typewriter.fullText, "normal", function () {
            maybeScheduleAutoAdvanceAfterSpeech();
          });
        }
      }
    }
  });

  el("btnReplayVoice").addEventListener("click", function (ev) {
    ev.stopPropagation();
    sound.unlock();
    if (state.typewriter.fullText) {
      const sp = state.activeSpeakerId ? getSeat(state.activeSpeakerId) : null;
      if (!voice.enabled) {
        voice.enabled = true;
        el("voiceToggleLabel").textContent = voice.getModeLabel();
      }
      if (state.stepTimer) {
        clearTimeout(state.stepTimer);
        state.stepTimer = null;
      }
      if (voice.mode === "cozy") {
        playCozyAudition(sp ? sp.id : 3);
      } else if (!sp) {
        voice.speakHost(state.typewriter.fullText, function () {
          maybeScheduleAutoAdvanceAfterSpeech();
        });
      } else {
        voice.speakCharacter(sp, state.typewriter.fullText, "normal", function () {
          maybeScheduleAutoAdvanceAfterSpeech();
        });
      }
    } else {
      voice.replayLast();
    }
  });

  if (el("btnPauseVoice")) {
    el("btnPauseVoice").addEventListener("click", function (ev) {
      ev.stopPropagation();
      sound.unlock();
      if (typeof voice.togglePause === "function") {
        const pausedNow = voice.togglePause();
        if (typeof showToast === "function") {
          showToast(pausedNow ? "已暫停語音與字幕（再按一次繼續）" : "已繼續播放語音", "emerald");
        }
      }
    });
  }

  if (el("btnQuickVoiceSpeed")) {
    el("btnQuickVoiceSpeed").addEventListener("click", function (ev) {
      ev.stopPropagation();
      sound.unlock();
      if (typeof voice.cycleQuickRate === "function") {
        const nextR = voice.cycleQuickRate();
        const tag = nextR >= 1.34 ? "1.5x 極速快節奏" : (nextR >= 1.18 ? "1.3x 疾風快節奏" : (nextR >= 1.05 ? "1.15x 輕快推理" : "1.0x 自然節奏"));
        if (typeof showToast === "function") showToast("語音語速切換為：" + tag, "emerald");
      }
    });
  }

  if (el("btnToggleSubtitleSize")) {
    el("btnToggleSubtitleSize").addEventListener("click", function (ev) {
      ev.stopPropagation();
      state.subtitleLarge = !state.subtitleLarge;
      if (typeof document !== "undefined" && document.body) {
        document.body.classList.toggle("subtitle-large", state.subtitleLarge);
      }
      el("btnToggleSubtitleSize").textContent = state.subtitleLarge ? "大字" : "字級";
      el("btnToggleSubtitleSize").classList.toggle("is-active", state.subtitleLarge);
      if (typeof saveUserPrefs === "function") saveUserPrefs();
      if (typeof showToast === "function") {
        showToast(state.subtitleLarge ? "已切換為「大字護眼字幕」" : "已切回標準字幕大小", "emerald");
      }
    });
  }

  el("btnToggleMute").addEventListener("click", toggleMasterMute);
}

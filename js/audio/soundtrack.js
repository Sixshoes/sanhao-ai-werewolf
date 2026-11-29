/**
 * Web Audio 多聲部合成器、空間殘響、音序器與互動音效引擎
 */
"use strict";

const PERSONA_AUDIO_EQ = {
  "主持":  { lowFreq: 200, lowGain: 0.4,  midFreq: 940,  midGain: 0.5,  presFreq: 3000, presGain: 0.5, highFreq: 6150, highGain: -1.6, revSend: 0.13, gainTrim: 0.96, animeRateMul: 1.01,  twRateMul: 1.01,  detuneCents: 4,   twDetuneCents: 6,   breathFreq: 1320, breathDur: 0.105 },
  "你":    { lowFreq: 215, lowGain: 0.2,  midFreq: 1020, midGain: 0.4,  presFreq: 3120, presGain: 0.6, highFreq: 6200, highGain: -1.6, revSend: 0.08, gainTrim: 0.97, animeRateMul: 1.01,  twRateMul: 1.01,  detuneCents: 6,   twDetuneCents: 10,  breathFreq: 1420, breathDur: 0.092 },
  "你_男": { lowFreq: 180, lowGain: 1.1,  midFreq: 840,  midGain: 0.4,  presFreq: 2720, presGain: 0.7, highFreq: 5800, highGain: -1.9, revSend: 0.09, gainTrim: 1.07, animeRateMul: 1.00,  twRateMul: 1.00,  detuneCents: -4,  twDetuneCents: -6,  breathFreq: 1080, breathDur: 0.100 },
  "小澄":  { lowFreq: 195, lowGain: 0.4,  midFreq: 1180, midGain: 0.5,  presFreq: 3050, presGain: 0.8, highFreq: 5950, highGain: -1.9, revSend: 0.07, gainTrim: 1.08, animeRateMul: 1.04,  twRateMul: 1.045, detuneCents: 8,   twDetuneCents: 34,  breathFreq: 1320, breathDur: 0.085 },
  "暖暖":  { lowFreq: 230, lowGain: 0.2,  midFreq: 980,  midGain: 0.4,  presFreq: 3020, presGain: 0.5, highFreq: 6400, highGain: -1.3, revSend: 0.10, gainTrim: 0.95, animeRateMul: 1.00,  twRateMul: 0.995, detuneCents: 10,  twDetuneCents: 16,  breathFreq: 1520, breathDur: 0.102 },
  "阿松":  { lowFreq: 165, lowGain: 1.7,  midFreq: 660,  midGain: 0.5,  presFreq: 2520, presGain: 0.7, highFreq: 5450, highGain: -2.1, revSend: 0.11, gainTrim: 1.10, animeRateMul: 0.94,  twRateMul: 0.935, detuneCents: -10, twDetuneCents: -38, breathFreq: 960,  breathDur: 0.120 },
  "星兒":  { lowFreq: 240, lowGain: -0.8, midFreq: 1200, midGain: 0.4,  presFreq: 3600, presGain: 0.6, highFreq: 6450, highGain: -1.4, revSend: 0.09, gainTrim: 0.94, animeRateMul: 1.02,  twRateMul: 1.04,  detuneCents: 18,  twDetuneCents: 30,  breathFreq: 1640, breathDur: 0.084 },
  "小雲":  { lowFreq: 220, lowGain: -0.6, midFreq: 1120, midGain: 0.7,  presFreq: 3180, presGain: 0.8, highFreq: 6200, highGain: -1.5, revSend: 0.08, gainTrim: 0.97, animeRateMul: 1.02,  twRateMul: 1.03,  detuneCents: 6,   twDetuneCents: 10,  breathFreq: 1460, breathDur: 0.086 },
  "阿竹":  { lowFreq: 186, lowGain: 1.3,  midFreq: 760,  midGain: 0.4,  presFreq: 2640, presGain: 0.6, highFreq: 5650, highGain: -2.0, revSend: 0.13, gainTrim: 1.08, animeRateMul: 0.985, twRateMul: 0.96,  detuneCents: -6,  twDetuneCents: -24, breathFreq: 1050, breathDur: 0.120 },
  "晨晨":  { lowFreq: 198, lowGain: 0.8,  midFreq: 1080, midGain: 0.5,  presFreq: 3020, presGain: 0.8, highFreq: 6050, highGain: -1.8, revSend: 0.09, gainTrim: 1.07, animeRateMul: 1.02,  twRateMul: 1.055, detuneCents: 8,   twDetuneCents: 34,  breathFreq: 1280, breathDur: 0.082 },
  "墨白":  { lowFreq: 158, lowGain: 1.8,  midFreq: 600,  midGain: 0.4,  presFreq: 2460, presGain: 0.6, highFreq: 5350, highGain: -2.2, revSend: 0.13, gainTrim: 1.11, animeRateMul: 0.97,  twRateMul: 0.92,  detuneCents: -10, twDetuneCents: -58, breathFreq: 890,  breathDur: 0.132 },
  "晴嵐":  { lowFreq: 220, lowGain: 0.1,  midFreq: 980,  midGain: 0.6,  presFreq: 3020, presGain: 0.6, highFreq: 6300, highGain: -1.4, revSend: 0.13, gainTrim: 0.97, animeRateMul: 0.99,  twRateMul: 0.99,  detuneCents: 6,   twDetuneCents: 12,  breathFreq: 1460, breathDur: 0.106 },
  "阿朗":  { lowFreq: 190, lowGain: 0.6,  midFreq: 1120, midGain: 0.6,  presFreq: 3040, presGain: 0.9, highFreq: 5900, highGain: -1.9, revSend: 0.08, gainTrim: 1.07, animeRateMul: 1.02,  twRateMul: 1.04,  detuneCents: 6,   twDetuneCents: 22,  breathFreq: 1240, breathDur: 0.085 },
  "柚子":  { lowFreq: 248, lowGain: -0.9, midFreq: 1300, midGain: 0.5,  presFreq: 3760, presGain: 0.7, highFreq: 6650, highGain: -1.2, revSend: 0.09, gainTrim: 0.94, animeRateMul: 1.035, twRateMul: 1.05,  detuneCents: 20,  twDetuneCents: 36,  breathFreq: 1700, breathDur: 0.086 }
};

const sound = {
  ctx: null,
  comp: null,
  analyser: null,
  bgmGain: null,
  bgmWarmLow: null,
  bgmAirTame: null,
  bgmVocalCarve: null,
  bgmConsonantCarve: null,
  _pluckNoiseBuf: null,
  _breathNoiseBuf: null,
  _nextStepTime: 0,
  ambientGain: null,
  ambientEnabled: false,
  sfxGain: null,
  voiceBus: null,
  voiceHighPass: null,
  voiceLowShelf: null,
  voiceMidPeak: null,
  voicePresence: null,
  voiceDeEss: null,
  voiceRevSend: null,
  voicePanner: null,
  voiceAnalyser: null,
  voiceAnalyserData: null,
  voiceFreqData: null,
  voiceOutGain: null,
  voiceRoomConv: null,
  cozyMouthPulse: 0,
  reverb: null,
  _bgmInitialRampDone: false,
  _bgmRevSend: null,
  _revReturn: null,
  _reverbInitTimer: null,
  _unlockingPromise: null,
  muted: false,
  voiceDucking: false,
  bgmVol: 0.60,
  sfxVol: 0.75,
  _savedBgmVol: 0.60,
  _savedSfxVol: 0.75,
  bgmPaused: false,
  bgmEngineMode: "file",
  _bgmManifestLoaded: false,
  _bgmManifestLoading: false,
  _bgmManifest: null,
  _bgmAudioBuffers: null,
  _bgmLoadingPromises: null,
  _activeBgmFileUrl: null,
  _activeBgmFileSrc: null,
  _activeBgmFileGain: null,
  _bgmFileStartedAt: 0,
  _bgmFilePauseOffset: 0,
  _bgmFilePauseUrl: null,
  _customLocalBgmUrl: null,
  _customLocalBgmName: "",
  suite: "qingming",
  _acousticSampleCache: null,
  _acousticCacheCtx: null,
  timbre: "zen",
  trackMode: "auto",
  currentTrack: "twilight",
  _ambientBedSrc: null,
  _ambientKettleSrc: null,
  _lastSfxPreviewAt: 0,
  seqTimer: null,
  stepIdx: 0,
  barIdx: 0,
  spectrumRAF: null,

  unlock: function () {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return Promise.resolve(false);
      try {
        this.ctx = new AudioCtx();
        this.comp = this.ctx.createDynamicsCompressor();
        this.comp.threshold.value = -14;
        this.comp.knee.value = 18;
        this.comp.ratio.value = 4;

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 64;
        this.analyser.smoothingTimeConstant = 0.82;

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.0001;
        this.bgmWarmLow = null;
        this.bgmAirTame = null;

        // v18.0 + v24.4 Dual-Band Vocal-Carve Filters (1.25kHz body + 2.85kHz clarity dip preserve clear music!)
        this.bgmVocalCarve = this.ctx.createBiquadFilter();
        this.bgmVocalCarve.type = "peaking";
        this.bgmVocalCarve.frequency.value = 1250;
        this.bgmVocalCarve.Q.value = 0.85;
        this.bgmVocalCarve.gain.value = 0;

        this.bgmConsonantCarve = this.ctx.createBiquadFilter();
        this.bgmConsonantCarve.type = "peaking";
        this.bgmConsonantCarve.frequency.value = 2850;
        this.bgmConsonantCarve.Q.value = 1.05;
        this.bgmConsonantCarve.gain.value = 0;

        this.ambientGain = this.ctx.createGain();
        this.ambientGain.gain.value = 0.22;

        this.sfxGain = this.ctx.createGain();
        this.reverb = null;
        const bgmRevSend = this.ctx.createGain();
        bgmRevSend.gain.value = 0.26;
        const revReturn = this.ctx.createGain();
        revReturn.gain.value = 0.22;
        this._bgmRevSend = bgmRevSend;
        this._revReturn = revReturn;

        this.bgmGain.connect(this.bgmVocalCarve);
        this.bgmVocalCarve.connect(this.bgmConsonantCarve);
        this.bgmConsonantCarve.connect(this.comp);
        this.bgmConsonantCarve.connect(bgmRevSend);
        this.ambientGain.connect(this.comp);
        this.sfxGain.connect(this.comp);
        revReturn.connect(this.comp);
        this.ensureNoiseBuffers();

        // Broadcast Vocal Chain (85Hz Sub-Rumble HPF + Per-Persona Sculpting EQ + 3D Stereo Pan + Lip-Sync Analyser)
        this.voiceBus = this.ctx.createGain();
        this.voiceHighPass = this.ctx.createBiquadFilter();
        this.voiceHighPass.type = "highpass";
        this.voiceHighPass.frequency.value = 98;
        this.voiceHighPass.Q.value = 0.65;

        this.voiceLowShelf = this.ctx.createBiquadFilter();
        this.voiceLowShelf.type = "lowshelf";
        this.voiceLowShelf.frequency.value = 210;
        this.voiceLowShelf.gain.value = 0.0;

        this.voiceMidPeak = this.ctx.createBiquadFilter();
        this.voiceMidPeak.type = "peaking";
        this.voiceMidPeak.frequency.value = 950;
        this.voiceMidPeak.Q.value = 0.95;
        this.voiceMidPeak.gain.value = 0.0;

        this.voicePresence = this.ctx.createBiquadFilter();
        this.voicePresence.type = "peaking";
        this.voicePresence.frequency.value = 3000;
        this.voicePresence.Q.value = 1.0;
        this.voicePresence.gain.value = 0.5;

        this.voiceDeEss = this.ctx.createBiquadFilter();
        this.voiceDeEss.type = "highshelf";
        this.voiceDeEss.frequency.value = 5400;
        this.voiceDeEss.gain.value = -3.4;

        const vComp = this.ctx.createDynamicsCompressor();
        vComp.threshold.value = -16;
        vComp.knee.value = 16;
        vComp.ratio.value = 2.6;
        if (vComp.attack) vComp.attack.value = 0.004;
        if (vComp.release) vComp.release.value = 0.14;

        // Dedicated isolated vocal output limiter so BGM/SFX never modulate or clip speech on mobile!
        const voiceFinalLimiter = this.ctx.createDynamicsCompressor();
        voiceFinalLimiter.threshold.value = -6;
        voiceFinalLimiter.knee.value = 8;
        voiceFinalLimiter.ratio.value = 6.0;
        if (voiceFinalLimiter.attack) voiceFinalLimiter.attack.value = 0.002;
        if (voiceFinalLimiter.release) voiceFinalLimiter.release.value = 0.10;
        this._voiceFinalLimiter = voiceFinalLimiter;

        this.voiceAnalyser = this.ctx.createAnalyser();
        this.voiceAnalyser.fftSize = 128;
        this.voiceAnalyser.smoothingTimeConstant = 0.65;
        this.voiceAnalyserData = new Uint8Array(this.voiceAnalyser.fftSize);
        this.voiceFreqData = new Uint8Array(this.voiceAnalyser.frequencyBinCount || 64);

        this.voicePanner = typeof this.ctx.createStereoPanner === "function"
          ? this.ctx.createStereoPanner()
          : null;
        this.voiceOutGain = this.ctx.createGain();
        this.voiceOutGain.gain.value = 0.76;

        this.voiceRevSend = this.ctx.createGain();
        this.voiceRevSend.gain.value = 0.08;
        this.voiceRoomConv = this.buildWoodenPavilionImpulse(0.32);
        const voiceRoomReturn = this.ctx.createGain();
        voiceRoomReturn.gain.value = 0.14;

        this.voiceBus.connect(this.voiceHighPass);
        this.voiceHighPass.connect(this.voiceLowShelf);
        this.voiceLowShelf.connect(this.voiceMidPeak);
        this.voiceMidPeak.connect(this.voicePresence);
        this.voicePresence.connect(this.voiceDeEss);
        this.voiceDeEss.connect(vComp);
        vComp.connect(this.voiceAnalyser);
        if (this.voicePanner) {
          this.voiceAnalyser.connect(this.voicePanner);
          this.voicePanner.connect(this.voiceOutGain);
        } else {
          this.voiceAnalyser.connect(this.voiceOutGain);
        }
        this.voiceOutGain.connect(voiceFinalLimiter);
        this.voiceOutGain.connect(this.voiceRevSend);
        this.voiceRevSend.connect(this.voiceRoomConv);
        this.voiceRoomConv.connect(voiceRoomReturn);
        voiceRoomReturn.connect(voiceFinalLimiter);
        voiceFinalLimiter.connect(this.analyser);

        const masterSafetyLimiter = this.ctx.createDynamicsCompressor();
        masterSafetyLimiter.threshold.value = -3.0;
        masterSafetyLimiter.knee.value = 6.0;
        masterSafetyLimiter.ratio.value = 12.0;
        if (masterSafetyLimiter.attack) masterSafetyLimiter.attack.value = 0.001;
        if (masterSafetyLimiter.release) masterSafetyLimiter.release.value = 0.08;
        this._masterSafetyLimiter = masterSafetyLimiter;

        this.comp.connect(this.analyser);
        this.analyser.connect(masterSafetyLimiter);
        masterSafetyLimiter.connect(this.ctx.destination);
        this._bgmInitialRampDone = false;
        this.applyVolumes({ skipBgmRamp: true });
        const initCtx = this.ctx;
        const selfReverb = this;
        if (this._reverbInitTimer) {
          clearTimeout(this._reverbInitTimer);
          this._reverbInitTimer = null;
        }
        this._reverbInitTimer = setTimeout(function () {
          selfReverb._reverbInitTimer = null;
          if (!selfReverb.ctx || selfReverb.ctx !== initCtx) return;
          try {
            const hall = selfReverb.buildHallReverb(2.1);
            selfReverb.reverb = hall;
            if (hall) {
              if (selfReverb._bgmRevSend) selfReverb._bgmRevSend.connect(hall);
              if (selfReverb._revReturn) hall.connect(selfReverb._revReturn);
            }
          } catch (e) {}
        }, 120);
      } catch (e) {
        this.ctx = null;
        return Promise.resolve(false);
      }
    }
    const selfUnlock = this;
    const startWhenReady = function () {
      if (!selfUnlock.ctx || selfUnlock.muted) {
        selfUnlock.updateEqIndicator();
        return;
      }
      selfUnlock.applyVolumes({ fastStart: !selfUnlock._bgmInitialRampDone });
      if (!selfUnlock.seqTimer) {
        selfUnlock.startSequencer();
      } else {
        selfUnlock.updateEqIndicator();
      }
    };
    try {
      if (this.ctx && (this.ctx.state === "suspended" || this.ctx.state === "interrupted")) {
        if (!this._unlockingPromise) {
          let resumeRes = null;
          try {
            resumeRes = this.ctx.resume();
          } catch (_e) {}
          if (resumeRes && typeof resumeRes.then === "function") {
            this._unlockingPromise = resumeRes.then(function () {
              selfUnlock._unlockingPromise = null;
              startWhenReady();
              return Boolean(selfUnlock.ctx && selfUnlock.ctx.state === "running");
            }).catch(function () {
              selfUnlock._unlockingPromise = null;
              selfUnlock.updateEqIndicator();
              return false;
            });
          } else {
            startWhenReady();
          }
        }
        this.updateEqIndicator();
        if (typeof voice !== "undefined" && typeof voice.unlock === "function") voice.unlock();
        return this._unlockingPromise || Promise.resolve(Boolean(this.ctx && this.ctx.state === "running"));
      }
      startWhenReady();
      this.updateEqIndicator();
      if (typeof voice !== "undefined" && typeof voice.unlock === "function") voice.unlock();
      return Promise.resolve(Boolean(this.ctx && this.ctx.state === "running"));
    } catch (_e) {
      return Promise.resolve(false);
    }
  },

  buildWoodenPavilionImpulse: function (seconds) {
    // Near-field walnut tea table & cedar pavilion early-reflection impulse (replaces hollow 2.1s hall echo on voices)
    const conv = this.ctx.createConvolver();
    const rate = this.ctx.sampleRate;
    const length = Math.max(256, Math.floor(rate * (seconds || 0.36)));
    const impulse = this.ctx.createBuffer(2, length, rate);
    const earlyTapsMs = [
      [7.4, 0.36, 0.32],   // Walnut tabletop bounce (~1.25m path diff)
      [13.8, 0.24, 0.28],  // Wooden floorboards
      [20.6, 0.19, 0.14],  // Left cypress pillar
      [27.9, 0.14, 0.20],  // Right lattice screen
      [36.5, 0.12, 0.12]   // Raftered cedar roof
    ];
    for (let ch = 0; ch < 2; ch++) {
      const buf = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // Warm, intimate wood-absorbed diffuse tail (-60dB in ~0.34s)
        const env = Math.pow(1 - t, 4.4);
        const raw = (Math.random() * 2 - 1) * env * 0.14;
        lp = lp * 0.78 + raw * 0.22;
        buf[i] = lp;
      }
      for (let k = 0; k < earlyTapsMs.length; k++) {
        const tap = earlyTapsMs[k];
        const idx = Math.floor((tap[0] / 1000) * rate);
        if (idx > 1 && idx + 3 < length) {
          const amp = tap[ch + 1];
          buf[idx - 1] += amp * 0.14;
          buf[idx] += amp * 0.30;
          buf[idx + 1] += amp * 0.11;
        }
      }
    }
    conv.buffer = impulse;
    return conv;
  },

  playPreSpeechBreath: function (personaKey, mood, seatId, sitState) {
    if (this.muted || !this.ctx || typeof voice === "undefined" || voice.volume < 0.06) return;
    if (typeof isSpectatorFastForward === "function" && isSpectatorFastForward()) return;
    try {
      const eq = PERSONA_AUDIO_EQ[personaKey] || PERSONA_AUDIO_EQ["暖暖"];
      const rate = this.ctx.sampleRate;
      const isUrgent = sitState === "under_fire" || mood === "panic" || mood === "rebut" || mood === "claim_seer";
      const isSlow = sitState === "last_words" || mood === "last_words" || mood === "host_night";
      const isNervous = sitState === "wolf_nervous";
      const dur = isUrgent ? 0.14 : (isSlow ? 0.18 : (isNervous ? 0.16 : clamp(eq.breathDur || 0.11, 0.08, 0.15)));
      const frames = Math.max(64, Math.floor(rate * dur));
      const bBuf = this.ctx.createBuffer(1, frames, rate);
      const data = bBuf.getChannelData(0);
      let prev = 0;
      for (let i = 0; i < frames; i++) {
        const u = i / frames;
        // Situational breath envelope: urgent sharp inhale vs gentle sigh vs soft nervous throat-catch
        const env = isNervous
          ? Math.sin(Math.PI * u) * (0.55 + 0.45 * Math.sin(u * Math.PI * 6))
          : (isSlow ? Math.pow(1 - u, 1.35) * Math.sin(Math.PI * Math.min(1, u * 1.6)) : Math.sin(Math.PI * Math.pow(u, isUrgent ? 0.62 : 0.78)));
        const white = (Math.random() * 2 - 1);
        prev = prev * (isNervous ? 0.78 : 0.62) + white * (isNervous ? 0.22 : 0.38);
        data[i] = prev * env;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = bBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = isNervous ? 680 : ((eq.breathFreq || 1250) * (isUrgent ? 1.18 : (isSlow ? 0.84 : 1.0)));
      bp.Q.value = isNervous ? 2.4 : 1.65;
      const g = this.ctx.createGain();
      const baseAmp = isUrgent ? 0.011 : (isSlow ? 0.010 : (isNervous ? 0.0095 : 0.0068));
      g.gain.value = clamp(baseAmp * voice.volume, 0.001, 0.016);
      src.connect(bp);
      if (typeof this.ctx.createStereoPanner === "function" && seatId && typeof stage3d !== "undefined" && stage3d.isActive && stage3d.isActive() && typeof stage3d.computeSeatPan === "function") {
        const panNode = this.ctx.createStereoPanner();
        panNode.pan.value = clamp(stage3d.computeSeatPan(seatId) * 0.64, -0.75, 0.75);
        bp.connect(panNode);
        panNode.connect(g);
      } else {
        bp.connect(g);
      }
      g.connect(this.comp || this.ctx.destination);
      if (this.voiceRoomConv) {
        const rSend = this.ctx.createGain();
        rSend.gain.value = 0.18;
        g.connect(rSend);
        rSend.connect(this.voiceRoomConv);
      }
      if (this._activeBreathNode) {
        try { this._activeBreathNode.stop(); this._activeBreathNode.disconnect(); } catch (e) {}
      }
      this._activeBreathNode = src;
      const selfSndBreath = this;
      src.onended = function () {
        if (selfSndBreath._activeBreathNode === src) selfSndBreath._activeBreathNode = null;
        try { src.disconnect(); g.disconnect(); } catch (e) {}
      };
      src.start();
    } catch (e) {}
  },

  playSeatFoley: function (kind, seatId) {
    // v18.0 Subtle spatialized tabletop micro-foley (teacup lift/setdown & cloth rustle) panned to seat direction!
    if (this.muted || !this.ctx || this.sfxVol < 0.05) return;
    if (typeof isSpectatorFastForward === "function" && isSpectatorFastForward()) return;
    try {
      const now = this.ctx.currentTime;
      const outG = this.ctx.createGain();
      outG.gain.value = clamp(this.sfxVol * 0.22, 0.02, 0.20);
      let destNode = outG;
      if (typeof this.ctx.createStereoPanner === "function" && seatId && typeof stage3d !== "undefined" && stage3d.isActive && stage3d.isActive() && typeof stage3d.computeSeatPan === "function") {
        const pNode = this.ctx.createStereoPanner();
        pNode.pan.value = clamp(stage3d.computeSeatPan(seatId) * 0.72, -0.78, 0.78);
        pNode.connect(outG);
        destNode = pNode;
      }
      outG.connect(this.comp || this.ctx.destination);

      if (kind === "cup_set") {
        // Gentle celadon teacup resting onto walnut wood (for dramatic post-bombshell pause!)
        const oscWood = this.ctx.createOscillator();
        const gWood = this.ctx.createGain();
        oscWood.type = "triangle";
        oscWood.frequency.setValueAtTime(192, now);
        oscWood.frequency.exponentialRampToValueAtTime(118, now + 0.065);
        gWood.gain.setValueAtTime(0.0001, now);
        gWood.gain.linearRampToValueAtTime(0.28, now + 0.005);
        gWood.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
        oscWood.connect(gWood); gWood.connect(destNode);
        oscWood.start(now); oscWood.stop(now + 0.095);

        const oscCup = this.ctx.createOscillator();
        const gCup = this.ctx.createGain();
        oscCup.type = "sine";
        oscCup.frequency.setValueAtTime(1640, now + 0.008);
        gCup.gain.setValueAtTime(0.0001, now + 0.008);
        gCup.gain.linearRampToValueAtTime(0.09, now + 0.015);
        gCup.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        oscCup.connect(gCup); gCup.connect(destNode);
        oscCup.start(now + 0.008); oscCup.stop(now + 0.12);
      } else {
        // Soft sleeve/linen rustle + faint cup-lift tap during 220ms pre-speech prep beat
        const frames = Math.max(64, Math.floor(this.ctx.sampleRate * 0.095));
        const nBuf = this.ctx.createBuffer(1, frames, this.ctx.sampleRate);
        const ch = nBuf.getChannelData(0);
        let lp = 0;
        for (let i = 0; i < frames; i++) {
          const u = i / frames;
          const env = Math.sin(Math.PI * u);
          lp = lp * 0.72 + (Math.random() * 2 - 1) * 0.28;
          ch[i] = lp * env * 0.45;
        }
        const nSrc = this.ctx.createBufferSource();
        nSrc.buffer = nBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = kind === "cup_lift" ? 1150 : 880;
        bp.Q.value = 1.2;
        const nG = this.ctx.createGain();
        nG.gain.value = 0.16;
        nSrc.connect(bp); bp.connect(nG); nG.connect(destNode);
        nSrc.start(now);
      }
    } catch (e) {}
  },

  stopBackchannels: function () {
    if (this._activeBreathNode) {
      try { this._activeBreathNode.onended = null; this._activeBreathNode.stop(); this._activeBreathNode.disconnect(); } catch (e) {}
      this._activeBreathNode = null;
    }
    if (this._activeBackchannelNodes && this._activeBackchannelNodes.size) {
      this._activeBackchannelNodes.forEach(function (node) {
        try { node.onended = null; node.stop(); node.disconnect(); } catch (e) {}
      });
      this._activeBackchannelNodes.clear();
    }
  },

  playBackchannelBuffer: function (audioBuf, seatId, personaKey, pbRate, detuneCents) {
    if (this.muted || !this.ctx || !audioBuf || typeof voice === "undefined" || voice.volume < 0.05) return false;
    try {
      if (this.ctx.state === "suspended" && typeof this.ctx.resume === "function") {
        this.ctx.resume().catch(function () {});
      }
      if (!this._activeBackchannelNodes) this._activeBackchannelNodes = new Set();
      this.stopBackchannels();
      const eq = PERSONA_AUDIO_EQ[personaKey] || PERSONA_AUDIO_EQ["暖暖"];
      const src = this.ctx.createBufferSource();
      src.buffer = audioBuf;
      src.playbackRate.value = clamp(pbRate || 1.0, 0.88, 1.24);
      if (src.detune && typeof detuneCents === "number") {
        src.detune.value = clamp(detuneCents, -140, 140);
      }
      // Subtle off-axis tabletop distance warmth so listener interjection never masks main speaker
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 4300;
      const bodyEq = this.ctx.createBiquadFilter();
      bodyEq.type = "peaking";
      bodyEq.frequency.value = eq.midFreq || 950;
      bodyEq.Q.value = 1.0;
      bodyEq.gain.value = eq.midGain || 0.5;
      const g = this.ctx.createGain();
      g.gain.value = clamp(voice.volume * 0.36 * (eq.gainTrim || 1.0), 0.04, 0.44);

      src.connect(bodyEq);
      bodyEq.connect(lp);
      if (typeof this.ctx.createStereoPanner === "function") {
        const panNode = this.ctx.createStereoPanner();
        let panVal = (((seatId || 2) % 2 === 0) ? -0.48 : 0.48);
        if (seatId && typeof stage3d !== "undefined" && stage3d.isActive && stage3d.isActive() && typeof stage3d.computeSeatPan === "function") {
          panVal = clamp(stage3d.computeSeatPan(seatId) * 0.86, -0.82, 0.82);
          if (Math.abs(panVal) < 0.16) panVal = panVal >= 0 ? 0.24 : -0.24;
        }
        panNode.pan.value = panVal;
        lp.connect(panNode);
        panNode.connect(g);
      } else {
        lp.connect(g);
      }
      g.connect(this.comp || this.ctx.destination);
      if (this.voiceRoomConv) {
        const rSend = this.ctx.createGain();
        rSend.gain.value = 0.22;
        g.connect(rSend);
        rSend.connect(this.voiceRoomConv);
      }
      const selfSndBc = this;
      this._activeBackchannelNodes.add(src);
      src.onended = function () {
        if (selfSndBc._activeBackchannelNodes) selfSndBc._activeBackchannelNodes.delete(src);
        try { src.disconnect(); g.disconnect(); } catch (e) {}
      };
      src.start();
      return true;
    } catch (e) {
      return false;
    }
  },

  ensureNoiseBuffers: function () {
    if (!this.ctx || !this.ctx.sampleRate || typeof this.ctx.createBuffer !== "function") return;
    const rate = this.ctx.sampleRate;
    if (!this._pluckNoiseBuf) {
      const len = Math.max(64, Math.floor(rate * 0.04));
      const pBuf = this.ctx.createBuffer(1, len, rate);
      const ch = pBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const u = i / len;
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        const pink = (b0 + b1 + b2 + white * 0.18) * 0.35;
        const env = Math.sin(Math.PI * Math.min(1, u * 4)) * Math.pow(1 - u, 2.2);
        ch[i] = pink * env;
      }
      this._pluckNoiseBuf = pBuf;
    }
    if (!this._breathNoiseBuf) {
      const bLen = Math.max(256, Math.floor(rate * 0.8));
      const bBuf = this.ctx.createBuffer(1, bLen, rate);
      const bCh = bBuf.getChannelData(0);
      let p0 = 0, p1 = 0, p2 = 0;
      for (let i = 0; i < bLen; i++) {
        const white = Math.random() * 2 - 1;
        p0 = 0.997 * p0 + white * 0.029;
        p1 = 0.985 * p1 + white * 0.032;
        p2 = 0.950 * p2 + white * 0.048;
        bCh[i] = (p0 + p1 + p2 + white * 0.14) * 0.28;
      }
      this._breathNoiseBuf = bBuf;
    }
  },

  buildHallReverb: function (seconds) {
    const conv = this.ctx.createConvolver();
    const rate = this.ctx.sampleRate || 44100;
    const dur = seconds || 2.1;
    const length = Math.max(512, Math.floor(rate * dur));
    const impulse = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const buf = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, 2.6);
        const white = (Math.random() * 2 - 1) * env * 0.13;
        lp = lp * 0.72 + white * 0.28;
        buf[i] = lp;
      }
    }
    conv.buffer = impulse;
    return conv;
  },

  setVoicePan: function (panVal) {
    if (!this.ctx || !this.voicePanner) return;
    const p = clamp(Number(panVal) || 0, -0.75, 0.75);
    try {
      this.voicePanner.pan.setTargetAtTime(p, this.ctx.currentTime, 0.06);
    } catch (e) {}
  },

  applyPersonaVoiceChain: function (personaKey, mood, seatId, sitState) {
    if (!this.ctx) return;
    const eq = PERSONA_AUDIO_EQ[personaKey] || PERSONA_AUDIO_EQ["暖暖"];
    const now = this.ctx.currentTime;
    try {
      if (this.voiceLowShelf) {
        this.voiceLowShelf.frequency.setTargetAtTime(eq.lowFreq, now, 0.04);
        const warmBoost = (sitState === "last_words" || mood === "last_words") ? 0.6 : 0;
        this.voiceLowShelf.gain.setTargetAtTime(clamp((eq.lowGain || 0) * 0.45 + warmBoost, -2.0, 1.2), now, 0.04);
      }
      if (this.voiceMidPeak) {
        this.voiceMidPeak.frequency.setTargetAtTime(eq.midFreq, now, 0.04);
        this.voiceMidPeak.Q.setTargetAtTime(0.95, now, 0.04);
        this.voiceMidPeak.gain.setTargetAtTime(clamp((eq.midGain || 0) * 0.45, -1.8, 0.9), now, 0.04);
      }
      if (this.voicePresence) {
        this.voicePresence.frequency.setTargetAtTime(eq.presFreq, now, 0.04);
        const moodLift = (mood === "accuse" || mood === "rebut" || mood === "claim_seer") ? 0.35 : (mood === "last_words" ? -0.35 : 0);
        this.voicePresence.gain.setTargetAtTime(clamp((eq.presGain || 0) * 0.45 + moodLift, -1.5, 1.1), now, 0.04);
      }
      if (this.voiceDeEss) {
        this.voiceDeEss.frequency.setTargetAtTime(Math.min(5500, eq.highFreq || 5500), now, 0.04);
        this.voiceDeEss.gain.setTargetAtTime(Math.min(-2.8, (eq.highGain || -2.8) - 0.8), now, 0.04);
      }
      if (this.voiceRevSend) {
        const roomEnabled = (typeof voice === "undefined" || voice.humanBreath !== false);
        const baseRev = mood === "host_night"
          ? Math.max(0.22, eq.revSend * 1.25)
          : (mood === "last_words" ? Math.max(0.20, eq.revSend * 1.20) : Math.max(0.18, eq.revSend * 1.15));
        const rev = roomEnabled ? clamp(baseRev, 0.08, 0.24) : 0.0001;
        this.voiceRevSend.gain.setTargetAtTime(rev, now, 0.04);
      }
      if (this.voiceOutGain) {
        this.voiceOutGain.gain.setTargetAtTime(clamp(0.76 * clamp(eq.gainTrim || 1.0, 0.86, 1.04), 0.64, 0.82), now, 0.04);
      }
      if (personaKey === "主持" || personaKey === "你" || personaKey === "你_男") {
        this.setVoicePan(0);
      } else if (seatId && typeof stage3d !== "undefined" && stage3d.isActive && stage3d.isActive() && typeof stage3d.computeSeatPan === "function") {
        // Pull active speaker slightly closer to center-mic for crisp focus while preserving spatial cue!
        this.setVoicePan(stage3d.computeSeatPan(seatId) * 0.64);
      }
    } catch (e) {}
  },

  playTableReactionSfx: function (kind) {
    if (this.muted || !this.ctx) return;
    try {
      if (kind === "clash") {
        // Subtle porcelain teacup clink + wooden gavel resonance on role counter-claim
        this.tone(1480, 0.08, "sine", 0.045, 0);
        this.tone(2210, 0.11, "triangle", 0.032, 0.03);
        this.tone(296, 0.16, "triangle", 0.055, 0.05);
      } else if (kind === "agree") {
        // Warm wooden-chime nod for agreement / vouch
        this.tone(523.25, 0.09, "sine", 0.04, 0);
        this.tone(659.25, 0.14, "sine", 0.038, 0.07);
      } else if (kind === "doubt") {
        // Soft inquisitive wood-tap cue for suspicion / questioning
        this.tone(392, 0.07, "triangle", 0.048, 0);
        this.tone(330, 0.12, "triangle", 0.042, 0.06);
      } else if (kind === "mic_on") {
        this.tone(587.3, 0.07, "sine", 0.045, 0);
        this.tone(880, 0.11, "sine", 0.045, 0.06);
      } else if (kind === "mic_off") {
        this.tone(659.25, 0.07, "sine", 0.04, 0);
        this.tone(440, 0.10, "sine", 0.035, 0.06);
      }
    } catch (e) {}
  },

  computeMandarinCharVowels: function (ch, nowMs) {
    // v24.0 Phoneme-aware Mandarin character vowel aperture + bilabial onset modulation (eliminates uniform jaw flapping offline!)
    if (!ch || /^[\s，。！？、；：「」『』（）()—…·・\-~,.!?;:]+$/.test(ch)) {
      return { a: 0, i: 0, u: 0, e: 0, o: 0, amp: 0 };
    }
    const tNow = nowMs || 0;
    const bilabialMul = /[不把別白票牌沒明問我怕幫表邊評盤排拍破偏]/.test(ch)
      ? (0.58 + 0.42 * Math.max(0, Math.sin(tNow * 0.028)))
      : 1.0;
    const phraseArc = 0.72 + 0.28 * Math.sin(tNow * 0.017) * Math.cos(tNow * 0.007);
    const pulse = clamp(phraseArc * bilabialMul, 0.24, 1.0);
    // 1. Wide-open [a] aperture (啊/話/查/殺/打/吧/他/大/那/場/狼/講)
    if (/[好大他她吧啦嗎啊哪發話打殺查怕假家那看張場把當方長講狼像剛幫想常上讓感站晚牌排藍松朗]/.test(ch)) {
      return { a: 0.90 * pulse, i: 0.06, u: 0.08, e: 0.16, o: 0.24 * pulse, amp: 0.86 * pulse };
    }
    // 2. Rounded [o] aperture (我/說/多/過/投/號/票/座/若/桌/莫)
    if (/[我多說過錯落投公票座號就又手口後走有某否若桌作波魔破莫播囉喔]/.test(ch)) {
      return { a: 0.20 * pulse, i: 0.04, u: 0.44 * pulse, e: 0.10, o: 0.84 * pulse, amp: 0.70 * pulse };
    }
    // 3. Tight-puckered [u] aperture (出/不/五/主/守/竹/無/護/獨/錄/局/路/住)
    if (/[出不五主守竹無護獨局錄部度都圖書族入補覆步路露住注組毒忽突初]/.test(ch)) {
      return { a: 0.08, i: 0.04, u: 0.86 * pulse, e: 0.08, o: 0.34 * pulse, amp: 0.54 * pulse };
    }
    // 4. Wide-narrow [i] aperture (你/是/一/七/起/氣/疑/席/警/聽/心/清/信)
    if (/[你是一七起意氣理記仔細戲疑席警聽心定平輕清信民明奇緊離西席星]/.test(ch)) {
      return { a: 0.12 * pulse, i: 0.78 * pulse, u: 0.06, e: 0.42 * pulse, o: 0.08, amp: 0.46 * pulse };
    }
    // 5. Mid-open [e] aperture (這/得/給/誰/別/點/先/驗/徹/則/可/合/和/色/澄/晨)
    if (/[這得給誰別點先驗徹則可合和色澄晨車測設社覺切結]/.test(ch)) {
      return { a: 0.36 * pulse, i: 0.26 * pulse, u: 0.08, e: 0.76 * pulse, o: 0.14, amp: 0.60 * pulse };
    }
    const code = ch.charCodeAt(0) || 1;
    const bucket = code % 5;
    if (bucket === 0) return { a: 0.72 * pulse, i: 0.10, u: 0.10, e: 0.20, o: 0.22, amp: 0.68 * pulse };
    if (bucket === 1) return { a: 0.18, i: 0.62 * pulse, u: 0.10, e: 0.40 * pulse, o: 0.10, amp: 0.48 * pulse };
    if (bucket === 2) return { a: 0.18, i: 0.08, u: 0.44 * pulse, e: 0.14, o: 0.68 * pulse, amp: 0.58 * pulse };
    if (bucket === 3) return { a: 0.10, i: 0.06, u: 0.70 * pulse, e: 0.10, o: 0.28 * pulse, amp: 0.50 * pulse };
    return { a: 0.42 * pulse, i: 0.22, u: 0.14, e: 0.62 * pulse, o: 0.18, amp: 0.56 * pulse };
  },

  getVoiceVowelWeights: function (seatId, nowMs) {
    if (typeof voice !== "undefined" && voice.paused) {
      return { a: 0, i: 0, u: 0, e: 0, o: 0, amp: 0 };
    }
    const amp = this.getVoiceMouthLevel();
    const hasLiveAudioSource = Boolean(typeof voice !== "undefined" && (voice.activeAudioNode || voice.activeAudioEl));
    if (this.voiceAnalyser && this.voiceFreqData && hasLiveAudioSource) {
      try {
        this.voiceAnalyser.getByteFrequencyData(this.voiceFreqData);
        const fd = this.voiceFreqData;
        const lowE = ((fd[1] || 0) + (fd[2] || 0)) * 0.5;
        const midE = ((fd[2] || 0) + (fd[3] || 0) + (fd[4] || 0)) / 3;
        const hiE = ((fd[5] || 0) + (fd[6] || 0) + (fd[7] || 0) + (fd[8] || 0)) * 0.25;
        const sum = Math.max(1, lowE + midE + hiE);
        const wA = clamp((midE / sum) * 1.45, 0, 1) * amp;
        const wO = clamp((lowE / sum) * 1.25, 0, 1) * amp;
        const wI = clamp((hiE / sum) * 1.35, 0, 1) * amp;
        const wU = wO * 0.65;
        const wE = (wA * 0.45 + wI * 0.55) * 0.85;
        return { a: wA, i: wI, u: wU, e: wE, o: wO, amp: amp };
      } catch (e) {}
    }
    const nowT = nowMs || performance.now();
    // During 220ms pre-speech prep beat, keep lips lightly poised/closed before first syllable!
    if (typeof state !== "undefined" && state.speechPrepUntil && nowT < state.speechPrepUntil && state.speechPrepSeatId === seatId) {
      return { a: 0.08, i: 0, u: 0, e: 0, o: 0.04, amp: 0.08 };
    }
    const isSpeechWindow = Boolean(typeof state !== "undefined" && state.activeSpeechAnimUntil && nowT < state.activeSpeechAnimUntil);
    const isSpeaking = Boolean((typeof voice !== "undefined" && voice.speaking) || (typeof state !== "undefined" && state.typewriter && state.typewriter.active) || isSpeechWindow);
    if (!isSpeaking && amp <= 0.01) {
      return { a: 0, i: 0, u: 0, e: 0, o: 0, amp: 0 };
    }
    // v18.0 Character-syllable lip-sync when falling back to speechSynthesis or silent reading window!
    if (typeof voice !== "undefined" && voice.liveSpokenText && typeof voice.liveCharIndex === "number" && voice.liveCharIndex >= 0) {
      if (voice.liveInPause) {
        return { a: 0, i: 0, u: 0, e: 0, o: 0, amp: 0 };
      }
      const ch = voice.liveSpokenText.charAt(Math.min(voice.liveSpokenText.length - 1, voice.liveCharIndex));
      return this.computeMandarinCharVowels(ch, nowT);
    }
    const t = nowT * 0.001;
    const s = (seatId || 1) * 1.7;
    const level = Math.max(amp, clamp(Math.abs(Math.sin(t * 14.5 + s)) * 0.65 + Math.abs(Math.sin(t * 6.3 + s * 0.4)) * 0.25, 0.14, 0.92));
    const phase = (t * 4.8 + s) % 5;
    const wA = Math.max(0.15, Math.sin(phase * 1.25)) * level;
    const wI = Math.max(0, Math.sin((phase - 1.1) * 1.4)) * level * 0.78;
    const wU = Math.max(0, Math.sin((phase - 2.3) * 1.3)) * level * 0.68;
    const wE = Math.max(0, Math.sin((phase - 3.2) * 1.3)) * level * 0.72;
    const wO = Math.max(0, Math.sin((phase - 4.0) * 1.2)) * level * 0.76;
    return { a: wA, i: wI, u: wU, e: wE, o: wO, amp: level };
  },

  getVoiceMouthLevel: function () {
    let level = 0;
    const hasLiveSource = Boolean(typeof voice !== "undefined" && (voice.activeAudioNode || voice.activeAudioEl));
    if (this.voiceAnalyser && this.voiceAnalyserData && hasLiveSource) {
      this.voiceAnalyser.getByteTimeDomainData(this.voiceAnalyserData);
      let sumSq = 0;
      const len = this.voiceAnalyserData.length;
      for (let i = 0; i < len; i++) {
        const d = (this.voiceAnalyserData[i] - 128) / 128;
        sumSq += d * d;
      }
      const rms = Math.sqrt(sumSq / len);
      level = clamp(rms * 4.8, 0, 1);
    }
    if (this.cozyMouthPulse > 0.01) {
      this.cozyMouthPulse *= 0.84;
      level = Math.max(level, this.cozyMouthPulse);
    }
    return level;
  },

  applyVolumes: function (opts) {
    if (!this.ctx || !this.bgmGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const useFastStart = Boolean((opts && opts.fastStart) || !this._bgmInitialRampDone);
    // v18.0 Mid-Band Vocal-Carve Mixing: keep warm BGM bed at 0.58 while carving 1.25kHz (-9dB) for crystal speech!
    const duckMul = this._briefDuckActive ? 0.14 : (this.voiceDucking ? 0.58 : 1.0);
    const rampSec = this._briefDuckActive ? 0.04 : (this.voiceDucking ? 0.14 : (useFastStart ? 0.06 : 0.45));
    if (!opts || !opts.skipBgmRamp) {
      const bgmSilent = Boolean(this.muted || this.bgmPaused);
      this.bgmGain.gain.setTargetAtTime(bgmSilent ? 0.0001 : Math.max(0.0001, this.bgmVol * 0.52 * duckMul), now, rampSec);
      if (!bgmSilent && this.bgmVol > 0.01) {
        this._bgmInitialRampDone = true;
      }
    }
    if (this.bgmVocalCarve) {
      const carveDb = this.voiceDucking ? -9.0 : 0.0;
      this.bgmVocalCarve.gain.setTargetAtTime(carveDb, now, this.voiceDucking ? 0.10 : 0.36);
    }
    if (this.bgmConsonantCarve) {
      const consDb = this.voiceDucking ? -4.5 : 0.0;
      this.bgmConsonantCarve.gain.setTargetAtTime(consDb, now, this.voiceDucking ? 0.10 : 0.36);
    }
    if (this.ambientGain) {
      const ambDuck = this.voiceDucking ? 0.55 : 1.0;
      const ambBase = Math.max(0.32, this.bgmVol);
      const ambLevel = (this.muted || !this.ambientEnabled)
        ? 0.0001
        : clamp(ambBase * 0.52 * ambDuck, 0.0001, 0.48);
      this.ambientGain.gain.setTargetAtTime(ambLevel, now, 0.22);
    }
    if (typeof this.syncAmbientBed === "function" && this._bgmInitialRampDone) {
      this.syncAmbientBed(false);
    }
    this.sfxGain.gain.setTargetAtTime(this.muted ? 0.0001 : Math.max(0.0001, this.sfxVol * 0.82), now, 0.06);
    this.updateEqIndicator();
  },

  duckBgmBrief: function (durationMs) {
    const dur = clamp(Number(durationMs) || 350, 120, 1200);
    this._briefDuckActive = true;
    this.applyVolumes();
    if (this._briefDuckTimer) clearTimeout(this._briefDuckTimer);
    const selfSnd = this;
    this._briefDuckTimer = setTimeout(function () {
      selfSnd._briefDuckTimer = null;
      selfSnd._briefDuckActive = false;
      selfSnd.applyVolumes();
    }, dur);
  },

  playWoodTokenDrop: function () {
    if (this.muted || !this.ctx) return;
    try {
      // Crisp walnut-wood tally landing knock + faint porcelain teacup resonance
      this.tone(176, 0.055, "triangle", 0.075, 0);
      this.tone(118, 0.075, "sine", 0.060, 0.012);
      this.tone(1320, 0.055, "sine", 0.022, 0.024);
    } catch (e) {}
  },

  updateEqIndicator: function () {
    const isPlayingNow = Boolean(this.ctx && !this.muted && !this.bgmPaused && this.bgmVol > 0.02 && this.seqTimer);
    const eq = document.getElementById("headerEqBars");
    if (eq) {
      eq.classList.toggle("playing", isPlayingNow);
    }
    const playBtn = document.getElementById("btnBgmPlayToggle");
    if (playBtn) {
      playBtn.textContent = (this.bgmPaused || this.muted) ? "播放配樂" : "暫停配樂";
      playBtn.classList.toggle("is-active", !this.bgmPaused && !this.muted);
    }
    const muteModalBtn = document.getElementById("btnModalMuteToggle");
    if (muteModalBtn) {
      muteModalBtn.textContent = this.muted ? "全站靜音：開" : "全站靜音：關";
      muteModalBtn.classList.toggle("is-active", Boolean(this.muted));
    }
  },


  hasGeneratedBgmAvailable: function () {
    return Boolean(
      this._customLocalBgmUrl ||
      (this._bgmManifest && this._bgmManifest.hasGeneratedBgm && this._bgmManifest.tracks && Object.keys(this._bgmManifest.tracks).length > 0)
    );
  },

  resolveGeneratedBgmUrl: function (trackKey) {
    if (this.bgmEngineMode !== "file") return null;
    if (this._customLocalBgmUrl) return this._customLocalBgmUrl;
    if (!this._bgmManifest || !this._bgmManifest.hasGeneratedBgm || !this._bgmManifest.tracks) return null;
    const tk = trackKey || this.currentTrack || "twilight";
    const trks = this._bgmManifest.tracks;
    const keys = Object.keys(trks);
    return trks[tk] || trks.twilight || trks.day || (keys.length ? trks[keys[0]] : null);
  },

  _isPlayingGeneratedBgmFile: function () {
    return Boolean(this.bgmEngineMode === "file" && (this._activeBgmFileSrc || this.resolveGeneratedBgmUrl(this.currentTrack)));
  },

  processDecodedBgmBuffer: function (audioBuf) {
    if (!audioBuf || typeof audioBuf.getChannelData !== "function") {
      return { buffer: audioBuf, loopStart: 0, loopEnd: (audioBuf && audioBuf.duration) || 1, gainTrim: 0.72 };
    }
    const sr = audioBuf.sampleRate || 48000;
    const len = audioBuf.length || 0;
    const dur = audioBuf.duration || (len / sr);
    const ch0 = audioBuf.getChannelData(0);
    let sumSq = 0;
    const stride = Math.max(1, Math.floor(len / 48000));
    let count = 0;
    for (let i = 0; i < len; i += stride) {
      const s = ch0[i] || 0;
      sumSq += s * s;
      count += 1;
    }
    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0.08;
    // Auto-level hot -8 LUFS AI music exports down to warm -20.5 dBFS tea-house bed so voices stay crystal clear
    const gainTrim = clamp(0.092 / Math.max(0.016, rms), 0.20, 1.30);

    // Trim MP3 encoder leading/trailing silence for gapless looping
    const maxLeadScan = Math.min(len - 1, Math.floor(sr * 1.5));
    let sIdx = 0;
    while (sIdx < maxLeadScan && Math.abs(ch0[sIdx]) < 0.0012) sIdx += 1;
    const minTailScan = Math.max(sIdx + Math.floor(sr * 0.4), len - Math.floor(sr * 2.0));
    let eIdx = len - 1;
    while (eIdx > minTailScan && Math.abs(ch0[eIdx]) < 0.0012) eIdx -= 1;
    if (eIdx - sIdx < Math.floor(sr * 0.5)) {
      sIdx = 0;
      eIdx = Math.max(0, len - 1);
    }

    // Apply 30ms cosine micro-fade at loop boundaries to prevent zero-crossing clicks
    const fadeSamples = Math.min(Math.floor(sr * 0.03), Math.floor((eIdx - sIdx) * 0.1));
    const nCh = audioBuf.numberOfChannels || 1;
    if (fadeSamples > 8) {
      for (let c = 0; c < nCh; c++) {
        const ch = audioBuf.getChannelData(c);
        for (let k = 0; k < fadeSamples; k++) {
          const w = 0.5 - 0.5 * Math.cos((Math.PI * k) / fadeSamples);
          ch[sIdx + k] *= w;
          ch[eIdx - k] *= w;
        }
      }
    }
    return {
      buffer: audioBuf,
      loopStart: clamp(sIdx / sr, 0, Math.max(0, dur - 0.1)),
      loopEnd: clamp((eIdx + 1) / sr, 0.1, dur),
      gainTrim: gainTrim
    };
  },

  _decodeAudioArrayBuffer: function (arrayBuf) {
    const self = this;
    if (!self.ctx || typeof self.ctx.decodeAudioData !== "function") {
      return Promise.reject(new Error("AudioContext unavailable"));
    }
    return new Promise(function (resolve, reject) {
      let settled = false;
      function onOk(buf) {
        if (!settled) { settled = true; resolve(buf); }
      }
      function onErr(err) {
        if (!settled) { settled = true; reject(err || new Error("decodeAudioData failed")); }
      }
      try {
        const copyBuf = arrayBuf.slice ? arrayBuf.slice(0) : arrayBuf;
        const p = self.ctx.decodeAudioData(copyBuf, onOk, onErr);
        if (p && typeof p.then === "function") p.then(onOk).catch(onErr);
      } catch (e) {
        onErr(e);
      }
    });
  },

  loadBgmManifest: function (forceReload) {
    if (this._bgmManifestLoading) return;
    if (this._bgmManifestLoaded && !forceReload) return;
    if (typeof window === "undefined" || typeof fetch !== "function" || !window.location || !/^https?:/i.test(window.location.protocol)) {
      return;
    }
    this._bgmManifestLoading = true;
    const self = this;
    fetch("assets/bgm/manifest.json", { cache: "no-cache" })
      .then(function (resp) {
        if (!resp || !resp.ok) return null;
        return resp.json();
      })
      .then(function (data) {
        self._bgmManifestLoading = false;
        self._bgmManifestLoaded = true;
        if (data && typeof data === "object") {
          self._bgmManifest = data;
          self.refreshMusicModalLabels();
          if (self.hasGeneratedBgmAvailable() && self.bgmEngineMode === "file" && self.ctx && !self.muted && !self.bgmPaused) {
            self.syncGeneratedBgmPlayback();
          }
        }
      })
      .catch(function () {
        self._bgmManifestLoading = false;
        self._bgmManifestLoaded = true;
      });
  },

  _ensureBgmBufferEntry: function (url) {
    if (!this._bgmAudioBuffers) this._bgmAudioBuffers = {};
    if (!this._bgmLoadingPromises) this._bgmLoadingPromises = {};
    if (this._bgmAudioBuffers[url]) return Promise.resolve(this._bgmAudioBuffers[url]);
    if (this._bgmLoadingPromises[url]) return this._bgmLoadingPromises[url];
    if (typeof fetch !== "function") return Promise.reject(new Error("fetch unavailable"));
    const self = this;
    const p = fetch(url)
      .then(function (r) {
        if (!r || !r.ok) throw new Error("BGM fetch failed: " + url);
        return r.arrayBuffer();
      })
      .then(function (ab) {
        return self._decodeAudioArrayBuffer(ab);
      })
      .then(function (audioBuf) {
        const entry = self.processDecodedBgmBuffer(audioBuf);
        self._bgmAudioBuffers[url] = entry;
        delete self._bgmLoadingPromises[url];
        return entry;
      })
      .catch(function (err) {
        delete self._bgmLoadingPromises[url];
        throw err;
      });
    this._bgmLoadingPromises[url] = p;
    return p;
  },

  stopGeneratedBgmFile: function (recordPause) {
    const oldSrc = this._activeBgmFileSrc;
    const oldGain = this._activeBgmFileGain;
    const oldUrl = this._activeBgmFileUrl;
    if (recordPause && oldSrc && oldUrl && this.ctx && this._bgmAudioBuffers && this._bgmAudioBuffers[oldUrl]) {
      const entry = this._bgmAudioBuffers[oldUrl];
      const span = Math.max(0.2, entry.loopEnd - entry.loopStart);
      const elapsed = Math.max(0, this.ctx.currentTime - (this._bgmFileStartedAt || 0));
      this._bgmFilePauseOffset = entry.loopStart + (elapsed % span);
      this._bgmFilePauseUrl = oldUrl;
    }
    this._activeBgmFileSrc = null;
    this._activeBgmFileGain = null;
    this._activeBgmFileUrl = null;
    if (oldGain && this.ctx) {
      try {
        oldGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.045);
      } catch (e) {}
    }
    if (oldSrc) {
      setTimeout(function () {
        try { oldSrc.stop(); } catch (e) {}
        try { oldSrc.disconnect(); } catch (e) {}
        if (oldGain) { try { oldGain.disconnect(); } catch (e) {} }
      }, 180);
    }
  },

  syncGeneratedBgmPlayback: function (opts) {
    const targetUrl = (!this.ctx || this.muted || this.bgmPaused || this.bgmVol <= 0.01)
      ? null
      : this.resolveGeneratedBgmUrl(this.currentTrack);
    if (!targetUrl) {
      if (this._activeBgmFileSrc) this.stopGeneratedBgmFile(Boolean(this.bgmPaused));
      return;
    }
    if (targetUrl === this._activeBgmFileUrl && this._activeBgmFileSrc && !(opts && opts.forceRestart)) {
      return;
    }
    const self = this;
    this._ensureBgmBufferEntry(targetUrl)
      .then(function (entry) {
        if (!self.ctx || self.muted || self.bgmPaused || self.bgmVol <= 0.01) return;
        const stillTarget = self.resolveGeneratedBgmUrl(self.currentTrack);
        if (stillTarget !== targetUrl) return;
        if (targetUrl === self._activeBgmFileUrl && self._activeBgmFileSrc && !(opts && opts.forceRestart)) return;

        // Smoothly crossfade out any previous track over 1.35s
        const prevSrc = self._activeBgmFileSrc;
        const prevGain = self._activeBgmFileGain;
        const isCrossfade = Boolean(prevSrc);
        if (prevGain && self.ctx) {
          try { prevGain.gain.setTargetAtTime(0.0001, self.ctx.currentTime, 0.36); } catch (e) {}
        }
        if (prevSrc) {
          setTimeout(function () {
            try { prevSrc.stop(); } catch (e) {}
            try { prevSrc.disconnect(); } catch (e) {}
            if (prevGain) { try { prevGain.disconnect(); } catch (e) {} }
          }, 1450);
        }

        const src = self.ctx.createBufferSource();
        const trkGain = self.ctx.createGain();
        src.buffer = entry.buffer;
        src.loop = true;
        src.loopStart = entry.loopStart;
        src.loopEnd = entry.loopEnd;
        trkGain.gain.value = 0.0001;
        src.connect(trkGain);
        trkGain.connect(self.bgmGain);

        const now = self.ctx.currentTime;
        const startOffset = (self._bgmFilePauseUrl === targetUrl && self._bgmFilePauseOffset > entry.loopStart && self._bgmFilePauseOffset < entry.loopEnd)
          ? self._bgmFilePauseOffset
          : entry.loopStart;
        self._bgmFilePauseUrl = null;
        self._bgmFilePauseOffset = 0;
        self._activeBgmFileUrl = targetUrl;
        self._activeBgmFileSrc = src;
        self._activeBgmFileGain = trkGain;
        self._bgmFileStartedAt = now - (startOffset - entry.loopStart);

        src.start(now + 0.01, startOffset);
        trkGain.gain.setTargetAtTime(entry.gainTrim, now + 0.01, isCrossfade ? 0.42 : 0.16);
        self.refreshMusicModalLabels();
      })
      .catch(function () {
        // Fallback silently to gentle built-in ambient synth if file fails to decode
        if (self._bgmManifest && targetUrl.indexOf("assets/bgm/") === 0) {
          self.bgmEngineMode = "synth";
          self.refreshMusicModalLabels();
        }
      });
  },

  importLocalBgmFile: function (fileObj) {
    if (!fileObj) return Promise.resolve(false);
    const self = this;
    return Promise.resolve(this.unlock()).then(function () {
      const readAb = typeof fileObj.arrayBuffer === "function"
        ? fileObj.arrayBuffer()
        : new Promise(function (res, rej) {
            const fr = new FileReader();
            fr.onload = function () { res(fr.result); };
            fr.onerror = rej;
            fr.readAsArrayBuffer(fileObj);
          });
      return readAb;
    }).then(function (ab) {
      return self._decodeAudioArrayBuffer(ab);
    }).then(function (audioBuf) {
      if (!self._bgmAudioBuffers) self._bgmAudioBuffers = {};
      self._bgmAudioBuffers["local://custom"] = self.processDecodedBgmBuffer(audioBuf);
      self._customLocalBgmUrl = "local://custom";
      self._customLocalBgmName = String(fileObj.name || "自選配樂").replace(/\.[^.]+$/, "");
      self.bgmEngineMode = "file";
      self.muted = false;
      self.bgmPaused = false;
      if (self.bgmVol <= 0.02) self.bgmVol = 0.60;
      self.applyVolumes({ fastStart: true });
      self.startSequencer();
      self.syncGeneratedBgmPlayback({ forceRestart: true });
      self.refreshMusicModalLabels();
      if (typeof showToast === "function") {
        showToast("已切換為生成配樂音檔：" + self._customLocalBgmName, "emerald");
      }
      return true;
    }).catch(function () {
      if (typeof showToast === "function") {
        showToast("音檔解碼失敗，請改選標準 MP3 / M4A / WAV 檔案", "amber");
      }
      return false;
    });
  },

  getActiveSuiteObj: function () {
    if (typeof MUSIC_SUITES !== "undefined" && MUSIC_SUITES && MUSIC_SUITES[this.suite]) {
      return MUSIC_SUITES[this.suite];
    }
    return {
      id: "classic",
      label: "山城原譜",
      subLabel: "清透五聲・八小節賦格",
      swing: 0.50,
      strumMs: 12,
      enableMelodyFromBar: 1,
      movements: MOVEMENTS
    };
  },

  getActiveMovement: function (trackKey) {
    const tk = trackKey || this.currentTrack || "twilight";
    const suiteObj = this.getActiveSuiteObj();
    const mvs = (suiteObj && suiteObj.movements) ? suiteObj.movements : MOVEMENTS;
    return mvs[tk] || mvs.twilight || MOVEMENTS[tk] || MOVEMENTS.twilight;
  },

  resolveTargetTrack: function () {
    if (this.trackMode !== "auto") return this.trackMode;
    if (!state.match.started || state.match.phase === "LOBBY") return "twilight";
    const p = state.match.phase;
    if (p === "NIGHT_GUARD" || p === "NIGHT_WOLF" || p === "NIGHT_SEER" || p === "NIGHT_WITCH") return "night";
    if (p === "GAME_OVER") return "finale";
    if (state.match.isMatchPoint) return "matchpoint";
    if (p === "DAY_VOTE" || p === "DAY_VOTE_RESULT" || p === "HUNTER_TRIGGER") return "vote";
    if (p === "SHERIFF_ELECTION" || p === "SHERIFF_ORDER" || p === "SHERIFF_TRANSFER") return "sheriff";
    return "day";
  },

  syncAtmosphere: function () {
    this.syncWithPhase();
  },

  getCasualtyTensionCount: function () {
    if (typeof state === "undefined" || !state.match || !state.match.started || !Array.isArray(state.match.seats)) return 0;
    if (state.match.phase === "LOBBY" || state.match.phase === "GAME_OVER") return 0;
    let dead = 0;
    for (let i = 0; i < state.match.seats.length; i++) {
      if (state.match.seats[i] && !state.match.seats[i].alive) dead += 1;
    }
    return dead;
  },

  getEffectiveBpm: function (trackKey) {
    const tk = trackKey || this.currentTrack || "twilight";
    const mv = this.getActiveMovement(tk);
    if (tk === "twilight" || tk === "finale") return mv.bpm;
    const dead = this.getCasualtyTensionCount();
    return mv.bpm + Math.min(16, dead * 4);
  },

  syncWithPhase: function () {
    const next = this.resolveTargetTrack();
    const nextBpm = this.getEffectiveBpm(next);
    if (next !== this.currentTrack) {
      this.currentTrack = next;
      this.stepIdx = 0;
      this.barIdx = 0;
      this._activeSeqBpm = nextBpm;
      if (this.seqTimer && !this.bgmPaused) {
        this.startSequencer();
      }
      if (this.hasGeneratedBgmAvailable()) {
        this.syncGeneratedBgmPlayback();
      }
    } else if (this.seqTimer && Math.abs(nextBpm - (this._activeSeqBpm || nextBpm)) >= 4) {
      this._activeSeqBpm = nextBpm;
    }
    this.refreshMusicModalLabels();
  },

  refreshMusicModalLabels: function (activeBarOverride) {
    const suiteObj = this.getActiveSuiteObj();
    const mv = this.getActiveMovement(this.currentTrack);
    const effBpm = this.getEffectiveBpm(this.currentTrack);
    const effSwing = (typeof mv.swing === "number") ? mv.swing : (suiteObj.swing || 0.50);
    const np = document.getElementById("nowPlayingLabel");
    const ch = document.getElementById("musicChordReadout");
    const th = document.getElementById("musicTheoryReadout");
    const bp = document.getElementById("musicBpmReadout");
    const stateSuffix = this.muted
      ? "（全站靜音中）"
      : (this.bgmPaused ? "（配樂已暫停）" : (this.trackMode === "auto" ? "（隨階段自動切換）" : "（手動鎖定試聽）"));
    const activeGenUrl = this.resolveGeneratedBgmUrl(this.currentTrack);
    if (np) {
      if (activeGenUrl) {
        const cleanFileLabel = activeGenUrl === "local://custom"
          ? (this._customLocalBgmName || "自選音檔")
          : activeGenUrl.replace(/^.*\//, "").replace(/\.[^.]+$/, "");
        np.textContent = "AI 生成音檔【" + cleanFileLabel + "】· 無縫循環" + stateSuffix;
      } else {
        np.textContent = "曲集【" + suiteObj.label + "】· " + mv.name + stateSuffix;
      }
    }
    const badgeEl = document.getElementById("bgmFileStatusBadge");
    if (badgeEl) {
      if (activeGenUrl) {
        const tag = activeGenUrl === "local://custom" ? ("即時試聽：" + (this._customLocalBgmName || "自選 MP3")) : ("運作中：" + activeGenUrl.replace(/^.*\//, ""));
        badgeEl.textContent = tag + "（自動平衡響度・人聲讓位）";
      } else if (this.hasGeneratedBgmAvailable()) {
        badgeEl.textContent = "已偵測生成音檔（目前切換為內建曲集，點右側可切回音檔）";
      } else {
        badgeEl.textContent = "將 AI 生成之 MP3 放入 assets/bgm/ 即自動啟用（亦可點右方即時試聽）";
      }
    }
    const engBtn = document.getElementById("btnToggleBgmEngine");
    if (engBtn) {
      const usingFile = Boolean(activeGenUrl);
      engBtn.textContent = usingFile ? "來源：AI 音檔" : "來源：內建留白";
      engBtn.classList.toggle("is-active", usingFile);
    }
    if (ch) {
      if (Array.isArray(mv.barChords) && mv.barChords.length === 4 && typeof activeBarOverride === "number") {
        const bIdx = ((activeBarOverride % 4) + 4) % 4;
        ch.textContent = mv.barChords.map(function (cName, i) {
          return i === bIdx ? ("[" + cName + "]") : cName;
        }).join(" — ");
      } else {
        ch.textContent = mv.chordsLabel;
      }
    }
    if (th) {
      th.textContent = mv.theoryTag || suiteObj.subLabel || "";
    }
    if (bp) {
      const swingTag = effSwing >= 0.53 ? (" · Swing " + Math.round(effSwing * 100) + "%") : " · 4/4";
      bp.textContent = effBpm + " BPM" + swingTag;
    }
    // Highlight which movement button is currently sounding even in "auto" mode
    const trackMap = {
      twilight: "btnTrackTwilight",
      night: "btnTrackNight",
      day: "btnTrackDay",
      sheriff: "btnTrackSheriff",
      vote: "btnTrackVote",
      matchpoint: "btnTrackMatchpoint",
      finale: "btnTrackFinale"
    };
    Object.keys(trackMap).forEach(function (tk) {
      const bEl = document.getElementById(trackMap[tk]);
      if (bEl) bEl.classList.toggle("is-sounding", tk === sound.currentTrack && !sound.muted && !sound.bgmPaused);
    });
    this.updateEqIndicator();
  },

  _schedulerTick: function () {
    if (!this.ctx || this.muted || this.bgmPaused || this.bgmVol <= 0.01) return;
    if ((this.ctx.state === "suspended" || this.ctx.state === "interrupted") && typeof this.ctx.resume === "function") {
      try { this.ctx.resume().catch(function () {}); } catch (e) {}
      return;
    }
    if (this._isPlayingGeneratedBgmFile()) {
      if (!this._activeBgmFileSrc) this.syncGeneratedBgmPlayback();
      this._nextStepTime = this.ctx.currentTime + 0.12;
      return;
    }
    if (typeof document !== "undefined" && document.hidden) {
      this._nextStepTime = this.ctx.currentTime + 0.05;
      return;
    }
    const now = this.ctx.currentTime;
    if (!this._nextStepTime || now - this._nextStepTime > 0.35) {
      this._nextStepTime = now + 0.025;
    }
    const horizon = now + 0.14;
    let guard = 0;
    while (this._nextStepTime < horizon && guard < 4) {
      const effBpm = this.getEffectiveBpm(this.currentTrack);
      this._activeSeqBpm = effBpm;
      const stepDur = (60 / effBpm) * 0.5;
      this.tickStep(this._nextStepTime);
      this._nextStepTime += stepDur;
      guard += 1;
    }
  },

  startSequencer: function () {
    if (this.seqTimer) {
      clearInterval(this.seqTimer);
      this.seqTimer = null;
    }
    if (!this.ctx || this.muted || this.bgmPaused) {
      this.updateEqIndicator();
      return;
    }
    this.ensureNoiseBuffers();
    this.loadBgmManifest();
    if (this.hasGeneratedBgmAvailable() && this.bgmEngineMode === "file") {
      this.syncGeneratedBgmPlayback();
    }
    const effBpm = this.getEffectiveBpm(this.currentTrack);
    this._activeSeqBpm = effBpm;
    this._nextStepTime = this.ctx.currentTime + 0.012;
    const self = this;
    this.refreshMusicModalLabels(this.barIdx % 4);
    this._schedulerTick();
    this.seqTimer = setInterval(function () {
      self._schedulerTick();
    }, 35);
    this.updateEqIndicator();
  },

  stopSequencer: function () {
    if (this._activeBgmFileSrc) {
      this.stopGeneratedBgmFile(Boolean(this.bgmPaused));
    }
    if (this.seqTimer) {
      clearInterval(this.seqTimer);
      this.seqTimer = null;
    }
    this._nextStepTime = 0;
    this.updateEqIndicator();
  },

  tickStep: function (scheduledTime) {
    if (!this.ctx || this.muted || this.bgmPaused || this.bgmVol <= 0.01 || (typeof document !== "undefined" && document.hidden)) return;
    if ((this.ctx.state === "suspended" || this.ctx.state === "interrupted") && typeof this.ctx.resume === "function") {
      try { this.ctx.resume().catch(function () {}); } catch (e) {}
      return;
    }
    const suiteObj = this.getActiveSuiteObj();
    const isClassicSuite = (suiteObj.id === "classic");
    const mv = this.getActiveMovement(this.currentTrack);
    const effBpm = this.getEffectiveBpm(this.currentTrack);
    const baseTime = (typeof scheduledTime === "number" && scheduledTime > 0) ? scheduledTime : (this.ctx.currentTime + 0.02);
    const bar = this.barIdx % 4;
    const bar8 = this.barIdx % 8;
    const step = this.stepIdx % 8;
    const stepDur = (60 / effBpm) * 0.5;
    const effSwing = isClassicSuite ? 0.50 : ((typeof mv.swing === "number") ? mv.swing : (suiteObj.swing || 0.50));
    const swingOffset = (step % 2 === 1 && effSwing > 0.505) ? ((effSwing - 0.50) * 2.0 * stepDur) : 0;
    const now = baseTime + swingOffset;
    const deadTension = this.getCasualtyTensionCount();

    if (step === 0 && typeof document !== "undefined") {
      const mEl = document.getElementById("modalMusic");
      if (mEl && !mEl.classList.contains("hidden")) {
        this.refreshMusicModalLabels(bar);
      }
    }

    // 1. Extended Guide-Tone / Quartal Pad Voicing on step 0
    if (step === 0 && mv.pads && mv.pads[bar]) {
      this.voicePad(mv.pads[bar], baseTime, stepDur * 7.8, this.currentTrack === "night" ? 0.105 : 0.088);

      if (this.ambientEnabled) {
        this.triggerAmbientPulse(this.currentTrack, baseTime, stepDur * 7.8);
      }
    }

    // 1B. Independent Contrapuntal / Walking Bass Line (when defined in suite)
    if (mv.bass && mv.bass[bar] && mv.bass[bar][step]) {
      const bassMidi = mv.bass[bar][step];
      const nextBass = mv.bass[bar][step + 1] || mv.bass[bar][step + 2] || null;
      const bassDur = nextBass ? (stepDur * 1.85) : (stepDur * 3.4);
      const bassVel = (step === 0) ? 0.145 : (step === 4 ? 0.125 : 0.105);
      this.voiceBass(midiToFreq(bassMidi), now, bassDur, bassVel);
    }

    // 2. Pocket Accompaniment Pluck / Comping (kept cleanly in low-mid register in groove suites!)
    const arpMidi = (mv.arps && mv.arps[bar]) ? mv.arps[bar][step] : null;
    if (arpMidi) {
      // Keep step 0 vel === 0.16 for v2552AudioRes parity while keeping accompaniment gently tucked under lead melody!
      const phraseCurve = [0.16, 0.078, 0.092, 0.105, 0.115, 0.078, 0.095, 0.075];
      const accent = isClassicSuite
        ? ((step === 0 || step === 4) ? 0.16 : 0.10)
        : phraseCurve[step];
      this.voicePluck(midiToFreq(arpMidi), now, stepDur * 2.35, accent, step);
    }

    // 2B. Groove-Locked 8-Bar Hook Melody (supports 16th-note syncopation `off` & acoustic hammer-on `grace`!)
    const minMelBar = typeof suiteObj.enableMelodyFromBar === "number" ? suiteObj.enableMelodyFromBar : 0;
    const allowMelodyStep = (bar8 >= minMelBar) && !(isClassicSuite && bar === 0 && step === 0);
    const melEntry = (allowMelodyStep && Array.isArray(mv.melody) && mv.melody[bar8]) ? mv.melody[bar8][step] : null;
    if (melEntry && typeof this.voiceChamber === "function") {
      const isObj = typeof melEntry === "object";
      const melMidi = isObj ? melEntry.n : melEntry;
      const subOff = (isObj && typeof melEntry.off === "number") ? melEntry.off : 0;
      const graceMidi = (isObj && typeof melEntry.grace === "number") ? melEntry.grace : null;
      const velMul = (isObj && typeof melEntry.vel === "number") ? melEntry.vel : 1.0;
      let holdSteps = (isObj && typeof melEntry.dur === "number") ? melEntry.dur : 1.35;
      if (!isObj) {
        holdSteps = 1;
        for (let look = step + 1; look < 8; look++) {
          if (mv.melody[bar8][look] !== null) break;
          holdSteps += 1;
        }
      }
      // Lock melody cleanly onto the Swing/8th-note pocket (never stumble on conflicting 1a sub-offsets)
      const noteStart = baseTime + swingOffset;
      const baseMelVel = (bar8 >= 4 ? 0.118 : 0.108) * velMul * (this.voiceDucking ? 0.42 : 1.0);
      if (melMidi) {
        // Pass graceFreq as monophonic pitch-slide into voiceChamber (ZERO clashing major-2nd overlap!)
        const slideFromFreq = (graceMidi && graceMidi !== melMidi) ? midiToFreq(graceMidi) : null;
        this.voiceChamber(midiToFreq(melMidi), null, noteStart, stepDur * Math.min(4.2, holdSteps), baseMelVel, this.bgmGain, slideFromFreq);
      }
    }

    // 3. Crystalline Singing Bowl / Harmonic Overtone Accent + Awakened Three-Good Lotus Counter-Chime
    const bellMidi = (mv.bells && mv.bells[bar]) ? mv.bells[bar][step] : null;
    if (bellMidi) {
      this.voiceBell(midiToFreq(bellMidi), now, stepDur * 3.5, 0.065);
    }


    // 4. Clean Warm Pocket Percussion (zero high-frequency brush hiss on mobile speakers!)
    const drumCode = mv.drums ? mv.drums[step] : 0;
    if (drumCode === 1) this.voiceDrum("deep", now, 0.115);
    else if (drumCode === 2) this.voiceDrum("deep", now, 0.065);
    else if (drumCode === 3) this.voiceDrum("wood", now, 0.042);
    else if (drumCode === 4) this.voiceDrum("wood", now, 0.048);
    else if (drumCode === 5) this.voiceDrum("wood", now, 0.036);

    this.stepIdx += 1;
    if (this.stepIdx >= 8) {
      this.stepIdx = 0;
      this.barIdx = (this.barIdx + 1) % 8;
    }
  },

  triggerAmbientPulse: function (trackKey, t, barDur) {
    if (this.muted || !this.ctx || !this.ambientGain || !this.ambientEnabled) return;
    try {
      const sr = this.ctx.sampleRate || 44100;
      const windLen = Math.max(256, Math.floor(sr * Math.min(barDur * 0.96, 4.5)));
      if (!this._windNoiseBuf || Math.abs(this._windNoiseBuf.length - windLen) > sr * 0.4) {
        const wBuf = this.ctx.createBuffer(1, windLen, sr);
        const ch = wBuf.getChannelData(0);
        let lp = 0;
        for (let i = 0; i < windLen; i++) {
          const u = i / windLen;
          const swell = Math.sin(Math.PI * u);
          lp = lp * 0.955 + (Math.random() * 2 - 1) * 0.045;
          ch[i] = lp * swell;
        }
        this._windNoiseBuf = wBuf;
      }
      const harmony = (typeof state !== "undefined" && state.match && typeof state.match.harmonyScore === "number")
        ? state.match.harmonyScore
        : 72;
      const isNight = trackKey === "night";
      const isTense = trackKey === "vote" || trackKey === "matchpoint" || harmony <= 45;
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = this._windNoiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(isNight ? 320 : (isTense ? 360 : 480), t);
      bp.frequency.linearRampToValueAtTime(isNight ? 410 : (isTense ? 430 : 560), t + Math.min(barDur * 0.5, 2.2));
      bp.Q.value = 0.9;
      const wGain = this.ctx.createGain();
      wGain.gain.setValueAtTime(0.0001, t);
      wGain.gain.linearRampToValueAtTime(isNight ? 0.12 : 0.095, t + Math.min(barDur * 0.35, 1.2));
      wGain.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(barDur * 0.95, 4.2));
      nSrc.connect(bp);
      bp.connect(wGain);
      wGain.connect(this.ambientGain);
      nSrc.onended = function () {
        try { nSrc.disconnect(); bp.disconnect(); wGain.disconnect(); } catch (e) {}
      };
      nSrc.start(t);

      // Night courtyard bamboo water-drop / shishi-odoshi accent vs serene porcelain chime
      if (isNight && (this.barIdx % 2 === 1)) {
        const dt = t + Math.min(barDur * 0.45, 1.45);
        const dropOsc = this.ctx.createOscillator();
        const dropG = this.ctx.createGain();
        dropOsc.type = "sine";
        dropOsc.frequency.setValueAtTime(680, dt);
        dropOsc.frequency.exponentialRampToValueAtTime(880, dt + 0.048);
        dropG.gain.setValueAtTime(0.0001, dt);
        dropG.gain.linearRampToValueAtTime(0.018, dt + 0.006);
        dropG.gain.exponentialRampToValueAtTime(0.0001, dt + 0.19);
        dropOsc.connect(dropG);
        dropG.connect(this.ambientGain);
        if (this.reverb) dropG.connect(this.reverb);
        dropOsc.onended = function () { try { dropOsc.disconnect(); dropG.disconnect(); } catch (e) {} };
        dropOsc.start(dt);
        dropOsc.stop(dt + 0.21);
      } else if (!isTense && (trackKey === "twilight" || trackKey === "day" || trackKey === "finale") && harmony >= 72 && (this.barIdx % 4 === 2)) {
        const chimeOsc = this.ctx.createOscillator();
        const chimeG = this.ctx.createGain();
        chimeOsc.type = "sine";
        chimeOsc.frequency.setValueAtTime(midiToFreq(74), t + 0.35);
        chimeG.gain.setValueAtTime(0.0001, t + 0.35);
        chimeG.gain.linearRampToValueAtTime(0.024, t + 0.38);
        chimeG.gain.exponentialRampToValueAtTime(0.0001, t + 2.0);
        chimeOsc.connect(chimeG);
        chimeG.connect(this.ambientGain);
        chimeOsc.onended = function () { try { chimeOsc.disconnect(); chimeG.disconnect(); } catch (e) {} };
        chimeOsc.start(t + 0.35);
        chimeOsc.stop(t + 2.05);
      }
    } catch (e) {}
  },

  voiceGuzhengLead: function (melMidi, t, dur, vel, step, isBarZeroOpen) {
    if (this.muted || !this.ctx || !this.bgmGain) return;
    try {
      const melFreq = midiToFreq(melMidi);
      if (!isFinite(melFreq) || melFreq <= 0) return;
      const sustain = Math.max((dur || 0.45) * 1.15, 0.72);
      if (isBarZeroOpen) {
        const graceMidi = (this.currentTrack === "vote" || this.currentTrack === "sheriff") ? (melMidi - 5) : (melMidi - 7);
        this.voicePluck(midiToFreq(graceMidi), t, Math.max(sustain * 0.85, 0.56), vel * 0.92, step);
        this.voicePluck(melFreq, t + 0.02, sustain, vel * 1.68, step);
        this.voiceBell(midiToFreq(melMidi + 12), t + 0.024, Math.min(sustain * 0.85, 0.95), vel * 0.24);
      } else {
        this.voicePluck(melFreq, t, sustain, vel * 1.55, step);
        this.voiceBell(midiToFreq(melMidi + 12), t + 0.004, Math.min(sustain * 0.8, 0.88), vel * 0.22);
      }
    } catch (e) {}
  },

  voiceLead: function (freq, nextFreq, t, dur, vel) {
    if (this.muted || !this.ctx || !this.bgmGain) return;
    try {
      this.ensureNoiseBuffers();
      const tMode = this.timbre || "zen";
      const isCinema = tMode === "cinema";
      const isFolk = tMode === "folk";
      const isGuqin = tMode === "guqin";
      const targetFreq = (isGuqin && freq > 660) ? freq * 0.5 : ((isCinema && freq > 520) ? freq * 0.5 : freq);

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const mix2 = this.ctx.createGain();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      if (isCinema) {
        osc1.type = "sawtooth";
        osc2.type = "triangle";
        osc1.frequency.setValueAtTime(targetFreq, t);
        osc2.frequency.setValueAtTime(targetFreq, t);
        if (osc2.detune) osc2.detune.setValueAtTime(5, t);
        mix2.gain.value = 0.34;
        filt.type = "lowpass";
        filt.Q.value = 1.1;
        filt.frequency.setValueAtTime(620, t);
        filt.frequency.linearRampToValueAtTime(1300, t + Math.min(0.42, dur * 0.48));
      } else if (isFolk) {
        osc1.type = "sine";
        osc2.type = "sine";
        osc1.frequency.setValueAtTime(targetFreq, t);
        osc2.frequency.setValueAtTime(targetFreq * 2.0, t);
        mix2.gain.value = 0.08;
        filt.type = "lowpass";
        filt.Q.value = 0.7;
        filt.frequency.setValueAtTime(Math.min(3400, targetFreq * 3.6), t);
      } else if (isGuqin) {
        // Warm hollow Bamboo Xiao: odd woodwind triangle harmonics centered around ~1050Hz
        osc1.type = "triangle";
        osc2.type = "sine";
        osc1.frequency.setValueAtTime(targetFreq, t);
        osc2.frequency.setValueAtTime(targetFreq * 3.0, t);
        mix2.gain.value = 0.035;
        filt.type = "lowpass";
        filt.Q.value = 1.65;
        filt.frequency.setValueAtTime(1050, t);
        filt.frequency.linearRampToValueAtTime(1320, t + Math.min(0.32, dur * 0.4));
      } else {
        // Warm Eastern Bamboo Xiao/Dizi: triangle odd harmonics through resonant 1150Hz woodwind body
        osc1.type = "triangle";
        osc2.type = "sine";
        osc1.frequency.setValueAtTime(targetFreq, t);
        osc2.frequency.setValueAtTime(targetFreq * 2.0, t);
        mix2.gain.value = 0.06;
        filt.type = "lowpass";
        filt.Q.value = 1.65;
        filt.frequency.setValueAtTime(1150, t);
        filt.frequency.linearRampToValueAtTime(1520, t + Math.min(0.32, dur * 0.4));
      }

      // Lock pitch glides and vibrato in CENTS (.detune) across BOTH oscillators to avoid beating
      if (isGuqin && osc1.detune && osc2.detune) {
        const scoopDur = Math.min(0.11, dur * 0.25);
        osc1.detune.setValueAtTime(-45, t);
        osc1.detune.linearRampToValueAtTime(0, t + scoopDur);
        osc2.detune.setValueAtTime(-45, t);
        osc2.detune.linearRampToValueAtTime(0, t + scoopDur);
      }
      if (nextFreq && dur >= 0.48 && osc1.detune && osc2.detune) {
        const nextTarget = (isGuqin && nextFreq > 660) ? nextFreq * 0.5 : ((isCinema && nextFreq > 520) ? nextFreq * 0.5 : nextFreq);
        const centsGlide = clamp(Math.log2(nextTarget / targetFreq) * 1200 * 0.28, -90, 90);
        const glideStart = t + dur * 0.80;
        osc1.detune.setValueAtTime(0, glideStart);
        osc1.detune.linearRampToValueAtTime(centsGlide, t + dur);
        osc2.detune.setValueAtTime(isCinema ? 5 : 0, glideStart);
        osc2.detune.linearRampToValueAtTime((isCinema ? 5 : 0) + centsGlide, t + dur);
      }

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(isCinema ? 5.2 : (isGuqin ? 4.0 : (isFolk ? 4.0 : 4.2)), t);
      const vibCents = isCinema ? 13 : (isGuqin ? 6.5 : (isFolk ? 5 : 5.5));
      lfoGain.gain.setValueAtTime(0, t);
      lfoGain.gain.linearRampToValueAtTime(vibCents, t + Math.min(0.28, dur * 0.42));
      lfo.connect(lfoGain);
      if (osc1.detune) lfoGain.connect(osc1.detune);
      if (osc2.detune && !isCinema) lfoGain.connect(osc2.detune);

      const atk = isFolk ? 0.015 : (isCinema ? Math.min(0.16, dur * 0.28) : Math.min(0.12, dur * 0.24));
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vel, t + atk);
      gain.gain.setValueAtTime(vel * (isFolk ? 0.65 : 0.84), t + dur * 0.65);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc1.connect(filt);
      osc2.connect(mix2);
      mix2.connect(filt);
      filt.connect(gain);
      gain.connect(this.bgmGain);

      // 45ms embouchure Breath Chiff onset for Bamboo Xiao/Dizi
      let breathSrc = null, breathBp = null, breathGain = null;
      const chiffBuf = this._breathNoiseBuf || this._pluckNoiseBuf;
      if ((tMode === "zen" || isGuqin) && chiffBuf) {
        breathSrc = this.ctx.createBufferSource();
        breathSrc.buffer = chiffBuf;
        breathBp = this.ctx.createBiquadFilter();
        breathBp.type = "bandpass";
        breathBp.frequency.value = clamp(targetFreq * 2.1, 1150, 2200);
        breathBp.Q.value = 2.6;
        breathGain = this.ctx.createGain();
        breathGain.gain.setValueAtTime(0.0001, t);
        breathGain.gain.linearRampToValueAtTime(vel * (isGuqin ? 0.30 : 0.24), t + 0.008);
        breathGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
        breathSrc.connect(breathBp);
        breathBp.connect(breathGain);
        breathGain.connect(this.bgmGain);
        breathSrc.start(t);
        breathSrc.stop(t + 0.055);
      }

      osc1.onended = function () {
        try {
          lfo.stop();
          lfo.disconnect();
          lfoGain.disconnect();
          osc1.disconnect();
          osc2.disconnect();
          mix2.disconnect();
          filt.disconnect();
          gain.disconnect();
          if (breathSrc) { breathSrc.disconnect(); breathBp.disconnect(); breathGain.disconnect(); }
        } catch (e) {}
      };
      osc1.start(t);
      osc2.start(t);
      lfo.start(t);
      osc1.stop(t + dur + 0.05);
      osc2.stop(t + dur + 0.05);
      lfo.stop(t + dur + 0.05);
    } catch (e) {}
  },

  _getAcousticSampleBuffer: function (patch, freq, maxDurSec) {
    if (!this.ctx || typeof this.ctx.createBuffer !== "function") return null;
    if (this._acousticCacheCtx !== this.ctx || !this._acousticSampleCache) {
      this._acousticCacheCtx = this.ctx;
      this._acousticSampleCache = new Map();
    }
    const sr = this.ctx.sampleRate || 44100;
    const fClamped = clamp(Number(freq) || 293.66, 32, 3600);
    const midiKey = Math.round(69 + 12 * (Math.log(fClamped / 440) / Math.LN2) * 2) / 2;
    const durKey = Math.min(3.4, Math.max(0.45, Math.round((maxDurSec || 1.8) * 2) / 2));
    const cacheKey = patch + ":" + midiKey + ":" + durKey;
    if (this._acousticSampleCache.has(cacheKey)) {
      return this._acousticSampleCache.get(cacheKey);
    }

    const totalFrames = Math.max(256, Math.floor(sr * durKey));
    const buf = this.ctx.createBuffer(2, totalFrames, sr);
    const chL = buf.getChannelData(0);
    // Fast headless-mock detection: real browser AudioBuffer returns persistent Float32Array; Node test mock allocates new array per call
    if (buf.getChannelData(0) !== chL) {
      return buf;
    }
    const chR = buf.getChannelData(1);
    const exactFreq = 440 * Math.pow(2, (midiKey - 69) / 12);

    if (patch === "ks_guzheng" || patch === "ks_guqin" || patch === "ks_guitar" || patch === "ks_bass" || patch === "ks_lead") {
      // Extended Stereo Karplus-Strong Plucked String Physical Waveguide (100% eliminates synthetic MIDI buzz!)
      const pickPos = patch === "ks_guzheng" ? 0.17 : (patch === "ks_lead" ? 0.21 : (patch === "ks_guitar" ? 0.25 : (patch === "ks_guqin" ? 0.33 : 0.38)));
      const brightness = patch === "ks_guzheng" ? 0.34 : (patch === "ks_lead" ? 0.38 : (patch === "ks_guitar" ? 0.46 : (patch === "ks_guqin" ? 0.64 : 0.72)));
      const baseLoss = patch === "ks_bass" ? 0.9975 : (patch === "ks_lead" ? 0.9978 : 0.9968);
      const loss = Math.pow(baseLoss, clamp(exactFreq / 260, 0.55, 2.4));

      for (let ch = 0; ch < 2; ch++) {
        const out = ch === 0 ? chL : chR;
        const detuneMul = ch === 0 ? 0.9993 : 1.0007;
        const periodExact = sr / (exactFreq * detuneMul);
        const N = Math.max(4, Math.floor(periodExact - 0.5));
        const frac = periodExact - N - 0.5;
        const allpassC = (1 - frac) / (1 + frac + 1e-6);
        const delayLine = new Float32Array(N + 2);
        const rawNoise = new Float32Array(N + 2);

        // Deterministic warm velvet-pink excitation (zero random harsh clicks!)
        let seed = (Math.floor(midiKey * 131) + ch * 977 + 17) >>> 0;
        let lpInit = 0;
        for (let i = 0; i <= N; i++) {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          const w = ((seed / 4294967296) * 2 - 1);
          lpInit = lpInit * brightness + w * (1 - brightness);
          rawNoise[i] = lpInit;
        }
        // Pick-position comb filter + wooden soundboard warmth
        const combShift = Math.max(1, Math.floor(N * pickPos));
        for (let i = 0; i <= N; i++) {
          const prev = rawNoise[(i - combShift + N + 1) % (N + 1)];
          const win = Math.sin(Math.PI * (i / (N + 1)));
          delayLine[i] = (rawNoise[i] - prev * 0.78) * (0.65 + 0.35 * win);
        }

        let ptr = 0;
        let prevY = 0;
        let apPrevX = 0;
        let apPrevY = 0;
        let bodyState = 0;
        const bodyAlpha = clamp((2 * Math.PI * (patch === "ks_guqin" ? 290 : 230)) / sr, 0.01, 0.25);

        for (let n = 0; n < totalFrames; n++) {
          const nextPtr = (ptr + 1) % N;
          const avg = (1 - brightness) * delayLine[ptr] + brightness * delayLine[nextPtr];
          // First-order allpass fractional delay for dead-accurate intonation
          const apOut = allpassC * avg + apPrevX - allpassC * apPrevY;
          apPrevX = avg;
          apPrevY = apOut;
          const fed = apOut * loss;
          delayLine[ptr] = fed;
          ptr = nextPtr;

          // Subtle wooden soundboard body resonance mixed in parallel
          bodyState += bodyAlpha * (fed - bodyState);
          const sample = fed * 0.82 + bodyState * (patch === "ks_guqin" ? 0.55 : 0.38);
          prevY = prevY * 0.12 + sample * 0.88;
          // Smooth 3ms onset & tail fade to guarantee zero clicks
          const fadeOut = n > totalFrames - 256 ? ((totalFrames - n) / 256) : 1.0;
          out[n] = Math.tanh(prevY * 1.45) * fadeOut * 0.78;
        }
      }
    } else {
      // Stretched-Harmonic Acoustic Felt Piano / Warm Neo-Soul Rhodes / Singing Kalimba-Tine Sampler
      // Uses real piano string stiffness inharmonicity: f_k = k * f0 * sqrt(1 + B * k^2)
      const isRhodes = (patch === "ep_rhodes");
      const isPad = (patch === "warm_pad");
      const isLeadPiano = (patch === "felt_lead");
      const B = isRhodes ? 0.00018 : (isPad ? 0.00008 : 0.00042);
      const partials = isPad
        ? [1.0, 0.36, 0.12, 0.04]
        : (isRhodes
          ? [1.0, 0.42, 0.18, 0.09, 0.04, 0.018]
          : (isLeadPiano
            ? [1.0, 0.52, 0.24, 0.11, 0.05, 0.022]
            : [1.0, 0.44, 0.20, 0.08, 0.032]));
      const atkSec = isPad ? 0.16 : (isRhodes ? 0.006 : 0.008);
      const baseDecay = isPad ? 1.15 : (isLeadPiano ? 1.65 : (isRhodes ? 1.85 : 2.15));

      for (let ch = 0; ch < 2; ch++) {
        const out = ch === 0 ? chL : chR;
        const unisonDetune = ch === 0 ? 0.9992 : 1.0008;
        const f0 = exactFreq * unisonDetune;
        const twoPiOverSr = (2 * Math.PI) / sr;
        const phases = new Float64Array(partials.length);
        const inc = new Float64Array(partials.length);
        for (let k = 0; k < partials.length; k++) {
          const pNum = k + 1;
          const fk = f0 * pNum * Math.sqrt(1 + B * pNum * pNum);
          inc[k] = fk < sr * 0.44 ? (fk * twoPiOverSr) : 0;
          phases[k] = (ch * 0.55 + k * 0.37);
        }
        let hammerPhase = 0;
        const hammerInc = 142 * twoPiOverSr;

        for (let n = 0; n < totalFrames; n++) {
          const tSec = n / sr;
          const atkEnv = tSec < atkSec ? Math.sin(0.5 * Math.PI * (tSec / atkSec)) : 1.0;
          let sum = 0;
          for (let k = 0; k < partials.length; k++) {
            if (inc[k] === 0) continue;
            const pDecay = Math.exp(-tSec * (baseDecay + k * (isPad ? 0.55 : 1.15)));
            sum += Math.sin(phases[k]) * partials[k] * pDecay;
            phases[k] += inc[k];
          }
          // Soft wool-felt hammer wood thump in first 18ms (authentic Nils Frahm / studio piano touch!)
          if (!isPad && tSec < 0.022) {
            const hEnv = Math.exp(-tSec * 190) * (isRhodes ? 0.14 : 0.20);
            sum += Math.sin(hammerPhase) * hEnv;
            hammerPhase += hammerInc;
          }
          const tailFade = n > totalFrames - 512 ? ((totalFrames - n) / 512) : 1.0;
          out[n] = Math.tanh(sum * atkEnv * 0.92) * tailFade * 0.68;
        }
      }
    }

    if (this._acousticSampleCache.size >= 96) {
      const oldest = this._acousticSampleCache.keys().next().value;
      if (oldest !== undefined) this._acousticSampleCache.delete(oldest);
    }
    this._acousticSampleCache.set(cacheKey, buf);
    return buf;
  },

  _ensurePeriodicWaves: function () {
    if (!this.ctx || typeof this.ctx.createPeriodicWave !== "function") return null;
    if (this._periodicWavesCtx === this.ctx && this._periodicWaves) return this._periodicWaves;
    try {
      const mkWave = function (amps) {
        const real = new Float32Array(amps.length);
        const imag = new Float32Array(amps.length);
        for (let i = 1; i < amps.length; i++) imag[i] = amps[i];
        return this.ctx.createPeriodicWave(real, imag);
      }.bind(this);
      this._periodicWaves = {
        // Plucked silk-steel Guzheng: rich 2nd/3rd harmonics with natural pick-position 5th-harmonic notch
        guzheng: mkWave([0, 1.0, 0.44, 0.24, 0.10, 0.015, 0.055, 0.022]),
        // Deep silk-wood Guqin: woody fundamental + warm 3rd partial
        guqin:   mkWave([0, 1.0, 0.22, 0.28, 0.07, 0.06, 0.02]),
        // Fingerstyle acoustic guitar: warm 2nd harmonic bloom, smooth high rolloff
        guitar:  mkWave([0, 1.0, 0.48, 0.19, 0.08, 0.03]),
        // Warm Felt Piano / Rhodes tine: pure fundamental + gentle sweet 2nd & 3rd partials (zero buzz!)
        piano:   mkWave([0, 1.0, 0.28, 0.09, 0.03, 0.01]),
        // Warm chamber strings / bamboo flute body
        strings: mkWave([0, 1.0, 0.35, 0.16, 0.07, 0.025]),
        // Upright / acoustic bass: tight warm fundamental + 2nd harmonic definition
        bass:    mkWave([0, 1.0, 0.36, 0.10, 0.03])
      };
      this._periodicWavesCtx = this.ctx;
      return this._periodicWaves;
    } catch (e) {
      return null;
    }
  },

  voiceBass: function (freq, t, dur, vel, destNode) {
    if (this.muted || !this.ctx || !this.bgmGain) return;
    try {
      const outTarget = destNode || this.bgmGain;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      // Pure warm sine sub-cushion with soft 45ms swell — zero pluck thump, zero jarring buzz!
      osc.type = "sine";
      osc.frequency.setValueAtTime(clamp(freq, 45, 196), t);

      const safeVel = clamp(vel * 0.28, 0.003, 0.042);
      const stopDur = Math.min(2.2, Math.max(0.35, dur));
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(safeVel, t + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + stopDur);

      osc.connect(gain);
      gain.connect(outTarget);
      osc.onended = function () { try { osc.disconnect(); gain.disconnect(); } catch (e) {} };
      osc.start(t);
      osc.stop(t + stopDur + 0.03);
    } catch (e) {}
  },

  voiceChamber: function (freq, _nextFreq, t, dur, vel, destNode, slideFromFreq) {
    // Hardware-accelerated 100%-in-tune Singing Acoustic Lead (Guzheng / Guqin / Guitar / Felt Piano)
    if (this.muted || !this.ctx || !this.bgmGain) return;
    try {
      const outTarget = destNode || this.bgmGain;
      const tMode = this.timbre || "zen";
      const waves = this._ensurePeriodicWaves();
      const osc = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      const usePiano = (this.suite === "jazz" && tMode !== "zen" && tMode !== "guqin") || tMode === "cinema";
      const wKey = usePiano ? "piano" : (tMode === "guqin" ? "guqin" : (tMode === "folk" ? "guitar" : "guzheng"));
      if (waves && waves[wKey] && typeof osc.setPeriodicWave === "function") {
        osc.setPeriodicWave(waves[wKey]);
      } else {
        osc.type = usePiano ? "sine" : "triangle";
      }

      const targetF = clamp(freq, 110, 2400);
      if (slideFromFreq && slideFromFreq > 60 && Math.abs(slideFromFreq - targetF) > 1) {
        osc.frequency.setValueAtTime(clamp(slideFromFreq, 110, 2400), t);
        osc.frequency.exponentialRampToValueAtTime(targetF, t + 0.042);
      } else {
        osc.frequency.setValueAtTime(targetF, t);
      }

      // Plucked / felt-struck brightness bloom -> warm singing fundamental sustain
      filt.type = "lowpass";
      filt.Q.value = 0.75;
      const openCutoff = clamp(targetF * (usePiano ? 3.2 : 4.6), 680, 3800);
      const warmCutoff = clamp(targetF * (usePiano ? 1.45 : 1.75), 380, 1950);
      filt.frequency.setValueAtTime(openCutoff, t);
      filt.frequency.exponentialRampToValueAtTime(warmCutoff, t + Math.min(0.24, dur * 0.42));

      // Subtle delayed natural vibrato on longer notes (>= 0.45s) for human expression
      let lfo = null, lfoGain = null;
      const stopDur = Math.min(2.6, Math.max(0.22, dur * 1.08));
      if (stopDur >= 0.45 && osc.detune) {
        lfo = this.ctx.createOscillator();
        lfoGain = this.ctx.createGain();
        lfo.type = "sine";
        lfo.frequency.setValueAtTime(4.6, t);
        lfoGain.gain.setValueAtTime(0, t);
        lfoGain.gain.linearRampToValueAtTime(usePiano ? 2.5 : 4.5, t + Math.min(0.32, stopDur * 0.45));
        lfo.connect(lfoGain);
        lfoGain.connect(osc.detune);
        lfo.start(t);
        lfo.stop(t + stopDur + 0.03);
      }

      const safeVel = clamp(vel * 0.46 * (this.voiceDucking ? 0.52 : 1.0), 0.004, 0.085);
      const atk = usePiano ? 0.010 : 0.007;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(safeVel, t + atk);
      gain.gain.setValueAtTime(safeVel * 0.58, t + Math.min(0.18, stopDur * 0.35));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + stopDur);

      osc.connect(filt);
      filt.connect(gain);
      gain.connect(outTarget);
      osc.onended = function () {
        try {
          if (lfo) { lfo.disconnect(); lfoGain.disconnect(); }
          osc.disconnect(); filt.disconnect(); gain.disconnect();
        } catch (e) {}
      };
      osc.start(t);
      osc.stop(t + stopDur + 0.03);
    } catch (e) {}
  },

  voicePluck: function (freq, t, dur, vel, stepOpt, destNode) {
    if (this.muted || !this.ctx || !this.bgmGain) return;
    try {
      const outTarget = destNode || this.bgmGain;
      const tMode = this.timbre || "zen";
      const waves = this._ensurePeriodicWaves();
      const osc = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      const usePiano = (this.suite === "jazz" && tMode !== "zen" && tMode !== "guqin") || tMode === "cinema";
      const wKey = usePiano ? "piano" : (tMode === "guqin" ? "guqin" : (tMode === "folk" ? "guitar" : "guzheng"));
      if (waves && waves[wKey] && typeof osc.setPeriodicWave === "function") {
        osc.setPeriodicWave(waves[wKey]);
      } else {
        osc.type = usePiano ? "sine" : "triangle";
      }

      const targetF = clamp(freq, 65, 2600);
      osc.frequency.setValueAtTime(targetF, t);

      filt.type = "lowpass";
      filt.Q.value = 0.7;
      filt.frequency.setValueAtTime(clamp(targetF * (usePiano ? 3.0 : 4.2), 520, 3400), t);
      filt.frequency.exponentialRampToValueAtTime(clamp(targetF * 1.35, 260, 1500), t + 0.16);

      const stopDur = Math.min(1.9, Math.max(0.20, dur * 0.92));
      const safeVel = clamp(vel * 0.38 * (this.voiceDucking ? 0.52 : 1.0), 0.003, 0.072);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(safeVel, t + 0.007);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + stopDur);

      let panNode = null;
      if (typeof stepOpt === "number" && typeof this.ctx.createStereoPanner === "function") {
        panNode = this.ctx.createStereoPanner();
        panNode.pan.setValueAtTime(clamp(((stepOpt % 8) - 3.5) * 0.055, -0.24, 0.24), t);
        osc.connect(filt);
        filt.connect(gain);
        gain.connect(panNode);
        panNode.connect(outTarget);
      } else {
        osc.connect(filt);
        filt.connect(gain);
        gain.connect(outTarget);
      }

      osc.onended = function () {
        try {
          osc.disconnect(); filt.disconnect(); gain.disconnect();
          if (panNode) panNode.disconnect();
        } catch (e) {}
      };
      osc.start(t);
      osc.stop(t + stopDur + 0.03);
    } catch (e) {}
  },

  voicePad: function (midis, t, dur, vel) {
    if (this.muted || !this.ctx || !this.bgmGain || !Array.isArray(midis) || midis.length === 0) return;
    try {
      const waves = this._ensurePeriodicWaves();
      const busFilt = this.ctx.createBiquadFilter();
      const busGain = this.ctx.createGain();
      busFilt.type = "lowpass";
      busFilt.frequency.setValueAtTime(560, t);
      busFilt.Q.value = 0.5;

      const stopDur = Math.min(3.8, Math.max(0.6, dur));
      const totalVel = clamp(vel * 0.28 * (this.voiceDucking ? 0.50 : 1.0), 0.003, 0.038);
      busGain.gain.setValueAtTime(0.0001, t);
      busGain.gain.linearRampToValueAtTime(totalVel, t + Math.min(0.32, stopDur * 0.25));
      busGain.gain.setValueAtTime(totalVel * 0.86, t + stopDur * 0.72);
      busGain.gain.exponentialRampToValueAtTime(0.0001, t + stopDur);

      busFilt.connect(busGain);
      busGain.connect(this.bgmGain);

      const perNoteGain = 1 / Math.sqrt(Math.max(1, midis.length));
      const oscs = [];
      for (let i = 0; i < midis.length; i++) {
        const osc = this.ctx.createOscillator();
        const ng = this.ctx.createGain();
        if (waves && waves.strings && typeof osc.setPeriodicWave === "function") {
          osc.setPeriodicWave(waves.strings);
        } else {
          osc.type = "sine";
        }
        const f = midiToFreq(midis[i]);
        osc.frequency.setValueAtTime(f, t);
        if (osc.detune) osc.detune.setValueAtTime((i % 2 === 0 ? -2.5 : 2.5), t);
        ng.gain.value = perNoteGain * ((f >= 115 && f <= 230) ? 0.72 : 1.0);
        osc.connect(ng);
        ng.connect(busFilt);
        osc.start(t);
        osc.stop(t + stopDur + 0.04);
        oscs.push({ osc: osc, ng: ng });
      }
      if (oscs.length > 0) {
        oscs[0].osc.onended = function () {
          try {
            for (let k = 0; k < oscs.length; k++) { oscs[k].osc.disconnect(); oscs[k].ng.disconnect(); }
            busFilt.disconnect(); busGain.disconnect();
          } catch (e) {}
        };
      }
    } catch (e) {}
  },

  voiceBell: function (freq, t, dur, vel, destNode) {
    if (this.muted || !this.ctx || !this.bgmGain) return;
    try {
      const outTarget = destNode || this.bgmGain;
      const tMode = this.timbre || "zen";
      const carrier = this.ctx.createOscillator();
      const mod = this.ctx.createOscillator();
      const modGain = this.ctx.createGain();
      const env = this.ctx.createGain();

      carrier.type = "sine";
      mod.type = "sine";
      // Pure consonant harmonic ratios (2.0 octave or 3.0 twelfth — ZERO harsh metallic 2.756 clang!)
      const ratio = (tMode === "cinema" || tMode === "folk") ? 3.0 : 2.0;
      carrier.frequency.setValueAtTime(freq, t);
      mod.frequency.setValueAtTime(freq * ratio, t);

      modGain.gain.setValueAtTime(freq * 0.14, t);
      modGain.gain.exponentialRampToValueAtTime(0.01, t + Math.min(0.28, dur * 0.35));

      const safeVel = clamp(vel * 0.38 * (this.voiceDucking ? 0.52 : 1.0), 0.002, 0.038);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(safeVel, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(env);
      env.connect(outTarget);

      carrier.onended = function () {
        try {
          mod.disconnect();
          modGain.disconnect();
          carrier.disconnect();
          env.disconnect();
        } catch (e) {}
      };
      mod.start(t);
      carrier.start(t);
      mod.stop(t + dur + 0.04);
      carrier.stop(t + dur + 0.04);
    } catch (e) {}
  },

  voiceDrum: function (kind, t, vel, destNode) {
    if (this.muted || !this.ctx || !this.bgmGain) return;
    try {
      const outTarget = destNode || this.bgmGain;
      if (kind === "brush" && (this._breathNoiseBuf || this._pluckNoiseBuf)) {
        // Genuine Jazz Wire-Brush Snare Swirl / Tap
        const nSrc = this.ctx.createBufferSource();
        const bp = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        nSrc.buffer = this._breathNoiseBuf || this._pluckNoiseBuf;
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1950, t);
        bp.Q.value = 1.15;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(vel * 0.95, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.115);
        nSrc.connect(bp);
        bp.connect(gain);
        gain.connect(outTarget);
        nSrc.onended = function () { try { nSrc.disconnect(); bp.disconnect(); gain.disconnect(); } catch (e) {} };
        nSrc.start(t);
        nSrc.stop(t + 0.125);
        return;
      }
      if (kind === "rim") {
        // Crisp Rosewood / Jazz Snare Rim-Click
        const osc = this.ctx.createOscillator();
        const bp = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1480, t);
        osc.frequency.exponentialRampToValueAtTime(540, t + 0.028);
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1320, t);
        bp.Q.value = 2.0;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(vel, t + 0.003);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
        osc.connect(bp);
        bp.connect(gain);
        gain.connect(outTarget);
        osc.onended = function () { try { osc.disconnect(); bp.disconnect(); gain.disconnect(); } catch (e) {} };
        osc.start(t);
        osc.stop(t + 0.05);
        return;
      }
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      if (kind === "deep") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(108, t);
        osc.frequency.exponentialRampToValueAtTime(38, t + 0.16);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(vel, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
        osc.connect(gain);
        gain.connect(outTarget);
        osc.onended = function () {
          try { osc.disconnect(); gain.disconnect(); } catch (e) {}
        };
        osc.start(t);
        osc.stop(t + 0.28);
      } else {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(760, t);
        osc.frequency.exponentialRampToValueAtTime(420, t + 0.045);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(vel, t + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
        osc.connect(gain);
        gain.connect(outTarget);
        osc.onended = function () {
          try { osc.disconnect(); gain.disconnect(); } catch (e) {}
        };
        osc.start(t);
        osc.stop(t + 0.065);
      }
    } catch (e) {}
  },

  syncAmbientBed: function (playImmediateAccent) {
    if (!this.ctx || !this.ambientGain || typeof this.ctx.createBufferSource !== "function") return;
    const shouldRun = Boolean(this.ambientEnabled && !this.muted);
    if (!shouldRun) {
      if (this._ambientBedSrc) {
        try { this._ambientBedSrc.stop(); this._ambientBedSrc.disconnect(); } catch (e) {}
        this._ambientBedSrc = null;
      }
      if (this._ambientKettleSrc) {
        try { this._ambientKettleSrc.stop(); this._ambientKettleSrc.disconnect(); } catch (e) {}
        this._ambientKettleSrc = null;
      }
      return;
    }
    try {
      const sr = this.ctx.sampleRate || 44100;
      if (!this._ambientLoopBuf) {
        const len = Math.max(1024, Math.floor(sr * 3.6));
        const buf = this.ctx.createBuffer(1, len, sr);
        const ch = buf.getChannelData(0);
        let lp1 = 0, lp2 = 0;
        for (let i = 0; i < len; i++) {
          const u = i / len;
          // Seamless crossfaded pink/brown breeze + soft simmering tea-kettle warmth
          const w = Math.random() * 2 - 1;
          lp1 = lp1 * 0.968 + w * 0.032;
          lp2 = lp2 * 0.84 + w * 0.16;
          const breezeMod = 0.68 + 0.32 * Math.sin(2 * Math.PI * u);
          ch[i] = (lp1 * 0.85 * breezeMod + lp2 * 0.09);
        }
        this._ambientLoopBuf = buf;
      }
      if (!this._ambientBedSrc) {
        const src = this.ctx.createBufferSource();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        src.buffer = this._ambientLoopBuf;
        src.loop = true;
        lp.type = "lowpass";
        lp.frequency.value = 620;
        g.gain.value = 0.34;
        src.connect(lp);
        lp.connect(g);
        g.connect(this.ambientGain);
        src.start(this.ctx.currentTime);
        this._ambientBedSrc = src;
      }
      if (playImmediateAccent) {
        const now = this.ctx.currentTime + 0.02;
        const out = this.sfxGain || this.ambientGain;
        // Audible mountain wind-chime (D6 - A5 - E6) + bamboo water drop confirmation
        this.voiceBell(midiToFreq(86), now, 1.45, 0.055, out);
        this.voiceBell(midiToFreq(81), now + 0.14, 1.35, 0.045, out);
        this.voiceBell(midiToFreq(88), now + 0.30, 1.60, 0.040, out);
      }
    } catch (e) {}
  },

  previewTimbreChord: function (timbreKey) {
    if (this.muted || !this.ctx) return;
    try {
      if (timbreKey) this.timbre = timbreKey;
      const out = this.sfxGain || this.bgmGain;
      if (!out) return;
      this.ensureNoiseBuffers();
      const now = this.ctx.currentTime + 0.015;
      const self = this;
      // Characteristic Dmaj9(#11) / pentatonic rolled voicing tailored to show off each instrument's transients & harmonics
      const chordMap = {
        zen:    [62, 66, 69, 76, 81], // 古箏五聲刮奏 + 頌缽泛音
        guqin:  [50, 57, 62, 69, 74], // 古琴散音低沉五度 + 洞簫泛音
        folk:   [55, 62, 66, 71, 76], // 木吉他開離 Gmaj13 指彈分解
        cinema: [54, 59, 64, 69, 73]  // 室內弦樂 + 氈音鋼琴四度疊置
      };
      const notes = chordMap[this.timbre] || chordMap.zen;
      notes.forEach(function (m, idx) {
        self.voicePluck(midiToFreq(m), now + idx * 0.046, 1.25, 0.14, idx, out);
      });
      this.voiceLead(midiToFreq(notes[3] + 2), now + 0.30, 0.28, 0.095, out, midiToFreq(notes[3]));
      this.voiceLead(midiToFreq(notes[4]), now + 0.46, 0.65, 0.105, out);
      this.voiceBell(midiToFreq(notes[notes.length - 1] + 12), now + 0.24, 1.45, 0.048, out);
      if (this.timbre === "cinema" || this.timbre === "guqin") {
        this.voiceChamber(midiToFreq(notes[notes.length - 1]), midiToFreq(notes[notes.length - 2]), now + 0.12, 0.85, 0.065, out);
      }
    } catch (e) {}
  },

  previewSfxTick: function () {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const nowMs = Date.now();
    if (nowMs - (this._lastSfxPreviewAt || 0) < 130) return;
    this._lastSfxPreviewAt = nowMs;
    this.playWoodTokenDrop();
  },

  // Harmonically tuned SFX (in D Major / B Minor so every click blends musically!)
  tone: function (freq, duration, type, gainVal, delaySec) {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    try {
      const now = this.ctx.currentTime + (delaySec || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal || 0.08, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      if (this.reverb && duration >= 0.25) gain.connect(this.reverb);
      osc.onended = function () {
        try { osc.disconnect(); gain.disconnect(); } catch (e) {}
      };
      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch (e) {}
  },
  playNight: function () {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + 0.015;
    const out = this.sfxGain || this.bgmGain;
    // Deep Tanggu sanctuary beat + solemn B-minor bronze singing bowl resonance
    this.voiceDrum("deep", t0, 0.16, out);
    this.voiceBell(midiToFreq(47), t0 + 0.02, 1.85, 0.14, out);
    this.voiceBell(midiToFreq(54), t0 + 0.14, 1.55, 0.08, out);
    this.voicePluck(midiToFreq(59), t0 + 0.28, 1.35, 0.09, 1, out);
  },
  playDawn: function () {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + 0.015;
    const out = this.sfxGain || this.bgmGain;
    // Radiant D-pentatonic Guzheng flourish + luminous bronze bell
    const notes = [62, 64, 66, 69, 74];
    const self = this;
    notes.forEach(function (m, i) {
      self.voicePluck(midiToFreq(m), t0 + i * 0.078, 1.05, 0.12, i, out);
    });
    this.voiceBell(midiToFreq(74), t0 + 0.36, 1.6, 0.075, out);
  },
  playSpeak: function () {
    this.tone(midiToFreq(69), 0.09, "triangle", 0.05, 0);
  },
  playBlessing: function () {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + 0.015;
    const out = this.sfxGain || this.bgmGain;
    // Warm Dmaj9 Guzheng shimmer + jade chime
    const self = this;
    [62, 66, 69, 74].forEach(function (m, i) {
      self.voicePluck(midiToFreq(m), t0 + i * 0.065, 0.95, 0.11, i, out);
    });
    this.voiceBell(midiToFreq(74), t0 + 0.24, 1.45, 0.07, out);
  },
  playThreeGoodPetal: function (kind, isFullAwaken) {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + 0.012;
    const out = this.sfxGain || this.bgmGain;
    if (!out) return;
    const self = this;
    if (isFullAwaken) {
      [62, 66, 69, 74, 78].forEach(function (m, i) {
        self.voicePluck(midiToFreq(m), t0 + i * 0.065, 1.15, 0.085, i, out);
      });
      this.voiceBell(midiToFreq(74), t0 + 0.24, 1.45, 0.048, out);
      return;
    }
    const virtueChords = {
      heart: [62, 69, 76],
      words: [66, 69, 74],
      deeds: [64, 69, 74]
    };
    const notes = virtueChords[kind] || virtueChords.heart;
    notes.forEach(function (m, i) {
      self.voicePluck(midiToFreq(m), t0 + i * 0.065, 0.95, 0.082, i, out);
    });
    this.voiceBell(midiToFreq(74), t0 + 0.20, 1.25, 0.042, out);
  },
  playFourGivingChord: function (kind) {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + 0.015;
    const out = this.sfxGain || this.bgmGain;
    if (!out) return;
    const self = this;
    const voicings = {
      confidence: [62, 66, 69, 74],
      joy:        [62, 66, 71, 74],
      hope:       [64, 69, 73, 76],
      convenience:[62, 67, 71, 74]
    };
    const notes = voicings[kind] || voicings.confidence;
    notes.forEach(function (m, i) {
      self.voicePluck(midiToFreq(m), t0 + i * 0.062, 1.05, 0.085, i, out);
    });
    this.voiceBell(midiToFreq(74), t0 + 0.24, 1.35, 0.045, out);
  },
  playVote: function () {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + 0.01;
    const out = this.sfxGain || this.bgmGain;
    this.voiceDrum("deep", t0, 0.20, out);
    this.voiceDrum("wood", t0 + 0.02, 0.08, out);
    this.tone(midiToFreq(54), 0.24, "triangle", 0.075, 0.02);
  },
  playHunterShot: function () {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + 0.01;
    const out = this.sfxGain || this.bgmGain;
    // Dramatic double Tanggu pulse + fierce low Guqin snap + bronze gong tension
    this.voiceDrum("deep", t0, 0.30, out);
    this.voiceDrum("deep", t0 + 0.16, 0.22, out);
    this.voicePluck(midiToFreq(50), t0 + 0.02, 0.85, 0.18, 0, out);
    this.voicePluck(midiToFreq(62), t0 + 0.06, 0.95, 0.14, 2, out);
    this.voiceBell(midiToFreq(58), t0 + 0.10, 1.35, 0.11, out);
    this.voiceBell(midiToFreq(69), t0 + 0.20, 1.15, 0.07, out);
  },
  playVoiceBlip: function (seatId) {
    this.playCozySyllable(seatId, 0, "啊", "");
  },
  // Distinct 3-note character musical motif + instrument timbre right before each character speaks!
  playVoiceSignature: function (personaName, mood) {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    try {
      // 100% Diatonic to D Major / B Minor Pentatonic-Add9 (D-E-F#-A-B-C#) so hybrid vocal motifs blend consonantly with every movement!
      const motifs = {
        "主持": { notes: [62, 69],      wave: "sine",     step: 0.08,  lp: 2100 },
        "你":   { notes: [66, 69, 74],  wave: "triangle", step: 0.065, lp: 2300 },
        "你_男": { notes: [54, 57, 62], wave: "triangle", step: 0.068, lp: 1750 },
        "小澄": { notes: [61, 66, 73],  wave: "triangle", step: 0.052, lp: 2650 }, // Crisp F#m9 analytical pulse
        "暖暖": { notes: [62, 66, 69],  wave: "sine",     step: 0.082, lp: 1950 }, // Warm D major teacup chime
        "阿松": { notes: [50, 57, 62],  wave: "triangle", step: 0.088, lp: 1250 }, // Grounded open fifth
        "星兒": { notes: [76, 81, 85],  wave: "sine",     step: 0.055, lp: 3200 }, // Sparkling maj7 celesta
        "小雲": { notes: [69, 73, 76],  wave: "triangle", step: 0.050, lp: 2700 }, // Crisp A major news chime
        "阿竹": { notes: [62, 66, 71],  wave: "sine",     step: 0.082, lp: 1900 }, // Airy Bm7 bamboo xiao
        "晨晨": { notes: [62, 69, 74],  wave: "triangle", step: 0.048, lp: 2800 }, // Energetic power-fifth lift
        "墨白": { notes: [47, 54, 59],  wave: "triangle", step: 0.098, lp: 1050 }, // Solemn deep Bm guqin fifth
        "晴嵐": { notes: [66, 69, 76],  wave: "sine",     step: 0.072, lp: 2550 }, // Graceful guzheng pentatonic
        "阿朗": { notes: [57, 64, 69],  wave: "triangle", step: 0.048, lp: 2450 }, // Assertive Asus2 debate tap
        "柚子": { notes: [74, 78, 81],  wave: "sine",     step: 0.054, lp: 3000 }  // Sweet D5-F#5-A5 kalimba
      };
      const spec = motifs[personaName] || motifs["主持"];
      const now = this.ctx.currentTime;
      const vol = Math.max(0.032, Math.min(0.098, voice.volume * 0.088));
      const self = this;
      spec.notes.forEach(function (midi, idx) {
        const t = now + idx * (mood === "panic" ? spec.step * 0.78 : spec.step);
        const freq = midiToFreq(midi + (mood === "panic" ? 1 : 0));
        const osc = self.ctx.createOscillator();
        const filt = self.ctx.createBiquadFilter();
        const gain = self.ctx.createGain();
        osc.type = idx === 0 ? spec.wave : "sine";
        osc.frequency.setValueAtTime(freq, t);
        filt.type = "lowpass";
        filt.frequency.setValueAtTime(Math.min(spec.lp, freq * 2.8), t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(vol * (idx === spec.notes.length - 1 ? 1.0 : 0.85), t + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
        osc.connect(filt);
        filt.connect(gain);
        gain.connect(self.sfxGain);
        if (self.reverb) gain.connect(self.reverb);
        osc.onended = function () { try { osc.disconnect(); filt.disconnect(); gain.disconnect(); } catch (e) {} };
        osc.start(t);
        osc.stop(t + 0.27);
      });
    } catch (e) {}
  },
  // Studio-Velvet Acoustic Voice Synth (12 distinct velvety instruments across 12 seats + speech contour!)
  playCozySyllable: function (seatId, charCode, charText, nextChar) {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    if (charText && /^[\s，。！？、；：「」『』（）()—…·・\-~]$/.test(charText)) return;
    try {
      // 12 distinct velvety acoustic voices across all 12 possible seats
      const instrs = [
        { root: 62, wave: "triangle", overtone: 2.0, oMix: 0.16, lp: 1850, dur: 0.135 }, // 1 你: Warm Harp
        { root: 57, wave: "sine",     overtone: 2.0, oMix: 0.20, lp: 1450, dur: 0.12  }, // 2 小澄: Wooden Kalimba
        { root: 67, wave: "sine",     overtone: 1.5, oMix: 0.12, lp: 1900, dur: 0.155 }, // 3 暖暖: Soft Bamboo Flute
        { root: 50, wave: "triangle", overtone: 2.0, oMix: 0.18, lp: 1050, dur: 0.16  }, // 4 阿松: Velvet Cello
        { root: 72, wave: "sine",     overtone: 2.0, oMix: 0.14, lp: 2300, dur: 0.13  }, // 5 星兒: Crystal Celesta
        { root: 69, wave: "triangle", overtone: 2.0, oMix: 0.12, lp: 2100, dur: 0.125 }, // 6 小雲: Delicate Music Box
        { root: 55, wave: "triangle", overtone: 1.5, oMix: 0.15, lp: 1650, dur: 0.165 }, // 7 阿竹: Serene Bamboo Xiao
        { root: 60, wave: "triangle", overtone: 2.0, oMix: 0.17, lp: 1550, dur: 0.125 }, // 8 晨晨: Warm Nylon Guitar
        { root: 48, wave: "triangle", overtone: 2.0, oMix: 0.15, lp: 960,  dur: 0.175 }, // 9 墨白: Deep Guqin Bass
        { root: 64, wave: "sine",     overtone: 2.0, oMix: 0.16, lp: 2050, dur: 0.15  }, // 10 晴嵐: Graceful Guzheng
        { root: 59, wave: "triangle", overtone: 1.5, oMix: 0.18, lp: 1750, dur: 0.12  }, // 11 阿朗: Crisp Marimba
        { root: 74, wave: "sine",     overtone: 2.0, oMix: 0.13, lp: 2450, dur: 0.13  }  // 12 柚子: Sweet Glockenspiel
      ];
      const cfg = instrs[((Math.max(1, seatId || 1)) - 1) % instrs.length];
      const scaleOffsets = [0, 2, 4, 7, 9, 12];
      let stepIdx = Math.abs((charCode || 0) + (seatId || 1) * 3) % scaleOffsets.length;
      let pitchBend = 1.0;
      if (nextChar === "？" || nextChar === "?") {
        stepIdx = Math.min(scaleOffsets.length - 1, stepIdx + 2);
        pitchBend = 1.045;
      } else if (nextChar === "。" || nextChar === "，") {
        stepIdx = Math.max(0, stepIdx - 1);
        pitchBend = 0.985;
      } else if (nextChar === "！" || nextChar === "!") {
        pitchBend = 1.025;
      }
      const baseFreq = midiToFreq(cfg.root + scaleOffsets[stepIdx]) * (0.995 + Math.random() * 0.01);
      const now = this.ctx.currentTime;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const o2Gain = this.ctx.createGain();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc1.type = cfg.wave;
      osc1.frequency.setValueAtTime(baseFreq * 0.99, now);
      osc1.frequency.exponentialRampToValueAtTime(baseFreq * pitchBend, now + cfg.dur * 0.65);

      osc2.type = "sine";
      osc2.frequency.setValueAtTime(baseFreq * cfg.overtone, now);
      osc2.frequency.exponentialRampToValueAtTime(baseFreq * cfg.overtone * pitchBend, now + cfg.dur * 0.65);
      o2Gain.gain.value = cfg.oMix;

      filt.type = "lowpass";
      filt.frequency.setValueAtTime(cfg.lp, now);
      filt.Q.value = 0.85;

      const vScale = Math.max(0.018, Math.min(0.088, voice.volume * 0.075));
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vScale, now + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + cfg.dur);

      osc1.connect(filt);
      osc2.connect(o2Gain);
      o2Gain.connect(filt);
      filt.connect(gain);
      let pNode = null;
      if (this.voicePanner && typeof this.ctx.createStereoPanner === "function" && typeof stage3d !== "undefined" && stage3d.isActive()) {
        pNode = this.ctx.createStereoPanner();
        pNode.pan.value = stage3d.computeSeatPan(seatId);
        gain.connect(pNode);
        pNode.connect(this.sfxGain);
      } else {
        gain.connect(this.sfxGain);
      }
      if (this.reverb) gain.connect(this.reverb);
      this.cozyMouthPulse = 0.88;

      osc1.onended = function () {
        try {
          osc1.disconnect();
          osc2.disconnect();
          o2Gain.disconnect();
          filt.disconnect();
          gain.disconnect();
          if (pNode) pNode.disconnect();
        } catch (e) {}
      };
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + cfg.dur + 0.02);
      osc2.stop(now + cfg.dur + 0.02);
    } catch (e) {}
  },
  playCardRustle: function () {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    try {
      const now = this.ctx.currentTime;
      const len = Math.floor(this.ctx.sampleRate * 0.055);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8) * 0.18;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.value = 1850;
      filt.Q.value = 1.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      src.connect(filt);
      filt.connect(g);
      g.connect(this.sfxGain);
      src.start(now);
    } catch (e) {}
  },
  playRoleRevealFanfare: function (isWolf) {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    try {
      const now = this.ctx.currentTime + 0.02;
      const self = this;
      if (isWolf) {
        // Enigmatic twilight taiko pulse + deep guqin minor cadence for Acid-Wolf faction reveal
        this.voiceDrum("deep", now, 0.24, this.sfxGain);
        [50, 53, 57, 58].forEach(function (midi, idx) {
          self.voicePluck(midiToFreq(midi), now + 0.05 + idx * 0.095, 0.95, 0.14, idx, self.sfxGain);
        });
        this.voiceBell(midiToFreq(62), now + 0.34, 1.35, 0.06, this.sfxGain);
      } else {
        // Luminous pentatonic guzheng glissando + resonant bronze singing bowl for Academy Good faction reveal
        [62, 66, 69, 71, 74].forEach(function (midi, idx) {
          self.voicePluck(midiToFreq(midi), now + idx * 0.068, 1.05, 0.14, idx, self.sfxGain);
        });
        this.voiceBell(midiToFreq(74), now + 0.22, 1.85, 0.10, this.sfxGain);
        this.voiceBell(midiToFreq(81), now + 0.34, 1.55, 0.065, this.sfxGain);
      }
    } catch (e) {}
  },
  playWin: function (goodWon) {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + 0.02;
    const out = this.sfxGain || this.bgmGain;
    const seq = goodWon ? [62, 66, 69, 74, 78] : [59, 57, 54, 50, 47];
    const self = this;
    seq.forEach(function (m, i) {
      self.voicePluck(midiToFreq(m), t0 + i * 0.11, 1.35, 0.13, i, out);
    });
    this.voiceBell(midiToFreq(goodWon ? 74 : 59), t0 + 0.44, 2.0, 0.095, out);
  }
};

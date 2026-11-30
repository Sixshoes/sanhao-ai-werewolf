/**
 * 首夜與公投出局遺言佇列：AI 遺言生成、遺言推理影響力與玩家遺言介面
 */
"use strict";

function buildAiLastWords(seat, mode) {
  if (
    seat && seat.id === 4 && mode !== "first_night" &&
    typeof state !== "undefined" && state.match && state.match.judgeShowcase &&
    state.match.judgeShowcaseScript && state.match.judgeShowcaseScript.lwAsongText
  ) {
    return {
      text: state.match.judgeShowcaseScript.lwAsongText,
      claimRole: null,
      targetId: null,
      isWolf: true
    };
  }
  const snap = typeof createBlindMatchSnapshot === "function"
    ? createBlindMatchSnapshot(seat, { module: "last_words" })
    : null;
  const self = (snap && snap.self) ? snap.self : seat;
  const readSeat = snap ? snap.getSeat : getSeat;
  const flv = PERSONA_FLAVORS[self.name];
  const isFirstNight = (mode === "first_night");
  const pid = snap ? snap.playerSeatId : (typeof getPlayerId === "function" ? getPlayerId() : 1);
  const labelOf = function (s) {
    if (!s) return "";
    return fmtSeatNum(s.id) + "號" + (s.id === pid ? "你" : s.name);
  };
  if (typeof antiCheatMonitor !== "undefined" && self) {
    antiCheatMonitor.recordDecision("last_words", self.id, isFirstNight ? "首夜遺言" : "公投遺言");
  }
  const lwText = typeof buildPersonaLastWordsText === "function" ? buildPersonaLastWordsText : null;
  const dayNowLw = snap ? snap.day : ((typeof state !== "undefined" && state.match) ? state.match.day : 1);
  if (self.role === "seer" && self.checkedHistory && self.checkedHistory.length > 0) {
    const chk = self.checkedHistory[self.checkedHistory.length - 1];
    const tSeat = readSeat(chk.targetId);
    const tLbl = labelOf(tSeat) || (fmtSeatNum(chk.targetId) + "號");
    const allChkStr = self.checkedHistory.map(function (c) {
      return "第" + (c.day || 1) + "晚" + fmtSeatNum(c.targetId) + "號" + (c.isWolf ? "查殺" : "金水");
    }).join("、");
    const customSeer = lwText && lwText(self, "seer", { isFirstNight: isFirstNight, tLbl: tLbl, isWolf: chk.isWolf, day: dayNowLw, allChkStr: allChkStr });
    return {
      text: customSeer || (isFirstNight
        ? ("沒想到茶才剛倒滿我就先領場邊觀眾證啦！認真交接底牌：我是明心觀察員，昨晚親查 " + tLbl + " 確定是" + (chk.isWolf ? ("酸民狼，今天大家順著這條鐵證請 " + tLbl + " 來場邊陪我泡茶就穩了！") : "清白金水好夥伴，今天可以放心以他為支點往外排狼坑！"))
        : ("看來我今天得先去旁邊顧茶爐啦，不過臨走前要把真明心觀察員的驗人帳交清楚：" + allChkStr + "。請好人順著剛才帶頭推我的票型往回對帳，" + (chk.isWolf ? ("下輪優先處理 " + tLbl + "！") : ("務必保住金水 " + tLbl + " 別被帶偏！")))),
      claimRole: "seer",
      targetId: chk.targetId,
      isWolf: chk.isWolf
    };
  }
  if (self.role === "witch") {
    const sv = self.savedSeatId ? readSeat(self.savedSeatId) : null;
    const customWitch = lwText && lwText(self, "witch", { isFirstNight: isFirstNight, tLbl: sv ? labelOf(sv) : "", day: dayNowLw });
    return {
      text: customWitch || (sv
        ? ("看來今天換滴水奉茶師去場邊幫大家燒熱水囉！認真把夜間帳本交給各位：前晚我的暖心回甘茶護回了 " + labelOf(sv) + "，他是真銀水好人，請順著剛才衝我票的名單抓出真正的狼坑！")
        : (isFirstNight ? "我的茶壺都還沒熱好就首夜先去場邊納涼啦！我是滴水奉茶師，今天大家仔細比對誰在警下默默順風藏票，幫我把狼找出來！" : "滴水奉茶師先去旁邊喝杯涼茶休息啦！請大家回頭檢視剛才主動起頭推我的座位與跟票順序，答案其實已經浮出來囉。")),
      claimRole: "witch",
      targetId: sv ? sv.id : null,
      isWolf: false
    };
  }
  if (self.role === "guard") {
    const gPrev = snap ? snap.lastGuardTargetId : ((typeof state !== "undefined" && state.match) ? state.match.lastGuardTargetId : null);
    const gSeat = gPrev ? readSeat(gPrev) : null;
    const customGuard = lwText && lwText(self, "guard", { isFirstNight: isFirstNight, tLbl: gSeat ? labelOf(gSeat) : "", day: dayNowLw });
    return {
      text: customGuard || (gSeat
        ? ("護心守衛今天先打卡下班去旁邊喝茶啦！留一條關鍵夜間邏輯：上一晚我的結界剛守過 " + labelOf(gSeat) + "，奉茶師今晚放心用茶不用怕撞同守破盾，大家穩穩對票型就能贏！")
        : "護心守衛先退到場邊當啦啦隊囉！上一晚我選擇空守防破盾，請大家仔細比對剛才誰的言票時間線兜不攏！"),
      claimRole: "guard",
      targetId: gSeat ? gSeat.id : null,
      isWolf: false
    };
  }
  if (self.role === "hunter") {
    const aliveListH = (snap ? snap.aliveOthers : getAliveSeats().filter(function (s) { return s.id !== self.id; })).slice();
    aliveListH.sort(function (a, b) { return ((self.suspicionMap && self.suspicionMap[b.id]) || 50) - ((self.suspicionMap && self.suspicionMap[a.id]) || 50); });
    const hTop = aliveListH[0] || null;
    const customHunter = lwText && lwText(self, "hunter", { isFirstNight: isFirstNight, tLbl: hTop ? labelOf(hTop) : "", day: dayNowLw });
    return {
      text: customHunter || ("直心糾察長先去場邊泡茶觀戰啦！" + (hTop ? ("幫大家順完前幾輪發言與票型，前後邏輯落差最大的是 " + labelOf(hTop) + "，") : "") + "好人下輪穩住票數別分散，我在旁邊等你們好消息！"),
      claimRole: "hunter",
      targetId: hTop ? hTop.id : null,
      isWolf: hTop ? true : null
    };
  }
  if (self.team === "wolf") {
    const diffLw = (snap && snap.aiDifficulty) || (typeof state !== "undefined" ? state.aiDifficulty : "normal");
    const dayLw = dayNowLw;
    const hasGuardLw = Boolean(snap ? snap.hasGuardMode : (typeof state !== "undefined" && state.guardMode));
    const alivePoolLw = (snap ? snap.aliveOthers : getAliveSeats().filter(function (s) { return s.id !== self.id; })).slice();
    const aliveMatesLw = alivePoolLw.filter(function (s) { return snap ? s.isWolfMate : (s.role === "wolf"); });
    const nonMatesLw = alivePoolLw.filter(function (s) { return !(snap ? s.isWolfMate : (s.role === "wolf")); });
    // Fix Screenshot 5 Amnesia: If this Wolf ALREADY publicly claimed Seer or a God role during the match, keep that exact persona to the grave!
    if (self.claimedRole === "seer") {
      const rivalSeerLw = nonMatesLw.find(function (s) { return s.claimedRole === "seer"; }) || nonMatesLw[0] || alivePoolLw[0] || null;
      const pushLbl = rivalSeerLw ? labelOf(rivalSeerLw) : "對跳位";
      return {
        text: "嘆口氣先去場邊端茶啦，你們這票真的誤投了真明心觀察員！我最後幫大家把帳算一遍：" + pushLbl + " 的查驗與警下票型根本兜不攏，明天記得回頭核對他的站邊鏈！",
        claimRole: "seer",
        targetId: rivalSeerLw ? rivalSeerLw.id : null,
        isWolf: rivalSeerLw ? true : null,
        isFakeGodBluff: true
      };
    }
    if (self.claimedRole && ROLE_DEFS[self.claimedRole] && self.claimedRole !== "wolf" && self.claimedRole !== "wolf_king") {
      const pushGoodLw = nonMatesLw[0] || alivePoolLw[0] || null;
      const rNamePrior = ROLE_DEFS[self.claimedRole].name;
      return {
        text: "你們竟然不信我這張真" + rNamePrior + "，硬把我抗推出局！" + (pushGoodLw ? ("記住剛剛帶頭推我的 " + labelOf(pushGoodLw) + " 絕對有鬼，") : "") + "我在場邊端茶等你們明天後悔！",
        claimRole: self.claimedRole,
        targetId: pushGoodLw ? pushGoodLw.id : null,
        isWolf: pushGoodLw ? true : null,
        isFakeGodBluff: true
      };
    }
    const fakeChance = !isFirstNight ? (diffLw === "pro" ? 0.78 : (diffLw === "normal" ? 0.48 : 0)) : 0;
    const detRoll = ((self.id * 17 + dayLw * 29 + 11) % 100) / 100;
    if (!isFirstNight && fakeChance > 0 && detRoll < fakeChance && alivePoolLw.length > 0) {
      const fakeTarget = aliveMatesLw[0] || alivePoolLw[0];
      const fakeLbl = labelOf(fakeTarget);
      const fakeAsGuard = Boolean(hasGuardLw && ((self.id + dayLw) % 2 === 1));
      if (fakeAsGuard) {
        return {
          text: "你們這輪真的投大錯了啦，我才是默默幫大家守夜的護心守衛耶！上一晚我的護心結界剛守過 " + fakeLbl + "，他清白得很，明天記得查剛剛帶頭衝我票的人，我就在場邊等你們後悔喔！",
          claimRole: "guard",
          targetId: fakeTarget.id,
          isWolf: false,
          isFakeGodBluff: true
        };
      }
      return {
        text: "真的太冤了啦，你們居然親手把低調藏牌的滴水奉茶師投出場！前晚是我端暖心回甘茶護回 " + fakeLbl + " 的銀水，他鐵定是好人，等著看明天誰在偷笑吧！",
        claimRole: "witch",
        targetId: fakeTarget.id,
        isWolf: false,
        isFakeGodBluff: true
      };
    }
    const customWolf = lwText && lwText(self, "wolf_voted", { isFirstNight: isFirstNight, day: dayNowLw });
    return {
      text: customWolf || (flv ? flv.lastWolf.replace(/^「|」$/g, "") : "好啦好啦算你們眼光毒辣，我先去旁邊泡茶看戲，但桌上還有驚喜等著你們喔！"),
      claimRole: null,
      targetId: null,
      isWolf: null
    };
  }
  const aliveOthers = (snap ? snap.aliveOthers : getAliveSeats().filter(function (s) { return s.id !== self.id; })).slice();
  const vHist = snap ? snap.voteHistory : ((typeof state !== "undefined" && state.match && Array.isArray(state.match.voteHistory)) ? state.match.voteHistory : []);
  const lastVh = vHist.length ? vHist[vHist.length - 1] : null;
  const votersAgainstMe = (!isFirstNight && lastVh && Array.isArray(lastVh.ballots))
    ? lastVh.ballots
      .filter(function (b) { return b.targetId === self.id && b.voterId !== self.id; })
      .map(function (b) { return readSeat(b.voterId); })
      .filter(function (s) { return Boolean(s && s.alive); })
      .sort(function (a, b) { return ((self.suspicionMap && self.suspicionMap[b.id]) || 50) - ((self.suspicionMap && self.suspicionMap[a.id]) || 50); })
    : [];

  if (!isFirstNight && votersAgainstMe.length > 0) {
    const callouts = votersAgainstMe.slice(0, 2).map(labelOf).join(" 跟 ");
    const customVoted = lwText && lwText(self, "good_voted", { callouts: callouts, day: dayNowLw });
    return {
      text: customVoted || ("看來這張冤枉體驗券今天發到我手上啦，清白書院生先去旁邊顧茶爐！不過臨走認真幫大家盤一筆：剛才投我的 " + callouts + " 裡面一定有人在順風藏票，明天記得拆開對他們的言票紀錄！"),
      claimRole: null,
      targetId: votersAgainstMe[0].id,
      isWolf: true
    };
  }

  const wolfTotalLw = typeof getInitialWolfCount === "function" ? getInitialWolfCount() : 2;
  aliveOthers.sort(function (a, b) { return ((self.suspicionMap && self.suspicionMap[b.id]) || 50) - ((self.suspicionMap && self.suspicionMap[a.id]) || 50); });
  const topSus = aliveOthers[0] || null;
  const customNight1 = isFirstNight && lwText ? lwText(self, "good_night1", { wolfTotal: wolfTotalLw, day: dayNowLw }) : null;
  return {
    text: isFirstNight
      ? (customNight1 || ("欸不是吧，我茶都還沒端熱就首夜領便當喔？我是清白好人啦，今天大家給我盯緊誰笑得最心虛，把這 " + wolfTotalLw + " 隻酸民狼全部揪出來！"))
      : (flv ? flv.lastGood.replace(/^「|」$/g, "") : ("好人被誤投先去旁邊看戲啦！離席前點名大家盯緊 " + (topSus ? labelOf(topSus) : "帶頭衝票的人") + "，別被他牽著鼻子走喔！")),
    claimRole: null,
    targetId: (!isFirstNight && topSus) ? topSus.id : null,
    isWolf: (!isFirstNight && topSus) ? true : null
  };
}

function applyLastWordsInfluence(seat, rawText, meta) {
  let clean = String(rawText || "").replace(/^「|」$/g, "").trim();
  if (clean && typeof normalizeSeatRefsInText === "function") {
    clean = normalizeSeatRefsInText(clean);
  }
  if (!clean || !seat) return;
  const m = meta || {};
  const strippedClaimLw = clean
    .replace(/(?:不是|非|絕不是|沒有|別信|別投|保護?|相信|力挺).{0,5}(?:預言家|明心觀察員|觀察員|女巫|滴水奉茶師|奉茶師|直心糾察長|糾察長|獵人|護心守衛|守衛|清心長老)/g, " ");
  const isHumanPlayerLw = Boolean(typeof getPlayerId === "function" && seat.id === getPlayerId());
  const selfClaimLwPrefix = "(?:我(?:才|就)?是(?:這張|本局)?(?:真)?|我這(?:真|張)|我(?:直接)?(?:起跳|跳|拍|亮出|亮明)|身為|吾(?:乃|實為)|妾身(?:乃|實為)|小生(?:乃|實為))";
  const allowRegexClaimLw = isHumanPlayerLw || Boolean(m.claimRole);
  const claimedSeer = m.claimRole === "seer" || (allowRegexClaimLw && new RegExp(selfClaimLwPrefix + "(?!覺得|認為|想|幫|保|信|請|求|希望)[^，。！？；;]{0,4}(?:預言家|明心觀察員|觀察員)").test(strippedClaimLw));
  const claimedWitch = m.claimRole === "witch" || (allowRegexClaimLw && new RegExp(selfClaimLwPrefix + "(?!覺得|認為|想|幫|保|信|請|求|希望)[^，。！？；;]{0,4}(?:女巫|滴水奉茶師|奉茶師)").test(strippedClaimLw));
  const claimedHunter = m.claimRole === "hunter" || (allowRegexClaimLw && new RegExp(selfClaimLwPrefix + "(?!覺得|認為|想|幫|保|信|請|求|希望)[^，。！？；;]{0,4}(?:直心糾察長|糾察長|獵人)").test(strippedClaimLw));
  const claimedGuard = m.claimRole === "guard" || (allowRegexClaimLw && new RegExp(selfClaimLwPrefix + "(?!覺得|認為|想|幫|保|信|請|求|希望)[^，。！？；;]{0,4}(?:護心守衛|守衛)").test(strippedClaimLw));
  const claimedElder = m.claimRole === "elder" || (allowRegexClaimLw && new RegExp(selfClaimLwPrefix + "(?!覺得|認為|想|幫|保|信|請|求|希望)[^，。！？；;]{0,4}清心長老").test(strippedClaimLw));
  if (claimedSeer) seat.claimedRole = "seer";
  else if (claimedWitch) seat.claimedRole = "witch";
  else if (claimedHunter) seat.claimedRole = "hunter";
  else if (claimedGuard) seat.claimedRole = "guard";
  else if (claimedElder) seat.claimedRole = "elder";

  let targetId = m.targetId || null;
  let isWolfClaim = (typeof m.isWolf === "boolean") ? m.isWolf : null;
  if (!targetId) {
    const ids = typeof extractSeatIdsFromText === "function"
      ? extractSeatIdsFromText(clean, state.match.totalSeats, { includeNames: true })
      : (clean.match(/(?:1[0-2]|0?[1-9])\s*號/g) || []).map(function (m) { return parseInt(m, 10); });
    for (let i = 0; i < ids.length; i++) {
      const num = ids[i];
      if (num >= 1 && num <= state.match.totalSeats && num !== seat.id) {
        targetId = num;
        break;
      }
    }
  }
  if (targetId && isWolfClaim === null) {
    if (/好人|金水|救活|相信|別投|清白|夥伴/.test(clean) && !/酸民狼|是狼|查殺|投他|投給|懷疑|可疑/.test(clean)) {
      isWolfClaim = false;
    } else if (/酸民狼|是狼|查殺|投他|投給|懷疑|可疑|帶風向|假預言家/.test(clean)) {
      isWolfClaim = true;
    }
  }

  // Update alive AI suspicion maps based on the Last Words (respecting verified Seer/Witch facts!)
  if (targetId && isWolfClaim !== null) {
    const delta = claimedSeer ? (isWolfClaim ? 26 : -24) : (isWolfClaim ? 14 : -12);
    state.match.seats.forEach(function (ai) {
      if (ai.id !== seat.id && ai.id !== targetId && ai.alive && ai.team === "good") {
        if (ai.role === "seer" && claimedSeer) return;
        const seerVerifiedLock = (ai.role === "seer" && (ai.checkedHistory || []).some(function (c) { return c.targetId === targetId; }));
        const witchSavedLock = (ai.role === "witch" && ai.savedSeatId === targetId && isWolfClaim);
        if (seerVerifiedLock || witchSavedLock) return;
        const styleMul = typeof getPersonaProfile === "function"
          ? getPersonaProfile(ai).credulity
          : (ai.deductionStyle === "gullible" ? 1.25 : (ai.deductionStyle === "skeptical" ? 0.7 : 1.0));
        ai.suspicionMap[targetId] = clamp((ai.suspicionMap[targetId] || 50) + Math.round(delta * styleMul), 5, 98);
      }
    });
    recordRelation(seat.id, targetId, isWolfClaim ? "suspect" : "trust");
  }

  if (!state.match.allSpeechEvents) state.match.allSpeechEvents = [];
  state.match.allSpeechEvents.push({
    day: state.match.day,
    speakerId: seat.id,
    speakerName: seat.id === getPlayerId() ? "你" : seat.name,
    claimRole: seat.claimedRole || null,
    accuseId: (targetId && isWolfClaim === true) ? targetId : null,
    vouchId: (targetId && isWolfClaim === false) ? targetId : null,
    checkedWolfId: (claimedSeer && targetId && isWolfClaim === true) ? targetId : null,
    checkedGoodId: (claimedSeer && targetId && isWolfClaim === false) ? targetId : null,
    hasToxicSlip: false,
    isLastWord: true,
    rawText: clean
  });

  const lwModeNow = m.mode || (state.lastWordsCtx ? state.lastWordsCtx.mode : null);
  if (state.match.day === 1 && lwModeNow === "first_night") {
    state.match.firstNightIntel = {
      speakerId: seat.id,
      speakerName: seat.id === getPlayerId() ? "你" : seat.name,
      claimRole: seat.claimedRole || null,
      targetId: targetId,
      isWolf: isWolfClaim,
      text: clean
    };
  }
}

function prefetchAiLastWords(seatIds, mode) {
  const m = (typeof state !== "undefined") ? state.match : null;
  if (!m || !m.started) return false;
  if (typeof isSpectatorFastForward === "function" && isSpectatorFastForward()) return false;
  const normMode = mode || "first_night";
  const pid = typeof getPlayerId === "function" ? getPlayerId() : 1;
  const ep = (typeof orchestrator !== "undefined")
    ? (typeof orchestrator.getEpoch === "function" ? orchestrator.getEpoch() : orchestrator.matchEpoch)
    : 0;
  const useLiveLw = Boolean(
    typeof isExternalLlmActive === "function" &&
    isExternalLlmActive() &&
    typeof tryGenerateGeminiLastWords === "function"
  );
  const wantNetTts = Boolean(
    typeof voice !== "undefined" &&
    typeof voice.canSpeak === "function" &&
    voice.canSpeak() &&
    ((typeof voice.isGeminiTtsPreferred === "function" && voice.isGeminiTtsPreferred()) || voice.localNeuralAvailable)
  );
  if (!useLiveLw && !wantNetTts) return false;
  if (!m._prefetchedLastWords || m._prefetchedLastWordsEpoch !== ep) {
    m._prefetchedLastWords = {};
    m._prefetchedLastWordsEpoch = ep;
  }
  const list = (Array.isArray(seatIds) ? seatIds : []).filter(function (id) {
    const s = getSeat(id);
    return Boolean(s && s.id !== pid);
  });
  if (!list.length) return false;
  list.forEach(function (sid) {
    const seat = getSeat(sid);
    if (!seat) return;
    const pfKey = ep + ":" + normMode + ":" + seat.id;
    if (m._prefetchedLastWords[pfKey]) return;
    const normLwPrefetchText = function (raw) {
      let s = String(raw || "").trim();
      if (s && typeof fixGenderHonorificMismatch === "function") s = fixGenderHonorificMismatch(s);
      if (s && typeof stripDialogueParentheses === "function") s = stripDialogueParentheses(s);
      return s;
    };
    const lwObj = buildAiLastWords(seat, normMode);
    lwObj.text = normLwPrefetchText(lwObj.text);
    const entry = {
      epoch: ep,
      key: pfKey,
      lwObj: lwObj,
      resolvedText: null,
      promise: null
    };
    m._prefetchedLastWords[pfKey] = entry;
    if (!useLiveLw) {
      entry.resolvedText = lwObj.text;
      if (wantNetTts && typeof voice.prefetchBestTts === "function") {
        voice.prefetchBestTts(seat.name, lwObj.text, "last_words");
      }
      return;
    }
    entry.promise = tryGenerateGeminiLastWords(seat, normMode, lwObj)
      .then(function (liveText) {
        if (typeof orchestrator !== "undefined" && !orchestrator.isEpochValid(ep)) return null;
        const resolved = normLwPrefetchText(liveText || lwObj.text);
        entry.resolvedText = resolved;
        if (wantNetTts && typeof voice !== "undefined" && typeof voice.prefetchBestTts === "function") {
          voice.prefetchBestTts(seat.name, resolved, "last_words");
        }
        return resolved;
      })
      .catch(function () {
        entry.resolvedText = lwObj.text;
        if (wantNetTts && typeof voice !== "undefined" && typeof voice.prefetchBestTts === "function") {
          voice.prefetchBestTts(seat.name, lwObj.text, "last_words");
        }
        return null;
      });
  });
  return true;
}

function startLastWordsSequence(seatIds, mode, onDone) {
  const m = (typeof state !== "undefined") ? state.match : null;
  if (!m || !m.started || m.phase === "GAME_OVER" || m._wolfExplodePendingNight || m.wolfExplodedToday) {
    if (typeof onDone === "function") onDone("");
    return;
  }
  const normMode = mode || "first_night";
  const curDay = m.day || 1;
  // v16.0 High-Intensity Rule: ONLY Day-1 night casualties & daytime voted-out seats get Last Words!
  // Night 2+ wolf-kills or purify-kills are strictly silent (cover cup, zero last words). Wolf self-explode has ZERO last words!
  if ((normMode === "first_night" || normMode === "night") && curDay >= 2) {
    if (typeof onDone === "function") onDone("");
    return;
  }
  const list = (seatIds || []).filter(function (id) {
    const s = getSeat(id);
    return Boolean(s && !s.selfExploded && !/自爆|掀席/.test(s.outReason || ""));
  });
  if (!list.length) {
    if (typeof onDone === "function") onDone("");
    return;
  }
  state.lastWordsCtx = {
    queue: list.slice(),
    mode: normMode,
    onDone: onDone || null,
    lastRecordedText: ""
  };
  advanceLastWordsQueue();
}

function advanceLastWordsQueue() {
  clearStepTimer();
  if (state._lwCueTimer) {
    clearTimeout(state._lwCueTimer);
    state._lwCueTimer = null;
  }
  stopTypewriterOnly();
  voice.stop();
  state.speakingInFlight = false;
  state._lastWordsTurnSeq = (state._lastWordsTurnSeq || 0) + 1;
  if (state.match && (state.match._wolfExplodePendingNight || state.match.wolfExplodedToday || state.match.phase === "GAME_OVER")) {
    state.lastWordsCtx = null;
    return;
  }
  const ctx = state.lastWordsCtx;
  if (!ctx) return;
  if (!ctx.queue || ctx.queue.length === 0) {
    const doneCb = ctx.onDone;
    const lastTxt = ctx.lastRecordedText || "";
    state.lastWordsCtx = null;
    if (typeof doneCb === "function") doneCb(lastTxt);
    return;
  }
  const sid = ctx.queue.shift();
  const seat = getSeat(sid);
  if (!seat || seat.selfExploded || /自爆|掀席/.test(seat.outReason || "")) {
    advanceLastWordsQueue();
    return;
  }
  if (typeof closeSeatIntel === "function") closeSeatIntel();
  if (typeof stage3d !== "undefined") {
    if (typeof stage3d.clearCloseUp === "function") stage3d.clearCloseUp();
    if (stage3d.orbit) stage3d.orbit.userOverrideUntil = 0;
  }
  state.activeSpeakerId = seat.id;
  const lwLabel = ctx.mode === "first_night" ? "首夜遺言" : "離席遺言";

  if (seat.id === getPlayerId()) {
    state.match.phase = "LAST_WORDS_PLAYER";
    preparePlayerLastWordsPanel(ctx.mode);
    updateAllUI();
    const dawnPfx = (ctx.mode === "first_night" && state._pendingPlayerDawnPrefix) ? (state._pendingPlayerDawnPrefix + " ") : "";
    state._pendingPlayerDawnPrefix = "";
    voice.speakHost(ctx.mode === "first_night"
      ? (dawnPfx ? (dawnPfx + "請發表首夜遺言留下線索給好人夥伴。") : "昨晚你首夜離席，請發表首夜遺言留下線索給好人夥伴。")
      : "你已高票離席，請發表最後遺言，場上玩家會記住你的線索。", undefined, "last_words");
    return;
  }

  const epLwNow = (typeof orchestrator !== "undefined")
    ? (typeof orchestrator.getEpoch === "function" ? orchestrator.getEpoch() : orchestrator.matchEpoch)
    : 0;
  const pfLwKey = epLwNow + ":" + ctx.mode + ":" + seat.id;
  const pfLwMap = (state.match && state.match._prefetchedLastWordsEpoch === epLwNow) ? state.match._prefetchedLastWords : null;
  const pfLw = pfLwMap ? pfLwMap[pfLwKey] : null;
  if (pfLwMap && pfLw) delete pfLwMap[pfLwKey];
  const lwObj = (pfLw && pfLw.lwObj) ? pfLw.lwObj : buildAiLastWords(seat, ctx.mode);
  const commitAiLastWords = function (liveTextOverride) {
    if (state.match && (state.match._wolfExplodePendingNight || state.match.wolfExplodedToday)) {
      state.lastWordsCtx = null;
      return;
    }
    if (liveTextOverride) lwObj.text = liveTextOverride;
    if (typeof fixGenderHonorificMismatch === "function") {
      lwObj.text = fixGenderHonorificMismatch(lwObj.text);
    }
    if (typeof stripDialogueParentheses === "function") {
      lwObj.text = stripDialogueParentheses(lwObj.text);
    }
    applyLastWordsInfluence(seat, lwObj.text, lwObj);
    ctx.lastRecordedText = "「" + lwObj.text + "」";
    state.match.phase = "LAST_WORDS_SPEECH";
    setSeatBubble(seat.id, lwObj.text, lwObj.isWolf ? "suspect" : "trust", 4800);
    if (lwObj.claimRole === "seer") {
      triggerCutIn("明心觀察員" + lwLabel + "！", fmtSeatNum(seat.id) + "號 " + seat.name + " 臨走前公開查驗真相！", "gold");
    }
    addLog({
      kind: "speech",
      useTypewriter: true,
      speakerId: seat.id,
      title: fmtSeatNum(seat.id) + "號 · " + seat.name + " · " + lwLabel,
      subBadge: lwLabel,
      text: lwObj.text
    });
    updateAllUI();
    startSpotlightTypewriter({
      speaker: seat,
      badge: fmtSeatNum(seat.id) + "號 " + seat.name + " · 遺言",
      trait: lwLabel,
      rawText: lwObj.text,
      voiceMood: "last_words",
      charDelay: 32,
      holdMs: 2600
    });
    if (ctx.queue && ctx.queue.length > 0) {
      prefetchAiLastWords(ctx.queue, ctx.mode);
    }
    if (ctx.queue && ctx.queue.length > 0 && typeof voice !== "undefined" && typeof voice.prefetchBestTts === "function") {
      if (ctx.queue[0] === getPlayerId()) {
        voice.prefetchBestTts(
          "主持",
          ctx.mode === "first_night"
            ? "昨晚你首夜離席，請發表首夜遺言留下線索給好人夥伴。"
            : "你已高票離席，請發表最後遺言，場上玩家會記住你的線索。",
          "last_words"
        );
      }
    }
  };

  const ffLw = typeof isSpectatorFastForward === "function" && isSpectatorFastForward();
  if (!ffLw && pfLw && pfLw.resolvedText) {
    commitAiLastWords(pfLw.resolvedText);
    return;
  }
  const useLiveLw = Boolean(
    !ffLw &&
    typeof isExternalLlmActive === "function" && isExternalLlmActive() &&
    typeof tryGenerateGeminiLastWords === "function"
  );
  if (!useLiveLw && !(pfLw && pfLw.promise)) {
    commitAiLastWords(null);
    return;
  }

  state.match.phase = "LAST_WORDS_SPEECH";
  state.speakingInFlight = true;
  const epLw = epLwNow;
  const lwSeq = (state._lastWordsTurnSeq = (state._lastWordsTurnSeq || 0) + 1);
  updateAllUI();
  if (ctx.queue && ctx.queue.length > 0) {
    prefetchAiLastWords(ctx.queue, ctx.mode);
  }
  if (state._lwCueTimer) {
    clearTimeout(state._lwCueTimer);
    state._lwCueTimer = null;
  }
  state._lwCueTimer = setTimeout(function () {
    state._lwCueTimer = null;
    if (typeof orchestrator !== "undefined" && !orchestrator.isEpochValid(epLw)) return;
    if (state._lastWordsTurnSeq === lwSeq && state.lastWordsCtx === ctx && state.activeSpeakerId === seat.id && state.speakingInFlight) {
      if (typeof syncSpeakerBannerVisuals === "function") {
        syncSpeakerBannerVisuals(seat, fmtSeatNum(seat.id) + "號 " + seat.name + " · 遺言", lwLabel, false);
      }
      if (typeof updateSpotlightBox === "function") {
        updateSpotlightBox(fmtSeatNum(seat.id) + "號 " + seat.name + " · 遺言", lwLabel, "整理離席前的最後線索…");
      }
    }
  }, 350);

  const lwPromise = (pfLw && pfLw.promise) ? pfLw.promise : tryGenerateGeminiLastWords(seat, ctx.mode, lwObj);
  lwPromise
    .then(function (liveText) {
      if (state._lwCueTimer) {
        clearTimeout(state._lwCueTimer);
        state._lwCueTimer = null;
      }
      if (typeof orchestrator !== "undefined" && !orchestrator.isEpochValid(epLw)) return;
      if (state._lastWordsTurnSeq === lwSeq) state.speakingInFlight = false;
      if (state.lastWordsCtx !== ctx || state.activeSpeakerId !== seat.id) return;
      commitAiLastWords(liveText);
    })
    .catch(function () {
      if (state._lwCueTimer) {
        clearTimeout(state._lwCueTimer);
        state._lwCueTimer = null;
      }
      if (typeof orchestrator !== "undefined" && !orchestrator.isEpochValid(epLw)) return;
      if (state._lastWordsTurnSeq === lwSeq) state.speakingInFlight = false;
      if (state.lastWordsCtx !== ctx || state.activeSpeakerId !== seat.id) return;
      commitAiLastWords(null);
    });
}

function preparePlayerLastWordsPanel(mode) {
  const player = getPlayerSeat();
  const box = el("lastWordsChips");
  if (!player || !box) return;
  box.innerHTML = "";
  const isFirst = (mode === "first_night");
  if (el("lastWordsHeading")) {
    el("lastWordsHeading").textContent = isFirst
      ? ("首夜遺言・" + playerNumTag() + " 你（離席前交接線索）")
      : ("公投遺言・" + playerNumTag() + " 你（發表最後推理）");
  }
  if (el("lastWordsSubHint")) {
    el("lastWordsSubHint").textContent = "依《凹嗚狼人殺》規則，你的遺言會被全場 AI 記住並影響後續站邊！";
  }
  if (el("lastWordsFreeInput")) {
    el("lastWordsFreeInput").value = "";
    if (typeof autoResizeSpeechTextarea === "function") autoResizeSpeechTextarea(el("lastWordsFreeInput"));
  }

  const aliveOthers = getAliveSeats().filter(function (s) { return s.id !== player.id; });
  const pickSus = aliveOthers.find(function (s) { return state.playerMarks[s.id] === "wolf"; }) || aliveOthers[0] || null;
  const pickGood = aliveOthers.find(function (s) { return state.playerMarks[s.id] === "good"; }) || aliveOthers[1] || aliveOthers[0] || null;

  const cards = [];
  if (player.role === "seer" && player.checkedHistory && player.checkedHistory.length > 0) {
    const last = player.checkedHistory[player.checkedHistory.length - 1];
    const cSeat = getSeat(last.targetId);
    const cLbl = fmtSeatNum(last.targetId) + "號" + (cSeat ? cSeat.name : "");
    cards.push({
      tag: "觀察員交接",
      accent: "bg-amber-500/20 hover:bg-amber-500/35 border-amber-400/60 text-amber-100",
      label: "【明心觀察員遺言】報出查證：" + cLbl + " 是" + (last.isWolf ? "酸民狼" : "好人"),
      text: "各位好夥伴注意，我是真明心觀察員！離席前交接昨晚查證：" + cLbl + " 確定是" + (last.isWolf ? "酸民狼，拜託大家直接集中票投 " + last.targetId + "號！" : "善良的好夥伴，千萬別投錯 " + last.targetId + "號！")
    });
  } else if (player.role === "witch" && player.savedSeatId) {
    const sv = getSeat(player.savedSeatId);
    cards.push({
      tag: "奉茶師作證",
      accent: "bg-emerald-500/20 hover:bg-emerald-500/35 border-emerald-400/60 text-emerald-100",
      label: "【滴水奉茶師遺言】證明 " + fmtSeatNum(player.savedSeatId) + "號 是我用回甘茶護回的好人",
      text: "我是這局的滴水奉茶師！之前晚上是我端暖心回甘茶護回了 " + fmtSeatNum(player.savedSeatId) + "號" + (sv ? sv.name : "") + "，他是鐵好人大家別投錯，剩下靠你們找出酸民狼！"
    });
  } else if (player.role === "guard") {
    const gPrevP = state.match.lastGuardTargetId ? getSeat(state.match.lastGuardTargetId) : null;
    cards.push({
      tag: "守衛交接",
      accent: "bg-sky-500/20 hover:bg-sky-500/35 border-sky-400/60 text-sky-100",
      label: gPrevP
        ? ("【護心守衛遺言】公開昨晚守護 " + fmtSeatNum(gPrevP.id) + "號 " + gPrevP.name + "・提醒防破盾")
        : "【護心守衛遺言】亮明護心守衛身分・呼籲穩住神職防線",
      text: gPrevP
        ? ("我亮出護心守衛留遺言！上一晚我的護心結界守過 " + fmtSeatNum(gPrevP.id) + "號" + gPrevP.name + "，請奉茶師留意交錯救援防破盾，大家照好人邏輯抓狼！")
        : ("我是這局的護心守衛，離席前提醒大家留意是誰避談昨夜保護視角、把 " + (typeof getInitialWolfCount === "function" ? getInitialWolfCount() : 2) + " 隻酸民狼找出來！")
    });
  } else if (player.role === "hunter") {
    cards.push({
      tag: "糾察長表態",
      accent: "bg-amber-500/20 hover:bg-amber-500/35 border-amber-400/60 text-amber-100",
      label: "【直心糾察長遺言】亮明正氣身分・點出剩餘狼坑焦點",
      text: "我是本局直心糾察長！希望大家接續把" + (pickSus ? (" " + fmtSeatNum(pickSus.id) + "號" + pickSus.name + " 等") : "") + "可疑發言對齊，穩穩拿下好人勝利！"
    });
  } else if (player.isElder) {
    cards.push({
      tag: "長老囑託",
      accent: "bg-teal-500/20 hover:bg-teal-500/35 border-teal-400/60 text-teal-100",
      label: "【清心長老遺言】亮明長老視野・囑託好夥伴集中抓狼",
      text: "我是這局的清心長老！雖要離席了但我站穩好人視角，請大家重點比對" + (pickSus ? (" " + fmtSeatNum(pickSus.id) + "號" + pickSus.name + " 的") : "") + "發言與票型，別被酸言帶偏！"
    });
  } else if (player.role === "wolf") {
    const targetGood = aliveOthers.find(function (s) { return s.team === "good"; }) || pickSus;
    cards.push({
      tag: player.isWolfKing ? "狼王攪局" : "干擾視角",
      accent: "bg-rose-500/20 hover:bg-rose-500/35 border-rose-400/60 text-rose-100",
      label: (player.isWolfKing ? "【流言首領遺言】臨走再攪一池春水，咬向 " : "【狼人偽裝】假裝好人將焦點導向 ") + (targetGood ? (fmtSeatNum(targetGood.id) + "號") : "場上"),
      text: "哎呀你們真的投錯好人了！我真心覺得 " + (targetGood ? (fmtSeatNum(targetGood.id) + "號" + targetGood.name) : "剛才帶節奏的人") + " 講話破綻超大，大家下一輪務必盯緊他！"
    });
  }
  if (pickSus) {
    cards.push({
      tag: "提醒抓狼",
      accent: "bg-rose-500/18 hover:bg-rose-500/30 border-rose-400/50 text-rose-100",
      label: "【點名提醒】請隊友重點留意 " + fmtSeatNum(pickSus.id) + "號 " + pickSus.name,
      text: "我是清白好人！離席前提醒大家重點檢視 " + fmtSeatNum(pickSus.id) + "號" + pickSus.name + " 的邏輯與票型，我覺得他非常可疑，祝好人夥伴順利抓出酸民狼！"
    });
  }
  if (pickGood) {
    cards.push({
      tag: "守護夥伴",
      accent: "bg-sky-500/18 hover:bg-sky-500/30 border-sky-400/50 text-sky-100",
      label: "【三好叮嚀】信任 " + fmtSeatNum(pickGood.id) + "號 " + pickGood.name + "・保持理性抓狼",
      text: "大家千萬別被酸言挑撥弄亂節奏！目前我覺得 " + fmtSeatNum(pickGood.id) + "號" + pickGood.name + " 態度很誠懇像好人，好人團結說好話、穩住票型一定會贏！"
    });
  }

  cards.slice(0, 3).forEach(function (item, idx) {
    const btn = document.createElement("button");
    btn.type = "button";
    const toneCls = idx === 0 ? "card-heart" : (idx === 1 ? "card-words" : "card-deeds");
    const stampCls = idx === 0 ? "stamp-heart" : (idx === 1 ? "stamp-words" : "stamp-deeds");
    btn.className = "play-card-btn is-compact-card w-full text-left flex flex-col justify-between gap-1 " + toneCls;
    btn.innerHTML =
      '<div class="flex items-center justify-between gap-1.5 w-full">' +
      '<span class="play-card-stamp ' + stampCls + '">' + escapeHtml(item.tag) + '</span>' +
      '<span class="play-card-load-btn shrink-0" data-card-load="1" title="加入或移除此段到下方遺言欄">加入</span>' +
      '</div>' +
      '<div class="play-card-title text-[13px] font-bold leading-snug">' + escapeHtml(item.label) + '</div>' +
      '<div class="play-card-preview text-[13px] leading-snug line-clamp-2 opacity-80">' + escapeHtml(item.text) + '</div>';
    const syncLwCardsUi = function () {
      const lwCur = el("lastWordsFreeInput") ? String(el("lastWordsFreeInput").value || "") : "";
      Array.from(box.children || []).forEach(function (cardNode, cIdx) {
        const ref = cards[cIdx];
        if (!cardNode || !ref) return;
        const active = Boolean(ref.text && lwCur.indexOf(ref.text) !== -1);
        if (cardNode.classList) cardNode.classList.toggle("is-draft-loaded", active);
        const badge = typeof cardNode.querySelector === "function" ? cardNode.querySelector("[data-card-load]") : null;
        if (badge) badge.textContent = active ? "已加入" : "加入";
      });
    };
    const toggleLwDraft = function (ev) {
      if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
      if (ev && typeof ev.preventDefault === "function") ev.preventDefault();
      sound.unlock();
      const lwInp = el("lastWordsFreeInput");
      if (lwInp) {
        const snippet = String(item.text || "").trim();
        const cur = lwInp.value.trim();
        const isAlreadyIn = Boolean(snippet && cur.indexOf(snippet) !== -1);
        if (isAlreadyIn) {
          lwInp.value = (typeof removeSpeechClause === "function")
            ? removeSpeechClause(lwInp.value, snippet)
            : cur.replace(snippet, "").replace(/^[，、；：\s]+|[，、；：\s]+$/g, "");
        } else {
          lwInp.value = (typeof joinSpeechClauses === "function")
            ? joinSpeechClauses(lwInp.value, snippet)
            : (cur ? (cur + (/[。！？\n]$/.test(cur) ? " " : "，") + snippet) : snippet);
        }
        if (typeof autoResizeSpeechTextarea === "function") autoResizeSpeechTextarea(lwInp);
        if (typeof lwInp.focus === "function") lwInp.focus();
        try {
          if (typeof lwInp.setSelectionRange === "function") {
            lwInp.setSelectionRange(lwInp.value.length, lwInp.value.length);
          }
        } catch (e) { }
        syncLwCardsUi();
        if (typeof sound !== "undefined" && typeof sound.tone === "function") sound.tone(isAlreadyIn ? 420 : 540, 0.05, "triangle", 0.04, 0);
        if (typeof showToast === "function") {
          showToast(isAlreadyIn ? "已從遺言欄移除該段模組。" : "已加入遺言模組，可繼續點其他詞卡或微調後再按「送出遺言」。", "emerald");
        }
      }
    };
    const loadEl = typeof btn.querySelector === "function" ? btn.querySelector("[data-card-load]") : null;
    if (loadEl && typeof loadEl.addEventListener === "function") {
      loadEl.addEventListener("click", toggleLwDraft);
    }
    btn.addEventListener("click", toggleLwDraft);
    box.appendChild(btn);
  });
}

function submitPlayerLastWords(rawText) {
  sound.unlock();
  if (state.match.phase !== "LAST_WORDS_PLAYER" || !state.lastWordsCtx) return;
  let clean = String(rawText || "").replace(/^「|」$/g, "").trim();
  if (clean && typeof normalizeSeatRefsInText === "function") {
    clean = normalizeSeatRefsInText(clean);
  }
  const player = getPlayerSeat();
  const ctx = state.lastWordsCtx;
  if (!clean) {
    ctx.lastRecordedText = "（選擇略過遺言，靜靜離席）";
    advanceLastWordsQueue();
    return;
  }
  if (el("lastWordsFreeInput")) {
    el("lastWordsFreeInput").value = "";
    if (typeof autoResizeSpeechTextarea === "function") autoResizeSpeechTextarea(el("lastWordsFreeInput"));
  }
  const lwLabel = ctx.mode === "first_night" ? "首夜遺言" : "離席遺言";
  applyLastWordsInfluence(player, clean);
  ctx.lastRecordedText = "「" + clean + "」";
  sound.playSpeak();
  setSeatBubble(player.id, clean, "trust", 4600);
  addLog({
    kind: "speech",
    useTypewriter: true,
    speakerId: player.id,
    title: playerNumTag() + " · 你（" + lwLabel + "）",
    subBadge: lwLabel,
    text: clean
  });
  state.match.phase = "LAST_WORDS_SPEECH";
  state.activeSpeakerId = player.id;
  updateAllUI();
  startSpotlightTypewriter({
    speaker: player,
    badge: playerNumTag() + " · 你（" + lwLabel + "）",
    trait: lwLabel,
    rawText: clean,
    voiceMood: "last_words",
    charDelay: 28,
    holdMs: 2200
  });
}

/**
 * 好人陣營綜合邏輯推理與內建三好 AI 發言生成主管線
 */
"use strict";

const DIVERSE_DAY_OPENER_PREFIXES = Object.freeze([
  "我先講重點，",
  "聽完前面幾位發言，",
  "先把時間線順一遍，",
  "就目前公開資訊來看，",
  "這輪我想換個切入點，",
  "剛才那段我有不同看法，",
  "先把立場亮出來講，",
  "順著剛剛的邏輯對一下，",
  "我這邊補充一個觀察，",
  "聽下來有件事我很在意，",
  "回到剛才的核心爭點，",
  "這輪票型非常關鍵，"
]);

function _getUsedFragmentsStore(ctx) {
  const m = (typeof state !== "undefined" && state.match) ? state.match : null;
  if (!m) return null;
  if (!m.usedHeuristicFragments || typeof m.usedHeuristicFragments !== "object") {
    m.usedHeuristicFragments = { buckets: {}, roundOpeners: {} };
  }
  if (!m.usedHeuristicFragments.buckets) m.usedHeuristicFragments.buckets = {};
  if (!m.usedHeuristicFragments.roundOpeners) m.usedHeuristicFragments.roundOpeners = {};
  return m.usedHeuristicFragments;
}

function pickUniqueFragment(pool, bucketKey, speaker, ctx, seedOffset) {
  if (!Array.isArray(pool) || pool.length === 0) return "";
  const dayNow = (ctx && ctx.day) || (ctx && ctx.snap && ctx.snap.day) || 1;
  const mSeed = (ctx && ctx.snap && typeof ctx.snap.matchStyleSeed === "number") ? ctx.snap.matchStyleSeed : 0;
  const spId = (speaker && speaker.id) || 1;
  const baseIdx = Math.abs(spId * 11 + dayNow * 7 + (seedOffset || 0) * 5 + mSeed * 3) % pool.length;
  const store = _getUsedFragmentsStore(ctx);
  if (!store || (ctx && ctx.dryRun)) {
    return pool[baseIdx];
  }
  const bMap = store.buckets[bucketKey] || (store.buckets[bucketKey] = {});
  let chosenIdx = -1;
  for (let step = 0; step < pool.length; step++) {
    const idx = (baseIdx + step) % pool.length;
    const owner = bMap[idx];
    if (!owner || owner === spId) {
      chosenIdx = idx;
      break;
    }
  }
  if (chosenIdx === -1) chosenIdx = baseIdx;
  bMap[chosenIdx] = spId;
  return pool[chosenIdx];
}

function enforceUniqueRoundOpener(text, speaker, ctx) {
  if (!text || typeof text !== "string" || !speaker) return text;
  const store = _getUsedFragmentsStore(ctx);
  if (!store) return text;
  const snap = ctx && ctx.snap;
  const dayNow = (ctx && ctx.day) || (snap && snap.day) || 1;
  const phaseNow = String((snap && snap.phase) || (ctx && ctx.stateTag) || "DAY");
  const roundKey = dayNow + ":" + phaseNow;
  const roMap = store.roundOpeners[roundKey] || (store.roundOpeners[roundKey] = {});
  const usedFirst8 = new Set();
  Object.keys(roMap).forEach(function (sidStr) {
    if (Number(sidStr) !== speaker.id && roMap[sidStr]) {
      usedFirst8.add(roMap[sidStr]);
    }
  });
  if (ctx && Array.isArray(ctx.recentSpeakersSummary)) {
    ctx.recentSpeakersSummary.forEach(function (rs) {
      if (rs && rs.seatId !== speaker.id && rs.opener10) {
        usedFirst8.add(String(rs.opener10).slice(0, 8));
      }
    });
  }
  const compactFirst8 = function (s) {
    return String(s || "").replace(/\s+/g, "").slice(0, 8);
  };
  let out = text;
  if (usedFirst8.has(compactFirst8(out))) {
    const mSeed = (snap && typeof snap.matchStyleSeed === "number") ? snap.matchStyleSeed : 0;
    const startIdx = Math.abs(speaker.id * 13 + dayNow * 7 + mSeed * 5) % DIVERSE_DAY_OPENER_PREFIXES.length;
    for (let i = 0; i < DIVERSE_DAY_OPENER_PREFIXES.length; i++) {
      const pfx = DIVERSE_DAY_OPENER_PREFIXES[(startIdx + i) % DIVERSE_DAY_OPENER_PREFIXES.length];
      if (!usedFirst8.has(compactFirst8(pfx + out))) {
        out = pfx + out;
        break;
      }
    }
  }
  roMap[speaker.id] = compactFirst8(out);
  return out;
}

function determineSpeechLengthTier(speaker, ctx) {
  if (!speaker || !ctx) return "standard";
  const inPk = Boolean(ctx.snap && ctx.snap.pkActive && Array.isArray(ctx.snap.pkCandidates) && ctx.snap.pkCandidates.indexOf(speaker.id) !== -1);
  const isEndgameMatchPoint = Boolean(ctx.snap && ctx.snap.isMatchPoint && ctx.snap.variantMode !== "blitz_3m");
  const hasInterjOnMe = Boolean(
    Array.isArray(ctx.publicInterjections) &&
    ctx.publicInterjections.some(function (it) { return it && it.targetId === speaker.id; })
  );
  const hunterDeterrence = Boolean(
    speaker.role === "hunter" &&
    ctx.snap &&
    typeof ctx.snap.getObservableHeatOnSeat === "function" &&
    ctx.snap.getObservableHeatOnSeat(speaker.id) >= 54
  );
  if (
    inPk ||
    isEndgameMatchPoint ||
    hunterDeterrence ||
    ctx.seerWolfOnMe ||
    ctx.wolfPitOnMe ||
    ctx.accuseOnMe ||
    ctx.priorSameRoleSteal ||
    ctx.dualSeerWorlds ||
    ctx.playerAnchorOnMe ||
    hasInterjOnMe
  ) {
    return "intense";
  }
  const dayNow = ctx.day || (ctx.snap && ctx.snap.day) || 1;
  const mSeed = (ctx.snap && typeof ctx.snap.matchStyleSeed === "number") ? ctx.snap.matchStyleSeed : 0;
  const cadence = typeof getPersonaTalkCadence === "function" ? getPersonaTalkCadence(speaker) : 1.0;
  const topSusScore = (ctx.spokenOthers || []).reduce(function (mx, s) {
    return Math.max(mx, (speaker.suspicionMap && speaker.suspicionMap[s.id]) || 50);
  }, 50);
  const h = Math.abs(speaker.id * 7 + dayNow * 13 + (ctx.spokenIdsToday ? ctx.spokenIdsToday.length : 0) * 5 + mSeed * 3) % 10;

  if (dayNow >= 3) {
    if ((ctx.isLateSeat && topSusScore >= 58) || topSusScore >= 64) return "intense";
    if (!ctx.isFirstToday && ((h < 3 && cadence <= 1.02) || h === 0)) return "concise";
    return (ctx.prevVoteNote || ctx.isLateSeat) ? "intense" : "standard";
  }
  const hasKeyRoleIntel = Boolean(
    (speaker.role === "seer" && Array.isArray(speaker.checkedHistory) && speaker.checkedHistory.length > 0) ||
    (speaker.role === "witch" && speaker.savedSeatId && !speaker.witchAnnouncedSave) ||
    ctx.priorSeerWolfEv ||
    ctx.vouchOnMe ||
    ctx.isFirstToday
  );
  if (hasKeyRoleIntel) return "standard";
  if (topSusScore >= 64) return (!ctx.isLateSeat && h < 3) ? "concise" : "standard";
  // Early rounds (Day 1-2): talkCadence shifts concise vs brief probability without starving calm speakers
  const briefCutoff = cadence <= 0.85 ? 5 : (cadence >= 1.2 ? 3 : 4);
  if (h < briefCutoff) return "brief";
  return (!ctx.isLateSeat && (h < 7 || cadence <= 0.90)) ? "concise" : "standard";
}

function buildBriefPassSpeech(speaker, ctx) {
  const { snap, day, spokenOthers, unspokenOthers, seatLabel, recentTableReactionNote, recentInterjectionNote } = ctx;
  const reg = typeof getPersonaRegister === "function" ? getPersonaRegister(speaker) : "balanced";
  const nextOne = unspokenOthers && unspokenOthers[0] ? seatLabel(unspokenOthers[0]) : "";
  const ally = (spokenOthers || []).slice().sort(function (a, b) {
    return ((speaker.suspicionMap && speaker.suspicionMap[a.id]) || 50) - ((speaker.suspicionMap && speaker.suspicionMap[b.id]) || 50);
  })[0] || null;
  if (recentInterjectionNote) {
    return {
      targetId: null, relationType: null, accuseId: null, vouchId: null, wolfPits: [], goodPits: [],
      hasToxicSlip: false, lengthTier: "brief",
      text: recentInterjectionNote
    };
  }
  if (recentTableReactionNote) {
    return {
      targetId: null, relationType: null, accuseId: null, vouchId: null, wolfPits: [], goodPits: [],
      hasToxicSlip: false, lengthTier: "brief",
      text: recentTableReactionNote
    };
  }
  const mSeed = (snap && typeof snap.matchStyleSeed === "number") ? snap.matchStyleSeed : 0;
  const bIdx = Math.abs(speaker.id * 11 + (day || 1) * 7 + (spokenOthers ? spokenOthers.length : 0) * 5 + mSeed * 3);
  const pickB = function (arr, bucket) {
    return pickUniqueFragment(arr, bucket || ("brief_" + reg), speaker, ctx, spokenOthers ? spokenOthers.length : 0);
  };
  const allyLbl = ally ? seatLabel(ally) : "";
  let text = "";
  if ((day || 1) >= 2) {
    if (ctx.prevVoteNote) {
      text = ctx.prevVoteNote;
    } else if (allyLbl) {
      text = pickB([
        "對照昨天票型跟今天發言，" + allyLbl + " 還算一致，後面我再聽聽。",
        "從上一輪結果延續下來看，" + allyLbl + " 目前立場比較連貫，我先聽後位。"
      ], "brief_day2_ally");
    } else if (nextOne) {
      text = pickB([
        "昨天這輪資訊很明確了，重點聽還沒表態的 " + nextOne + " 怎麼解釋。",
        "接續昨天的票型脈絡，接下來看 " + nextOne + " 站哪一邊。"
      ], "brief_day2_next");
    } else {
      text = pickB([
        "結合昨天公投票型與今天發言，等會我直接照票型漏洞投票。",
        "前兩輪脈絡已經很清楚了，這輪不跟風、看緊分票座位。"
      ], "brief_day2_end");
    }
    return {
      targetId: ally ? ally.id : null,
      relationType: ally ? "trust" : null,
      accuseId: null,
      vouchId: ally ? ally.id : null,
      wolfPits: [],
      goodPits: ally ? [ally.id] : [],
      hasToxicSlip: false,
      lengthTier: "brief",
      text: text
    };
  }
  if (reg === "classical") {
    text = nextOne
      ? pickB(["前面幾位言之成理，暫無破綻，先聽 " + nextOne + "。", "線索猶淺，點到為止，換 " + nextOne + " 續聊。"])
      : pickB(["目前線索未明，點到為止，再看後續票型。", "席間尚稱清正，這輪暫且留白。"]);
  } else if (reg === "guzheng") {
    text = nextOne
      ? pickB(["剛才聽下來都算清正，晴嵐先聽 " + nextOne + "。", "前排節奏平穩，再靜聽 " + nextOne + " 開口。"])
      : pickB(["目前聽起來平和自然，我先記下再對。", "這段聽感還不錯，晴嵐先看後面票型。"]);
  } else if (reg === "poetic") {
    text = nextOne
      ? pickB(["前面聊得頗順，先看 " + nextOne + " 怎麼接。", "這幾段聽下來還算平穩，看 " + nextOne + " 怎麼講。"])
      : pickB(["這輪沒抓到明顯毛病，先把疑問留給後位。", "尚無顯著破綻，先聽大家把立場表完。"]);
  } else if (reg === "data") {
    text = allyLbl
      ? pickB(["目前時間線都對得上，" + allyLbl + " 先過，聽後面。", "順了一下這幾位的順序，" + allyLbl + " 還算穩，再看下位。"])
      : (nextOne ? ("目前時間線還沒見到矛盾，先聽 " + nextOne + " 講。") : "先記下這輪發言順序，待會直接對票型。");
  } else if (reg === "warm") {
    text = allyLbl
      ? pickB([allyLbl + " 聽起來誠懇多了，我先聽大家把話說完。", "前面氣氛還不錯呀，先站 " + allyLbl + " 這邊看看。"])
      : (nextOne ? ("大家先別急著踩人，先聽 " + nextOne + " 怎麼說。") : "目前沒看出明顯惡意，我先跟著聽完整輪。");
  } else if (reg === "mountain") {
    text = allyLbl
      ? pickB(["老松看 " + allyLbl + " 講得挺實在，其餘後位再聽。", "前面立場都還算清楚，這輪先記 " + allyLbl + " 偏像好人。"])
      : (nextOne ? ("前面還沒人露明顯破綻，先聽 " + nextOne + " 亮態度。") : "首輪先聽完整圈，算好輪次再動手。");
  } else if (reg === "astro") {
    text = allyLbl
      ? pickB(["直覺 " + allyLbl + " 滿自然的，我先聽後面怎麼說喔！", "目前沒聽出心虛感，" + allyLbl + " 先過關，換下一位。"])
      : (nextOne ? ("還沒抓到怪感覺耶，快換 " + nextOne + " 講兩句。") : "暫時還感應不出破綻，等投票看細節囉。");
  } else if (reg === "press") {
    text = allyLbl
      ? pickB(["前面筆記暫無矛盾，" + allyLbl + " 先排好，繼續聽。", "目前沒出現改口落差，暫信 " + allyLbl + " 看後排。"])
      : (nextOne ? ("前位說法還對得上，先聽 " + nextOne + " 補資料。") : "這輪還沒抓到顯著漏拍，再對後續。");
  } else if (reg === "sport") {
    text = allyLbl
      ? pickB([allyLbl + " 講話乾脆！我先站這側，後面繼續接。", "前面節奏算穩，" + allyLbl + " 先放好人位。"])
      : (nextOne ? ("前排都沒亂跳，換 " + nextOne + " 直接表態！") : "這輪先把態度表完，等下看誰縮票。");
  } else if (reg === "debate") {
    text = allyLbl
      ? pickB(["目前還沒有邏輯硬傷，" + allyLbl + " 立論可信，聽下位。", "前段暫未見偷換概念，" + allyLbl + " 先列安全區。"])
      : (nextOne ? ("核心爭點還沒浮出來，先聽 " + nextOne + " 怎麼立論。") : "證據尚不足以定論，先聽後面交鋒。");
  } else if (reg === "pastry") {
    text = allyLbl
      ? pickB([allyLbl + " 前後態度滿一致的，柚子先記一筆聽後面。", "目前聽起來 " + allyLbl + " 最沒心虛感，先信他聽後位。"])
      : (nextOne ? ("柚子還在聽大家的態度變化，換 " + nextOne + " 分享！") : "目前還沒聽出誰在閃躲縮回去，先乖乖聽完整輪。");
  } else if (ally) {
    text = "前面聊得滿乾淨的，" + allyLbl + " 聽著還行，我這輪先聽後位。";
  } else {
    text = nextOne
      ? ("前面這幾位還沒抓到明顯破綻，先聽 " + nextOne + " 怎麼說。")
      : "我這輪沒特別抓到漏洞，先聽完一圈再看票型。";
  }
  return {
    targetId: ally ? ally.id : null,
    relationType: ally ? "trust" : null,
    accuseId: null,
    vouchId: ally ? ally.id : null,
    wolfPits: [],
    goodPits: ally ? [ally.id] : [],
    hasToxicSlip: false,
    lengthTier: "brief",
    text: text
  };
}

function buildGoodTeamDeductionSpeech(speaker, ctx) {
  const {
    snap, getBlindSeat, aliveOthers, day, spokenIdsToday, spokenOthers, unspokenOthers, spokeToday,
    isFirstToday, isLateSeat, flv, seatLabel, fill, pickVoice, callbackPhrase,
    prevVoteNote, nightEventNote, prevVoteSuspect, vouchOnMe, seerGoldOnMe, priorSeerWolfEv, priorGodClaims,
    slotPlan, dualSeerWorlds, recentTableReactionNote, recentInterjectionNote
  } = ctx;
  const readSeat = typeof getBlindSeat === "function" ? getBlindSeat : (snap ? snap.getSeat : getSeat);

  const lengthTier = determineSpeechLengthTier(speaker, ctx);
  const sjBoard = (slotPlan && slotPlan.seerJudgment) ? slotPlan.seerJudgment : null;
  if (
    lengthTier === "brief" &&
    !ctx.priorSeerWolfEv &&
    !seerGoldOnMe &&
    !(sjBoard && sjBoard.hasSeerClaim) &&
    (!dualSeerWorlds || !dualSeerWorlds.hasDualSeer) &&
    !ctx.accuseOnMe &&
    !ctx.wolfPitOnMe &&
    !ctx.seerWolfOnMe
  ) {
    return buildBriefPassSpeech(speaker, ctx);
  }

  const pVoice = typeof pickVoice === "function" ? pickVoice : function () { return ""; };
  const mSeedSkip = (snap && typeof snap.matchStyleSeed === "number") ? snap.matchStyleSeed : 0;
  const skipRoll = Math.abs(speaker.id * 31 + day * 17 + spokenIdsToday.length * 11 + mSeedSkip * 7);
  const leadPhrase = (isFirstToday || (skipRoll % 5) >= 2) ? pVoice("lead", 1) : "";
  const dualLeadPhrase = pVoice("dualLead", 2);
  const signoffPhrase = pVoice("signoff", 3) || "";
  const liveTableBeat = recentInterjectionNote || recentTableReactionNote || "";
  const useCallback = liveTableBeat || ((skipRoll % 5) >= 2 && callbackPhrase);
  const cbNote = (!isFirstToday && useCallback) ? (liveTableBeat || callbackPhrase) : "";

  const baseGoodIds = (slotPlan && Array.isArray(slotPlan.goodPits)) ? slotPlan.goodPits.map(function (s) { return s.id; }) : [];
  const baseWolfIds = (slotPlan && Array.isArray(slotPlan.wolfPits)) ? slotPlan.wolfPits.map(function (s) { return s.id; }) : [];
  const aliveWolfCap = Math.max(2, Math.min(4, (slotPlan && slotPlan.aliveWolfSlots) || 2));
  const seerBoostMap = (slotPlan && slotPlan.survivingSeerSuspicionBoost) || {};
  const isSelfSeerAnomalyTarget = Boolean((seerBoostMap[speaker.id] || 0) >= 12);
  const tableAnomalyNote = (speaker.team === "good" && !isSelfSeerAnomalyTarget && slotPlan && slotPlan.survivingSeerSummary)
    ? (slotPlan.survivingSeerSummary + " ")
    : "";
  const extraBoardBits = [];
  if (speaker.team === "good" && slotPlan) {
    if (slotPlan.elderBallotMathSummary) extraBoardBits.push(slotPlan.elderBallotMathSummary);
    else if (slotPlan.doubleDeathSummary && spokenIdsToday.length <= 2) extraBoardBits.push(slotPlan.doubleDeathSummary);
    else if (nightEventNote && spokenIdsToday.length <= 2 && nightEventNote !== prevVoteNote) extraBoardBits.push(nightEventNote);
    else if (slotPlan.wolfCountMathSummary && isLateSeat) extraBoardBits.push(slotPlan.wolfCountMathSummary);
    if (slotPlan.lowGodCountSummary && (!dualSeerWorlds || !dualSeerWorlds.hasDualSeer)) {
      extraBoardBits.push(slotPlan.lowGodCountSummary);
    }
  }
  const lowGodNote = extraBoardBits.length > 0 ? (extraBoardBits.slice(0, 1).join(" ") + " ") : "";
  const formatSeatList = function (ids) {
    return ids.map(function (id) { return seatLabel(readSeat(id)); }).filter(Boolean);
  };
  const unspokenNote = typeof formatUnspokenNoteByPersona === "function"
    ? formatUnspokenNoteByPersona(speaker, unspokenOthers, seatLabel)
    : (unspokenOthers.length > 0
      ? ("後置位 " + seatLabel(unspokenOthers[0]) + (unspokenOthers.length > 1 ? " 等人" : "") + "今天還沒發言，先聽表水再補齊。")
      : "");
  const spReg = typeof getPersonaRegister === "function" ? getPersonaRegister(speaker) : "balanced";

  const isSelfSeerDual = Boolean(
    speaker.role === "seer" ||
    speaker.claimedRole === "seer" ||
    (dualSeerWorlds && (
      (dualSeerWorlds.seerA && dualSeerWorlds.seerA.id === speaker.id) ||
      (dualSeerWorlds.seerB && dualSeerWorlds.seerB.id === speaker.id)
    ))
  );

  // 1. First Speaker Today (Strict Chronology: Day 1 opens clean; Day 2+ dissects yesterday's vote/night clues!)
  if (isFirstToday) {
    const nextWatch = unspokenOthers[0] || aliveOthers[0];
    if (prevVoteNote) {
      const focusTarget = prevVoteSuspect || nextWatch;
      const trustPick = aliveOthers.find(function (s) {
        return s.id !== (focusTarget ? focusTarget.id : -1) && (speaker.suspicionMap[s.id] || 50) < 52;
      });
      const focusDidNotSpeak = Boolean(focusTarget && !spokeToday(focusTarget.id));
      const initialWolfPits = [];
      if (focusTarget) initialWolfPits.push(focusTarget.id);
      baseWolfIds.forEach(function (id) {
        if (id !== (trustPick ? trustPick.id : -1) && initialWolfPits.indexOf(id) === -1 && initialWolfPits.length < aliveWolfCap) {
          initialWolfPits.push(id);
        }
      });
      const tailPrompt = focusDidNotSpeak
        ? ("今天還沒輪到 " + seatLabel(focusTarget) + " 開口，我暫時先放一格狼坑看等下你怎麼解釋，" + (nextWatch && nextWatch.id !== focusTarget.id ? ("後置位 " + seatLabel(nextWatch) + " 也請接力盤坑，") : "") + signoffPhrase)
        : ("這輪我暫先把狼坑畫在 " + formatSeatList(initialWolfPits).join(" 跟 ") + "，先聽後面大家怎麼接力，" + signoffPhrase);
      const firstSeerSummaryBit = (speaker.team === "good" && !isSelfSeerDual && sjBoard && sjBoard.hasSeerClaim && sjBoard.trustedSeerId)
        ? ("場上觀察員線我判定認 " + seatLabel(readSeat(sjBoard.trustedSeerId)) + " 為真觀察員" +
          ((sjBoard.trustedGoldIds && sjBoard.trustedGoldIds.length > 0)
            ? ("，金水 " + sjBoard.trustedGoldIds.filter(function (id) { return id !== speaker.id; }).map(function (id) { return seatLabel(readSeat(id)); }).join("、") + " 先保進好人坑；")
            : "；"))
        : "";
      const leadIntro = (day === 1
        ? "我先起手整理剛才警長競選的線索："
        : "我先起手整理昨天的線索：") + firstSeerSummaryBit;
      const trustIntro = trustPick
        ? (seatLabel(trustPick) + (day === 1 ? " 剛才態度比較乾淨我暫放好人坑；" : " 昨輪態度比較乾淨我暫放好人坑；"))
        : "";
      return {
        targetId: focusTarget ? focusTarget.id : null,
        relationType: prevVoteSuspect ? "suspect" : null,
        accuseId: prevVoteSuspect ? prevVoteSuspect.id : null,
        vouchId: trustPick ? trustPick.id : null,
        wolfPits: initialWolfPits,
        goodPits: trustPick ? [trustPick.id] : [],
        hasToxicSlip: false,
        text: leadPhrase + leadIntro + tableAnomalyNote + trustIntro + prevVoteNote + lowGodNote + tailPrompt
      };
    }
    // v17.0 星兒招牌習慣：第一天無任何線索時也敢直接憑直覺點名試水溫！
    if (speaker.name === "星兒" && day === 1 && nextWatch) {
      return {
        targetId: nextWatch.id,
        relationType: "suspect",
        accuseId: nextWatch.id,
        vouchId: null,
        wolfPits: [nextWatch.id],
        goodPits: [],
        hasToxicSlip: false,
        text: "欸雖然是第一輪還沒線索啦，但我第六感直覺先點一下 " + seatLabel(nextWatch) + " 試試水溫喔，等等大家仔細聽他怎麼表水！"
      };
    }
    return {
      targetId: null,
      relationType: null,
      accuseId: null,
      vouchId: null,
      wolfPits: [],
      goodPits: [],
      hasToxicSlip: false,
      text: fill(flv.openFirst, { next: seatLabel(nextWatch) })
    };
  }

  // 2. Dual-Seer Clash: EXPLICITLY analyze World A vs World B (for bystander non-Seer observers ONLY!)
  if (dualSeerWorlds && dualSeerWorlds.chosenWorld && dualSeerWorlds.rivalWorld && !isSelfSeerDual) {
    const dw = dualSeerWorlds;
    const wA = dw.worldA;
    const wB = dw.worldB;
    const chosen = dw.chosenWorld;
    const sALbl = seatLabel(dw.seerA);
    const sBLbl = seatLabel(dw.seerB);

    const aSecondStr = wA.secondWolf
      ? ("、第二狼坑在 " + seatLabel(wA.secondWolf) + (wA.secondReason ? ("（" + wA.secondReason + "）") : ""))
      : (spReg === "classical" ? "（餘位待後席補明）" : "（餘坑待後置位補充）");
    const bSecondStr = wB.secondWolf
      ? ("、第二狼坑就變成 " + seatLabel(wB.secondWolf) + (wB.secondReason ? ("（" + wB.secondReason + "）") : ""))
      : (spReg === "classical" ? "（餘位待後席補明）" : "（餘坑待後置位補充）");
    const aConflict = wA.conflictReason ? ("——但這條線「" + wA.conflictReason + "」") : "";
    const bConflict = wB.conflictReason ? ("——但這條線「" + wB.conflictReason + "」") : "";

    const goodSidePits = chosen.goodPits
      .filter(function (s) { return s.id !== speaker.id && s.id !== chosen.fakeSeer.id; })
      .slice(0, 2);
    const goodSideText = goodSidePits.length > 0
      ? (spReg === "classical"
        ? ("善席可先認 " + goodSidePits.map(seatLabel).join("、") + "。")
        : ("好人坑可以先認 " + goodSidePits.map(seatLabel).join("、") + "。"))
      : "";
    const leadPrefix = isLateSeat
      ? (leadPhrase + (spReg === "classical" ? "我居末席總覽兩邊狼坑：" : (spReg === "guzheng" ? "晴嵐在末位幫大家理清兩邊脈絡：" : "我在末置位幫全場盤清兩邊狼坑：")))
      : (dualLeadPhrase || ("場上 " + sALbl + " 跟 " + sBLbl + " 對跳明心觀察員，我直接對比兩邊的坑位："));

    const dualText = typeof buildPersonaDualSeerText === "function"
      ? buildPersonaDualSeerText(speaker, {
        day: day,
        leadPrefix: leadPrefix,
        sALbl: sALbl,
        sBLbl: sBLbl,
        aSecondStr: aSecondStr,
        bSecondStr: bSecondStr,
        aConflict: aConflict,
        bConflict: bConflict,
        trustedLbl: seatLabel(chosen.trustedSeer),
        fakeLbl: seatLabel(chosen.fakeSeer),
        goodSideText: goodSideText,
        unspokenNote: unspokenNote,
        signoffPhrase: signoffPhrase
      })
      : (leadPrefix +
        "如果站 " + sALbl + "，" + sBLbl + " 必佔一狼" + aSecondStr + aConflict + "；" +
        "如果改站 " + sBLbl + "，" + sALbl + " 必一狼" + bSecondStr + bConflict + "。" +
        "兩邊盤完我站邊 " + seatLabel(chosen.trustedSeer) + "，" + goodSideText +
        "這輪先把 " + seatLabel(chosen.fakeSeer) + " 請離！" + unspokenNote + signoffPhrase);

    return {
      targetId: chosen.fakeSeer.id,
      relationType: "suspect",
      accuseId: chosen.fakeSeer.id,
      vouchId: chosen.trustedSeer.id,
      standWithSeerId: chosen.trustedSeer.id,
      wolfPits: chosen.wolfPits.map(function (s) { return s.id; }).slice(0, aliveWolfCap),
      goodPits: goodSidePits.map(function (s) { return s.id; }),
      hasToxicSlip: false,
      text: dualText + (tableAnomalyNote ? (" " + tableAnomalyNote.trim()) : "")
    };
  }

  const trustedGoldSetHeu = {};
  if (sjBoard && Array.isArray(sjBoard.trustedGoldIds)) {
    sjBoard.trustedGoldIds.forEach(function (gid) { trustedGoldSetHeu[gid] = true; });
  }
  const spokenFilteredBase = spokenOthers.filter(function (s) {
    if (speaker.role === "witch" && speaker.savedSeatId === s.id) return false;
    if (speaker.role === "seer" && (speaker.checkedHistory || []).some(function (c) { return c.targetId === s.id && !c.isWolf; })) return false;
    return true;
  });
  const spokenNonTrustedGold = spokenFilteredBase.filter(function (s) {
    if (sjBoard && sjBoard.trustedSeerAlive && sjBoard.trustedSeerId === s.id && sjBoard.confidence !== "cautious") return false;
    if (trustedGoldSetHeu[s.id] && (!sjBoard || sjBoard.confidence !== "cautious")) return false;
    return true;
  });
  const spokenSorted = (spokenNonTrustedGold.length > 0 ? spokenNonTrustedGold : spokenFilteredBase).slice().sort(function (a, b) {
    return (speaker.suspicionMap[b.id] || 50) - (speaker.suspicionMap[a.id] || 50);
  });
  const topSpokenSus = spokenSorted[0];
  const allAllySorted = spokenOthers.slice().sort(function (a, b) {
    return (speaker.suspicionMap[b.id] || 50) - (speaker.suspicionMap[a.id] || 50);
  });
  const bestSpokenAlly = allAllySorted[allAllySorted.length - 1];

  // If someone earlier vouched for ME, thank them & map slots cleanly!
  if (vouchOnMe && !priorSeerWolfEv) {
    const vSeat = readSeat(vouchOnMe.speakerId);
    const susCandidate = topSpokenSus && topSpokenSus.id !== vSeat.id ? topSpokenSus : null;
    const susPits = [];
    if (susCandidate) susPits.push(susCandidate.id);
    baseWolfIds.forEach(function (id) {
      if (id !== vSeat.id && susPits.indexOf(id) === -1 && susPits.length < aliveWolfCap) susPits.push(id);
    });
    const spokenPits = susPits.filter(spokeToday);
    const unspokenPitHint = (!spokenPits.length && unspokenOthers.length > 0)
      ? ("目前後置位 " + seatLabel(unspokenOthers[0]) + " 還沒講話，先等後面表水再開狼坑。")
      : (spokenPits.length > 0 ? ("目前前面發言較可疑的狼坑位是 " + formatSeatList(spokenPits).join(" 跟 ") + "。") : "");
    const vouchText = spReg === "classical"
      ? (leadPhrase + "多謝前席 " + seatLabel(vSeat) + " 明察把我放在好人席，觀其推論條理分明，我也先互保 " + seatLabel(vSeat) + "；" + unspokenPitHint + signoffPhrase)
      : (spReg === "guzheng"
        ? (leadPhrase + "謝謝剛才 " + seatLabel(vSeat) + " 願意信任晴嵐，聽你語氣清正誠懇，我也先保 " + seatLabel(vSeat) + "；" + unspokenPitHint + signoffPhrase)
        : (spReg === "poetic"
          ? (leadPhrase + "多謝同窗 " + seatLabel(vSeat) + " 仗義相保，聊得滿投緣的，我這邊也先互保 " + seatLabel(vSeat) + " 站好人坑；" + unspokenPitHint + signoffPhrase)
          : (leadPhrase + "謝謝剛剛前置位 " + seatLabel(vSeat) + " 把我放進好人坑！聽完他剛才的盤法我覺得邏輯順暢，我這邊也先互保 " + seatLabel(vSeat) + " 站好人坑；" + unspokenPitHint + signoffPhrase)));
    return {
      targetId: susCandidate ? susCandidate.id : vouchOnMe.speakerId,
      relationType: susCandidate ? "suspect" : "trust",
      accuseId: susCandidate ? susCandidate.id : null,
      vouchId: vouchOnMe.speakerId,
      wolfPits: susPits,
      goodPits: [vouchOnMe.speakerId],
      hasToxicSlip: false,
      text: vouchText
    };
  }

  // If someone left a Night-1 Last Word pointing out a Wolf or Good ally, react naturally on Day 1!
  const fnIntel = (day === 1) ? (snap ? snap.firstNightIntel : state.match.firstNightIntel) : null;
  if (fnIntel && fnIntel.targetId && fnIntel.targetId !== speaker.id && !priorSeerWolfEv && speaker.team === "good") {
    const fnSp = readSeat(fnIntel.speakerId);
    const fnTgt = readSeat(fnIntel.targetId);
    if (fnTgt && fnTgt.alive) {
      if (fnIntel.isWolf === true) {
        const fnTalked = spokeToday(fnTgt.id);
        return {
          targetId: fnTgt.id,
          relationType: "suspect",
          accuseId: fnTgt.id,
          vouchId: null,
          wolfPits: [fnTgt.id],
          goodPits: baseGoodIds.slice(0, 2),
          hasToxicSlip: false,
          text: leadPhrase + (fnIntel.claimRole === "seer"
            ? ("首夜離席的 " + seatLabel(fnSp) + " 遺言跳明心觀察員指認 " + seatLabel(fnTgt) + " 是狼，" + (fnTalked ? "剛才他講話也沒完全拍清，" : "他今天還沒發言待會聽怎麼接招，") + "我先幫 " + seatLabel(fnTgt) + " 佔定一個狼坑！")
            : ("參考首夜離席的 " + seatLabel(fnSp) + " 遺言提醒，" + cbNote + "我覺得 " + seatLabel(fnTgt) + " 先進檢視狼坑蠻合理的，先聽後面表水，" + signoffPhrase))
        };
      } else if (fnIntel.isWolf === false) {
        return {
          targetId: fnTgt.id,
          relationType: "trust",
          accuseId: null,
          vouchId: fnTgt.id,
          wolfPits: baseWolfIds.slice(0, 2),
          goodPits: [fnTgt.id],
          hasToxicSlip: false,
          text: leadPhrase + "首夜倒牌的 " + seatLabel(fnSp) + " 臨走遺言保過 " + seatLabel(fnTgt) + "，我這輪先把 " + seatLabel(fnTgt) + " 放進偏像好人的坑，待會從後置位找狼坑，" + signoffPhrase
        };
      }
    }
  }

  // v26.6.6 Good-Team Board-Wide True-Seer & Gold-Water Judgment (alive_vs_dead, single_uncontested, and all_dead!)
  if (speaker.team === "good" && !isSelfSeerDual && (!dualSeerWorlds) && sjBoard && sjBoard.hasSeerClaim) {
    // Case 1: Surviving Seer vs Deceased Seer — Good AI explicitly judges who is the True Seer!
    if (sjBoard.mode === "alive_vs_dead") {
      const fakeSurvId = sjBoard.fakeSeerIds && sjBoard.fakeSeerIds[0] ? sjBoard.fakeSeerIds[0] : null;
      const tSeerObj = sjBoard.trustedSeerId ? readSeat(sjBoard.trustedSeerId) : null;
      const goldNames = (sjBoard.trustedGoldIds || []).filter(function (id) { return id !== speaker.id; }).map(function (id) { return seatLabel(readSeat(id)); });
      const goldProtectClause = goldNames.length > 0 ? ("真觀察員留下的金水 " + goldNames.join("、") + " 我明確保進好人坑；") : "";
      if (fakeSurvId && readSeat(fakeSurvId)) {
        const fakeSurvSeat = readSeat(fakeSurvId);
        const wPitsFakeSurv = [fakeSurvId];
        baseWolfIds.forEach(function (id) {
          if (wPitsFakeSurv.indexOf(id) === -1 && wPitsFakeSurv.length < aliveWolfCap) wPitsFakeSurv.push(id);
        });
        return {
          targetId: fakeSurvId,
          relationType: "suspect",
          accuseId: fakeSurvId,
          vouchId: (sjBoard.trustedGoldIds && sjBoard.trustedGoldIds[0] && sjBoard.trustedGoldIds[0] !== speaker.id) ? sjBoard.trustedGoldIds[0] : null,
          wolfPits: wPitsFakeSurv,
          goodPits: (sjBoard.trustedGoldIds || []).filter(function (id) { return id !== speaker.id; }).slice(0, 2),
          hasToxicSlip: false,
          text: leadPhrase + "先把全場真假觀察員判清楚：" + (tSeerObj ? ("已離席的 " + seatLabel(tSeerObj) + " 才是真明心觀察員，") : "") +
            "留場未倒牌的 " + seatLabel(fakeSurvSeat) + " 驗人與存活軌跡明顯不對，我判定他是悍跳假觀察員！" + goldProtectClause +
            "這輪好人別再被帶風向，集中把假觀察員 " + seatLabel(fakeSurvSeat) + " 請離茶席！" + signoffPhrase
        };
      } else if (tSeerObj && sjBoard.trustedSeerAlive) {
        const wCheckId = (sjBoard.trustedWolfIds && sjBoard.trustedWolfIds[0]) || (topSpokenSus && topSpokenSus.id !== tSeerObj.id ? topSpokenSus.id : null) || baseWolfIds[0] || null;
        const wCheckSeat = wCheckId ? readSeat(wCheckId) : null;
        const wPitsStandAlive = wCheckId ? [wCheckId] : [];
        baseWolfIds.forEach(function (id) {
          if (id !== tSeerObj.id && !trustedGoldSetHeu[id] && wPitsStandAlive.indexOf(id) === -1 && wPitsStandAlive.length < aliveWolfCap) {
            wPitsStandAlive.push(id);
          }
        });
        return {
          targetId: wCheckId || tSeerObj.id,
          relationType: wCheckId ? "suspect" : "trust",
          accuseId: wCheckId,
          vouchId: tSeerObj.id,
          standWithSeerId: tSeerObj.id,
          wolfPits: wPitsStandAlive,
          goodPits: [tSeerObj.id].concat((sjBoard.trustedGoldIds || []).filter(function (id) { return id !== speaker.id && id !== tSeerObj.id; })).slice(0, 3),
          hasToxicSlip: false,
          text: leadPhrase + "我先把誰是真觀察員定調：對照前輪紀錄，我判定留場的 " + seatLabel(tSeerObj) + " 才是真明心觀察員！" + goldProtectClause +
            (wCheckSeat ? ("這輪順著真觀察員視角，狼坑優先鎖定 " + seatLabel(wCheckSeat) + "！") : ("待會聽完後置位表水集中出外置位狼坑！")) + signoffPhrase
        };
      }
    }

    // Case 2: Single Uncontested Seer (handles BOTH Wolf-Check AND Gold-Water!)
    if (sjBoard.mode === "single_uncontested") {
      if (sjBoard.fakeSeerIds && sjBoard.fakeSeerIds[0] && readSeat(sjBoard.fakeSeerIds[0])) {
        const expSolo = readSeat(sjBoard.fakeSeerIds[0]);
        return {
          targetId: expSolo.id,
          relationType: "suspect",
          accuseId: expSolo.id,
          vouchId: baseGoodIds[0] || null,
          wolfPits: [expSolo.id],
          goodPits: baseGoodIds.slice(0, 2),
          hasToxicSlip: false,
          text: leadPhrase + sjBoard.reasonSummary + "！就算場上暫時沒人對跳，" + seatLabel(expSolo) + " 也絕對是假觀察員，這輪好人直接集火投 " + seatLabel(expSolo) + "！" + signoffPhrase
        };
      }
      const soloSeer = sjBoard.trustedSeerId ? readSeat(sjBoard.trustedSeerId) : null;
      if (soloSeer && soloSeer.alive) {
        const soloWolfId = (priorSeerWolfEv && priorSeerWolfEv.speakerId === soloSeer.id && priorSeerWolfEv.checkedWolfId)
          ? priorSeerWolfEv.checkedWolfId
          : ((sjBoard.trustedWolfIds && sjBoard.trustedWolfIds[0]) || null);
        const soloGoldIds = (sjBoard.trustedGoldIds || []).filter(function (id) { return id !== speaker.id; });
        const soloGoldSeat = soloGoldIds[0] ? readSeat(soloGoldIds[0]) : null;
        const isCautiousSolo = Boolean(sjBoard.confidence === "cautious" || (speaker.deductionStyle === "skeptical" && unspokenOthers.length > 0 && day === 1));

        if (soloWolfId && readSeat(soloWolfId)) {
          const sTarget = readSeat(soloWolfId);
          const targetAlreadyAnswered = spokenIdsToday.indexOf(soloWolfId) !== -1;
          const goldBit = soloGoldSeat ? ("同時把金水 " + seatLabel(soloGoldSeat) + " 保護在好人坑，") : "";
          if (isCautiousSolo && speaker.deductionStyle === "skeptical") {
            const claimerSeemsPushy = Boolean((priorSeerWolfEv && priorSeerWolfEv.hasToxicSlip) || (speaker.suspicionMap[soloSeer.id] || 50) >= 62);
            const pickSusId = claimerSeemsPushy ? soloSeer.id : sTarget.id;
            return {
              targetId: pickSusId,
              relationType: "suspect",
              accuseId: pickSusId,
              vouchId: claimerSeemsPushy ? null : soloSeer.id,
              standWithSeerId: claimerSeemsPushy ? null : soloSeer.id,
              wolfPits: claimerSeemsPushy ? [soloSeer.id, sTarget.id] : [sTarget.id],
              goodPits: claimerSeemsPushy ? [] : [soloSeer.id].concat(soloGoldIds).slice(0, 2),
              hasToxicSlip: false,
              text: leadPhrase + (claimerSeemsPushy
                ? ("雖然目前只有 " + seatLabel(soloSeer) + " 單邊跳觀察員查殺 " + seatLabel(sTarget) + "，但他語氣偏急且久活無護航，我先留疑防單邊狼悍跳！")
                : ("目前場上僅 " + seatLabel(soloSeer) + " 起跳明心觀察員查殺 " + seatLabel(sTarget) + "，在後置位開出對跳前我暫認 " + seatLabel(soloSeer) + " 為真觀察員，" + goldBit + (targetAlreadyAnswered ? ("剛才 " + seatLabel(sTarget) + " 辯解仍有破綻，先記首出狼坑！") : ("先等 " + seatLabel(sTarget) + " 與後置位表水確認有無對跳！")))) + signoffPhrase
            };
          }
          return {
            targetId: soloWolfId,
            relationType: "suspect",
            accuseId: soloWolfId,
            vouchId: soloSeer.id,
            standWithSeerId: soloSeer.id,
            wolfPits: [soloWolfId],
            goodPits: [soloSeer.id].concat(soloGoldIds).slice(0, 3),
            hasToxicSlip: false,
            text: leadPhrase + "目前全場只有 " + seatLabel(soloSeer) + " 起跳明心觀察員且無人對跳，好人陣營我判定認 " + seatLabel(soloSeer) + " 是真觀察員！" + goldBit +
              "他報出 " + seatLabel(sTarget) + " 查殺，" + (targetAlreadyAnswered ? "剛才表水也壓不住疑點，" : "待會聽完表水若無真預反撲，") +
              "這輪我們集中跟著真觀察員把 " + seatLabel(sTarget) + " 請離！" + signoffPhrase
          };
        }

        if (soloGoldSeat) {
          const outSus = (topSpokenSus && topSpokenSus.id !== soloSeer.id && !trustedGoldSetHeu[topSpokenSus.id])
            ? topSpokenSus
            : (baseWolfIds.find(function (id) { return id !== soloSeer.id && !trustedGoldSetHeu[id]; })
              ? readSeat(baseWolfIds.find(function (id) { return id !== soloSeer.id && !trustedGoldSetHeu[id]; }))
              : null);
          const outPits = outSus ? [outSus.id] : [];
          baseWolfIds.forEach(function (id) {
            if (id !== soloSeer.id && !trustedGoldSetHeu[id] && outPits.indexOf(id) === -1 && outPits.length < aliveWolfCap) {
              outPits.push(id);
            }
          });
          return {
            targetId: outSus ? outSus.id : soloGoldSeat.id,
            relationType: outSus ? "suspect" : "trust",
            accuseId: outSus ? outSus.id : null,
            vouchId: soloGoldSeat.id,
            standWithSeerId: soloSeer.id,
            wolfPits: outPits,
            goodPits: [soloSeer.id, soloGoldSeat.id],
            hasToxicSlip: false,
            text: leadPhrase + (isCautiousSolo
              ? ("目前場上僅 " + seatLabel(soloSeer) + " 單邊起跳觀察員並發給 " + seatLabel(soloGoldSeat) + " 金水，在無人對跳前我暫認 " + seatLabel(soloSeer) + " 為真觀察員、把金水 " + seatLabel(soloGoldSeat) + " 保進好人坑，同時留意後置位有無真預藏牌。")
              : ("目前全場就 " + seatLabel(soloSeer) + " 一人起跳明心觀察員，我明確判定認 " + seatLabel(soloSeer) + " 為真觀察員！他發給 " + seatLabel(soloGoldSeat) + " 的金水我們直接保進鐵好人坑，絕不誤傷金水。")) +
              (outSus ? ("排除觀察員與金水後，外置位狼坑我重點檢視 " + seatLabel(outSus) + "！") : ("接下來我們從外置位發言找狼坑！" + unspokenNote)) + signoffPhrase
          };
        }
      }
    }

    // Case 3: All Seers dead — honor martyred True Seer's Gold-Water & Wolf-Check!
    if (sjBoard.mode === "all_dead" && sjBoard.trustedSeerId) {
      const deadTrueS = readSeat(sjBoard.trustedSeerId);
      const deadWolfId = (sjBoard.trustedWolfIds && sjBoard.trustedWolfIds[0]) || null;
      const deadGoldId = (sjBoard.trustedGoldIds || []).find(function (id) { return id !== speaker.id; }) || null;
      if (deadTrueS && (deadWolfId || deadGoldId)) {
        const pickW = deadWolfId || (topSpokenSus ? topSpokenSus.id : (baseWolfIds[0] || null));
        const pickWSeat = pickW ? readSeat(pickW) : null;
        return {
          targetId: pickW || deadGoldId,
          relationType: pickW ? "suspect" : "trust",
          accuseId: pickW,
          vouchId: deadGoldId,
          wolfPits: pickW ? [pickW] : [],
          goodPits: deadGoldId ? [deadGoldId] : baseGoodIds.slice(0, 2),
          hasToxicSlip: false,
          text: leadPhrase + "雖然觀察員已離席，但我們必須認準 " + seatLabel(deadTrueS) + " 才是本局真明心觀察員！" +
            (deadGoldId ? ("他留下的金水 " + seatLabel(readSeat(deadGoldId)) + " 鐵定保進好人坑；") : "") +
            (pickWSeat ? ("這輪延續真觀察員遺志，集中把狼坑 " + seatLabel(pickWSeat) + " 請離！") : "") + signoffPhrase
        };
      }
    }
  }

  // Witch / Hunter / Guard / Elder counter-claim clash on the table!
  const alivePoolBlind = snap ? snap.aliveSeats : state.match.seats.filter(function (s) { return s.alive; });
  const witchClaimants = alivePoolBlind.filter(function (s) { return s.claimedRole === "witch"; });
  const hunterClaimants = alivePoolBlind.filter(function (s) { return s.claimedRole === "hunter"; });
  const guardClaimants = alivePoolBlind.filter(function (s) { return s.claimedRole === "guard"; });
  const elderClaimants = alivePoolBlind.filter(function (s) { return s.claimedRole === "elder"; });
  if (witchClaimants.length >= 2 || hunterClaimants.length >= 2 || guardClaimants.length >= 2 || elderClaimants.length >= 2) {
    const pair = witchClaimants.length >= 2 ? witchClaimants : (hunterClaimants.length >= 2 ? hunterClaimants : (guardClaimants.length >= 2 ? guardClaimants : elderClaimants));
    const clashRoleName = witchClaimants.length >= 2 ? "滴水奉茶師" : (hunterClaimants.length >= 2 ? "直心糾察長" : (guardClaimants.length >= 2 ? "護心守衛" : "清心長老"));
    const sortedPair = pair.slice().sort(function (a, b) {
      return (speaker.suspicionMap[b.id] || 50) - (speaker.suspicionMap[a.id] || 50);
    });
    const susOne = sortedPair[0];
    const trustOne = sortedPair[1];
    const extraPit = spokenSorted.find(function (s) { return s.id !== susOne.id && s.id !== trustOne.id; });
    return {
      targetId: susOne.id,
      relationType: "suspect",
      accuseId: susOne.id,
      vouchId: trustOne.id,
      wolfPits: extraPit ? [susOne.id, extraPit.id] : [susOne.id],
      goodPits: [trustOne.id],
      hasToxicSlip: false,
      text: leadPhrase + "全場注意！剛才 " + seatLabel(pair[0]) + " 跟 " + seatLabel(pair[1]) + " 對跳了" + clashRoleName + "，這兩位必一好一狼！對比前面發言的誠懇度，我先把 " + seatLabel(trustOne) + " 放好人坑、把 " + seatLabel(susOne) + (extraPit ? (" 跟較可疑的 " + seatLabel(extraPit)) : "") + " 畫進狼坑，這輪先出 " + seatLabel(susOne) + "！" + signoffPhrase
    };
  }

  // Sole uncontested God rallying without a settled Seer line
  const soleLead = (slotPlan && slotPlan.soleGodLead) ? slotPlan.soleGodLead : null;
  if (
    soleLead &&
    speaker.team === "good" &&
    !dualSeerWorlds &&
    !priorSeerWolfEv &&
    soleLead.targetId &&
    soleLead.godSeatId &&
    soleLead.targetId !== speaker.id &&
    soleLead.godSeatId !== speaker.id
  ) {
    const gLeadSeat = readSeat(soleLead.godSeatId);
    const tLeadSeat = readSeat(soleLead.targetId);
    const isSelfProtectedTgt = Boolean(
      (speaker.role === "seer" && (speaker.checkedHistory || []).some(function (c) { return c.targetId === soleLead.targetId && !c.isWolf; })) ||
      (speaker.role === "witch" && speaker.savedSeatId === soleLead.targetId && !(slotPlan && slotPlan.silverWaterUnlocked))
    );
    if (gLeadSeat && gLeadSeat.alive && tLeadSeat && tLeadSeat.alive && !isSelfProtectedTgt) {
      const godRoleTitle = (soleLead.godRole && typeof ROLE_DEFS !== "undefined" && ROLE_DEFS[soleLead.godRole])
        ? ROLE_DEFS[soleLead.godRole].name
        : "明確神職";
      const rallyWolfPits = [tLeadSeat.id];
      baseWolfIds.forEach(function (id) {
        if (id !== gLeadSeat.id && rallyWolfPits.indexOf(id) === -1 && rallyWolfPits.length < aliveWolfCap) {
          rallyWolfPits.push(id);
        }
      });
      const rallyGoodPits = [gLeadSeat.id];
      baseGoodIds.forEach(function (id) {
        if (id !== tLeadSeat.id && rallyGoodPits.indexOf(id) === -1 && rallyGoodPits.length < 3) {
          rallyGoodPits.push(id);
        }
      });
      return {
        targetId: tLeadSeat.id,
        relationType: "suspect",
        accuseId: tLeadSeat.id,
        vouchId: gLeadSeat.id,
        wolfPits: rallyWolfPits,
        goodPits: rallyGoodPits,
        hasToxicSlip: false,
        text: leadPhrase + tableAnomalyNote + "目前場上還沒有定案的觀察員線，前置位站出來的唯一" + godRoleTitle + " " + seatLabel(gLeadSeat) + " 明確點推 " + seatLabel(tLeadSeat) + "，我先接手這面號令旗！這輪好人先把 " + seatLabel(gLeadSeat) + " 放好人坑、跟票檢視 " + seatLabel(tLeadSeat) + "。" + lowGodNote + unspokenNote + signoffPhrase
      };
    }
  }

  // Acknowledge earlier God claim (when uncontested)
  const latestGodEv = priorGodClaims.length > 0 ? priorGodClaims[priorGodClaims.length - 1] : null;
  const latestGodSeat = latestGodEv ? readSeat(latestGodEv.speakerId) : null;
  if (latestGodEv && latestGodSeat && ROLE_DEFS[latestGodEv.claimRole]) {
    const gEv = latestGodEv;
    const gSeat = latestGodSeat;
    const gRoleName = ROLE_DEFS[gEv.claimRole].name;
    const otherTarget = topSpokenSus && topSpokenSus.id !== gSeat.id
      ? topSpokenSus
      : (spokenOthers.find(function (s) { return s.id !== gSeat.id; }) || null);
    if (speaker.deductionStyle === "gullible") {
      return {
        targetId: gSeat.id,
        relationType: "trust",
        accuseId: (otherTarget && (speaker.suspicionMap[otherTarget.id] || 50) >= 56) ? otherTarget.id : null,
        vouchId: gSeat.id,
        wolfPits: otherTarget ? [otherTarget.id] : [],
        goodPits: [gSeat.id],
        hasToxicSlip: false,
        text: leadPhrase + "前置位 " + seatLabel(gSeat) + " 都直接亮出" + gRoleName + "還沒人對跳，我先把 " + seatLabel(gSeat) + " 放好人坑喔！" +
          (otherTarget ? ("目前狼坑我會多看剛剛講過的 " + seatLabel(otherTarget) + "，") : "") + unspokenNote + signoffPhrase
      };
    } else {
      const susG = gEv.hasToxicSlip;
      const pickSusId = susG ? gSeat.id : ((otherTarget && (speaker.suspicionMap[otherTarget.id] || 50) >= 56) ? otherTarget.id : null);
      return {
        targetId: susG ? gSeat.id : (pickSusId || gSeat.id),
        relationType: susG ? "suspect" : "trust",
        accuseId: pickSusId,
        vouchId: susG ? null : gSeat.id,
        wolfPits: pickSusId ? [pickSusId] : [],
        goodPits: susG ? [] : [gSeat.id],
        hasToxicSlip: false,
        text: leadPhrase + "雖然前置位 " + seatLabel(gSeat) + " 跳了" + gRoleName + "，我先不盲信也不排斥，要聽完後置位沒反對才算坐實好人坑。" +
          (otherTarget ? ("目前比較在意已經講過的 " + seatLabel(otherTarget) + "，暫留觀察狼坑。") : unspokenNote) + signoffPhrase
      };
    }
  }

  // COMPREHENSIVE SPOKEN-ONLY SLOT SYNTHESIS (strictly never criticizes unspoken players!)
  if (spokenOthers.length >= 2) {
    const goodSlots = [];
    if (bestSpokenAlly && (speaker.suspicionMap[bestSpokenAlly.id] || 50) <= 52) goodSlots.push(bestSpokenAlly);
    baseGoodIds.forEach(function (id) {
      const s = readSeat(id);
      if (s && s.alive && s.id !== speaker.id && spokeToday(id) && goodSlots.every(function (x) { return x.id !== id; })) {
        goodSlots.push(s);
      }
    });
    const spokenWolfCands = spokenSorted.filter(function (s) {
      return goodSlots.every(function (g) { return g.id !== s.id; });
    });
    const wolfSlots = spokenWolfCands.slice(0, aliveWolfCap);
    const topSus = wolfSlots[0] || topSpokenSus;
    const secSus = wolfSlots[1] || null;
    const goodText = goodSlots.length > 0
      ? (spReg === "classical"
        ? (goodSlots.slice(0, 2).map(seatLabel).join("、") + " 剛才陳詞穩重，我先列在好人席；")
        : (spReg === "guzheng"
          ? (goodSlots.slice(0, 2).map(seatLabel).join("、") + " 語氣清朗真誠，晴嵐先放好人席；")
          : (spReg === "poetic"
            ? (goodSlots.slice(0, 2).map(seatLabel).join("、") + " 說法坦蕩，我先放進好人坑；")
            : (goodSlots.slice(0, 2).map(seatLabel).join("、") + " 前面講話比較誠懇，我先放進好人坑；"))))
      : "";
    const wolfText = wolfSlots.length > 0
      ? (spReg === "classical"
        ? ("對照前面已發言的幾位，狼坑首推 " + wolfSlots.map(seatLabel).join(" 與 ") + "。")
        : (spReg === "guzheng"
          ? ("細聽前面幾位的語氣，比較失調的狼坑落在 " + wolfSlots.map(seatLabel).join(" 與 ") + "。")
          : (spReg === "poetic"
            ? ("細品前面幾番對答，阿竹重點圈定的狼坑是 " + wolfSlots.map(seatLabel).join(" 跟 ") + "。")
            : ("目前前面講過的人裡，狼坑我重點圈 " + wolfSlots.map(seatLabel).join(" 跟 ") + "。"))))
      : "";
    const openPrefix = isLateSeat
      ? (leadPhrase + (spReg === "classical" ? "我在末席幫大家總覽全場是非：" : (spReg === "guzheng" ? "晴嵐在末位收束一下前面的脈絡：" : "我在末置位幫大家總結前面坑位：")))
      : (leadPhrase + cbNote);

    if (!isLateSeat && lengthTier === "concise" && typeof buildPersonaConciseTurnText === "function" && (!dualSeerWorlds || !dualSeerWorlds.hasDualSeer)) {
      const mSeedC = (snap && typeof snap.matchStyleSeed === "number") ? snap.matchStyleSeed : 0;
      const cSeed = Math.abs(speaker.id * 23 + day * 17 + spokenOthers.length * 11 + mSeedC * 7);
      const nextLblC = unspokenOthers && unspokenOthers[0] ? seatLabel(unspokenOthers[0]) : "";
      if (topSus && (speaker.suspicionMap[topSus.id] || 50) >= 54) {
        const archPool = goodSlots[0] ? ["snipe", "contrast", "probe"] : ["snipe", "probe"];
        const chosenArch = archPool[cSeed % archPool.length];
        const conciseTxt = buildPersonaConciseTurnText(speaker, {
          archetype: chosenArch,
          susLabel: seatLabel(topSus),
          secLabel: secSus ? seatLabel(secSus) : "",
          allyLabel: goodSlots[0] ? seatLabel(goodSlots[0]) : "",
          nextLabel: nextLblC,
          seed: cSeed
        });
        if (conciseTxt) {
          return {
            targetId: topSus.id,
            relationType: "suspect",
            accuseId: topSus.id,
            vouchId: (chosenArch === "contrast" && goodSlots[0]) ? goodSlots[0].id : null,
            wolfPits: wolfSlots.map(function (s) { return s.id; }),
            goodPits: goodSlots.map(function (s) { return s.id; }).slice(0, 2),
            hasToxicSlip: false,
            lengthTier: "concise",
            text: conciseTxt
          };
        }
      } else if (goodSlots.length > 0) {
        const secondWatch = spokenSorted.find(function (s) { return s.id !== goodSlots[0].id; });
        const archG = (cSeed % 3 === 0 && secondWatch) ? "probe" : "cosign";
        const conciseG = buildPersonaConciseTurnText(speaker, {
          archetype: archG,
          susLabel: secondWatch ? seatLabel(secondWatch) : "",
          allyLabel: seatLabel(goodSlots[0]),
          nextLabel: nextLblC,
          seed: cSeed
        });
        if (conciseG) {
          return {
            targetId: goodSlots[0].id,
            relationType: "trust",
            accuseId: null,
            vouchId: goodSlots[0].id,
            wolfPits: secondWatch ? [secondWatch.id] : [],
            goodPits: [goodSlots[0].id],
            hasToxicSlip: false,
            lengthTier: "concise",
            text: conciseG
          };
        }
      }
    }

    if (topSus && (speaker.suspicionMap[topSus.id] || 50) >= 54) {
      const focusTail = spReg === "classical"
        ? ("這輪我這票先指 " + seatLabel(topSus) + (secSus ? ("，並留意 " + seatLabel(secSus)) : "") + "。")
        : (spReg === "guzheng"
          ? ("這輪晴嵐的焦點先落在 " + seatLabel(topSus) + (secSus ? ("，同時留意 " + seatLabel(secSus)) : "") + "。")
          : ("這輪我的焦點先掛在 " + seatLabel(topSus) + (secSus ? ("，順便緊盯 " + seatLabel(secSus)) : "") + "。"));
      return {
        targetId: topSus.id,
        relationType: "suspect",
        accuseId: topSus.id,
        vouchId: goodSlots[0] ? goodSlots[0].id : null,
        wolfPits: wolfSlots.map(function (s) { return s.id; }),
        goodPits: goodSlots.map(function (s) { return s.id; }).slice(0, 2),
        hasToxicSlip: false,
        text: openPrefix + goodText + (prevVoteNote ? prevVoteNote : "") + tableAnomalyNote + wolfText + focusTail + lowGodNote + unspokenNote + signoffPhrase
      };
    }
    if (goodSlots.length > 0) {
      const secondWatch = spokenSorted.find(function (s) { return s.id !== goodSlots[0].id; });
      return {
        targetId: goodSlots[0].id,
        relationType: "trust",
        accuseId: null,
        vouchId: goodSlots[0].id,
        wolfPits: secondWatch ? [secondWatch.id] : [],
        goodPits: [goodSlots[0].id],
        hasToxicSlip: false,
        text: openPrefix + goodText + tableAnomalyNote +
          (secondWatch ? (seatLabel(secondWatch) + " 的立場還不夠明朗我先保留一半疑點，") : "") +
          lowGodNote + unspokenNote + signoffPhrase
      };
    }
  }

  // v17.0 阿朗招牌習慣：「逢跳必詰」——好人見前置位亮神職必先壓力測試挑毛病（但避開零矛盾唯一明神）
  if (speaker.name === "阿朗" && speaker.role !== "seer" && Array.isArray(priorGodClaims) && priorGodClaims.length > 0 && !dualSeerWorlds) {
    const soleGodMapH = (slotPlan && slotPlan.soleGodMap) || {};
    const claimedEv = priorGodClaims.find(function (ev) {
      return ev && !(soleGodMapH[ev.speakerId] && !ev.hasToxicSlip && !ev.contradiction);
    });
    const claimedSeat = claimedEv ? readSeat(claimedEv.speakerId) : null;
    if (claimedSeat && claimedSeat.alive && claimedSeat.id !== speaker.id) {
      const clubBanter = typeof buildPersonaClubAndHabitInsert === "function"
        ? buildPersonaClubAndHabitInsert(speaker, ctx, claimedSeat, "suspect")
        : "";
      return {
        targetId: claimedSeat.id,
        relationType: "suspect",
        accuseId: claimedSeat.id,
        vouchId: null,
        wolfPits: [claimedSeat.id],
        goodPits: [],
        hasToxicSlip: false,
        text: leadPhrase + clubBanter + "先別急著全信跳牌，我慣例先對 " + seatLabel(claimedSeat) + " 做個壓力測試：你亮身分這條線還缺佐證，待會交代清楚我才放行！" + unspokenNote
      };
    }
  }

  if (topSpokenSus && (speaker.suspicionMap[topSpokenSus.id] || 50) >= 56) {
    const clubHabitNote = typeof buildPersonaClubAndHabitInsert === "function"
      ? buildPersonaClubAndHabitInsert(speaker, ctx, topSpokenSus, "suspect")
      : "";
    return {
      targetId: topSpokenSus.id,
      relationType: "suspect",
      accuseId: topSpokenSus.id,
      vouchId: null,
      wolfPits: [topSpokenSus.id],
      goodPits: bestSpokenAlly && bestSpokenAlly.id !== topSpokenSus.id ? [bestSpokenAlly.id] : [],
      hasToxicSlip: false,
      text: (prevVoteNote ? (prevVoteNote + "而且") : (leadPhrase + cbNote)) +
        clubHabitNote + fill(flv.goodSus, { t: seatLabel(topSpokenSus) }) + unspokenNote
    };
  }

  if (bestSpokenAlly) {
    const clubAllyNote = typeof buildPersonaClubAndHabitInsert === "function"
      ? buildPersonaClubAndHabitInsert(speaker, ctx, bestSpokenAlly, "trust")
      : "";
    return {
      targetId: bestSpokenAlly.id,
      relationType: "trust",
      accuseId: null,
      vouchId: bestSpokenAlly.id,
      wolfPits: [],
      goodPits: [bestSpokenAlly.id],
      hasToxicSlip: false,
      text: leadPhrase + clubAllyNote + fill(flv.goodAlly, {
        t: seatLabel(bestSpokenAlly),
        tail: (unspokenNote || ("目前後置位還沒發言完，我先把 " + seatLabel(bestSpokenAlly) + " 放好人坑，" + signoffPhrase))
      })
    };
  }

  return {
    targetId: null,
    relationType: null,
    accuseId: null,
    vouchId: null,
    wolfPits: [],
    goodPits: [],
    hasToxicSlip: false,
    text: fill(flv.openFirst, { next: seatLabel(unspokenOthers[0] || aliveOthers[0]) })
  };
}

// Strictly Causal, Vividly In-Character Three-Goodness Deduction Speeches (Blind-View Enforced)!
function sanitizeSpeechMeta(speaker, out, snapArg) {
  if (!out || !speaker) return out;
  const readSeat = (snapArg && typeof snapArg.getSeat === "function") ? snapArg.getSeat : getSeat;
  const isAliveOther = function (id) {
    if (!id || id === speaker.id) return false;
    const s = readSeat(id);
    return Boolean(s && s.alive);
  };
  if (out.accuseId && !isAliveOther(out.accuseId)) {
    if (out.targetId === out.accuseId) out.targetId = null;
    out.accuseId = null;
  }
  if (out.vouchId && (!isAliveOther(out.vouchId) || out.vouchId === out.accuseId)) {
    if (out.targetId === out.vouchId) out.targetId = out.accuseId || null;
    out.vouchId = null;
  }
  if (out.standWithSeerId && (out.standWithSeerId === speaker.id || out.standWithSeerId === out.accuseId || out.claimSeer || out.claimRole === "seer" || !isAliveOther(out.standWithSeerId))) {
    out.standWithSeerId = null;
  }
  if (out.targetId && !isAliveOther(out.targetId)) {
    out.targetId = out.accuseId || out.vouchId || null;
  }
  if (!out.accuseId && !out.vouchId && !out.targetId) {
    out.relationType = null;
  }

  const seatTotalMeta = (snapArg && typeof snapArg.totalSeats === "number" && snapArg.totalSeats > 0)
    ? snapArg.totalSeats
    : ((typeof state !== "undefined" && state.match && Array.isArray(state.match.seats) && state.match.seats.length > 0) ? state.match.seats.length : 8);
  const wolfTotalCap = Math.max(2, Math.min(4, typeof getInitialWolfCount === "function" ? getInitialWolfCount(seatTotalMeta) : 2));
  const cleanWolves = [];
  if (out.accuseId && isAliveOther(out.accuseId)) cleanWolves.push(out.accuseId);
  (Array.isArray(out.wolfPits) ? out.wolfPits : []).forEach(function (id) {
    if (isAliveOther(id) && id !== out.vouchId && cleanWolves.indexOf(id) === -1 && cleanWolves.length < wolfTotalCap) {
      cleanWolves.push(id);
    }
  });
  out.wolfPits = cleanWolves;

  const cleanGoods = [];
  if (out.vouchId && isAliveOther(out.vouchId) && cleanWolves.indexOf(out.vouchId) === -1) cleanGoods.push(out.vouchId);
  (Array.isArray(out.goodPits) ? out.goodPits : []).forEach(function (id) {
    if (isAliveOther(id) && cleanWolves.indexOf(id) === -1 && cleanGoods.indexOf(id) === -1 && cleanGoods.length < 3) {
      cleanGoods.push(id);
    }
  });
  out.goodPits = cleanGoods;

  if (out.text && typeof applyDifficultyTerminology === "function") {
    out.text = applyDifficultyTerminology(out.text, null, snapArg || null);
  }
  if (out.text && typeof fixGenderHonorificMismatch === "function") {
    const seatsRef = (snapArg && Array.isArray(snapArg.seats)) ? snapArg.seats : null;
    out.text = fixGenderHonorificMismatch(out.text, seatsRef);
  }
  if (out.text && typeof stripDialogueParentheses === "function") {
    out.text = stripDialogueParentheses(out.text);
  }

  // v16.0 Match Point (<= 28 chars) & Blitz (<= 22 chars) speech length enforcement
  const capLimit = (snapArg && typeof snapArg.speechCharCap === "number" && snapArg.speechCharCap > 0)
    ? snapArg.speechCharCap
    : (typeof getActiveSpeechCharLimit === "function" ? getActiveSpeechCharLimit() : 0);
  if (capLimit > 0 && out.text && out.text.length > capLimit) {
    out.text = typeof clampSpeechToCharLimit === "function"
      ? clampSpeechToCharLimit(out.text, capLimit)
      : (out.text.slice(0, Math.max(1, capLimit - 1)) + "。");
  }

  return out;
}

function buildHeuristicAiSpeech(speaker) {
  const ctx = buildSpeechContext(speaker);
  const lengthTier = typeof determineSpeechLengthTier === "function" ? determineSpeechLengthTier(speaker, ctx) : "standard";
  const res = tryDefendOrCounterClaim(speaker, ctx)
    || tryRoleSpecificSpeech(speaker, ctx)
    || buildGoodTeamDeductionSpeech(speaker, ctx);
  if (res && res.text && ctx && ctx.playerAnchorOnMe && res.text.indexOf(ctx.playerAnchorOnMe) === -1) {
    res.text = "你剛才問「" + ctx.playerAnchorOnMe + "」，我正面回答你：" + res.text;
  }
  if (res && res.text && ctx && ctx.stateTag === "ENDGAME" && lengthTier !== "brief") {
    const aliveCnt = (ctx.speechStateInfo && ctx.speechStateInfo.aliveCount) || 6;
    const remWolves = Math.max(1, (ctx.slotPlan && ctx.slotPlan.aliveWolfSlots) || 1);
    if (res.text.length <= 95 && res.text.indexOf("輪次") === -1 && res.text.indexOf("殘局") === -1) {
      res.text = "殘局只剩" + aliveCnt + "人約" + remWolves + "狼，容錯輪次很緊，" + res.text;
    }
  }
  if (res && res.text) {
    res.text = enforceUniqueRoundOpener(res.text, speaker, ctx);
  }
  if (res && !res.lengthTier) res.lengthTier = lengthTier;
  if (typeof antiCheatMonitor !== "undefined" && speaker) {
    antiCheatMonitor.recordDecision("day_speech", speaker.id, "盲視發言推理完成");
  }
  return sanitizeSpeechMeta(speaker, res, ctx && ctx.snap);
}

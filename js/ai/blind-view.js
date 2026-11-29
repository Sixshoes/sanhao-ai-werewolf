/**
 * v9.0 零洩漏反作弊資訊隔離防火牆（Epistemic Blind-View Firewall）
 *
 * 設計原則：
 * 1. 每位 AI 代理人（發言、公投、夜晚行動、警長競選與移交、獵人開槍、遺言、外部 LLM 提示詞）
 *    僅能讀取經由 createBlindMatchSnapshot(viewerSeat, opts) 投影出的「盲視快照（Blind View）」。
 * 2. 嚴格資訊邊界（Zero Hidden-Info Leaks）：
 *    - 絕不暴露其他人的底牌（role / team / isElder / isWolfKing / fakeSeer）。
 *    - 絕不暴露其他人的私密狀態（checkedHistory / savedSeatId / purifiedSeatId / suspicionMap / ironFollowPlayer）。
 *    - 絕不暴露未揭露的心虛脈搏（microPulse 僅於 microPulseRevealed 或該席 sweatExposed 時可見）。
 *    - 絕不暴露底層上帝資料（nightArchive / nightState / playerKnownRoles / wolfGodMarks / 秘密系統日誌）。
 *    - 絕不透過玩家私密矛盾提示（player_private contradiction）側漏玩家底牌或驗人結果給 AI。
 * 3. 合法有限視野（嚴守狼人殺規則）：
 *    - 酸民狼僅知「誰是狼同伴（isWolfMate / knownTeam）」，但絕對不知道好人陣營中誰是真神職或真書院生。
 *    - 明心觀察員僅知自己親查（checkedHistory）過對象的陣營（wolf / good）。
 *    - 滴水奉茶師僅知自己親救（savedSeatId）對象為銀水，且僅於 NIGHT_WITCH 且尚有暖心茶時得知當夜遇襲席位。
 *    - 護心守衛僅知自己上一晚守護的目標（lastGuardTargetId）。
 * 4. 執行期 Proxy 陷阱與 LLM Prompt 掃描守衛：
 *    - 任何越權存取私有欄位都會被 antiCheatMonitor 攔截並記錄（嚴格測試模式下立即拋錯）。
 */
"use strict";

const BLIND_FORBIDDEN_OTHER_FIELDS = Object.freeze({
  role: true,
  team: true,
  isElder: true,
  isWolfKing: true,
  fakeSeer: true,
  fakeCheckedIds: true,
  fakeSeerLedger: true,
  checkedHistory: true,
  wolfKnifeHistory: true,
  guardHistory: true,
  witchNightLedger: true,
  savedSeatId: true,
  savedDay: true,
  purifiedSeatId: true,
  purifiedDay: true,
  suspicionMap: true,
  ironFollowPlayer: true,
  witchAnnouncedSave: true,
  witchAnnouncedPurify: true,
  hunterAnnounced: true,
  guardAnnounced: true,
  elderAnnounced: true
});

const antiCheatMonitor = {
  enabled: true,
  strictThrow: false,
  stats: {
    blindViewsIssued: 0,
    decisionsAudited: 0,
    promptAuditsPassed: 0,
    promptAuditsBlocked: 0,
    violationsBlocked: 0,
    byModule: {}
  },
  recentEvents: [],
  maxEvents: 24,

  resetMatch: function () {
    this.stats = {
      blindViewsIssued: 0,
      decisionsAudited: 0,
      promptAuditsPassed: 0,
      promptAuditsBlocked: 0,
      violationsBlocked: 0,
      byModule: {}
    };
    this.recentEvents = [];
  },

  _nowTimeStr: function () {
    const d = new Date();
    const pad = function (n) { return n < 10 ? ("0" + n) : String(n); };
    return pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
  },

  recordDecision: function (moduleName, viewerId, detail) {
    if (!this.enabled) return;
    const mod = String(moduleName || "unknown");
    this.stats.decisionsAudited += 1;
    this.stats.byModule[mod] = (this.stats.byModule[mod] || 0) + 1;
    this.recentEvents.unshift({
      time: this._nowTimeStr(),
      module: mod,
      viewerId: viewerId || 0,
      ok: true,
      detail: String(detail || "盲視快照隔離通過")
    });
    if (this.recentEvents.length > this.maxEvents) {
      this.recentEvents.length = this.maxEvents;
    }
  },

  recordViolation: function (viewerId, targetId, prop, moduleName) {
    this.stats.violationsBlocked += 1;
    const msg = "ANTI_CHEAT_VIOLATION[" + (moduleName || "blind_view") + "]: viewer #" + viewerId +
      " attempted illegal read of ." + String(prop) + " on seat #" + targetId;
    this.recentEvents.unshift({
      time: this._nowTimeStr(),
      module: String(moduleName || "blind_view"),
      viewerId: viewerId || 0,
      ok: false,
      detail: msg
    });
    if (this.recentEvents.length > this.maxEvents) {
      this.recentEvents.length = this.maxEvents;
    }
    if (typeof orchestrator !== "undefined" && typeof orchestrator.recordTrace === "function") {
      orchestrator.recordTrace({
        agent: "AntiCheatFirewall",
        tier: "ProxyGuard",
        ms: 0,
        compliance: false,
        summary: msg
      });
    }
    if (this.strictThrow) {
      throw new Error(msg);
    }
    return undefined;
  },

  getSummary: function () {
    return {
      enabled: this.enabled,
      strictThrow: this.strictThrow,
      blindViewsIssued: this.stats.blindViewsIssued,
      decisionsAudited: this.stats.decisionsAudited,
      promptAuditsPassed: this.stats.promptAuditsPassed,
      promptAuditsBlocked: this.stats.promptAuditsBlocked,
      violationsBlocked: this.stats.violationsBlocked,
      byModule: Object.assign({}, this.stats.byModule),
      recentEvents: this.recentEvents.slice(0, 10)
    };
  }
};

function _cloneCheckedHistory(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map(function (c) {
    return { day: c.day, targetId: c.targetId, isWolf: Boolean(c.isWolf) };
  });
}

function createBlindSeatView(viewerSeat, rawSeat, opts) {
  if (!rawSeat) return null;
  const o = opts || {};
  const m = o.match || (typeof state !== "undefined" ? state.match : null) || {};
  const pid = typeof o.playerId === "number"
    ? o.playerId
    : (typeof getPlayerId === "function" ? getPlayerId() : (m.playerSeatId || 1));
  const viewerId = viewerSeat ? viewerSeat.id : 0;
  const isSelf = Boolean(viewerSeat && rawSeat.id === viewerId);
  const viewerIsWolf = Boolean(viewerSeat && viewerSeat.role === "wolf");
  const viewerIsSeer = Boolean(viewerSeat && viewerSeat.role === "seer");
  const viewerIsWitch = Boolean(viewerSeat && viewerSeat.role === "witch");
  const viewerIsGuard = Boolean(viewerSeat && viewerSeat.role === "guard");
  const viewerIsPlayer = Boolean(viewerSeat && viewerId === pid);
  const pulsePublic = Boolean(m.microPulseRevealed || rawSeat.sweatExposed);
  const fogSealMode = Boolean(m.variantMode === "fog_seal");
  const isSealedDead = Boolean(fogSealMode && !rawSeat.alive && !isSelf);
  const rawReason = String(rawSeat.outReason || "");
  let visibleOutReason = rawReason;
  if (isSealedDead) {
    visibleOutReason = rawReason ? "已離席（迷霧封牌）" : "";
  } else if (!isSelf && !viewerIsPlayer && (rawReason === "清心茶請離" || rawReason === "同守同救破盾")) {
    const witchKnowsPurify = Boolean(viewerIsWitch && rawReason === "清心茶請離" && viewerSeat.purifiedSeatId === rawSeat.id);
    const witchKnowsClash = Boolean(viewerIsWitch && rawReason === "同守同救破盾" && viewerSeat.savedSeatId === rawSeat.id);
    if (!witchKnowsPurify && !witchKnowsClash) {
      visibleOutReason = "夜間迷霧暫離";
    }
  }

  // Strictly public observable fields (identical for every player on the table)
  const view = {
    id: rawSeat.id,
    name: rawSeat.name,
    isHuman: Boolean(rawSeat.isHuman || rawSeat.isPlayer || rawSeat.id === pid),
    gender: rawSeat.gender || (typeof getSeatGender === "function" ? getSeatGender(rawSeat) : "neutral"),
    aliases: Array.isArray(rawSeat.aliases) ? rawSeat.aliases.slice() : [],
    trait: rawSeat.trait,
    deductionStyle: rawSeat.deductionStyle || "balanced",
    color: rawSeat.color,
    alive: Boolean(rawSeat.alive),
    outReason: visibleOutReason,
    fogSealed: isSealedDead,
    claimedRole: rawSeat.claimedRole || null,
    voteDisabled: Boolean(rawSeat.voteDisabled),
    trustShield: Boolean(rawSeat.trustShield),
    sweatExposed: Boolean(rawSeat.sweatExposed),
    publicVoteIntent: rawSeat.publicVoteIntent || null,
    isSelf: isSelf,
    isPlayer: rawSeat.id === pid,
    microPulse: pulsePublic ? rawSeat.microPulse : null,
    // Legal relationship fields derived strictly from viewerSeat's authorized knowledge
    isWolfMate: false,
    knownTeam: null,
    verifiedCheck: null,
    isSilverWater: false,
    isPurifiedByMe: false,
    wasLastGuardedByMe: false,
    playerKnownRole: null
  };

  if (isSelf) {
    const effRoleKey = (typeof getSeatEffectiveRoleKey === "function")
      ? getSeatEffectiveRoleKey(rawSeat)
      : (rawSeat.isWolfKing ? "wolf_king" : (rawSeat.isElder ? "elder" : rawSeat.role));
    view.role = rawSeat.role;
    view.team = rawSeat.team;
    view.effectiveRoleKey = effRoleKey;
    view.isElder = Boolean(rawSeat.isElder);
    view.isWolfKing = Boolean(rawSeat.isWolfKing);
    view.elderShieldUsed = Boolean(rawSeat.elderShieldUsed);
    view.fakeSeer = Boolean(rawSeat.fakeSeer);
    view.fakeCheckedIds = Array.isArray(rawSeat.fakeCheckedIds) ? rawSeat.fakeCheckedIds.slice() : [];
    view.fakeSeerLedger = Array.isArray(rawSeat.fakeSeerLedger)
      ? rawSeat.fakeSeerLedger.map(function (x) { return { day: x.day || 1, targetId: x.targetId || null, isWolf: Boolean(x.isWolf) }; })
      : [];
    view.checkedHistory = _cloneCheckedHistory(rawSeat.checkedHistory);
    view.wolfKnifeHistory = Array.isArray(rawSeat.wolfKnifeHistory)
      ? rawSeat.wolfKnifeHistory.map(function (x) { return Object.freeze({ day: x.day || 1, targetId: x.targetId || null }); })
      : [];
    view.guardHistory = Array.isArray(rawSeat.guardHistory)
      ? rawSeat.guardHistory.map(function (x) { return Object.freeze({ day: x.day || 1, targetId: x.targetId || null }); })
      : [];
    view.witchNightLedger = Array.isArray(rawSeat.witchNightLedger)
      ? rawSeat.witchNightLedger.map(function (x) {
          return Object.freeze({
            day: x.day || 1,
            sawVictimId: x.sawVictimId || null,
            healedId: x.healedId || null,
            purifiedId: x.purifiedId || null,
            doubleSaveClash: Boolean(x.doubleSaveClash)
          });
        })
      : [];
    view.savedSeatId = rawSeat.savedSeatId || null;
    view.savedDay = rawSeat.savedDay || null;
    view.purifiedSeatId = rawSeat.purifiedSeatId || null;
    view.purifiedDay = rawSeat.purifiedDay || null;
    view.witchAnnouncedSave = Boolean(rawSeat.witchAnnouncedSave);
    view.witchAnnouncedPurify = Boolean(rawSeat.witchAnnouncedPurify);
    view.hunterAnnounced = Boolean(rawSeat.hunterAnnounced);
    view.guardAnnounced = Boolean(rawSeat.guardAnnounced);
    view.elderAnnounced = Boolean(rawSeat.elderAnnounced);
    view.ironFollowPlayer = Boolean(rawSeat.ironFollowPlayer);
    view.suspicionMap = Object.assign({}, rawSeat.suspicionMap || {});
    view.knownTeam = rawSeat.team;
    view.isWolfMate = false;
    view.microPulse = rawSeat.microPulse;
  } else {
    if (viewerIsWolf) {
      const targetIsWolf = rawSeat.role === "wolf";
      view.isWolfMate = targetIsWolf;
      view.knownTeam = targetIsWolf ? "wolf" : "good";
    }
    if (viewerIsSeer && Array.isArray(viewerSeat.checkedHistory)) {
      const hit = viewerSeat.checkedHistory.slice().reverse().find(function (c) { return c && c.targetId === rawSeat.id; });
      if (hit) {
        view.verifiedCheck = { day: hit.day, targetId: hit.targetId, isWolf: Boolean(hit.isWolf) };
        view.knownTeam = hit.isWolf ? "wolf" : "good";
      }
    }
    if (viewerIsWitch) {
      if (viewerSeat.savedSeatId && viewerSeat.savedSeatId === rawSeat.id) {
        view.isSilverWater = true;
        view.knownTeam = "good";
      }
      if (viewerSeat.purifiedSeatId && viewerSeat.purifiedSeatId === rawSeat.id) {
        view.isPurifiedByMe = true;
      }
    }
    if (viewerIsGuard && m.lastGuardTargetId && m.lastGuardTargetId === rawSeat.id) {
      view.wasLastGuardedByMe = true;
    }
    if (viewerIsPlayer && m.playerKnownRoles && m.playerKnownRoles[rawSeat.id]) {
      const pkr = m.playerKnownRoles[rawSeat.id];
      // In Fog-Seal variant, never auto-reveal unverified dead seat role from playerKnownRoles unless player personally verified or is Wolf mate
      if (!isSealedDead || pkr === "wolf" || pkr === "good_verified") {
        view.playerKnownRole = pkr;
        if (view.playerKnownRole === "wolf") view.knownTeam = "wolf";
        else if (view.playerKnownRole === "good_verified") view.knownTeam = "good";
      }
    }
  }

  Object.freeze(view);
  if (typeof Proxy !== "function") return view;

  const moduleTag = o.module || "blind_view";
  return new Proxy(view, {
    get: function (target, prop, receiver) {
      if (typeof prop === "string" && !isSelf) {
        if (BLIND_FORBIDDEN_OTHER_FIELDS[prop]) {
          return antiCheatMonitor.recordViolation(viewerId, rawSeat.id, prop, moduleTag);
        }
        if (prop === "microPulse" && !pulsePublic) {
          return antiCheatMonitor.recordViolation(viewerId, rawSeat.id, "microPulse(unrevealed)", moduleTag);
        }
      }
      return Reflect.get(target, prop, receiver);
    },
    set: function (_target, prop) {
      return antiCheatMonitor.recordViolation(viewerId, rawSeat.id, "WRITE:" + String(prop), moduleTag) || false;
    }
  });
}

function _sanitizeSpeechEventForViewer(ev, viewerIsPlayer) {
  if (!ev) return null;
  const keepContra = Boolean(ev.contradiction && (viewerIsPlayer || ev.contradiction.isPublic !== false));
  return Object.freeze({
    day: ev.day,
    turnOrderIndex: ev.turnOrderIndex,
    speakerId: ev.speakerId,
    speakerName: ev.speakerName,
    claimRole: ev.claimRole || null,
    accuseId: ev.accuseId || null,
    vouchId: ev.vouchId || null,
    wolfPits: Array.isArray(ev.wolfPits) ? ev.wolfPits.slice() : [],
    goodPits: Array.isArray(ev.goodPits) ? ev.goodPits.slice() : [],
    standWithSeerId: ev.standWithSeerId || null,
    checkedWolfId: ev.checkedWolfId || null,
    checkedGoodId: ev.checkedGoodId || null,
    hasToxicSlip: Boolean(ev.hasToxicSlip),
    isLastWord: Boolean(ev.isLastWord),
    isSheriffStand: Boolean(ev.isSheriffStand),
    contradiction: keepContra ? Object.assign({}, ev.contradiction) : null,
    verbatimAnchor: ev.verbatimAnchor || "",
    verbatimAnchorsByTarget: (ev.verbatimAnchorsByTarget && typeof ev.verbatimAnchorsByTarget === "object")
      ? Object.freeze(Object.assign({}, ev.verbatimAnchorsByTarget))
      : null,
    rawText: ev.rawText || ""
  });
}

function createBlindMatchSnapshot(viewerSeat, opts) {
  const o = opts || {};
  const m = o.match || (typeof state !== "undefined" ? state.match : null);
  const moduleTag = o.module || "blind_snapshot";
  antiCheatMonitor.stats.blindViewsIssued += 1;

  if (!m || !m.started) {
    return {
      started: false,
      matchStyleSeed: 0,
      self: null,
      seats: [],
      aliveSeats: [],
      aliveOthers: [],
      getSeat: function () { return null; },
      daySpeechEvents: [],
      allSpeechEvents: [],
      detectedContradictions: [],
      publicLogs: [],
      voteHistory: [],
      sheriffVoteRecord: null,
      getObservableHeatOnSeat: function () { return 40; }
    };
  }

  const pid = typeof o.playerId === "number"
    ? o.playerId
    : (typeof getPlayerId === "function" ? getPlayerId() : (m.playerSeatId || 1));
  const viewerId = viewerSeat ? viewerSeat.id : 0;
  const viewerIsPlayer = Boolean(viewerSeat && viewerId === pid);
  const viewerIsWolf = Boolean(viewerSeat && viewerSeat.role === "wolf");
  const viewerIsWitch = Boolean(viewerSeat && viewerSeat.role === "witch");
  const viewerIsGuard = Boolean(viewerSeat && viewerSeat.role === "guard");

  const seatMap = {};
  const seats = (m.seats || []).map(function (raw) {
    const bv = createBlindSeatView(viewerSeat, raw, { match: m, playerId: pid, module: moduleTag });
    seatMap[raw.id] = bv;
    return bv;
  });
  const selfView = viewerSeat
    ? createBlindSeatView(viewerSeat, viewerSeat, { match: m, playerId: pid, module: moduleTag })
    : null;
  if (selfView && viewerId) seatMap[viewerId] = selfView;
  const aliveSeats = seats.filter(function (s) { return s && s.alive; });
  const aliveOthers = aliveSeats.filter(function (s) { return !viewerId || s.id !== viewerId; });
  const knownWolfMates = viewerIsWolf
    ? seats.filter(function (s) { return s.id !== viewerId && s.isWolfMate; })
    : [];

  const daySpeechEvents = (m.daySpeechEvents || []).map(function (ev) {
    return _sanitizeSpeechEventForViewer(ev, viewerIsPlayer);
  }).filter(Boolean);

  const allSpeechEvents = (m.allSpeechEvents || []).map(function (ev) {
    return _sanitizeSpeechEventForViewer(ev, viewerIsPlayer);
  }).filter(Boolean);

  const detectedContradictions = (m.detectedContradictions || []).filter(function (c) {
    return c && (viewerIsPlayer || c.isPublic !== false);
  }).map(function (c) { return Object.assign({}, c); });

  const publicLogs = (m.logs || []).filter(function (l) {
    return l && l.kind !== "secret" && !l.isPrivate;
  }).map(function (l) {
    return {
      day: l.day,
      kind: l.kind,
      speakerId: l.speakerId || null,
      title: l.title || "",
      subBadge: l.subBadge || "",
      text: l.text || ""
    };
  });
  if (m._deferredSpeechLog && m._deferredSpeechLog.entry && m._deferredSpeechLog.entry.kind === "speech") {
    const defE = m._deferredSpeechLog.entry;
    const defDay = defE.day || m._deferredSpeechLog.day || m.day || 1;
    const defSpId = defE.speakerId || m._deferredSpeechLog.speakerId || null;
    const alreadyInPub = defSpId && publicLogs.some(function (pl) {
      return pl && pl.day === defDay && pl.kind === "speech" && pl.speakerId === defSpId && pl.text === (defE.text || "");
    });
    if (!alreadyInPub) {
      publicLogs.push({
        day: defDay,
        kind: "speech",
        speakerId: defSpId,
        title: defE.title || "",
        subBadge: defE.subBadge || "",
        text: defE.text || ""
      });
    }
  }

  const voteHistory = (m.voteHistory || []).map(function (vh) {
    return {
      day: vh.day,
      ballots: (vh.ballots || []).map(function (b) {
        return { voterId: b.voterId, targetId: b.targetId || null, weight: b.weight || 0 };
      }),
      tallies: Object.assign({}, vh.tallies || {}),
      outId: vh.outId || null
    };
  });

  const sheriffVoteRecord = m.sheriffVoteRecord
    ? Object.freeze({
        day: m.sheriffVoteRecord.day || 1,
        kind: "sheriff",
        liveElection: Boolean(m.sheriffVoteRecord.liveElection),
        candidateIds: Array.isArray(m.sheriffVoteRecord.candidateIds) ? m.sheriffVoteRecord.candidateIds.slice() : [],
        withdrawnIds: Array.isArray(m.sheriffVoteRecord.withdrawnIds) ? m.sheriffVoteRecord.withdrawnIds.slice() : [],
        seerClaimIds: Array.isArray(m.sheriffVoteRecord.seerClaimIds) ? m.sheriffVoteRecord.seerClaimIds.slice() : [],
        winnerId: m.sheriffVoteRecord.winnerId || null,
        ballots: Array.isArray(m.sheriffVoteRecord.ballots)
          ? m.sheriffVoteRecord.ballots.map(function (b) {
              return { voterId: b.voterId, targetId: b.targetId || null, weight: b.weight || 0 };
            })
          : [],
        tallies: Object.assign({}, m.sheriffVoteRecord.tallies || {})
      })
    : null;

  const _freezeBadgeFlow = function (bf) {
    if (!bf || !bf.ownerId) return null;
    return Object.freeze({
      ownerId: bf.ownerId,
      dayDeclared: bf.dayDeclared || 1,
      firstTargetId: bf.firstTargetId || null,
      secondTargetId: bf.secondTargetId || null,
      mode: bf.secondTargetId ? "dual" : "single",
      claimedRole: bf.claimedRole || null,
      updatedFrom: bf.updatedFrom || "election"
    });
  };
  const sheriffBadgeFlow = _freezeBadgeFlow(m.sheriffBadgeFlow);
  const sheriffBadgeFlowsBySeat = {};
  if (m.sheriffBadgeFlowsBySeat && typeof m.sheriffBadgeFlowsBySeat === "object") {
    Object.keys(m.sheriffBadgeFlowsBySeat).forEach(function (k) {
      const fz = _freezeBadgeFlow(m.sheriffBadgeFlowsBySeat[k]);
      if (fz) sheriffBadgeFlowsBySeat[k] = fz;
    });
  }
  const badgeFlowSignals = Array.isArray(m.badgeFlowSignals)
    ? m.badgeFlowSignals.map(function (sig) {
        return Object.freeze({
          day: sig.day || 1,
          ownerId: sig.ownerId || null,
          transferTargetId: sig.transferTargetId || null,
          firstTargetId: sig.firstTargetId || null,
          secondTargetId: sig.secondTargetId || null,
          kind: sig.kind || "external_transfer",
          verifiedGoodIds: Array.isArray(sig.verifiedGoodIds) ? sig.verifiedGoodIds.slice() : [],
          suspectedWolfIds: Array.isArray(sig.suspectedWolfIds) ? sig.suspectedWolfIds.slice() : [],
          headline: sig.headline || "",
          detail: sig.detail || ""
        });
      })
    : [];

  // Legal role-gated private match fields
  const rawPlayerSeat = (m.seats || []).find(function (s) { return s.id === pid; }) || null;
  const wolfPackHasPlayer = Boolean(viewerIsWolf && rawPlayerSeat && rawPlayerSeat.role === "wolf");
  const legalWolfTactic = wolfPackHasPlayer ? (m.wolfTactic || "auto") : null;
  const legalLastGuardTargetId = viewerIsGuard ? (m.lastGuardTargetId || null) : null;
  const phaseNow = o.phase || m.phase || "LOBBY";
  const legalWitchPotions = viewerIsWitch && m.witchPotions
    ? { heal: Boolean(m.witchPotions.heal), purify: Boolean(m.witchPotions.purify) }
    : null;
  const legalNightWolfVictimId = (viewerIsWitch && phaseNow === "NIGHT_WITCH" && m.witchPotions && m.witchPotions.heal && m.nightState)
    ? (m.nightState.wolfTarget || null)
    : null;

  const hasGuardMode = Boolean(
    m.totalSeats >= 12 ||
    m.variantMode === "lone_wolf_king" ||
    (m.totalSeats >= 8 && typeof state !== "undefined" && state.guardMode)
  );
  const variantModeNow = m.variantMode || "standard";
  const fogSealModeNow = variantModeNow === "fog_seal";
  const isMatchPointNow = Boolean(m.isMatchPoint);
  const speechCharCapNow = variantModeNow === "blitz_3m" ? 22 : 0;
  const hopeConfSnap = (m.hopeConfrontation && Array.isArray(m.hopeConfrontation.seatIds) && m.hopeConfrontation.seatIds.length === 2)
    ? Object.freeze({
        day: m.hopeConfrontation.day || m.day || 1,
        seatIds: m.hopeConfrontation.seatIds.slice(),
        contradictions: Array.isArray(m.hopeConfrontation.contradictions) ? m.hopeConfrontation.contradictions.slice() : []
      })
    : null;

  // Publicly observable table heat on any seat (ZERO mind-reading of other seats' suspicionMap!)
  const getObservableHeatOnSeat = function (targetSeatId) {
    if (!targetSeatId) return 40;
    let heat = 40;
    daySpeechEvents.forEach(function (ev) {
      if (!ev || ev.speakerId === targetSeatId) return;
      if (ev.checkedWolfId === targetSeatId) heat += 24;
      else if (ev.accuseId === targetSeatId) heat += 14;
      else if (Array.isArray(ev.wolfPits) && ev.wolfPits.indexOf(targetSeatId) !== -1) heat += 10;
      else if (ev.vouchId === targetSeatId) heat -= 6;
    });
    const lastVh = voteHistory.length > 0 ? voteHistory[voteHistory.length - 1] : null;
    if (lastVh && lastVh.tallies && lastVh.tallies[targetSeatId]) {
      heat += Math.round(lastVh.tallies[targetSeatId] * 10);
    }
    const selfPublicContra = detectedContradictions.some(function (c) {
      return c.day === m.day && c.speakerId === targetSeatId;
    });
    if (selfPublicContra) heat += 12;
    return typeof clamp === "function" ? clamp(heat, 20, 98) : Math.max(20, Math.min(98, heat));
  };

  const tableReactions = Array.isArray(m.tableReactions)
    ? m.tableReactions.filter(function (r) { return r && r.day === (m.day || 1); }).map(function (r) {
        return Object.freeze({
          day: r.day || 1,
          targetId: r.targetId || null,
          targetName: r.targetName || "",
          kind: r.kind === "frown" ? "frown" : "nod"
        });
      })
    : [];
  const publicInterjections = Array.isArray(m.publicInterjections)
    ? m.publicInterjections.filter(function (it) { return it && it.day === (m.day || 1); }).map(function (it) {
        return Object.freeze({
          day: it.day || 1,
          targetId: it.targetId || null,
          targetName: it.targetName || "",
          question: String(it.question || "").slice(0, 24),
          reply: String(it.reply || "").slice(0, 36)
        });
      })
    : [];

  // Viewer-authorized self-secret summary (pre-assembled strictly inside Blind-View firewall so gemini.js never touches private seat props)
  let selfSecretSummary = "【你的真實底牌】：好人陣營。";
  let selfLastCheck = null;
  if (selfView) {
    const rDef = (typeof getSeatRoleDef === "function")
      ? getSeatRoleDef(selfView)
      : ((typeof ROLE_DEFS !== "undefined" && ROLE_DEFS[selfView.role]) ? ROLE_DEFS[selfView.role] : null);
    const rTitle = rDef ? rDef.name : selfView.role;
    if (selfView.role === "wolf") {
      const matesTxt = knownWolfMates.map(function (mt) {
        return mt.id + "號" + (mt.id === pid ? "你" : mt.name) + (mt.alive ? "(在場)" : "(離席)");
      }).join("、");
      const knifeHistTxt = (Array.isArray(selfView.wolfKnifeHistory) && selfView.wolfKnifeHistory.length > 0)
        ? ("歷晚狼隊鎖定目標：" + selfView.wolfKnifeHistory.map(function (k) { return "第" + k.day + "晚" + k.targetId + "號"; }).join("、") + "。")
        : "";
      selfSecretSummary = "【你的真實底牌】：你是「" + rTitle + "」（酸民狼陣營，發言中絕對不可承認自己是狼或暴露同伴與夜襲目標！）。" +
        (matesTxt ? ("你的同伴：" + matesTxt + "。") : "你是目前場上最後一名同伴。") + knifeHistTxt;
    } else if (selfView.role === "seer") {
      const chkList = Array.isArray(selfView.checkedHistory) ? selfView.checkedHistory : [];
      if (chkList.length > 0) {
        const lastC = chkList[chkList.length - 1];
        selfLastCheck = Object.freeze({ day: lastC.day, targetId: lastC.targetId, isWolf: Boolean(lastC.isWolf) });
      }
      const chksTxt = chkList.length
        ? chkList.map(function (c) { return "第" + (c.day || 1) + "晚" + c.targetId + "號=" + (c.isWolf ? "酸民狼(查殺)" : "好人(金水)"); }).join("；")
        : "尚無查驗紀錄";
      selfSecretSummary = "【你的真實底牌】：你是「" + rTitle + "」（好人陣營）。你的親查紀錄：" + chksTxt + "。";
    } else if (selfView.role === "witch") {
      const wParts = [];
      if (selfView.savedSeatId) {
        const clashEntry = (selfView.witchNightLedger || []).find(function (e) { return e && e.healedId === selfView.savedSeatId && e.doubleSaveClash; });
        wParts.push("曾以暖心回甘茶護回 " + selfView.savedSeatId + "號" + (clashEntry ? "（但當晚撞同守同救破盾仍離席）" : "（銀水好人）"));
      }
      if (selfView.purifiedSeatId) wParts.push("曾以醒腦清茶送離 " + selfView.purifiedSeatId + "號");
      (selfView.witchNightLedger || []).forEach(function (e) {
        if (e && e.sawVictimId && !e.healedId) {
          wParts.push("第" + e.day + "晚見 " + e.sawVictimId + "號遇襲但保留回甘茶未救");
        }
      });
      if (legalWitchPotions) {
        wParts.push("目前剩餘藥茶：回甘茶" + (legalWitchPotions.heal ? "尚在" : "已用") + "、清心茶" + (legalWitchPotions.purify ? "尚在" : "已用"));
      }
      selfSecretSummary = "【你的真實底牌】：你是「" + rTitle + "」（好人陣營）。" + (wParts.length ? (wParts.join("；") + "。") : "尚未交出解藥或醒腦茶。");
    } else if (selfView.role === "guard") {
      const gHist = Array.isArray(selfView.guardHistory) ? selfView.guardHistory : [];
      const gHistTxt = gHist.length > 0
        ? ("歷晚守護紀錄：" + gHist.map(function (g) { return "第" + g.day + "晚" + (g.targetId ? ("守護 " + g.targetId + "號") : "空守"); }).join("、") + "。")
        : "";
      const gTxt = legalLastGuardTargetId ? ("昨晚守護了 " + legalLastGuardTargetId + "號。") : "昨晚選擇空守防破盾。";
      selfSecretSummary = "【你的真實底牌】：你是「" + rTitle + "」（好人陣營）。" + gTxt + gHistTxt;
    } else {
      selfSecretSummary = "【你的真實底牌】：你是「" + rTitle + "」（好人陣營）。";
    }
  }

  const fourGEchoes = Array.isArray(m.fourGEchoes)
    ? m.fourGEchoes.slice(-8).map(function (e) {
        return Object.freeze({
          day: e.day || 1,
          kind: e.kind || "",
          targetId: e.targetId || null,
          savedFromVoteOut: Boolean(e.savedFromVoteOut),
          brokeFog: Boolean(e.brokeFog),
          pair: Array.isArray(e.pair) ? Object.freeze(e.pair.slice(0, 2)) : null
        });
      })
    : [];
  const teaAtmosphere = typeof getTeaAtmosphereState === "function"
    ? getTeaAtmosphereState(typeof m.harmonyScore === "number" ? m.harmonyScore : 72).id
    : ((m.harmonyScore || 72) >= 80 ? "clear" : ((m.harmonyScore || 72) <= 45 ? "fog" : "calm"));

  const pubShRaw = m.sheriffElectionCtx;
  const publicSheriffCtx = pubShRaw
    ? Object.freeze({
        stage: pubShRaw.stage || "",
        candidateIds: Array.isArray(pubShRaw.candidateIds) ? pubShRaw.candidateIds.slice() : [],
        speechOrderIds: Array.isArray(pubShRaw.speechOrderIds) ? pubShRaw.speechOrderIds.slice() : [],
        withdrawnIds: Array.isArray(pubShRaw.withdrawnIds) ? pubShRaw.withdrawnIds.slice() : [],
        hasDoubleSeerClash: Boolean(pubShRaw.hasDoubleSeerClash),
        spokenSpeeches: Array.isArray(pubShRaw.spokenSpeeches)
          ? Object.freeze(pubShRaw.spokenSpeeches.map(function (sp) {
              return Object.freeze({
                seatId: sp.seatId || sp.id || null,
                name: sp.name || "",
                text: String(sp.text || ""),
                claimedSeer: Boolean(sp.claimedSeer),
                checkedTargetId: sp.checkedTargetId || null,
                checkedIsWolf: Boolean(sp.checkedIsWolf),
                withdrawn: Boolean(sp.withdrawn)
              });
            }))
          : Object.freeze([])
      })
    : null;

  const roleNightPerspective = (function () {
    const dayCur = m.day || 1;
    const lastCasArr = Array.isArray(m.lastNightCasualties) ? m.lastNightCasualties.slice() : [];
    const peaceArr = Array.isArray(m.peaceNights) ? m.peaceNights.slice() : [];
    const isPreDawnSheriff = Boolean(phaseNow === "SHERIFF_ELECTION" && dayCur === 1);
    const fmtId = function (id) {
      const sObj = seatMap[id];
      return id + "號" + (sObj ? (id === pid ? "你" : sObj.name) : "");
    };
    if (isPreDawnSheriff) {
      let shAngle = "你昨晚全程閉眼無夜間視野；現在是天亮先行的警上競選，主持人尚未公布首夜是平安夜或誰離席，嚴禁提前談論昨夜誰出局或昨晚平安夜！";
      if (selfView && selfView.role === "seer") {
        shAngle = "你是明心觀察員，此時尚未公布首夜倒牌或平安夜結果，警上只需專注報出你首夜親查結果與警徽流，嚴禁提前斷言昨晚誰離席或平安夜。";
      } else if (selfView && selfView.role === "wolf") {
        shAngle = "你是酸民狼，雖然心知首夜狼隊鎖定誰，但目前警上尚未公布首夜結果，嚴禁說漏嘴提前提及昨晚誰遇襲或平安夜！";
      } else if (selfView && (selfView.role === "witch" || selfView.role === "guard")) {
        shAngle = "你雖有首夜技能記憶，但目前警上尚未公布首夜結果且神職不宜在警上裸露底牌，嚴禁提前透露昨晚誰遇襲、用藥或守護對象！";
      }
      return Object.freeze({
        dawnRevealed: false,
        outcomeKind: "pre_dawn_sheriff",
        publicOutcomeLine: "第 1 天警上競選階段（尚未公布首夜倒牌或平安夜）",
        roleGuidanceLine: shAngle,
        promptBlock: "【本輪夜況與你的職業專屬視角】：\n- 公開進度：目前仍在第 1 天警長競選，尚未公布首夜結果。\n- 職業視角準則：" + shAngle
      });
    }

    const isPeaceTonight = lastCasArr.length === 0;
    const isSingleDeath = lastCasArr.length === 1;
    const isDoubleDeath = lastCasArr.length >= 2;
    const casLabelStr = lastCasArr.map(fmtId).join("、");
    const pastPeaceStr = peaceArr.filter(function (d) { return d < dayCur; }).map(function (d) { return "第" + d + "夜平安"; }).join("、");
    const publicOutcomeLine = "第 " + dayCur + " 夜結果：" + (isPeaceTonight ? "平安夜無人離席" : (isDoubleDeath ? ("雙死離席（" + casLabelStr + "）") : ("單死離席（" + casLabelStr + "）"))) +
      (pastPeaceStr ? ("｜前幾夜紀錄：" + pastPeaceStr) : "");

    const effKey = selfView ? (selfView.effectiveRoleKey || selfView.role || "villager") : "villager";
    let roleGuidanceLine = "";

    if (effKey === "seer") {
      const lastChk = selfLastCheck;
      const chkNote = lastChk ? ("對照你第" + lastChk.day + "晚親查 " + lastChk.targetId + "號（" + (lastChk.isWolf ? "查殺" : "金水") + "），") : "";
      if (isPeaceTonight) {
        roleGuidanceLine = "【明心觀察員視角】：" + chkNote + "昨晚平安夜代表護心守衛或滴水奉茶師成功護場，報驗人時可提醒守衛與奉茶師今晚錯開守救避免同守同救破盾。";
      } else if (isDoubleDeath) {
        roleGuidanceLine = "【明心觀察員視角】：" + chkNote + "昨晚 " + casLabelStr + " 雙死必為一狼刀配一杯清心茶（或破盾），若原警徽流對象在倒牌名單內記得交代順延改驗，並呼籲奉茶師視情況對清茶口。";
      } else {
        roleGuidanceLine = "【明心觀察員視角】：" + chkNote + "昨晚 " + casLabelStr + " 離席，若其原本在你的警徽流內請交代順延查驗；若你已起跳卻未吃刀，可點出狼隊怕撞守衛盾才繞刀外置位找神。";
      }
    } else if (effKey === "witch") {
      const tonightRec = (selfView && Array.isArray(selfView.witchNightLedger))
        ? selfView.witchNightLedger.find(function (x) { return x && x.day === dayCur; })
        : null;
      const healedTonight = (tonightRec && tonightRec.healedId) || ((selfView && selfView.savedDay === dayCur) ? selfView.savedSeatId : null);
      const purifiedTonight = (tonightRec && tonightRec.purifiedId) || ((selfView && selfView.purifiedDay === dayCur) ? selfView.purifiedSeatId : null);
      const sawNoHealId = (tonightRec && tonightRec.sawVictimId && !tonightRec.healedId) ? tonightRec.sawVictimId : null;
      const clashTonight = Boolean(tonightRec && tonightRec.doubleSaveClash);
      const healAlreadySpentBefore = Boolean(legalWitchPotions && !legalWitchPotions.heal && !healedTonight);

      if (clashTonight && healedTonight) {
        roleGuidanceLine = "【滴水奉茶師專屬視角】：昨晚你親手端暖心回甘茶救了 " + healedTonight + "號 卻依然離席，這百分之百是護心守衛昨晚剛好同守 " + healedTonight + "號 撞出「同守同救破盾」，代表 " + healedTonight + "號 是真吃狼刀的好人！";
      } else if (purifiedTonight && isSingleDeath && lastCasArr[0] === purifiedTonight) {
        roleGuidanceLine = "【滴水奉茶師專屬視角】：昨晚全場唯一離席的 " + purifiedTonight + "號 是你親手用清心醒神茶請離的，這代表昨晚酸民狼那一刀被護心守衛精準擋下了！起跳對帳時務必點破這條關鍵好消息。";
      } else if (purifiedTonight && isDoubleDeath && lastCasArr.indexOf(purifiedTonight) !== -1) {
        const wolfKnifeOther = lastCasArr.find(function (id) { return id !== purifiedTonight; });
        roleGuidanceLine = "【滴水奉茶師專屬視角】：昨晚雙死之中，" + purifiedTonight + "號 是你端清心醒神茶請離的，另一位 " + (wolfKnifeOther ? (wolfKnifeOther + "號") : "倒牌者") + " 才是真正的狼刀口！務必幫好人把刀口與茶口分清楚，免得全場算錯剩餘狼坑。";
      } else if (healedTonight && isPeaceTonight) {
        roleGuidanceLine = "【滴水奉茶師專屬視角】：昨晚平安夜正是你端暖心回甘茶救起 " + healedTonight + "號（銀水）的功勞；若本輪尚未授權亮牌請先低調藏好身分別裸報銀水，若本輪起跳或銀水遭查殺集火則直接拍出銀水保人。";
      } else if (sawNoHealId && isPeaceTonight) {
        roleGuidanceLine = "【滴水奉茶師專屬視角】：昨晚你見 " + sawNoHealId + "號 遇襲但保留回甘茶未救，結果竟開出平安夜，你心裡百分之百確定是護心守衛昨晚守中 " + sawNoHealId + "號！（未亮牌前切勿說破自己看見誰遇襲）。";
      } else if (healAlreadySpentBefore && isPeaceTonight) {
        roleGuidanceLine = "【滴水奉茶師專屬視角】：你的暖心回甘茶早在前幾晚就用過了，昨晚還能開出平安夜，你心知肚明百分之百是護心守衛精準擋下狼刀！";
      } else if (sawNoHealId && isSingleDeath && lastCasArr[0] === sawNoHealId) {
        roleGuidanceLine = "【滴水奉茶師專屬視角】：昨晚你見 " + sawNoHealId + "號 遇襲並選擇留住回甘茶未救，心知他是真吃狼刀離席（未亮牌前請從公開發言角度追查刀口動機，勿暴露自己手握解藥見死未救）。";
      } else {
        roleGuidanceLine = "【滴水奉茶師專屬視角】：你的回甘茶已用畢故昨晚無狼刀視野，請對照場上發言與昨夜結果（" + (isDoubleDeath ? "留意雙死一刀一茶" : ("追查 " + casLabelStr + " 離席脈絡")) + "）審慎推理。";
      }
    } else if (effKey === "guard") {
      const gTonightRec = (selfView && Array.isArray(selfView.guardHistory))
        ? selfView.guardHistory.find(function (x) { return x && x.day === dayCur; })
        : null;
      const guardedTonight = gTonightRec ? gTonightRec.targetId : legalLastGuardTargetId;
      if (isPeaceTonight) {
        if (!guardedTonight) {
          roleGuidanceLine = "【護心守衛專屬視角】：昨晚你選擇「空守」防破盾，所以你心裡百分之百確定昨晚平安夜是滴水奉茶師端了暖心回甘茶救人，絕非守衛盾！（未亮牌時自然以好人角度討論平安夜即可）。";
        } else {
          roleGuidanceLine = "【護心守衛專屬視角】：昨晚你守護了 " + (guardedTonight === selfView.id ? "自己" : (guardedTonight + "號")) + " 並開出平安夜，可能是你成功擋下狼刀，也可能是奉茶師救人；除非本輪授權亮牌報盾口，否則先低調藏盾防下晚被狼首刀。";
        }
      } else if (guardedTonight && lastCasArr.indexOf(guardedTonight) !== -1) {
        roleGuidanceLine = "【護心守衛專屬視角】：昨晚你明明守護了 " + guardedTonight + "號 他卻依然離席，依凹嗚規則只有兩種可能：一是與奉茶師撞了「同守同救破盾」，二是 " + guardedTonight + "號 吃了奉茶師的清心醒神茶！（若亮牌務必講清這個視角，切勿誤說昨晚平安夜或空守）。";
      } else {
        roleGuidanceLine = "【護心守衛專屬視角】：昨晚你" + (guardedTonight ? ("守了 " + (guardedTonight === selfView.id ? "自己" : (guardedTonight + "號")) + " 但狼刀繞去切了 " + casLabelStr) : ("空守而 " + casLabelStr + " 離席")) + "，今天絕對不是平安夜，請順著 " + casLabelStr + " 生前點過的狼坑往回抓狼。";
      }
    } else if (effKey === "hunter") {
      if (isPeaceTonight) {
        roleGuidanceLine = "【直心糾察長視角】：你夜間閉眼無視野，昨晚平安夜幫好人多搶回一輪容錯，平時低調藏槍抿刀口，若遭惡意栽贓集火再拍出糾察長威懾帶人。";
      } else if (isDoubleDeath) {
        roleGuidanceLine = "【直心糾察長視角】：你夜間閉眼無視野，昨晚 " + casLabelStr + " 雙死必為一狼刀配一清心茶（你本人在場代表非獵人開槍），提醒全場算清刀毒分流別算錯狼數。";
      } else {
        roleGuidanceLine = "【直心糾察長視角】：你夜間閉眼無視野，從昨晚 " + casLabelStr + " 離席的位置「抿刀口」判斷狼隊是在找神職還是滅口敢言好人，暗藏獵槍盯緊帶風向者。";
      }
    } else if (effKey === "elder") {
      const shieldNote = (selfView && selfView.voteDisabled)
        ? "且你已發動過長老豁免盾失去投票權（好人實質少 1 票），務必嚴令全場好人集中歸票絕不分票"
        : "你手握首次公投免死護盾（但不防夜刀），低調統籌輪次";
      roleGuidanceLine = "【清心長老視角】：你夜間閉眼無視野；" + (isPeaceTonight ? "昨晚平安夜幫好人多賺一輪推狼容錯，" : ("昨晚 " + casLabelStr + " 離席後場上輪次收緊，")) + shieldNote + "。";
    } else if (effKey === "wolf" || effKey === "wolf_king") {
      const kTonightRec = (selfView && Array.isArray(selfView.wolfKnifeHistory))
        ? selfView.wolfKnifeHistory.find(function (x) { return x && x.day === dayCur; })
        : null;
      const knifedId = kTonightRec ? kTonightRec.targetId : null;
      const wkExtra = effKey === "wolf_king"
        ? "你身為流言首領，吃夜裡清心茶會喪失帶人技能，發言宜沉穩控場留在白天發揮最大威懾。"
        : "";
      if (isPeaceTonight) {
        roleGuidanceLine = "【酸民狼知刀裝盲視角】：你們昨晚鎖定 " + (knifedId ? (knifedId + "號") : "目標") + " 卻開出平安夜，私下心知該席拿到銀水或守衛盾，但【公開發言必須 100% 偽裝成閉眼好人】推測神職擋刀或暗指有人自導自演，絕對禁止說漏嘴點破昨晚誰遇襲卻沒死！" + wkExtra;
      } else if (isDoubleDeath) {
        roleGuidanceLine = "【酸民狼知刀裝盲視角】：昨晚雙死（" + casLabelStr + "）之中，你私下清楚 " + (knifedId ? (knifedId + "號 是你們的狼刀、另一位是吃清心茶") : "一刀一茶歸屬") + "，但【在神職公開報茶口前，你必須假裝跟閉眼好人一樣等待對帳】，嚴禁未卜先知直接斷言誰是狼刀誰是茶口！" + wkExtra;
      } else {
        const blockedAndPoisoned = Boolean(knifedId && lastCasArr[0] && knifedId !== lastCasArr[0]);
        roleGuidanceLine = blockedAndPoisoned
          ? ("【酸民狼知刀裝盲視角】：昨晚你們原本鎖定 " + knifedId + "號 卻沒死，反而是 " + casLabelStr + " 離席，私下秒懂 " + knifedId + "號 被守衛擋下而 " + casLabelStr + " 吃了清心茶！公開發言務必只針對 " + casLabelStr + " 離席自然討論，嚴禁洩漏 " + knifedId + "號 昨晚遇襲！" + wkExtra)
          : ("【酸民狼知刀裝盲視角】：昨晚離席的 " + casLabelStr + " 正是你們親手鎖定的目標，但【公開發言必須演得像完全不知情的閉眼好人】，假裝替 " + casLabelStr + " 推敲遇襲原因並順勢把嫌疑嫁禍給昨天跟 " + casLabelStr + " 對立的好人！" + wkExtra);
      }
    } else {
      if (isPeaceTonight) {
        roleGuidanceLine = "【三好書院生純閉眼視角】：你夜間全程閉眼無任何私密視野；" + (dayCur === 1
          ? "首夜平安夜可自然推測是奉茶師端了回甘茶或守衛首夜守中（中高難度亦須提防酸民狼首夜自刀騙藥），絕不可假裝知道誰被救或誰被守。"
          : ("第 " + dayCur + " 夜還能開出平安夜，可推論大機率是護心守衛精準擋刀（或留藥奉茶師出手），替好人多爭取一輪查證空間。"));
      } else if (isDoubleDeath) {
        roleGuidanceLine = "【三好書院生純閉眼視角】：你夜間全程閉眼；昨晚 " + casLabelStr + " 雙死必是一張狼刀配一張奉茶師清心茶（或破盾），在奉茶師出來認領茶口前切勿把兩張倒牌全算成狼刀，先結合昨天票型與發言找狼坑。";
      } else {
        roleGuidanceLine = "【三好書院生純閉眼視角】：你夜間全程閉眼；請針對昨晚 " + casLabelStr + " 離席主動「抿刀口」——回想他生前踩過誰、投過誰，判斷狼隊是滅口帶隊者還是切外置位找神職。";
      }
    }

    return Object.freeze({
      dawnRevealed: true,
      outcomeKind: isPeaceTonight ? "peace" : (isDoubleDeath ? "double_death" : "single_death"),
      casualtyIds: Object.freeze(lastCasArr),
      publicOutcomeLine: publicOutcomeLine,
      roleGuidanceLine: roleGuidanceLine,
      promptBlock: "【本輪夜況與你的職業專屬視角（發言請自然帶入此視角討論昨夜事件，嚴禁跨職業偷視角）】：\n- 公開夜況：" + publicOutcomeLine + "\n- " + roleGuidanceLine
    });
  })();

  return Object.freeze({
    started: true,
    module: moduleTag,
    day: m.day || 1,
    matchStyleSeed: typeof m.matchStyleSeed === "number" ? m.matchStyleSeed : 0,
    phase: phaseNow,
    totalSeats: m.totalSeats || seats.length,
    playerSeatId: pid,
    judgeShowcase: Boolean(m.judgeShowcase),
    aiDifficulty: (typeof state !== "undefined" && state.aiDifficulty) ? state.aiDifficulty : (m.aiDifficulty || "normal"),
    harmonyScore: typeof m.harmonyScore === "number" ? m.harmonyScore : 72,
    teaAtmosphere: teaAtmosphere,
    sheriffSeatId: m.sheriffSeatId || null,
    sheriffElectionPending: Boolean(m.sheriffElectionPending),
    publicSheriffCtx: publicSheriffCtx,
    hasGuardMode: hasGuardMode,
    pkCandidates: Array.isArray(m.pkCandidates) ? m.pkCandidates.slice() : null,
    pkActive: Boolean(Array.isArray(m.pkCandidates) && m.pkCandidates.length >= 2),
    convenienceRallyTargetId: m.convenienceRallyTargetId || null,
    dayOrder: Array.isArray(m.dayOrder) ? m.dayOrder.slice() : [],
    speechOrderLabel: String(m.speechOrderLabel || ""),
    lastNightCasualties: Array.isArray(m.lastNightCasualties) ? m.lastNightCasualties.slice() : [],
    peaceNights: Array.isArray(m.peaceNights) ? m.peaceNights.slice() : [],
    speechQueue: Array.isArray(m.speechQueue) ? m.speechQueue.slice() : [],
    firstNightIntel: m.firstNightIntel ? Object.assign({}, m.firstNightIntel) : null,
    fourGJoySuspects: Array.isArray(m.fourGJoySuspects) ? m.fourGJoySuspects.slice() : [],
    fourGHopePair: Array.isArray(m.fourGHopePair) ? m.fourGHopePair.slice() : null,
    fourGEchoes: Object.freeze(fourGEchoes),
    hopeConfrontation: hopeConfSnap,
    variantMode: variantModeNow,
    fogSealMode: fogSealModeNow,
    isMatchPoint: isMatchPointNow,
    speechCharCap: speechCharCapNow,
    witchCanPurifyNight1: variantModeNow === "twin_tea",
    witchCanSelfHealNight1: variantModeNow !== "twin_tea",
    activeDirectorEvent: m.activeDirectorEvent ? Object.assign({}, m.activeDirectorEvent) : null,
    microPulseRevealed: Boolean(m.microPulseRevealed),
    tableReactions: Object.freeze(tableReactions),
    publicInterjections: Object.freeze(publicInterjections),
    // Viewer-authorized private match state ONLY
    wolfTactic: legalWolfTactic,
    lastGuardTargetId: legalLastGuardTargetId,
    witchPotions: legalWitchPotions,
    nightWolfVictimId: legalNightWolfVictimId,
    selfSecretSummary: selfSecretSummary,
    selfLastCheck: selfLastCheck,
    roleNightPerspective: roleNightPerspective,
    // Blind-projected seat collections
    self: selfView,
    seats: seats,
    aliveSeats: aliveSeats,
    aliveOthers: aliveOthers,
    knownWolfMates: knownWolfMates,
    getSeat: function (id) { return seatMap[id] || null; },
    // Sanitized public logs & events
    daySpeechEvents: daySpeechEvents,
    allSpeechEvents: allSpeechEvents,
    detectedContradictions: detectedContradictions,
    publicLogs: publicLogs,
    voteHistory: voteHistory,
    sheriffVoteRecord: sheriffVoteRecord,
    sheriffBadgeFlow: sheriffBadgeFlow,
    sheriffBadgeFlowsBySeat: Object.freeze(sheriffBadgeFlowsBySeat),
    badgeFlowSignals: badgeFlowSignals,
    getObservableHeatOnSeat: getObservableHeatOnSeat
  });
}

/**
 * Outbound LLM Prompt Leak Auditor
 * Verifies BEFORE calling Gemini / Ollama that:
 * 1. The prompt's secretIntel section NEVER reveals any seat ID outside the viewer's legally authorized set.
 * 2. The prompt NEVER leaks raw internal god-view tokens (nightArchive, playerKnownRoles, wolfGodMarks, suspicionMap).
 */
function auditLlmPromptLeak(blindSnap, secretIntelText, fullPromptText) {
  if (!blindSnap || !blindSnap.self) {
    return { ok: true, blockedReasons: [] };
  }
  const self = blindSnap.self;
  const allowedSecretSeatIds = {};
  allowedSecretSeatIds[self.id] = true;

  if (self.role === "wolf") {
    (blindSnap.knownWolfMates || []).forEach(function (mt) { allowedSecretSeatIds[mt.id] = true; });
    (self.wolfKnifeHistory || []).forEach(function (k) { if (k && k.targetId) allowedSecretSeatIds[k.targetId] = true; });
  } else if (self.role === "seer") {
    (self.checkedHistory || []).forEach(function (c) { allowedSecretSeatIds[c.targetId] = true; });
  } else if (self.role === "witch") {
    if (self.savedSeatId) allowedSecretSeatIds[self.savedSeatId] = true;
    if (self.purifiedSeatId) allowedSecretSeatIds[self.purifiedSeatId] = true;
    if (blindSnap.nightWolfVictimId) allowedSecretSeatIds[blindSnap.nightWolfVictimId] = true;
    (self.witchNightLedger || []).forEach(function (e) {
      if (e && e.sawVictimId) allowedSecretSeatIds[e.sawVictimId] = true;
      if (e && e.healedId) allowedSecretSeatIds[e.healedId] = true;
      if (e && e.purifiedId) allowedSecretSeatIds[e.purifiedId] = true;
    });
  } else if (self.role === "guard") {
    if (blindSnap.lastGuardTargetId) allowedSecretSeatIds[blindSnap.lastGuardTargetId] = true;
    (self.guardHistory || []).forEach(function (g) { if (g && g.targetId) allowedSecretSeatIds[g.targetId] = true; });
  }

  const reasons = [];
  const secStr = String(secretIntelText || "");
  const mentionedInSecret = secStr.match(/(?:1[0-2]|0?[1-9])\s*號/g) || [];
  mentionedInSecret.forEach(function (tok) {
    const sid = parseInt(tok, 10);
    if (sid && !allowedSecretSeatIds[sid]) {
      reasons.push("secretIntel_unauthorized_seat:#" + sid);
    }
  });

  // Ensure Wolf secretIntel never leaks exact Good God roles (e.g. "03號明心觀察員" or "04號滴水奉茶師")
  if (self.role === "wolf" && /明心觀察員|滴水奉茶師|直心糾察長|護心守衛|清心長老/.test(secStr)) {
    reasons.push("wolf_secretIntel_leaked_good_god_role");
  }

  const fullStr = String(fullPromptText || "");
  if (/nightArchive|playerKnownRoles|wolfGodMarks|suspicionMap|上帝視角逐日故事軸|反派演技|角色密令覺醒|暗影帶風|流言策動|火眼破迷|暖茶濟世|護心屏風|正氣壓陣|泰山定海|靜心觀微：|精準請離酸民狼/.test(fullStr)) {
    reasons.push("fullPrompt_contains_internal_godview_key");
  }

  if (reasons.length > 0) {
    antiCheatMonitor.stats.promptAuditsBlocked += 1;
    antiCheatMonitor.recordViolation(self.id, 0, reasons.join(","), "llm_prompt_audit");
    return { ok: false, blockedReasons: reasons };
  }

  antiCheatMonitor.stats.promptAuditsPassed += 1;
  antiCheatMonitor.recordDecision("llm_prompt", self.id, "Prompt 零洩漏稽核通過");
  return { ok: true, blockedReasons: [] };
}

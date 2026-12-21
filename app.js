(function () {
  'use strict';

  /* =========================================================
     PERSISTENCE KEYS & CONFIGURATION
     ========================================================= */
  const STORAGE_KEYS = {
    chimpBest: 'cognitive_tasks_chimp_best_v1',
    vmBest: 'cognitive_tasks_vm_best_v1',
    nmBest: 'cognitive_tasks_nm_best_v1',
    smBest: 'cognitive_tasks_sm_best_v1',
    vbmBest: 'cognitive_tasks_vbm_best_v1',
    rtBest: 'cognitive_tasks_rt_best_v1',
    aimBest: 'cognitive_tasks_aim_best_v1',
    sessionScores: 'cognitive_tasks_session_scores_v1',
    sound: 'cognitive_tasks_sound_v1',
    prefs: 'cognitive_tasks_chimp_prefs_v1',
    recentTasks: 'cognitive_tasks_recent_v1',
    activeTask: 'cognitive_tasks_active_task_v1'
  };

  const TASKS_CATALOG = [
    { id: 'aim', name: 'Aim Trainer', tag: 'Visuomotor Speed' },
    { id: 'attentionalblink', name: 'Attentional Blink (RSVP)', tag: 'WM Consolidation' },
    { id: 'bart', name: 'Balloon Analogue Risk (BART)', tag: 'Risk & Salience Calibration' },
    { id: 'bimanual', name: 'Bimanual Dual-Cursor Tracking', tag: 'Interhemispheric Motor Inhibition' },
    { id: 'chimp', name: 'Chimp Test', tag: 'Ordered Spatial Memory' },
    { id: 'nback', name: 'Continuous N-Back', tag: 'Dynamic Working Memory' },
    { id: 'flanker', name: 'Flanker Task', tag: 'Perceptual Interference Control' },
    { id: 'gonogo', name: 'Go / No-Go', tag: 'Prepotent Response Control' },
    { id: 'hick', name: 'Hick-Hyman Choice RT', tag: 'Decision Selection' },
    { id: 'inspectiontime', name: 'Inspection Time', tag: 'Sensory Encoding Speed' },
    { id: 'melodytap', name: 'Left-Hand Melody & Rhythm', tag: 'Auditory-Motor Timing' },
    { id: 'mentalrotation', name: 'Mental Rotation', tag: 'Visuospatial Processing' },
    { id: 'number', name: 'Number Memory', tag: 'Phonological Short-Term Memory' },
    { id: 'objectlocation', name: 'Object-Location Memory', tag: 'Spatial Relational Binding' },
    { id: 'ospan', name: 'Operation Span', tag: 'Executive Working Memory' },
    { id: 'paperfolding', name: 'Paper Folding (Origami)', tag: 'Mental Paper Folding & Unfolding' },
    { id: 'perspectivetaking', name: 'Perspective Taking (3D)', tag: 'Spatial Viewpoint Transformation' },
    { id: 'posner', name: 'Posner Cueing', tag: 'Covert Spatial Attention' },
    { id: 'prl', name: 'Probabilistic Reversal Learning', tag: 'Value-Based Flexibility' },
    { id: 'reaction', name: 'Reaction Time', tag: 'Visuomotor Processing Speed' },
    { id: 'sequence', name: 'Sequence Memory', tag: 'Sequential Spatial Memory' },
    { id: 'shepardmetzler', name: 'Shepard-Metzler 3D Rotation', tag: '3D Visuospatial Transformation' },
    { id: 'stopsignal', name: 'Stop-Signal Task', tag: 'Motor Inhibitory Control' },
    { id: 'stroop', name: 'Stroop Test', tag: 'Cognitive Interference Control' },
    { id: 'subitizing', name: 'Subitizing & Enumeration', tag: 'Rapid Visual Counting' },
    { id: 'taskswitching', name: 'Task-Switching', tag: 'Cognitive Flexibility' },
    { id: 'temporalreproduction', name: 'Temporal Reproduction', tag: 'Interval Timing & Internal Clock' },
    { id: 'toweroflondon', name: 'Tower of London', tag: 'Strategic Executive Function' },
    { id: 'trailmaking', name: 'Trail Making A & B', tag: 'Visuomotor Flexibility' },
    { id: 'ufov', name: 'Useful Field of View (UFOV)', tag: 'Divided Visual Attention' },
    { id: 'verbal', name: 'Verbal Memory', tag: 'Verbal Recognition Memory' },
    { id: 'visual', name: 'Visual Memory', tag: 'Visuospatial Pattern Memory' },
    { id: 'visualsearch', name: 'Visual Search', tag: 'Selective Visual Attention' },
    { id: 'visualtracking', name: 'Visual Tracking (MOT)', tag: 'Multifocal Dynamic Attention' }
  ].map((task, idx) => ({ ...task, number: idx + 1 }));

  function loadSessionScores() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.sessionScores);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  let sessionScores = loadSessionScores();

  function captureTaskResultsDetails(taskId) {
    const arr = sessionScores[taskId]?.history;
    const entry = arr && arr.length > 0 ? arr[arr.length - 1] : null;
    if (!entry) return;
    const screen = document.querySelector('.center-screen[id$="screen-results"]:not(.hidden)');
    if (!screen) return;

    const details = [];
    const seen = new Set();
    const pushDetail = (label, value) => {
      const l = (label || '').trim();
      const v = (value || '').trim();
      if (!l || !v || seen.has(l)) return;
      seen.add(l);
      details.push({ label: l, value: v });
    };

    screen.querySelectorAll('.results-meta .meta-block').forEach((block) => {
      const lbl = block.querySelector('.meta-label')?.textContent;
      const val = block.querySelector('.meta-val')?.textContent;
      if (lbl && lbl.trim().toLowerCase() === 'percentile') return;
      pushDetail(lbl, val);
    });

    const statLines = Array.from(screen.querySelectorAll('.fk-stat-line'));
    const statLabelCounts = {};
    statLines.forEach((line) => {
      const raw = (line.querySelector('span')?.textContent || '').trim();
      if (raw) statLabelCounts[raw] = (statLabelCounts[raw] || 0) + 1;
    });
    statLines.forEach((line) => {
      const rawLbl = (line.querySelector('span')?.textContent || '').trim();
      const val = line.querySelector('strong')?.textContent;
      if (!rawLbl) return;
      const isDuplicate = statLabelCounts[rawLbl] > 1 || seen.has(rawLbl);
      const cardTitle = isDuplicate
        ? (line.closest('.fk-stat-card')?.querySelector('.fk-stat-card-title')?.textContent || '').trim()
        : '';
      const lbl = cardTitle ? `${cardTitle} · ${rawLbl}` : rawLbl;
      pushDetail(lbl, val);
    });

    const tolBreakdown = screen.querySelector('#tol-depth-breakdown');
    if (tolBreakdown) {
      Array.from(tolBreakdown.children).forEach((tile) => {
        const parts = Array.from(tile.children).map((el) => el.textContent.trim()).filter(Boolean);
        if (parts.length >= 2) {
          pushDetail(parts[0], parts.slice(1).join(' · '));
        }
      });
    }

    const trResLog = screen.querySelector('#tr-res-log-list');
    if (trResLog) {
      const logRows = Array.from(trResLog.querySelectorAll('.tr-log-row')).map((r) =>
        Array.from(r.children).map((c) => c.textContent.trim()).join(' ')
      );
      if (logRows.length > 0) {
        pushDetail('Trial Log', logRows.slice().reverse().join(' | '));
      }
    }

    const bragCard = screen.querySelector('.brag-rating-card:not(.hidden)');
    if (bragCard) {
      const scoreText = bragCard.querySelector('.brag-rating-score')?.textContent;
      if (scoreText && (entry.rating === null || entry.rating === undefined)) {
        const parsed = parseFloat(scoreText);
        if (Number.isFinite(parsed)) entry.rating = Number(parsed.toFixed(1));
      }
      const badges = Array.from(bragCard.querySelectorAll('.brag-badge')).map((b) => b.textContent.trim()).filter(Boolean);
      if (badges.length > 0) {
        pushDetail('Rating Breakdown', badges.join(' · '));
      }
    }

    entry.details = details;
    try {
      localStorage.setItem(STORAGE_KEYS.sessionScores, JSON.stringify(sessionScores));
    } catch (e) {}
  }

  function recordTaskScore(taskId, scoreLabel, percentileVal, numericValue = null, lowerIsBetter = false) {
    const prev = sessionScores[taskId] || {};
    const pctNum = percentileVal !== null && Number.isFinite(percentileVal) ? Number(percentileVal.toFixed(1)) : null;
    const pctStr = pctNum !== null ? `${pctNum.toFixed(1)}%` : 'N/A';

    let bestLabel = scoreLabel;
    let bestNumeric = numericValue;
    let bestPct = pctStr;

    if (numericValue !== null && Number.isFinite(numericValue) && prev.bestNumeric !== undefined && prev.bestNumeric !== null && Number.isFinite(prev.bestNumeric)) {
      const isBetter = lowerIsBetter ? numericValue < prev.bestNumeric : numericValue > prev.bestNumeric;
      if (!isBetter) {
        bestLabel = prev.best || prev.score || scoreLabel;
        bestNumeric = prev.bestNumeric;
        bestPct = prev.bestPercentile || prev.percentile || pctStr;
      }
    } else if (numericValue === null && prev.best) {
      bestLabel = prev.best;
      bestPct = prev.bestPercentile || prev.percentile || pctStr;
    }

    let prevHistory = Array.isArray(prev.history) ? prev.history.slice(-59) : [];
    if (prevHistory.length === 0 && (prev.best || prev.latest || prev.score)) {
      const prevPct = parseFloat(prev.latestPercentile || prev.bestPercentile || prev.percentile);
      prevHistory.push({
        ts: prev.completedAt || Date.now() - 1000,
        score: prev.latest || prev.best || prev.score,
        percentile: Number.isFinite(prevPct) ? prevPct : null,
        rating: prev.latestRating ?? prev.bestRating ?? null,
        details: []
      });
    }
    const entry = {
      ts: Date.now(),
      score: scoreLabel,
      percentile: pctNum,
      numericValue: numericValue !== null && Number.isFinite(numericValue) ? numericValue : null,
      lowerIsBetter: Boolean(lowerIsBetter),
      rating: null,
      details: []
    };
    prevHistory.push(entry);

    sessionScores[taskId] = {
      best: bestLabel,
      bestNumeric,
      bestPercentile: bestPct,
      latest: scoreLabel,
      latestPercentile: pctStr,
      bestRating: prev.bestRating ?? null,
      latestRating: prev.latestRating ?? null,
      completedAt: entry.ts,
      history: prevHistory
    };
    try {
      localStorage.setItem(STORAGE_KEYS.sessionScores, JSON.stringify(sessionScores));
    } catch (e) {}

    queueMicrotask(() => captureTaskResultsDetails(taskId));
  }

  function saveTaskRunRating(taskId, rating) {
    if (rating === null || !Number.isFinite(rating)) return;
    const prev = sessionScores[taskId] || {};
    const rounded = Number(rating.toFixed(1));
    const prevBest = prev.bestRating !== undefined && prev.bestRating !== null && Number.isFinite(Number(prev.bestRating))
      ? Number(prev.bestRating)
      : null;
    const bestRating = prevBest !== null ? Math.max(prevBest, rounded) : rounded;
    const history = Array.isArray(prev.history) ? prev.history.slice() : [];
    if (history.length > 0) {
      history[history.length - 1] = { ...history[history.length - 1], rating: rounded };
    }
    sessionScores[taskId] = {
      ...prev,
      bestRating,
      latestRating: rounded,
      history
    };
    try {
      localStorage.setItem(STORAGE_KEYS.sessionScores, JSON.stringify(sessionScores));
    } catch (e) {}
  }

  const defaultPrefs = {
    startLevel: 1,
    vmStartLevel: 1,
    vmPractice: false,
    vmTimeScale: 1,
    nmStartLevel: 1,
    nmTimeScale: 1,
    nmMajorPractice: false,
    smStartLevel: 1,
    rtDelayMs: 18,
    rtInputs: [{ id: 'default', name: 'Default', delayMs: 18 }],
    rtActiveInputId: 'default',
    rtShowStopwatch: false,
    fkMode: 'quick',
    fkPauseMs: 300,
    pcMode: 'quick',
    sstMode: 'quick',
    tmtMode: 'classic',
    nbLevel: 1,
    nbModality: 'single',
    maxStrikes: 3,
    studyTimeMs: 0,
    cols: 8,
    rows: 5,
    theme: 'dark',
    customCanvasColor: '#111827',
    customAccentColor: '#38bdf8'
  };

  const countsByLevel = [
    0, 74, 24, 11, 8, 11, 159, 362, 817, 5117,         // 0–9
    5268, 4526, 3631, 2691, 3735, 1302, 592, 288, 166, 195, // 10–19
    71, 56, 42, 25, 11, 9, 14, 13, 4, 2,              // 20–29
    6, 10, 1, 1, 0, 0, 0, 0, 1, 0                     // 30–39
  ];

  const chimpCounts = [
    0, 0, 0, 0, 417, 312, 402, 963, 2899, 5410,
    5739, 4951, 2700, 1283, 744, 414, 311, 175, 157, 94,
    70, 65, 28, 27, 13, 21, 18, 6, 6, 5,
    1, 1, 0, 1, 0, 0, 0, 0, 0, 0
  ];

  const numberMemoryCounts = [
    0, 328, 79, 77, 123, 326, 858, 2431, 4396, 5461,      // 0–9
    4265, 2798, 1365, 658, 364, 184, 113, 61, 45, 19,     // 10–19
    14, 39, 22, 8, 13, 8, 6, 6, 3, 1,                    // 20–29
    4, 1, 4, 2, 1, 1, 0, 0, 0, 0                         // 30–39
  ];

  const sequenceMemoryCounts = [
    0, 762, 1447, 623, 602, 1016, 2045, 3294, 4142, 4131, // 0–9
    3775, 3262, 2659, 2074, 1577, 1194, 827, 595, 399, 329, // 10–19
    247, 166, 132, 109, 90, 48, 59, 34, 32, 26, // 20–29
    27, 17, 18, 6, 12, 14, 12, 11, 10, 5, // 30–39
    5, 6, 2, 4, 4, 3, 1, 2, 1, 3, // 40–49
    3, 3, 1, 1, 1, 0, 0, 0, 0, 0 // 50–59
  ];

  const verbalMemoryCounts = [
    3216, 2591, 3405, 3660, 3285, 2649, 2069, 1515, 1145, 890, // 0–90
    643, 462, 337, 252, 181, 114, 103, 85, 61, 53,           // 100–190
    26, 33, 17, 16, 13, 18, 11, 6, 4, 0                     // 200–290
  ];

  // True physiological adult simple RT norms (Woods et al., 2015: M = 213 ms after removing hardware latency, SD = 28 ms)
  const reactionTimeCounts = buildGaussianCounts(16, 100, 15, 213, 28, 1240);

  function buildGaussianCounts(numBins, start, step, mean, sd, peak = 1240) {
    const raw = [];
    for (let i = 0; i < numBins; i++) {
      const x = start + (i + 0.5) * step;
      const z = (x - mean) / sd;
      raw.push(Math.exp(-0.5 * z * z));
    }
    const maxVal = Math.max(...raw) || 1;
    return raw.map((v) => Math.max(4, Math.round((v / maxVal) * peak)));
  }

  // Empirical normative distributions synthesized from published adult behavioral studies:
  const flankerEffectCounts = buildGaussianCounts(15, 0, 10, 58, 24, 1180);
  const posnerEffectCounts = buildGaussianCounts(15, -20, 15, 66.9, 45.1, 1120);
  const stopSignalSsrtCounts = buildGaussianCounts(14, 100, 20, 225, 48, 1240);
  const goNoGoRtCounts = buildGaussianCounts(16, 200, 25, 360, 55, 1260);
  const visualSearchSlopeCounts = buildGaussianCounts(15, 0, 4, 26, 10, 1220);
  const mentalRotationSlopeCounts = buildGaussianCounts(15, 0, 0.4, 2.2, 0.75, 1190);
  const nBackDPrimeCounts = buildGaussianCounts(15, 0, 0.3, 2.45, 0.78, 1290);
  const taskSwitchCostCounts = buildGaussianCounts(15, 0, 50, 285, 165, 1210);
  const stroopInterferenceCounts = buildGaussianCounts(15, 0, 25, 185, 82, 1240);
  // Tower of London Total Excess Moves across 12 problems (Culbertson & Zillmer, 2001 adult M = 14.5, SD = 7.5; step = 3 moves, bins 0..42)
  const towerOfLondonExcessCounts = buildGaussianCounts(15, 0, 3, 14.5, 7.5, 1230);
  // Trail Making Test (B - A) extra time in seconds (Tombaugh, 2004 adult M = 31.5s, SD = 12.5s; step = 5s, bins 5..75s)
  const trailMakingDiffCounts = buildGaussianCounts(15, 5, 5, 31.5, 12.5, 1220);
  // Operation Span Partial-Credit Recall Percentage (Redick et al., 2012, N = 6,217: adult M = 76.5%, SD = 13.8%; step = 5%, bins 30%..100%)
  const ospanPartialPctCounts = buildGaussianCounts(15, 30, 5, 76.5, 13.8, 1250);
  // UFOV Subtest 2 Divided Attention Threshold ms (Edwards et al., 2006: adult M = 110 ms, SD = 48 ms; step = 20 ms, bins 20..300 ms)
  const ufovThresholdCounts = buildGaussianCounts(15, 20, 20, 110, 48, 1240);
  // Visual Tracking / MOT Effective Capacity K (Pylyshyn & Storm, 1988; Alvarez & Franconeri, 2007: adult M = 3.8 targets, SD = 0.85; step = 0.35, bins 1.5..6.4)
  const motCapacityCounts = buildGaussianCounts(15, 1.5, 0.35, 3.8, 0.85, 1230);
  // Left-Hand Melody & Rhythm Composite Score 0–100 (normed mean = 35, SD = 14; step = 5, bins 0..70)
  const melodyTapScoreCounts = buildGaussianCounts(15, 0, 5, 35, 14, 1230);
  // Object-Location Spatial Paired-Associates Accuracy % (Burgess et al., 2002; Crane & Milner, 2005 adult norms: M = 74%, SD = 13%; step = 5%, bins 30%..100%)
  const objectLocationAccCounts = buildGaussianCounts(15, 30, 5, 74, 13, 1240);
  const bimanualLockCounts = buildGaussianCounts(15, 20, 5, 62, 15, 1180);
  const prlOptCounts = buildGaussianCounts(15, 25, 5, 68, 15, 1260);
  const inspectionTimeCounts = buildGaussianCounts(16, 15, 8, 58, 22, 1340);
  const abConsolidationCounts = buildGaussianCounts(15, 30, 5, 72, 14, 1210);
  const hkSlopeCounts = buildGaussianCounts(16, 20, 15, 115, 35, 1290);
  const bartBankedCounts = buildGaussianCounts(15, 180, 60, 580, 160, 1240);
  const sm3SlopeCounts = buildGaussianCounts(16, 0, 1.0, 4.2, 1.6, 1250);
  const perspectiveTakingAccCounts = buildGaussianCounts(15, 25, 5, 74, 16, 1240);
  const paperFoldingAccCounts = buildGaussianCounts(15, 25, 5, 68, 18, 1220);
  const temporalReproErrorCounts = buildGaussianCounts(16, 0, 3.5, 24.0, 8.5, 1240);
  // Estimated from public Human Benchmark Aim Trainer profiles (P50 ~ 459 ms, P90 ~ 345 ms; lower is better)
  const aimTrainerCounts = buildGaussianCounts(15, 220, 35, 459, 95, 1240);

  function computeLowerIsBetterPercentile(countsArray, value, binStart, binStep) {
    const totalSamples = countsArray.reduce((acc, c) => acc + c, 0);
    if (totalSamples <= 0 || value === null || !Number.isFinite(value)) return null;
    const pos = (value - binStart) / binStep;
    if (pos <= 0) return 99.9;
    if (pos >= countsArray.length) return 0.1;
    const binIndex = Math.min(countsArray.length - 1, Math.floor(pos));
    const frac = pos - binIndex;
    let slowerCount = 0;
    for (let i = binIndex + 1; i < countsArray.length; i++) {
      slowerCount += countsArray[i];
    }
    const atBinCount = countsArray[binIndex] || 0;
    const percentile = ((slowerCount + (1 - frac) * atBinCount) / totalSamples) * 100;
    return Math.min(99.9, Math.max(0.1, percentile));
  }

  function computeHigherIsBetterPercentile(countsArray, value, binStart, binStep) {
    const totalSamples = countsArray.reduce((acc, c) => acc + c, 0);
    if (totalSamples <= 0 || value === null || !Number.isFinite(value)) return null;
    const pos = (value - binStart) / binStep;
    if (pos <= 0) return 0.1;
    if (pos >= countsArray.length) return 99.9;
    const binIndex = Math.min(countsArray.length - 1, Math.floor(pos));
    const frac = pos - binIndex;
    let belowCount = 0;
    for (let i = 0; i < binIndex; i++) {
      belowCount += countsArray[i];
    }
    const atBinCount = countsArray[binIndex] || 0;
    const percentile = ((belowCount + frac * atBinCount) / totalSamples) * 100;
    return Math.min(99.9, Math.max(0.1, percentile));
  }

  const FALLBACK_VERBAL_DICTIONARY = [
    'abandon', 'ability', 'absence', 'academy', 'account', 'accuse', 'achieve', 'acquire', 'acrobat', 'acronym',
    'action', 'active', 'actor', 'actual', 'adapt', 'address', 'adjust', 'admire', 'admit', 'adopt',
    'advance', 'advice', 'advocate', 'affair', 'affect', 'afford', 'afraid', 'agency', 'agenda', 'agent',
    'agree', 'ahead', 'airport', 'alarm', 'album', 'alcohol', 'alert', 'alien', 'align', 'alike',
    'alive', 'allege', 'alley', 'allow', 'alloy', 'almost', 'alone', 'along', 'already', 'alter',
    'always', 'amateur', 'amazing', 'amber', 'ambition', 'amend', 'amount', 'amuse', 'anchor', 'ancient',
    'angel', 'anger', 'angle', 'animal', 'ankle', 'annex', 'announce', 'annual', 'answer', 'antenna',
    'antique', 'anxiety', 'anyway', 'apart', 'apology', 'appeal', 'appear', 'apple', 'appoint', 'approve',
    'apron', 'arch', 'arctic', 'area', 'arena', 'argue', 'arise', 'armor', 'army', 'around',
    'arrange', 'arrest', 'arrive', 'arrow', 'article', 'artist', 'artwork', 'ashamed', 'aside', 'aspect',
    'assault', 'assert', 'assess', 'asset', 'assign', 'assist', 'assume', 'assure', 'asthma', 'athlete',
    'atom', 'attach', 'attack', 'attain', 'attempt', 'attend', 'attitude', 'attract', 'auction', 'audit',
    'august', 'aunt', 'author', 'auto', 'autumn', 'average', 'avocado', 'avoid', 'awake', 'aware',
    'away', 'awesome', 'awful', 'awkward', 'axis', 'baby', 'bachelor', 'bacon', 'badge', 'baggage',
    'balance', 'balcony', 'ball', 'bamboo', 'banana', 'banner', 'barely', 'bargain', 'barrel', 'barrier',
    'basic', 'basket', 'battery', 'beach', 'beacon', 'bean', 'beauty', 'because', 'become', 'bedroom',
    'before', 'begin', 'behave', 'behind', 'believe', 'below', 'bench', 'benefit', 'berry', 'besides',
    'betray', 'better', 'between', 'beyond', 'bicycle', 'binder', 'biology', 'bird', 'birth', 'bitter',
    'black', 'blade', 'blame', 'blanket', 'blast', 'bleak', 'bless', 'blind', 'blood', 'blossom',
    'blouse', 'blue', 'blur', 'blush', 'board', 'boat', 'body', 'boil', 'bomb', 'bone',
    'bonus', 'book', 'boost', 'border', 'boring', 'borrow', 'boss', 'bottom', 'bounce', 'boundary',
    'bracket', 'brain', 'branch', 'brand', 'brass', 'brave', 'bread', 'breeze', 'brick', 'bridge',
    'brief', 'bright', 'bring', 'brisk', 'broccoli', 'broken', 'bronze', 'broom', 'brother', 'brown',
    'brush', 'bubble', 'buddy', 'budget', 'buffalo', 'build', 'bulb', 'bulk', 'bullet', 'bundle',
    'bunker', 'burden', 'burger', 'burst', 'bus', 'business', 'busy', 'butter', 'buyer', 'cabin',
    'cable', 'cactus', 'cage', 'cake', 'calendar', 'calm', 'camera', 'camp', 'canal', 'cancel',
    'candy', 'cannon', 'canoe', 'canvas', 'canyon', 'capable', 'capital', 'captain', 'capture', 'carbon',
    'card', 'career', 'careful', 'cargo', 'carpet', 'carrot', 'carry', 'cart', 'castle', 'casual',
    'catalog', 'catch', 'category', 'cattle', 'caught', 'cause', 'caution', 'cave', 'ceiling', 'celery',
    'cement', 'census', 'century', 'cereal', 'certain', 'chair', 'chalk', 'champion', 'change', 'chaos',
    'chapter', 'charge', 'charity', 'charm', 'chart', 'chase', 'cheap', 'check', 'cheese', 'chef',
    'cherry', 'chest', 'chicken', 'chief', 'child', 'chimney', 'choice', 'choose', 'chronic', 'chuckle',
    'chunk', 'churn', 'cigar', 'cinnamon', 'circle', 'citizen', 'city', 'civil', 'claim', 'clap',
    'clarify', 'claw', 'clay', 'clean', 'clerk', 'clever', 'click', 'client', 'cliff', 'climb',
    'clinic', 'clip', 'clock', 'clog', 'close', 'cloth', 'cloud', 'clown', 'club', 'clump',
    'cluster', 'clutch', 'coach', 'coast', 'coconut', 'code', 'coffee', 'coil', 'coin', 'collect',
    'color', 'column', 'combine', 'comfort', 'comic', 'common', 'company', 'concert', 'conduct', 'confirm',
    'congress', 'connect', 'consider', 'control', 'convince', 'cook', 'cool', 'copper', 'copy', 'coral',
    'core', 'corn', 'correct', 'cost', 'cotton', 'couch', 'country', 'couple', 'course', 'cousin',
    'cover', 'coyote', 'crack', 'cradle', 'craft', 'cram', 'crane', 'crash', 'crater', 'crawl',
    'crazy', 'cream', 'credit', 'creek', 'crew', 'cricket', 'crime', 'crisp', 'critic', 'crop',
    'cross', 'crouch', 'crowd', 'crucial', 'cruel', 'cruise', 'crumble', 'crunch', 'crush', 'cry',
    'crystal', 'cube', 'culture', 'cupboard', 'curious', 'current', 'curtain', 'curve', 'cushion', 'custom',
    'cute', 'cycle', 'damage', 'damp', 'dance', 'danger', 'daring', 'dash', 'daughter', 'dawn',
    'debate', 'debris', 'decade', 'december', 'decide', 'decline', 'decorate', 'decrease', 'deer', 'defense',
    'define', 'defy', 'degree', 'delay', 'deliver', 'demand', 'demise', 'denial', 'dentist', 'deny',
    'depart', 'depend', 'deposit', 'depth', 'deputy', 'derive', 'describe', 'desert', 'design', 'desk',
    'despair', 'destroy', 'detail', 'detect', 'develop', 'device', 'devote', 'diagram', 'dial', 'diamond',
    'diary', 'dice', 'diesel', 'diet', 'differ', 'digital', 'dignity', 'dilemma', 'dinner', 'dinosaur',
    'direct', 'dirt', 'disagree', 'discover', 'disease', 'dish', 'dismiss', 'disorder', 'display', 'distance',
    'divert', 'divide', 'divorce', 'dizzy', 'doctor', 'document', 'dolphin', 'domain', 'donate', 'donkey',
    'donor', 'door', 'double', 'dove', 'draft', 'dragon', 'drama', 'drastic', 'draw', 'dream',
    'dress', 'drift', 'drill', 'drink', 'drip', 'drive', 'drop', 'drum', 'duck', 'dumb',
    'dune', 'during', 'dust', 'dutch', 'duty', 'dwarf', 'dynamic', 'eager', 'eagle', 'early',
    'earn', 'earth', 'easily', 'east', 'easy', 'echo', 'ecology', 'economy', 'edge', 'edit',
    'educate', 'effort', 'eighth', 'either', 'elbow', 'elder', 'electric', 'elegant', 'element', 'elephant',
    'elevator', 'elite', 'else', 'embark', 'embody', 'embrace', 'emerge', 'emotion', 'employ', 'empower',
    'empty', 'enable', 'enact', 'endless', 'endorse', 'enemy', 'energy', 'enforce', 'engage', 'engine',
    'enhance', 'enjoy', 'enlist', 'enough', 'enrich', 'enroll', 'ensure', 'enter', 'entire', 'entry',
    'envelope', 'episode', 'equal', 'equip', 'eraser', 'erode', 'erosion', 'error', 'erupt', 'escape',
    'essay', 'essence', 'estate', 'eternal', 'ethics', 'evidence', 'evil', 'evoke', 'evolve', 'exact',
    'example', 'excess', 'exchange', 'excite', 'exclude', 'excuse', 'execute', 'exercise', 'exhaust', 'exhibit',
    'exile', 'exist', 'exit', 'exotic', 'expand', 'expect', 'expire', 'explain', 'expose', 'express',
    'extend', 'extra', 'eyebrow', 'fabric', 'face', 'faculty', 'fade', 'faint', 'faith', 'fall',
    'false', 'fame', 'family', 'famous', 'fancy', 'fantasy', 'farm', 'fashion', 'fatal', 'father',
    'fatigue', 'fault', 'favorite', 'feature', 'february', 'federal', 'feedback', 'female', 'fence', 'festival',
    'fetch', 'fever', 'fiction', 'field', 'figure', 'filter', 'final', 'finance', 'finger', 'finish',
    'fire', 'firm', 'fiscal', 'fitness', 'flag', 'flame', 'flash', 'flavor', 'flight', 'flip',
    'float', 'flock', 'floor', 'flower', 'fluid', 'flush', 'focus', 'follow', 'forest', 'forget',
    'fortune', 'forward', 'fossil', 'foster', 'fragile', 'frame', 'frequent', 'fresh', 'friend', 'fringe',
    'frost', 'frozen', 'fruit', 'fuel', 'furnace', 'future', 'gadget', 'galaxy', 'gallery', 'garage',
    'garbage', 'garden', 'garlic', 'garment', 'gather', 'gauge', 'general', 'genius', 'gentle', 'genuine',
    'gesture', 'ghost', 'giant', 'ginger', 'giraffe', 'glacier', 'glance', 'glass', 'glimpse', 'globe',
    'gloom', 'glory', 'glove', 'golden', 'gossip', 'govern', 'grace', 'grain', 'grant', 'grape',
    'gravity', 'green', 'grocery', 'ground', 'group', 'growth', 'guard', 'guess', 'guide', 'guitar',
    'habit', 'hammer', 'hamster', 'harbor', 'harmony', 'harvest', 'hazard', 'health', 'heart', 'heavy',
    'helmet', 'hidden', 'highway', 'history', 'hobby', 'holiday', 'hollow', 'honest', 'horizon', 'horror',
    'hospital', 'hotel', 'humble', 'humor', 'hundred', 'hungry', 'hurdle', 'hybrid', 'iceberg', 'identify',
    'ignore', 'illness', 'image', 'imitate', 'immense', 'immune', 'impact', 'impose', 'improve', 'impulse',
    'include', 'income', 'increase', 'index', 'indicate', 'indoor', 'industry', 'infant', 'inflict', 'inform',
    'inhale', 'inherit', 'initial', 'inject', 'injury', 'inmate', 'inner', 'innocent', 'input', 'inquiry',
    'insane', 'insect', 'inside', 'inspire', 'install', 'intact', 'interest', 'into', 'invest', 'invite',
    'involve', 'iron', 'island', 'isolate', 'issue', 'ivory', 'jacket', 'jaguar', 'jealous', 'jelly',
    'jewel', 'journey', 'judge', 'juice', 'jungle', 'junior', 'justice', 'kangaroo', 'kernel', 'keyboard',
    'kingdom', 'kitchen', 'kitten', 'knight', 'knowledge', 'label', 'labor', 'ladder', 'lagoon', 'language',
    'lantern', 'laptop', 'large', 'later', 'laugh', 'laundry', 'lawsuit', 'layer', 'leader', 'league',
    'learn', 'leather', 'lecture', 'legend', 'leisure', 'lemon', 'length', 'leopard', 'lesson', 'letter',
    'level', 'liberty', 'library', 'license', 'light', 'limit', 'liquid', 'listen', 'little', 'lizard',
    'lobster', 'local', 'logic', 'lonely', 'lottery', 'lounge', 'loyal', 'lucky', 'luggage', 'lumber',
    'lunar', 'luxury', 'lyrics', 'machine', 'magnet', 'maiden', 'major', 'mammal', 'manage', 'mandate',
    'mango', 'mansion', 'manual', 'maple', 'marble', 'margin', 'marine', 'market', 'marriage', 'master',
    'match', 'material', 'matrix', 'matter', 'maximum', 'meadow', 'measure', 'mechanic', 'medal', 'media',
    'melody', 'member', 'memory', 'mention', 'mercury', 'mercy', 'merge', 'merit', 'message', 'metal',
    'method', 'middle', 'midnight', 'million', 'mimic', 'mineral', 'minimum', 'minor', 'minute', 'miracle',
    'mirror', 'misery', 'missile', 'mission', 'mistake', 'mixture', 'mobile', 'model', 'modify', 'moment',
    'monitor', 'monkey', 'monster', 'month', 'morning', 'mosquito', 'mother', 'motion', 'motor', 'mountain',
    'mouse', 'movie', 'muffin', 'multiply', 'muscle', 'museum', 'mushroom', 'music', 'mustard', 'mystery',
    'napkin', 'narrow', 'nation', 'nature', 'near', 'nebula', 'nectar', 'negative', 'neglect', 'neither',
    'nephew', 'nerve', 'network', 'neutral', 'night', 'noble', 'noise', 'nominee', 'noodle', 'normal',
    'north', 'notable', 'nothing', 'notice', 'novel', 'nuclear', 'number', 'nurse', 'nutmeg', 'nylon',
    'object', 'oblige', 'obscure', 'observe', 'obtain', 'obvious', 'occur', 'ocean', 'october', 'offense',
    'offer', 'office', 'often', 'olive', 'olympic', 'omega', 'onion', 'online', 'opera', 'opinion',
    'oppose', 'option', 'orange', 'orbit', 'orchard', 'order', 'ordinary', 'organ', 'orient', 'original',
    'orphan', 'ostrich', 'other', 'outdoor', 'outer', 'output', 'outside', 'oval', 'oven', 'over',
    'owner', 'oxygen', 'oyster', 'ozone', 'package', 'paddle', 'palace', 'panda', 'panel', 'panic',
    'panther', 'paper', 'parade', 'parent', 'park', 'parrot', 'party', 'passage', 'passion', 'patient',
    'pattern', 'pause', 'payment', 'peace', 'peanut', 'peasant', 'pelican', 'penalty', 'pencil', 'pendulum',
    'penguin', 'people', 'pepper', 'perfect', 'permit', 'person', 'petrol', 'phantom', 'phase', 'phone',
    'photo', 'phrase', 'physical', 'piano', 'picnic', 'picture', 'piece', 'pigeon', 'pillow', 'pilot',
    'pioneer', 'pirate', 'pistol', 'pitch', 'pizza', 'place', 'planet', 'plastic', 'plate', 'platform',
    'player', 'please', 'pledge', 'pluck', 'plumber', 'plunge', 'poem', 'poet', 'point', 'polar',
    'police', 'policy', 'polish', 'polite', 'popular', 'portion', 'portrait', 'position', 'possible', 'potato',
    'pottery', 'poverty', 'powder', 'power', 'practice', 'praise', 'predict', 'prefer', 'prepare', 'present',
    'pretty', 'prevent', 'price', 'pride', 'primary', 'print', 'priority', 'prison', 'private', 'prize',
    'problem', 'process', 'produce', 'profit', 'program', 'project', 'promote', 'proof', 'property', 'prosper',
    'protect', 'proud', 'provide', 'public', 'pudding', 'pulse', 'pumpkin', 'punch', 'pupil', 'puppy',
    'purchase', 'purity', 'purpose', 'purse', 'puzzle', 'pyramid', 'quality', 'quantum', 'quarter', 'question',
    'quick', 'quiet', 'quilt', 'rabbit', 'raccoon', 'radar', 'radio', 'railroad', 'rainbow', 'raise',
    'random', 'range', 'rapid', 'rare', 'rather', 'raven', 'razor', 'ready', 'reason', 'rebel',
    'rebuild', 'recall', 'receive', 'recipe', 'record', 'recycle', 'reduce', 'reflect', 'reform', 'refuse',
    'region', 'regret', 'regular', 'reject', 'relax', 'release', 'relief', 'rely', 'remain', 'remember',
    'remind', 'remove', 'render', 'renew', 'repair', 'repeat', 'replace', 'report', 'require', 'rescue',
    'resemble', 'resist', 'resource', 'response', 'result', 'retire', 'retreat', 'return', 'reunion', 'reveal',
    'review', 'reward', 'rhythm', 'ribbon', 'rice', 'ridge', 'rifle', 'right', 'rigid', 'ripple',
    'ritual', 'rival', 'river', 'road', 'roast', 'robot', 'robust', 'rocket', 'romance', 'rookie',
    'rotate', 'rough', 'round', 'route', 'royal', 'rubber', 'rude', 'rugby', 'ruin', 'rule',
    'rumor', 'runway', 'rural', 'saddle', 'sadness', 'safe', 'sailor', 'salad', 'salmon', 'salon',
    'salute', 'sample', 'sand', 'satisfy', 'satoshi', 'sauce', 'sausage', 'save', 'scale', 'scandal',
    'scare', 'scatter', 'scene', 'scheme', 'school', 'science', 'scissors', 'scorpion', 'scout', 'scrap',
    'screen', 'script', 'scrub', 'search', 'season', 'second', 'secret', 'section', 'security', 'seed',
    'segment', 'select', 'seminar', 'senior', 'sense', 'sentence', 'series', 'service', 'session', 'settle',
    'setup', 'seven', 'shadow', 'shaft', 'shallow', 'share', 'shelter', 'sheriff', 'shield', 'shift',
    'shine', 'ship', 'shiver', 'shock', 'shoe', 'shoot', 'short', 'shoulder', 'shove', 'shrimp',
    'shrug', 'shuffle', 'sibling', 'siege', 'sight', 'signal', 'silent', 'silk', 'silly', 'silver',
    'similar', 'simple', 'since', 'sing', 'siren', 'sister', 'situate', 'sketch', 'skill', 'skirt',
    'skull', 'slender', 'slice', 'slide', 'slight', 'slogan', 'smart', 'smile', 'smoke', 'smooth',
    'snack', 'snake', 'soccer', 'social', 'socket', 'software', 'solar', 'soldier', 'solid', 'solution',
    'solve', 'someone', 'song', 'soon', 'sorry', 'sound', 'source', 'south', 'space', 'spare',
    'spatial', 'spawn', 'speak', 'special', 'speed', 'spell', 'spend', 'sphere', 'spice', 'spider',
    'spike', 'spirit', 'split', 'sponsor', 'spoon', 'sport', 'spread', 'spring', 'square', 'squeeze',
    'squirrel', 'stable', 'stadium', 'staff', 'stage', 'stairs', 'stamp', 'stand', 'start', 'state',
    'station', 'statue', 'status', 'steady', 'steak', 'steam', 'steel', 'stereo', 'stick', 'still',
    'stomach', 'stone', 'story', 'stove', 'strategy', 'street', 'strike', 'strong', 'struggle', 'student',
    'stuff', 'stumble', 'style', 'subject', 'submit', 'subway', 'success', 'such', 'sudden', 'suffer',
    'sugar', 'suggest', 'suit', 'summer', 'sunlight', 'sunset', 'super', 'supply', 'supreme', 'surface',
    'surge', 'surprise', 'surround', 'survey', 'suspect', 'sustain', 'swallow', 'swamp', 'swarm', 'sweet',
    'swift', 'swim', 'swing', 'switch', 'sword', 'symbol', 'symptom', 'syrup', 'system', 'table',
    'tackle', 'talent', 'target', 'taste', 'tattoo', 'taxi', 'teach', 'team', 'telescope', 'temper',
    'temple', 'tenant', 'tennis', 'tent', 'terminal', 'terrace', 'terrain', 'test', 'textile', 'thank',
    'theater', 'theme', 'theory', 'therapy', 'there', 'thermal', 'thick', 'thief', 'thing', 'thought',
    'thousand', 'thread', 'threat', 'three', 'thrive', 'throat', 'thumb', 'thunder', 'ticket', 'tiger',
    'timber', 'tissue', 'title', 'toast', 'tobacco', 'today', 'toddler', 'together', 'toilet', 'token',
    'tomato', 'tomorrow', 'tongue', 'tonight', 'topic', 'tornado', 'tortoise', 'total', 'tourist', 'toward',
    'tower', 'town', 'track', 'trade', 'traffic', 'tragic', 'train', 'transfer', 'trash', 'travel',
    'tray', 'treat', 'trend', 'trial', 'tribe', 'trick', 'trigger', 'trophy', 'trouble', 'truck',
    'truly', 'trumpet', 'trust', 'truth', 'tuition', 'tumble', 'tuna', 'tunnel', 'turkey', 'turtle',
    'twelve', 'twenty', 'twice', 'twin', 'twist', 'typical', 'ugly', 'umbrella', 'unable', 'unaware',
    'uncle', 'uncover', 'under', 'unfair', 'unfold', 'unhappy', 'uniform', 'unique', 'unit', 'universe',
    'unknown', 'unlock', 'until', 'unusual', 'unveil', 'update', 'upgrade', 'uphold', 'upon', 'upper',
    'upset', 'urban', 'usage', 'useful', 'useless', 'usual', 'utility', 'vacant', 'vacuum', 'vague',
    'valid', 'valley', 'valve', 'vanish', 'vapor', 'various', 'vast', 'vault', 'vehicle', 'velvet',
    'vendor', 'venture', 'venue', 'verb', 'verify', 'version', 'very', 'vessel', 'veteran', 'viable',
    'vibrant', 'vicious', 'victory', 'video', 'view', 'village', 'vintage', 'violin', 'virtual', 'virus',
    'visa', 'visit', 'visual', 'vital', 'vivid', 'vocal', 'voice', 'void', 'volcano', 'volume',
    'voyage', 'wagon', 'wait', 'walk', 'wall', 'walnut', 'wander', 'want', 'warfare', 'warm',
    'warrior', 'wash', 'waste', 'water', 'wave', 'wealth', 'weapon', 'weather', 'wedding', 'weekend',
    'weird', 'welcome', 'west', 'whale', 'wheat', 'wheel', 'whisper', 'wide', 'width', 'wild',
    'window', 'winner', 'winter', 'wisdom', 'witness', 'woman', 'wonder', 'wooden', 'world', 'worry',
    'worth', 'wrap', 'wreck', 'wrestle', 'wrist', 'write', 'wrong', 'yard', 'year', 'yellow',
    'young', 'youth', 'zebra', 'zero', 'zone', 'zoo'
  ];

  let verbalDictionary = FALLBACK_VERBAL_DICTIONARY;
  const REMOTE_WORDLIST_URLS = [
    'https://raw.githubusercontent.com/dwyl/english-words/master/words_alpha.txt',
    'https://raw.githubusercontent.com/first20hours/google-10000-english/master/google-10000-english-no-swears.txt'
  ];

  async function loadFullVerbalDictionary() {
    for (const url of REMOTE_WORDLIST_URLS) {
      try {
        const res = await fetch(url, { cache: 'force-cache' });
        if (!res.ok) continue;
        const text = await res.text();
        const lines = text
          .replace(/\r\n/g, '\n')
          .split('\n')
          .map((w) => w.trim())
          .filter((w) => w.length >= 2);
        if (lines.length > 5000) {
          verbalDictionary = lines;
          return;
        }
      } catch (e) {}
    }
  }

  function computePercentileFromCounts(countsArray, score) {
    const totalSamples = countsArray.reduce((acc, c) => acc + c, 0);
    if (totalSamples <= 0) return 0;
    const clamped = Math.max(0, Math.min(countsArray.length - 1, Math.floor(score + 1e-9)));
    let belowCount = 0;
    for (let i = 0; i < clamped; i++) {
      belowCount += countsArray[i];
    }
    const atLevelCount = countsArray[clamped] || 0;
    const percentile = ((belowCount + 0.5 * atLevelCount) / totalSamples) * 100;
    return Math.min(99.9, Math.max(0.1, percentile));
  }

  function computeVisualPercentile(level) {
    return computePercentileFromCounts(countsByLevel, level);
  }

  function computeChimpPercentile(score) {
    return computePercentileFromCounts(chimpCounts, score);
  }

  function computeNumberMemoryPercentile(score) {
    return computePercentileFromCounts(numberMemoryCounts, score);
  }

  function computeSequenceMemoryPercentile(score) {
    return computePercentileFromCounts(sequenceMemoryCounts, score);
  }

  function computeVerbalMemoryPercentile(score) {
    return computeHigherIsBetterPercentile(verbalMemoryCounts, Math.max(0, score), 0, 10);
  }

  function computeReactionTimePercentile(meanMs) {
    return computeLowerIsBetterPercentile(reactionTimeCounts, meanMs, 100, 15);
  }

  function formatPercentileHtml(pct, isCeiling = false) {
    const base = `${pct.toFixed(1)}%`;
    if (!isCeiling || pct >= 99.0) return base;
    return `${base} <span style="font-size:0.52em;font-weight:800;color:var(--accent-highlight);vertical-align:middle;letter-spacing:0.03em;">(MAX SCORE)</span>`;
  }

  function renderBragRatingCard(cardId, opts) {
    const el = document.getElementById(cardId);
    if (!el) return null;
    if (!opts || opts.pct === null || opts.baselineVal === null || !Number.isFinite(opts.baselineVal)) {
      el.classList.add('hidden');
      el.innerHTML = '';
      return null;
    }

    const { pct, accPct, baselineVal, fastVal, slowVal, speedLabel } = opts;
    const clampedAcc = Math.max(0, Math.min(100, accPct));

    const speedRatio = (slowVal - baselineVal) / Math.max(1e-6, slowVal - fastVal);
    const speedScore = Math.max(1, Math.min(10, 3 + speedRatio * 7));
    const controlScore = Math.max(0.5, Math.min(10, pct / 10));

    // Speed drives 80% of Run Rating; Control accounts for 20%.
    // Accuracy does not penalize the rating unless it drops below 80%.
    let composite = speedScore * 0.8 + controlScore * 0.2;
    if (clampedAcc < 80) {
      const accPenalty = (80 - clampedAcc) * 0.12;
      composite = Math.min(composite - accPenalty, clampedAcc < 65 ? 3.5 : 5.5);
    }
    if (speedScore < 4.5) composite = Math.min(composite, 5.5);
    composite = Math.max(1.0, Math.min(10.0, composite));

    const accClass = clampedAcc >= 90 ? 'good' : clampedAcc >= 80 ? 'warn' : 'bad';
    const accTag = clampedAcc >= 90 ? 'Great' : clampedAcc >= 80 ? 'OK' : 'Low Accuracy';
    const speedClass = speedScore >= 7.5 ? 'good' : speedScore >= 4.5 ? 'warn' : 'bad';
    const speedTag = speedScore >= 7.5 ? 'Fast' : speedScore >= 4.5 ? 'Solid' : 'Slow Speed';

    el.innerHTML = `
      <div class="brag-rating-left">
        <span class="brag-rating-kicker">Run Rating</span>
        <span class="brag-rating-score">${composite.toFixed(1)} <small>/ 10</small></span>
      </div>
      <div class="brag-rating-badges">
        <span class="brag-badge ${accClass}">Accuracy: ${clampedAcc.toFixed(0)}% (${accTag})</span>
        <span class="brag-badge ${speedClass}">${speedLabel}: ${speedTag}</span>
      </div>
    `;
    el.classList.remove('hidden');
    return Number(composite.toFixed(1));
  }

  function renderConditionSlopeChart(chartId, cardId, opts) {
    const chartEl = document.getElementById(chartId);
    const cardEl = document.getElementById(cardId);
    if (!chartEl || !cardEl) return;

    if (!opts || !opts.points || opts.points.some((p) => p.value === null || !Number.isFinite(p.value))) {
      cardEl.classList.add('hidden');
      chartEl.innerHTML = '';
      return;
    }

    const { points, unit, normBaseline, slowThreshold } = opts;
    const W = 440;
    const H = 136;
    const padL = 44;
    const padR = 44;
    const padT = 26;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const allVals = [...points.map((p) => p.value), normBaseline];
    const minVal = Math.max(0, Math.min(...allVals) * 0.78);
    const maxVal = Math.max(...allVals) * 1.15;
    const span = Math.max(1, maxVal - minVal);

    const xAt = (idx) => (points.length === 1 ? padL + plotW / 2 : padL + (idx / (points.length - 1)) * plotW);
    const yAt = (val) => padT + plotH - ((val - minVal) / span) * plotH;

    const firstVal = points[0].value;
    const lastVal = points[points.length - 1].value;
    const isAnomaly = lastVal < firstVal || firstVal > slowThreshold;
    const lineColor = isAnomaly ? '#f87171' : '#ffd154';

    const normY = yAt(normBaseline);
    const polyPts = points.map((p, i) => `${xAt(i).toFixed(1)},${yAt(p.value).toFixed(1)}`).join(' ');

    const fmt = (v) => (unit === 's' ? `${v.toFixed(1)} s` : `${Math.round(v)} ms`);

    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Condition Comparison Line Graph">`;
    svg += `<line x1="${padL}" y1="${normY.toFixed(1)}" x2="${W - padR}" y2="${normY.toFixed(1)}" stroke="rgba(255,255,255,0.28)" stroke-width="1.2" stroke-dasharray="4 4" />`;
    svg += `<text x="${W - padR}" y="${(normY - 5).toFixed(1)}" fill="rgba(255,255,255,0.55)" font-size="9" font-weight="600" font-family="Inter, sans-serif" text-anchor="end">Norm Base (~${fmt(normBaseline)})</text>`;

    svg += `<polyline fill="none" stroke="${lineColor}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="${polyPts}" />`;

    points.forEach((p, i) => {
      const cx = xAt(i);
      const cy = yAt(p.value);
      svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" fill="${lineColor}" stroke="#142b49" stroke-width="1.8" />`;
      svg += `<text x="${cx.toFixed(1)}" y="${(cy - 10).toFixed(1)}" fill="#ffffff" font-size="11" font-weight="800" font-family="Inter, sans-serif" text-anchor="middle">${fmt(p.value)}</text>`;
      svg += `<text x="${cx.toFixed(1)}" y="${H - 8}" fill="rgba(255,255,255,0.78)" font-size="10.5" font-weight="700" font-family="Inter, sans-serif" text-anchor="middle">${p.label}</text>`;
    });

    svg += '</svg>';
    chartEl.innerHTML = svg;
    cardEl.classList.remove('hidden');
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.prefs);
      if (!raw) return { ...defaultPrefs };
      const parsed = JSON.parse(raw);
      const merged = { ...defaultPrefs, ...parsed };
      const maxCells = merged.cols * merged.rows;
      merged.startLevel = Math.max(1, Math.min(maxCells, Number(merged.startLevel) || 1));
      merged.vmStartLevel = Math.max(1, Math.min(50, Number(merged.vmStartLevel) || 1));
      merged.vmPractice = Boolean(merged.vmPractice);
      const parsedVmTimeScale = Number(merged.vmTimeScale);
      if (parsedVmTimeScale === 0) {
        merged.vmTimeScale = 0;
      } else if (Number.isFinite(parsedVmTimeScale) && parsedVmTimeScale >= 0.25 && parsedVmTimeScale <= 3) {
        merged.vmTimeScale = Math.round(parsedVmTimeScale * 4) / 4;
      } else {
        merged.vmTimeScale = 1;
      }
      merged.nmStartLevel = Math.max(1, Math.min(40, Number(merged.nmStartLevel) || 1));
      const parsedNmTimeScale = Number(merged.nmTimeScale);
      if (parsedNmTimeScale === 0) {
        merged.nmTimeScale = 0;
      } else if (Number.isFinite(parsedNmTimeScale) && parsedNmTimeScale >= 0.25 && parsedNmTimeScale <= 3) {
        merged.nmTimeScale = Math.round(parsedNmTimeScale * 4) / 4;
      } else {
        merged.nmTimeScale = 1;
      }
      merged.nmMajorPractice = Boolean(merged.nmMajorPractice);
      merged.smStartLevel = Math.max(1, Math.min(50, Number(merged.smStartLevel) || 1));
      merged.rtDelayMs = Math.max(0, Math.min(150, Number(merged.rtDelayMs) ?? 18));
      merged.rtShowStopwatch = Boolean(merged.rtShowStopwatch);
      if (Array.isArray(merged.rtInputs) && merged.rtInputs.length > 0) {
        merged.rtInputs = merged.rtInputs
          .slice(0, 5)
          .map((inp, idx) => ({
            id: typeof inp?.id === 'string' && inp.id.trim() ? inp.id.trim() : `input_${idx + 1}`,
            name: typeof inp?.name === 'string' && inp.name.trim() ? inp.name.trim().slice(0, 24) : `Input ${idx + 1}`,
            delayMs: Math.max(0, Math.min(150, Math.round(Number(inp?.delayMs) || 0)))
          }));
      } else {
        merged.rtInputs = [{ id: 'default', name: 'Default', delayMs: merged.rtDelayMs }];
      }
      if (!merged.rtInputs.some((inp) => inp.id === merged.rtActiveInputId)) {
        merged.rtActiveInputId = merged.rtInputs[0].id;
      }
      const activeRtInp = merged.rtInputs.find((inp) => inp.id === merged.rtActiveInputId) || merged.rtInputs[0];
      merged.rtDelayMs = activeRtInp.delayMs;
      merged.fkMode = merged.fkMode === 'full' ? 'full' : 'quick';
      merged.fkPauseMs = Math.max(0, Math.min(2000, Number(merged.fkPauseMs) ?? 300));
      merged.pcMode = merged.pcMode === 'full' ? 'full' : 'quick';
      merged.sstMode = merged.sstMode === 'full' ? 'full' : 'quick';
      merged.nbLevel = Math.max(1, Math.min(9, Number(merged.nbLevel) || 1));
      merged.nbModality = ['single', 'dual', 'quad'].includes(merged.nbModality) ? merged.nbModality : 'single';
      return merged;
    } catch (e) {
      return { ...defaultPrefs };
    }
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(prefs));
    } catch (e) {}
  }

  function loadBest(key) {
    try {
      const val = parseFloat(localStorage.getItem(key) || '0');
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch (e) {
      return 0;
    }
  }

  function saveBest(key, score) {
    try {
      localStorage.setItem(key, String(score));
    } catch (e) {}
  }

  function loadSoundPref() {
    try {
      const val = localStorage.getItem(STORAGE_KEYS.sound);
      return val === null ? true : val === 'true';
    } catch (e) {
      return true;
    }
  }

  function saveSoundPref(enabled) {
    try {
      localStorage.setItem(STORAGE_KEYS.sound, String(enabled));
    } catch (e) {}
  }

  function loadRecentTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.recentTasks);
      const validIds = new Set(TASKS_CATALOG.map((t) => t.id));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((id) => validIds.has(id)).slice(0, 3);
        }
      }
    } catch (e) {}
    return [];
  }

  function recordRecentTask(mode) {
    recentTasks = [mode, ...recentTasks.filter((id) => id !== mode)].slice(0, 3);
    try {
      localStorage.setItem(STORAGE_KEYS.recentTasks, JSON.stringify(recentTasks));
    } catch (e) {}
  }

  /* =========================================================
     SHARED STATE & ACTIVE TASK CONTROLLER
     ========================================================= */
  function loadSavedActiveTask() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.activeTask);
      if (saved && TASKS_CATALOG.some((t) => t.id === saved)) return saved;
    } catch (e) {}
    return 'attentionalblink';
  }

  let activeTask = null;
  let recentTasks = loadRecentTasks();
  let soundEnabled = loadSoundPref();

  const prefs = loadPrefs();
  const chimpState = {
    phase: 'start',
    currentLevel: prefs.startLevel,
    highestPassed: 0,
    strikes: 0,
    bestScore: loadBest(STORAGE_KEYS.chimpBest),
    nextExpected: 1,
    cells: [],
    lastRoundLayout: [],
    lastRoundWon: false,
    focusedIndex: 0,
    studyTimerId: null,
    feedbackTimerId: null
  };

  const vmState = {
    phase: 'start',
    level: prefs.vmStartLevel,
    lives: 3,
    bestLevel: loadBest(STORAGE_KEYS.vmBest),
    side: 3,
    targets: new Set(),
    pickedCorrect: new Set(),
    pickedWrong: new Set(),
    lastShakenTile: null,
    timers: []
  };

  const nmState = {
    phase: 'start',
    level: prefs.nmStartLevel,
    bestScore: loadBest(STORAGE_KEYS.nmBest),
    targetNumber: '',
    userAnswer: '',
    wasCorrect: false,
    buttonsReady: false,
    timers: []
  };

  const smState = {
    phase: 'start',
    level: prefs.smStartLevel,
    bestScore: loadBest(STORAGE_KEYS.smBest),
    sequence: [],
    recallIndex: 0,
    litTile: null,
    wrongTile: null,
    timers: []
  };

  const vbmState = {
    phase: 'start',
    lives: 3,
    score: 0,
    bestScore: loadBest(STORAGE_KEYS.vbmBest),
    currentWord: null,
    seenWords: new Set()
  };

  const rtState = {
    phase: 'start',
    times: [],
    bestMean: loadBest(STORAGE_KEYS.rtBest),
    goTimestamp: 0,
    waitTimerId: null
  };

  const fkState = {
    phase: 'start',
    trials: [],
    currentIndex: 0,
    records: [],
    stimulusTimestamp: 0,
    timers: []
  };

  const pcState = {
    phase: 'start',
    trials: [],
    currentIndex: 0,
    records: [],
    targetTimestamp: 0,
    timers: []
  };

  const sstState = {
    phase: 'start',
    blocks: [],
    blockIndex: 0,
    trialInBlockIndex: 0,
    completedTrials: 0,
    totalTrials: 40,
    ssdMs: 250,
    stopShown: false,
    respondedThisTrial: false,
    records: [],
    stimulusTimestamp: 0,
    timers: []
  };

  const gngState = {
    phase: 'start',
    trials: [],
    currentIndex: 0,
    respondedThisTrial: false,
    records: [],
    circleTimestamp: 0,
    timers: []
  };

  const vsState = {
    phase: 'start',
    trials: [],
    currentIndex: 0,
    respondedThisTrial: false,
    records: [],
    stimulusTimestamp: 0,
    timers: []
  };

  const mrState = {
    phase: 'start',
    trials: [],
    currentIndex: 0,
    respondedThisTrial: false,
    records: [],
    stimulusTimestamp: 0,
    timers: []
  };

  const nbState = {
    phase: 'start',
    n: prefs.nbLevel,
    modality: prefs.nbModality,
    sequence: [],
    currentIndex: 0,
    pressedChannels: new Set(),
    records: [],
    stepTimestamp: 0,
    timers: []
  };

  const tsState = {
    phase: 'start',
    trials: [],
    currentIndex: 0,
    respondedThisTrial: false,
    records: [],
    stimulusTimestamp: 0,
    timers: []
  };

  const stState = {
    phase: 'start',
    trials: [],
    trialIndex: 0,
    respondedThisTrial: false,
    records: [],
    stimulusTimestamp: 0,
    timers: []
  };

  const tolState = {
    phase: 'start', // 'start' | 'play' | 'results'
    mode: '3peg', // '3peg' | '4peg' | '5peg'
    capacities: [3, 2, 1],
    problems: [],
    problemIndex: 0,
    currentPegs: [[], [], []],
    goalPegs: [[], [], []],
    selectedPeg: null,
    movesThisTrial: 0,
    usedResetThisTrial: false,
    trialStartTimestamp: 0,
    firstMoveLatencyMs: null,
    records: [],
    timers: []
  };

  const tmtState = {
    phase: 'practiceA',
    seed: 0,
    layoutA: [],
    layoutB: [],
    nodes: [],
    nextIndex: 0,
    mistakesA: 0,
    mistakesB: 0,
    startTimestamp: 0,
    timeASec: 0,
    timeBSec: 0,
    rafId: null
  };

  const ospanState = {
    phase: 'start',
    mode: 'ultra',
    difficulty: 'standard',
    calibEquations: [],
    calibIndex: 0,
    calibRts: [],
    timeoutMs: 4000,
    currentEq: null,
    mathStartTimestamp: 0,
    sets: [],
    setIndex: 0,
    itemIndex: 0,
    mathRts: [],
    mathTotal: 0,
    mathCorrect: 0,
    setRecords: [],
    recallBuffer: [],
    timers: []
  };

  const ufovState = {
    phase: 'start',
    mode: 'clutter',
    trialIndex: 0,
    totalTrials: 20,
    soaMs: 160,
    centerType: 'car',
    periphSpoke: 0,
    periphTargets: [],
    userCenterChoice: null,
    userPeriphChoices: [],
    reversalSoas: [],
    lastDirection: null,
    consecutiveCorrect: 0,
    records: [],
    timers: []
  };

  const motState = {
    mode: '2d', // '2d' | '2.5d' | '3d'
    targetSetting: 'auto', // 'auto' | '2' | '3' | '4' | '5' | '6'
    speedSetting: 'normal', // 'slow' | 'normal' | 'fast' | 'insane'
    phase: 'start', // 'start' | 'cue' | 'move' | 'select' | 'feedback' | 'results'
    trialIndex: 0,
    totalTrials: 8,
    numTargets: 3,
    totalBalls: 8,
    balls: [],
    selectedIds: new Set(),
    records: [],
    rafId: null,
    moveEndTimestamp: 0,
    lastFrameTimestamp: 0,
    camYaw: 0,
    camPitch: 0,
    timers: []
  };

  const mtState = {
    phase: 'start', // 'start' | 'listen' | 'tap' | 'feedback' | 'results'
    trialIndex: 0,
    totalTrials: 6,
    targetNotes: [],
    targetIois: [],
    userNotes: [],
    userTimes: [],
    records: [],
    timers: []
  };

  const olState = {
    phase: 'start', // 'start' | 'study' | 'recall' | 'feedback' | 'results'
    trialIndex: 0,
    totalTrials: 5,
    pairs: [], // [{ cellIdx, symbol }]
    promptOrder: [], // shuffled indices into pairs
    promptStep: 0,
    placements: new Map(), // cellIdx -> symbol
    records: [],
    timers: []
  };

  const bmtState = {
    phase: 'start', // 'start' | 'countdown' | 'play' | 'results'
    roundIndex: 0,
    totalRounds: 3,
    roundDurationMs: 12000,
    targetRadius: 34,
    leftTarget: { x: 160, y: 170 },
    rightTarget: { x: 480, y: 170 },
    leftCursor: { x: 160, y: 170 },
    rightCursor: { x: 480, y: 170 },
    keys: { w: false, a: false, s: false, d: false },
    roundElapsedMs: 0,
    lastFrameTs: 0,
    rafId: null,
    timers: [],
    records: [],
    roundStats: null,
    seedPhaseA: 0,
    seedPhaseB: 0
  };

  const prlState = {
    phase: 'start', // 'start' | 'choice' | 'feedback' | 'results'
    trialIndex: 0,
    totalTrials: 60,
    reversalTrials: [15, 31, 45], // 0-indexed reversal points (trials 16, 32, 46)
    highStim: 0, // 0 or 1
    leftStim: 0,
    rightStim: 1,
    points: 0,
    records: [],
    timers: []
  };

  const itState = {
    phase: 'start', // 'start' | 'fixation' | 'flash' | 'mask' | 'respond' | 'results'
    trialIndex: 0,
    totalTrials: 28,
    soaMs: 120,
    streakCorrect: 0,
    lastDir: null,
    reversals: [],
    longerSide: 'left',
    frameMs: 16.67,
    rafId: null,
    records: [],
    timers: []
  };

  const abState = {
    phase: 'start', // 'start' | 'stream' | 'ask_t1' | 'ask_t2' | 'results'
    trialIndex: 0,
    totalTrials: 16,
    trials: [],
    t1Choice: null,
    t2Choice: null,
    records: [],
    timers: []
  };

  const hkState = {
    phase: 'start', // 'start' | 'prep' | 'fixation' | 'stimulus' | 'results'
    trialIndex: 0,
    totalTrials: 24,
    trials: [],
    activeKeySet: [],
    targetKey: '',
    stimulusTs: 0,
    records: [],
    timers: []
  };

  const bartState = {
    phase: 'start', // 'start' | 'pump' | 'transition' | 'results'
    balloonIndex: 0,
    totalBalloons: 15,
    maxCapacity: 32,
    pumps: 0,
    popAt: 16,
    tempPts: 0,
    bankedPts: 0,
    records: [],
    timers: []
  };

  const sm3State = {
    phase: 'start', // 'start' | 'play' | 'results'
    trialIndex: 0,
    totalTrials: 20,
    trials: [],
    stimulusTs: 0,
    records: [],
    timers: []
  };

  const ptState = {
    phase: 'start', // 'start' | 'play' | 'results'
    trialIndex: 0,
    totalTrials: 12,
    trials: [],
    stimulusTs: 0,
    records: [],
    timers: []
  };

  const pfState = {
    phase: 'start', // 'start' | 'play' | 'results'
    trialIndex: 0,
    totalTrials: 10,
    trials: [],
    stimulusTs: 0,
    records: [],
    timers: []
  };

  const trState = {
    phase: 'start', // 'start' | 'encode' | 'delay' | 'repro' | 'results'
    trialIndex: 0,
    totalTrials: 12,
    intervals: [],
    holdStartTs: 0,
    isHolding: false,
    records: [],
    timers: [],
    distractorInterval: null
  };

  /* =========================================================
     DOM REFERENCES
     ========================================================= */
  const taskDropdown = document.getElementById('task-dropdown');
  const taskDropdownTrigger = document.getElementById('task-dropdown-trigger');
  const taskCurrentNum = document.getElementById('task-current-num');
  const taskCurrentLabel = document.getElementById('task-current-label');
  const taskCurrentTag = document.getElementById('task-current-tag');
  const taskDropdownMenu = document.getElementById('task-dropdown-menu');
  const taskSearchInput = document.getElementById('task-search-input');
  const taskRecentSection = document.getElementById('task-recent-section');
  const taskRecentList = document.getElementById('task-recent-list');
  const taskAllLabel = document.getElementById('task-all-label');
  const taskAllList = document.getElementById('task-all-list');
  const chimpHudStats = document.getElementById('chimp-hud-stats');
  const vmHudStats = document.getElementById('vm-hud-stats');
  const nmHudStats = document.getElementById('nm-hud-stats');
  const smHudStats = document.getElementById('sm-hud-stats');
  const vbmHudStats = document.getElementById('vbm-hud-stats');
  const rtHudStats = document.getElementById('rt-hud-stats');
  const fkHudStats = document.getElementById('fk-hud-stats');
  const pcHudStats = document.getElementById('pc-hud-stats');
  const sstHudStats = document.getElementById('sst-hud-stats');
  const gngHudStats = document.getElementById('gng-hud-stats');
  const vsHudStats = document.getElementById('vs-hud-stats');
  const mrHudStats = document.getElementById('mr-hud-stats');
  const nbHudStats = document.getElementById('nb-hud-stats');
  const tsHudStats = document.getElementById('ts-hud-stats');
  const stHudStats = document.getElementById('st-hud-stats');
  const stageEl = document.getElementById('stage');

  // Chimp Test Elements
  const hudLevel = document.getElementById('hud-level');
  const hudStrikes = document.getElementById('hud-strikes');
  const hudBest = document.getElementById('hud-best');
  const hudRetryBtn = document.getElementById('hud-retry-btn');
  const hudScoresBtn = document.getElementById('hud-scores-btn');
  const screenStart = document.getElementById('screen-start');
  const screenBoard = document.getElementById('screen-board');
  const screenIntermission = document.getElementById('screen-intermission');
  const screenResults = document.getElementById('screen-results');
  const gridBoard = document.getElementById('grid-board');

  const timerBarWrap = document.getElementById('timer-bar-wrap');
  const timerBarFill = document.getElementById('timer-bar-fill');

  const startLevelInput = document.getElementById('start-level-input');
  const decStartLevelBtn = document.getElementById('dec-start-level');
  const incStartLevelBtn = document.getElementById('inc-start-level');
  const startTestBtn = document.getElementById('start-test-btn');

  const intermissionNumbers = document.getElementById('intermission-numbers');
  const intermissionStrikes = document.getElementById('intermission-strikes');
  const continueBtn = document.getElementById('continue-btn');
  const replayLayoutBtn = document.getElementById('replay-layout-btn');

  const resultsScore = document.getElementById('results-score');
  const resultsPassed = document.getElementById('results-passed');
  const resultsPercentile = document.getElementById('results-percentile');
  const resultsBest = document.getElementById('results-best');
  const playAgainBtn = document.getElementById('play-again-btn');
  const resultsCustomizeBtn = document.getElementById('results-customize-btn');
  const chimpInfoSection = document.getElementById('chimp-info-section');
  const chimpStatsChart = document.getElementById('chimp-stats-chart');

  // Visual Memory Elements
  const vmHudLevel = document.getElementById('vm-hud-level');
  const vmHudLives = document.getElementById('vm-hud-lives');
  const vmHudBest = document.getElementById('vm-hud-best');
  const vmScreenStart = document.getElementById('vm-screen-start');
  const vmScreenBoard = document.getElementById('vm-screen-board');
  const vmScreenResults = document.getElementById('vm-screen-results');
  const vmBoardLevel = document.getElementById('vm-board-level');
  const vmHearts = document.getElementById('vm-hearts');
  const vmBoard = document.getElementById('vm-board');
  const vmStartLevelInput = document.getElementById('vm-start-level-input');
  const vmDecStartLevelBtn = document.getElementById('vm-dec-start-level');
  const vmIncStartLevelBtn = document.getElementById('vm-inc-start-level');
  const vmStartBtn = document.getElementById('vm-start-btn');
  const vmPlayAgainBtn = document.getElementById('vm-play-again-btn');
  const vmResultsCustomizeBtn = document.getElementById('vm-results-customize-btn');
  const vmResultsScore = document.getElementById('vm-results-score');
  const vmResultsPercentile = document.getElementById('vm-results-percentile');
  const vmResultsBest = document.getElementById('vm-results-best');
  const vmInfoSection = document.getElementById('vm-info-section');
  const vmStatsChart = document.getElementById('vm-stats-chart');

  // Number Memory Elements
  const nmHudLevel = document.getElementById('nm-hud-level');
  const nmHudBest = document.getElementById('nm-hud-best');
  const nmScreenStart = document.getElementById('nm-screen-start');
  const nmScreenReveal = document.getElementById('nm-screen-reveal');
  const nmScreenRecall = document.getElementById('nm-screen-recall');
  const nmScreenFeedback = document.getElementById('nm-screen-feedback');
  const nmStartLevelInput = document.getElementById('nm-start-level-input');
  const nmDecStartLevelBtn = document.getElementById('nm-dec-start-level');
  const nmIncStartLevelBtn = document.getElementById('nm-inc-start-level');
  const nmStartBtn = document.getElementById('nm-start-btn');
  const nmDisplayNumber = document.getElementById('nm-display-number');
  const nmPracticeKicker = document.getElementById('nm-practice-kicker');
  const nmMajorGuide = document.getElementById('nm-major-guide');
  const nmProgressFill = document.getElementById('nm-progress-fill');
  const nmStudyTimer = document.getElementById('nm-study-timer');
  const nmSkipRevealBtn = document.getElementById('nm-skip-reveal-btn');
  const nmRecallForm = document.getElementById('nm-recall-form');
  const nmAnswerInput = document.getElementById('nm-answer-input');
  const nmFbCorrectWrap = document.getElementById('nm-fb-correct-wrap');
  const nmFbCorrect = document.getElementById('nm-fb-correct');
  const nmFbAnswerWrap = document.getElementById('nm-fb-answer-wrap');
  const nmFbAnswer = document.getElementById('nm-fb-answer');
  const nmFbLevelWrap = document.getElementById('nm-fb-level-wrap');
  const nmFbLevel = document.getElementById('nm-fb-level');
  const nmFailMeta = document.getElementById('nm-fail-meta');
  const nmResultsPercentile = document.getElementById('nm-results-percentile');
  const nmResultsBest = document.getElementById('nm-results-best');
  const nmFbActionsWrap = document.getElementById('nm-fb-actions-wrap');
  const nmNextBtn = document.getElementById('nm-next-btn');
  const nmPlayAgainBtn = document.getElementById('nm-play-again-btn');
  const nmCustomizeBtn = document.getElementById('nm-customize-btn');
  const nmInfoSection = document.getElementById('nm-info-section');
  const nmStatsChart = document.getElementById('nm-stats-chart');

  // Sequence Memory Elements
  const smHudLevel = document.getElementById('sm-hud-level');
  const smHudBest = document.getElementById('sm-hud-best');
  const smScreenStart = document.getElementById('sm-screen-start');
  const smScreenBoard = document.getElementById('sm-screen-board');
  const smScreenResults = document.getElementById('sm-screen-results');
  const smBoardLevel = document.getElementById('sm-board-level');
  const smBoard = document.getElementById('sm-board');
  const smLast4Btn = document.getElementById('sm-last4-btn');
  const smStartLevelInput = document.getElementById('sm-start-level-input');
  const smDecStartLevelBtn = document.getElementById('sm-dec-start-level');
  const smIncStartLevelBtn = document.getElementById('sm-inc-start-level');
  const smStartBtn = document.getElementById('sm-start-btn');
  const smResultsScore = document.getElementById('sm-results-score');
  const smResultsPercentile = document.getElementById('sm-results-percentile');
  const smResultsBest = document.getElementById('sm-results-best');
  const smPlayAgainBtn = document.getElementById('sm-play-again-btn');
  const smResultsCustomizeBtn = document.getElementById('sm-results-customize-btn');
  const smInfoSection = document.getElementById('sm-info-section');
  const smStatsChart = document.getElementById('sm-stats-chart');

  // Verbal Memory Elements
  const vbmHudLives = document.getElementById('vbm-hud-lives');
  const vbmHudScore = document.getElementById('vbm-hud-score');
  const vbmHudBest = document.getElementById('vbm-hud-best');
  const vbmScreenStart = document.getElementById('vbm-screen-start');
  const vbmScreenPlay = document.getElementById('vbm-screen-play');
  const vbmScreenResults = document.getElementById('vbm-screen-results');
  const vbmStartBtn = document.getElementById('vbm-start-btn');
  const vbmPlayLives = document.getElementById('vbm-play-lives');
  const vbmPlayScore = document.getElementById('vbm-play-score');
  const vbmWordDisplay = document.getElementById('vbm-word-display');
  const vbmSeenBtn = document.getElementById('vbm-seen-btn');
  const vbmNewBtn = document.getElementById('vbm-new-btn');
  const vbmResultsScore = document.getElementById('vbm-results-score');
  const vbmResultsPercentile = document.getElementById('vbm-results-percentile');
  const vbmResultsBest = document.getElementById('vbm-results-best');
  const vbmPlayAgainBtn = document.getElementById('vbm-play-again-btn');
  const vbmInfoSection = document.getElementById('vbm-info-section');
  const vbmStatsChart = document.getElementById('vbm-stats-chart');

  // Reaction Time Elements
  const rtHudAttempt = document.getElementById('rt-hud-attempt');
  const rtHudBest = document.getElementById('rt-hud-best');
  const rtScreenStart = document.getElementById('rt-screen-start');
  const rtScreenPlay = document.getElementById('rt-screen-play');
  const rtScreenResults = document.getElementById('rt-screen-results');
  const rtDots = document.getElementById('rt-dots');
  const rtPlayIcon = document.getElementById('rt-play-icon');
  const rtPlayTitle = document.getElementById('rt-play-title');
  const rtPlaySub = document.getElementById('rt-play-sub');
  const rtResultsScore = document.getElementById('rt-results-score');
  const rtResultsRaw = document.getElementById('rt-results-raw');
  const rtResultsDelay = document.getElementById('rt-results-delay');
  const rtResultsPercentile = document.getElementById('rt-results-percentile');
  const rtResultsBest = document.getElementById('rt-results-best');
  const rtPlayAgainBtn = document.getElementById('rt-play-again-btn');
  const rtInfoSection = document.getElementById('rt-info-section');
  const rtStatsChart = document.getElementById('rt-stats-chart');

  // Flanker Task Elements
  const fkHudTrial = document.getElementById('fk-hud-trial');
  const fkHudMode = document.getElementById('fk-hud-mode');
  const fkScreenStart = document.getElementById('fk-screen-start');
  const fkScreenPlay = document.getElementById('fk-screen-play');
  const fkScreenResults = document.getElementById('fk-screen-results');
  const fkStartBtn = document.getElementById('fk-start-btn');
  const fkTrialCounter = document.getElementById('fk-trial-counter');
  const fkFixation = document.getElementById('fk-fixation');
  const fkArrows = document.getElementById('fk-arrows');
  const fkLeftBtn = document.getElementById('fk-left-btn');
  const fkRightBtn = document.getElementById('fk-right-btn');
  const fkResEffect = document.getElementById('fk-res-effect');
  const fkResPercentile = document.getElementById('fk-res-percentile');
  const fkResCost = document.getElementById('fk-res-cost');
  const fkCongCount = document.getElementById('fk-cong-count');
  const fkCongAcc = document.getElementById('fk-cong-acc');
  const fkCongRt = document.getElementById('fk-cong-rt');
  const fkIncongCount = document.getElementById('fk-incong-count');
  const fkIncongAcc = document.getElementById('fk-incong-acc');
  const fkIncongRt = document.getElementById('fk-incong-rt');
  const fkRunAgainBtn = document.getElementById('fk-run-again-btn');
  const fkResultsCustomizeBtn = document.getElementById('fk-results-customize-btn');
  const fkInfoSection = document.getElementById('fk-info-section');
  const fkStatsChart = document.getElementById('fk-stats-chart');

  // Posner Cueing Elements
  const pcHudTrial = document.getElementById('pc-hud-trial');
  const pcHudMode = document.getElementById('pc-hud-mode');
  const pcScreenStart = document.getElementById('pc-screen-start');
  const pcScreenPlay = document.getElementById('pc-screen-play');
  const pcScreenResults = document.getElementById('pc-screen-results');
  const pcStartBtn = document.getElementById('pc-start-btn');
  const pcTrialCounter = document.getElementById('pc-trial-counter');
  const pcDotLeft = document.getElementById('pc-dot-left');
  const pcDotRight = document.getElementById('pc-dot-right');
  const pcFixation = document.getElementById('pc-fixation');
  const pcCueArrow = document.getElementById('pc-cue-arrow');
  const pcLeftBtn = document.getElementById('pc-left-btn');
  const pcRightBtn = document.getElementById('pc-right-btn');
  const pcResEffect = document.getElementById('pc-res-effect');
  const pcResPercentile = document.getElementById('pc-res-percentile');
  const pcResMissed = document.getElementById('pc-res-missed');
  const pcValidRt = document.getElementById('pc-valid-rt');
  const pcValidUsed = document.getElementById('pc-valid-used');
  const pcInvalidRt = document.getElementById('pc-invalid-rt');
  const pcInvalidUsed = document.getElementById('pc-invalid-used');
  const pcRunAgainBtn = document.getElementById('pc-run-again-btn');
  const pcResultsCustomizeBtn = document.getElementById('pc-results-customize-btn');
  const pcInfoSection = document.getElementById('pc-info-section');
  const pcStatsChart = document.getElementById('pc-stats-chart');

  // Stop-Signal Task Elements
  const sstHudTrial = document.getElementById('sst-hud-trial');
  const sstHudSsd = document.getElementById('sst-hud-ssd');
  const sstHudMode = document.getElementById('sst-hud-mode');
  const sstScreenStart = document.getElementById('sst-screen-start');
  const sstScreenPlay = document.getElementById('sst-screen-play');
  const sstScreenBreak = document.getElementById('sst-screen-break');
  const sstScreenResults = document.getElementById('sst-screen-results');
  const sstStartBtn = document.getElementById('sst-start-btn');
  const sstTrialCounter = document.getElementById('sst-trial-counter');
  const sstFixation = document.getElementById('sst-fixation');
  const sstArrow = document.getElementById('sst-arrow');
  const sstStopBadge = document.getElementById('sst-stop-badge');
  const sstLeftBtn = document.getElementById('sst-left-btn');
  const sstRightBtn = document.getElementById('sst-right-btn');
  const sstBreakKicker = document.getElementById('sst-break-kicker');
  const sstContinueBlockBtn = document.getElementById('sst-continue-block-btn');
  const sstResStopRate = document.getElementById('sst-res-stop-rate');
  const sstResMeanSsd = document.getElementById('sst-res-mean-ssd');
  const sstSsrtMetaBlock = document.getElementById('sst-ssrt-meta-block');
  const sstResSsrt = document.getElementById('sst-res-ssrt');
  const sstPercentileMetaBlock = document.getElementById('sst-percentile-meta-block');
  const sstResPercentile = document.getElementById('sst-res-percentile');
  const sstResGoAcc = document.getElementById('sst-res-go-acc');
  const sstResGoRt = document.getElementById('sst-res-go-rt');
  const sstResGoMissed = document.getElementById('sst-res-go-missed');
  const sstResStopCount = document.getElementById('sst-res-stop-count');
  const sstResFinalSsd = document.getElementById('sst-res-final-ssd');
  const sstResModeLabel = document.getElementById('sst-res-mode-label');
  const sstRunAgainBtn = document.getElementById('sst-run-again-btn');
  const sstResultsCustomizeBtn = document.getElementById('sst-results-customize-btn');
  const sstInfoSection = document.getElementById('sst-info-section');
  const sstStatsChart = document.getElementById('sst-stats-chart');

  // Go/No-Go Elements
  const gngHudTrial = document.getElementById('gng-hud-trial');
  const gngScreenStart = document.getElementById('gng-screen-start');
  const gngScreenPlay = document.getElementById('gng-screen-play');
  const gngScreenResults = document.getElementById('gng-screen-results');
  const gngStartBtn = document.getElementById('gng-start-btn');
  const gngTrialCounter = document.getElementById('gng-trial-counter');
  const gngFixation = document.getElementById('gng-fixation');
  const gngCircle = document.getElementById('gng-circle');
  const gngIconGo = document.getElementById('gng-icon-go');
  const gngIconNogo = document.getElementById('gng-icon-nogo');
  const gngRespondBtn = document.getElementById('gng-respond-btn');
  const gngResMeanRt = document.getElementById('gng-res-mean-rt');
  const gngResPercentile = document.getElementById('gng-res-percentile');
  const gngResHitRate = document.getElementById('gng-res-hit-rate');
  const gngResFaRate = document.getElementById('gng-res-fa-rate');
  const gngResHits = document.getElementById('gng-res-hits');
  const gngResMissed = document.getElementById('gng-res-missed');
  const gngResFaCount = document.getElementById('gng-res-fa-count');
  const gngResWithheld = document.getElementById('gng-res-withheld');
  const gngRunAgainBtn = document.getElementById('gng-run-again-btn');
  const gngInfoSection = document.getElementById('gng-info-section');
  const gngStatsChart = document.getElementById('gng-stats-chart');

  // Visual Search Elements
  const vsHudTrial = document.getElementById('vs-hud-trial');
  const vsScreenStart = document.getElementById('vs-screen-start');
  const vsScreenPlay = document.getElementById('vs-screen-play');
  const vsScreenResults = document.getElementById('vs-screen-results');
  const vsStartBtn = document.getElementById('vs-start-btn');
  const vsTrialCounter = document.getElementById('vs-trial-counter');
  const vsArena = document.getElementById('vs-arena');
  const vsPresentBtn = document.getElementById('vs-present-btn');
  const vsAbsentBtn = document.getElementById('vs-absent-btn');
  const vsResPresentSlope = document.getElementById('vs-res-present-slope');
  const vsResPercentile = document.getElementById('vs-res-percentile');
  const vsResAbsentSlope = document.getElementById('vs-res-absent-slope');
  const vsResAccuracy = document.getElementById('vs-res-accuracy');
  const vsResTimeouts = document.getElementById('vs-res-timeouts');
  const vsSlopeChart = document.getElementById('vs-slope-chart');
  const vsRunAgainBtn = document.getElementById('vs-run-again-btn');
  const vsInfoSection = document.getElementById('vs-info-section');
  const vsStatsChart = document.getElementById('vs-stats-chart');

  // Mental Rotation Elements
  const mrHudTrial = document.getElementById('mr-hud-trial');
  const mrScreenStart = document.getElementById('mr-screen-start');
  const mrScreenPlay = document.getElementById('mr-screen-play');
  const mrScreenResults = document.getElementById('mr-screen-results');
  const mrStartBtn = document.getElementById('mr-start-btn');
  const mrTrialCounter = document.getElementById('mr-trial-counter');
  const mrFixation = document.getElementById('mr-fixation');
  const mrLetterDisplay = document.getElementById('mr-letter-display');
  const mrNormalBtn = document.getElementById('mr-normal-btn');
  const mrMirroredBtn = document.getElementById('mr-mirrored-btn');
  const mrResSlope = document.getElementById('mr-res-slope');
  const mrResPercentile = document.getElementById('mr-res-percentile');
  const mrResAccuracy = document.getElementById('mr-res-accuracy');
  const mrResTimeouts = document.getElementById('mr-res-timeouts');
  const mrSlopeChart = document.getElementById('mr-slope-chart');
  const mrRunAgainBtn = document.getElementById('mr-run-again-btn');
  const mrInfoSection = document.getElementById('mr-info-section');
  const mrStatsChart = document.getElementById('mr-stats-chart');

  // Continuous N-Back Elements
  const nbHudTrial = document.getElementById('nb-hud-trial');
  const nbHudLevel = document.getElementById('nb-hud-level');
  const nbScreenStart = document.getElementById('nb-screen-start');
  const nbScreenPlay = document.getElementById('nb-screen-play');
  const nbScreenResults = document.getElementById('nb-screen-results');
  const nbStartNInput = document.getElementById('nb-start-n-input');
  const nbDecNBtn = document.getElementById('nb-dec-n-btn');
  const nbIncNBtn = document.getElementById('nb-inc-n-btn');
  const nbStartBtn = document.getElementById('nb-start-btn');
  const nbTrialCounter = document.getElementById('nb-trial-counter');
  const nbLetterBox = document.getElementById('nb-letter-box');
  const nbLetterDisplay = document.getElementById('nb-letter-display');
  const nbSpatialGrid = document.getElementById('nb-spatial-grid');
  const nbMatchBtn = document.getElementById('nb-match-btn');
  const nbMatchLabel = document.getElementById('nb-match-label');
  const nbDualControls = document.getElementById('nb-dual-controls');
  const nbQuadControls = document.getElementById('nb-quad-controls');
  const nbResDprime = document.getElementById('nb-res-dprime');
  const nbResPercentile = document.getElementById('nb-res-percentile');
  const nbResHitRate = document.getElementById('nb-res-hit-rate');
  const nbResFaRate = document.getElementById('nb-res-fa-rate');
  const nbResHits = document.getElementById('nb-res-hits');
  const nbResMeanRt = document.getElementById('nb-res-mean-rt');
  const nbResFaCount = document.getElementById('nb-res-fa-count');
  const nbResLoadLabel = document.getElementById('nb-res-load-label');
  const nbRunAgainBtn = document.getElementById('nb-run-again-btn');
  const nbResultsCustomizeBtn = document.getElementById('nb-results-customize-btn');
  const nbInfoSection = document.getElementById('nb-info-section');
  const nbStatsChart = document.getElementById('nb-stats-chart');

  // Task-Switching Elements
  const tsHudTrial = document.getElementById('ts-hud-trial');
  const tsScreenStart = document.getElementById('ts-screen-start');
  const tsScreenPlay = document.getElementById('ts-screen-play');
  const tsScreenResults = document.getElementById('ts-screen-results');
  const tsStartBtn = document.getElementById('ts-start-btn');
  const tsTrialCounter = document.getElementById('ts-trial-counter');
  const tsPairs = [
    document.getElementById('ts-pair-0'),
    document.getElementById('ts-pair-1'),
    document.getElementById('ts-pair-2'),
    document.getElementById('ts-pair-3')
  ];
  const tsLeftBtn = document.getElementById('ts-left-btn');
  const tsRightBtn = document.getElementById('ts-right-btn');
  const tsResSwitchCost = document.getElementById('ts-res-switch-cost');
  const tsResPercentile = document.getElementById('ts-res-percentile');
  const tsResAccuracy = document.getElementById('ts-res-accuracy');
  const tsResRepeatRt = document.getElementById('ts-res-repeat-rt');
  const tsResRepeatAcc = document.getElementById('ts-res-repeat-acc');
  const tsResSwitchRt = document.getElementById('ts-res-switch-rt');
  const tsResSwitchAcc = document.getElementById('ts-res-switch-acc');
  const tsRunAgainBtn = document.getElementById('ts-run-again-btn');
  const tsInfoSection = document.getElementById('ts-info-section');
  const tsStatsChart = document.getElementById('ts-stats-chart');

  // Stroop Test Elements
  const stHudTrial = document.getElementById('st-hud-trial');
  const stScreenStart = document.getElementById('st-screen-start');
  const stScreenPlay = document.getElementById('st-screen-play');
  const stScreenResults = document.getElementById('st-screen-results');
  const stStartBtn = document.getElementById('st-start-btn');
  const stTrialCounter = document.getElementById('st-trial-counter');
  const stFixation = document.getElementById('st-fixation');
  const stWordText = document.getElementById('st-word-text');
  const stResEffect = document.getElementById('st-res-effect');
  const stResPercentile = document.getElementById('st-res-percentile');
  const stResAccuracy = document.getElementById('st-res-accuracy');
  const stCongRt = document.getElementById('st-cong-rt');
  const stCongAcc = document.getElementById('st-cong-acc');
  const stIncongRt = document.getElementById('st-incong-rt');
  const stIncongAcc = document.getElementById('st-incong-acc');
  const stNeuRt = document.getElementById('st-neu-rt');
  const stNeuAcc = document.getElementById('st-neu-acc');
  const stRunAgainBtn = document.getElementById('st-run-again-btn');
  const stInfoSection = document.getElementById('st-info-section');
  const stStatsChart = document.getElementById('st-stats-chart');

  // Tower of London Elements
  const tolScreenStart = document.getElementById('tol-screen-start');
  const tolScreenPlay = document.getElementById('tol-screen-play');
  const tolScreenResults = document.getElementById('tol-screen-results');
  const tolStartBtn = document.getElementById('tol-start-btn');
  const tolTrialPill = document.getElementById('tol-trial-pill');
  const tolTargetMoves = document.getElementById('tol-target-moves');
  const tolCurrentMoves = document.getElementById('tol-current-moves');
  const tolTotalExcess = document.getElementById('tol-total-excess');
  const tolUserPegs = document.getElementById('tol-user-pegs');
  const tolGoalPegs = document.getElementById('tol-goal-pegs');
  const tolResetTrialBtn = document.getElementById('tol-reset-trial-btn');
  const tolResExcess = document.getElementById('tol-res-excess');
  const tolResPercentile = document.getElementById('tol-res-percentile');
  const tolResOptimal = document.getElementById('tol-res-optimal');
  const tolResTotalMoves = document.getElementById('tol-res-total-moves');
  const tolResOptRate = document.getElementById('tol-res-opt-rate');
  const tolResPlanTime = document.getElementById('tol-res-plan-time');
  const tolResExecTime = document.getElementById('tol-res-exec-time');
  const tolDepthBreakdown = document.getElementById('tol-depth-breakdown');
  const tolRunAgainBtn = document.getElementById('tol-run-again-btn');
  const tolInfoSection = document.getElementById('tol-info-section');
  const tolStatsChart = document.getElementById('tol-stats-chart');

  // Trail Making A & B Elements
  const tmtScreenIntro = document.getElementById('tmt-screen-intro');
  const tmtIntroKicker = document.getElementById('tmt-intro-kicker');
  const tmtIntroTitle = document.getElementById('tmt-intro-title');
  const tmtIntroRule = document.getElementById('tmt-intro-rule');
  const tmtModeGroup = document.getElementById('tmt-mode-group');
  const tmtPracticeSvg = document.getElementById('tmt-practice-svg');
  const tmtPracticeNodes = document.getElementById('tmt-practice-nodes');
  const tmtStartPartBtn = document.getElementById('tmt-start-part-btn');
  const tmtScreenPlay = document.getElementById('tmt-screen-play');
  const tmtPlayPartPill = document.getElementById('tmt-play-part-pill');
  const tmtPlayProgress = document.getElementById('tmt-play-progress');
  const tmtPlayTimer = document.getElementById('tmt-play-timer');
  const tmtPlayMistakes = document.getElementById('tmt-play-mistakes');
  const tmtPlaySvg = document.getElementById('tmt-play-svg');
  const tmtPlayNodes = document.getElementById('tmt-play-nodes');
  const tmtScreenResults = document.getElementById('tmt-screen-results');
  const tmtResDiff = document.getElementById('tmt-res-diff');
  const tmtResPercentile = document.getElementById('tmt-res-percentile');
  const tmtResMistakes = document.getElementById('tmt-res-mistakes');
  const tmtResATime = document.getElementById('tmt-res-a-time');
  const tmtResAErr = document.getElementById('tmt-res-a-err');
  const tmtResBTime = document.getElementById('tmt-res-b-time');
  const tmtResBErr = document.getElementById('tmt-res-b-err');
  const tmtPlayAgainBtn = document.getElementById('tmt-play-again-btn');
  const tmtInfoSection = document.getElementById('tmt-info-section');
  const tmtStatsChart = document.getElementById('tmt-stats-chart');

  // Operation Span Elements
  const ospanScreenStart = document.getElementById('ospan-screen-start');
  const ospanCalibrateStartBtn = document.getElementById('ospan-calibrate-start-btn');
  const ospanSkipCalibBtn = document.getElementById('ospan-skip-calib-btn');
  const ospanScreenPlay = document.getElementById('ospan-screen-play');
  const ospanSetPill = document.getElementById('ospan-set-pill');
  const ospanStepPill = document.getElementById('ospan-step-pill');
  const ospanMathAccPill = document.getElementById('ospan-math-acc-pill');
  const ospanPhaseMathEq = document.getElementById('ospan-phase-math-eq');
  const ospanEqKicker = document.getElementById('ospan-eq-kicker');
  const ospanEquationText = document.getElementById('ospan-equation-text');
  const ospanMathTimerFill = document.getElementById('ospan-math-timer-fill');
  const ospanSolvedBtn = document.getElementById('ospan-solved-btn');
  const ospanPhaseMathTf = document.getElementById('ospan-phase-math-tf');
  const ospanProposedText = document.getElementById('ospan-proposed-text');
  const ospanTrueBtn = document.getElementById('ospan-true-btn');
  const ospanFalseBtn = document.getElementById('ospan-false-btn');
  const ospanPhaseLetter = document.getElementById('ospan-phase-letter');
  const ospanLetterText = document.getElementById('ospan-letter-text');
  const ospanPhaseRecall = document.getElementById('ospan-phase-recall');
  const ospanRecallKicker = document.getElementById('ospan-recall-kicker');
  const ospanSlotsRow = document.getElementById('ospan-slots-row');
  const ospanLetterGrid = document.getElementById('ospan-letter-grid');
  const ospanBlankBtn = document.getElementById('ospan-blank-btn');
  const ospanBackspaceBtn = document.getElementById('ospan-backspace-btn');
  const ospanClearBtn = document.getElementById('ospan-clear-btn');
  const ospanSubmitRecallBtn = document.getElementById('ospan-submit-recall-btn');
  const ospanScreenResults = document.getElementById('ospan-screen-results');
  const ospanValidityBadge = document.getElementById('ospan-validity-badge');
  const ospanResPartial = document.getElementById('ospan-res-partial');
  const ospanResAbsolute = document.getElementById('ospan-res-absolute');
  const ospanResPercentile = document.getElementById('ospan-res-percentile');
  const ospanResMathAcc = document.getElementById('ospan-res-math-acc');
  const ospanResMathRt = document.getElementById('ospan-res-math-rt');
  const ospanSetsizeChart = document.getElementById('ospan-setsize-chart');
  const ospanRunAgainBtn = document.getElementById('ospan-run-again-btn');
  const ospanInfoSection = document.getElementById('ospan-info-section');
  const ospanStatsChart = document.getElementById('ospan-stats-chart');

  // UFOV Elements
  const ufovScreenStart = document.getElementById('ufov-screen-start');
  const ufovStartBtn = document.getElementById('ufov-start-btn');
  const ufovScreenPlay = document.getElementById('ufov-screen-play');
  const ufovTrialPill = document.getElementById('ufov-trial-pill');
  const ufovSoaPill = document.getElementById('ufov-soa-pill');
  const ufovArena = document.getElementById('ufov-arena');
  const ufovResponsePanel = document.getElementById('ufov-response-panel');
  const ufovPromptText = document.getElementById('ufov-prompt-text');
  const ufovCenterChoiceRow = document.getElementById('ufov-center-choice-row');
  const ufovCarBtn = document.getElementById('ufov-car-btn');
  const ufovTruckBtn = document.getElementById('ufov-truck-btn');
  const ufovBusBtn = document.getElementById('ufov-bus-btn');
  const ufovMotoBtn = document.getElementById('ufov-moto-btn');
  const ufovScreenResults = document.getElementById('ufov-screen-results');
  const ufovResThreshold = document.getElementById('ufov-res-threshold');
  const ufovResPercentile = document.getElementById('ufov-res-percentile');
  const ufovResAccuracy = document.getElementById('ufov-res-accuracy');
  const ufovResCenterAcc = document.getElementById('ufov-res-center-acc');
  const ufovResMinSoa = document.getElementById('ufov-res-min-soa');
  const ufovResPeriphAcc = document.getElementById('ufov-res-periph-acc');
  const ufovResNormLabel = document.getElementById('ufov-res-norm-label');
  const ufovRunAgainBtn = document.getElementById('ufov-run-again-btn');
  const ufovInfoSection = document.getElementById('ufov-info-section');
  const ufovStatsChart = document.getElementById('ufov-stats-chart');

  // Visual Tracking (MOT) Elements
  const motScreenStart = document.getElementById('mot-screen-start');
  const motStartBtn = document.getElementById('mot-start-btn');
  const motScreenPlay = document.getElementById('mot-screen-play');
  const motTrialPill = document.getElementById('mot-trial-pill');
  const motLoadPill = document.getElementById('mot-load-pill');
  const motPhasePill = document.getElementById('mot-phase-pill');
  const motArena = document.getElementById('mot-arena');
  const motSubmitBtn = document.getElementById('mot-submit-btn');
  const motScreenResults = document.getElementById('mot-screen-results');
  const motResCapacity = document.getElementById('mot-res-capacity');
  const motResPercentile = document.getElementById('mot-res-percentile');
  const motResAccuracy = document.getElementById('mot-res-accuracy');
  const motResHits = document.getElementById('mot-res-hits');
  const motResPeak = document.getElementById('mot-res-peak');
  const motRunAgainBtn = document.getElementById('mot-run-again-btn');
  const motInfoSection = document.getElementById('mot-info-section');
  const motStatsChart = document.getElementById('mot-stats-chart');

  // Left-Hand Melody & Rhythm Elements
  const mtScreenStart = document.getElementById('mt-screen-start');
  const mtStartBtn = document.getElementById('mt-start-btn');
  const mtScreenPlay = document.getElementById('mt-screen-play');
  const mtTrialPill = document.getElementById('mt-trial-pill');
  const mtLengthPill = document.getElementById('mt-length-pill');
  const mtPhasePill = document.getElementById('mt-phase-pill');
  const mtBeatDots = document.getElementById('mt-beat-dots');
  const mtPadGrid = document.getElementById('mt-pad-grid');
  const mtScreenResults = document.getElementById('mt-screen-results');
  const mtResScore = document.getElementById('mt-res-score');
  const mtResPercentile = document.getElementById('mt-res-percentile');
  const mtResPitchAcc = document.getElementById('mt-res-pitch-acc');
  const mtResPitchDetail = document.getElementById('mt-res-pitch-detail');
  const mtResPerfect = document.getElementById('mt-res-perfect');
  const mtResIoiErr = document.getElementById('mt-res-ioi-err');
  const mtRunAgainBtn = document.getElementById('mt-run-again-btn');
  const mtInfoSection = document.getElementById('mt-info-section');
  const mtStatsChart = document.getElementById('mt-stats-chart');

  // Object-Location Memory Elements
  const olScreenStart = document.getElementById('ol-screen-start');
  const olStartBtn = document.getElementById('ol-start-btn');
  const olScreenPlay = document.getElementById('ol-screen-play');
  const olTrialPill = document.getElementById('ol-trial-pill');
  const olLoadPill = document.getElementById('ol-load-pill');
  const olPhasePill = document.getElementById('ol-phase-pill');
  const olCueWrap = document.getElementById('ol-cue-wrap');
  const olCueSymbol = document.getElementById('ol-cue-symbol');
  const olCueProgress = document.getElementById('ol-cue-progress');
  const olGrid = document.getElementById('ol-grid');
  const olScreenResults = document.getElementById('ol-screen-results');
  const olResScore = document.getElementById('ol-res-score');
  const olResPercentile = document.getElementById('ol-res-percentile');
  const olResPlaced = document.getElementById('ol-res-placed');
  const olResPerfect = document.getElementById('ol-res-perfect');
  const olResPeak = document.getElementById('ol-res-peak');
  const olRunAgainBtn = document.getElementById('ol-run-again-btn');
  const olInfoSection = document.getElementById('ol-info-section');
  const olStatsChart = document.getElementById('ol-stats-chart');

  // Bimanual Dual-Cursor Tracking Elements
  const bmtScreenStart = document.getElementById('bmt-screen-start');
  const bmtStartBtn = document.getElementById('bmt-start-btn');
  const bmtScreenPlay = document.getElementById('bmt-screen-play');
  const bmtRoundPill = document.getElementById('bmt-round-pill');
  const bmtTimerPill = document.getElementById('bmt-timer-pill');
  const bmtLockPill = document.getElementById('bmt-lock-pill');
  const bmtCanvas = document.getElementById('bmt-canvas');
  const bmtScreenResults = document.getElementById('bmt-screen-results');
  const bmtResLock = document.getElementById('bmt-res-lock');
  const bmtResPercentile = document.getElementById('bmt-res-percentile');
  const bmtResErr = document.getElementById('bmt-res-err');
  const bmtResLeftPct = document.getElementById('bmt-res-left-pct');
  const bmtResLeftErr = document.getElementById('bmt-res-left-err');
  const bmtResRightPct = document.getElementById('bmt-res-right-pct');
  const bmtResRightErr = document.getElementById('bmt-res-right-err');
  const bmtRunAgainBtn = document.getElementById('bmt-run-again-btn');
  const bmtInfoSection = document.getElementById('bmt-info-section');
  const bmtStatsChart = document.getElementById('bmt-stats-chart');

  // Probabilistic Reversal Learning (PRL) Elements
  const prlScreenStart = document.getElementById('prl-screen-start');
  const prlStartBtn = document.getElementById('prl-start-btn');
  const prlScreenPlay = document.getElementById('prl-screen-play');
  const prlTrialPill = document.getElementById('prl-trial-pill');
  const prlPointsPill = document.getElementById('prl-points-pill');
  const prlFeedbackBanner = document.getElementById('prl-feedback-banner');
  const prlLeftBtn = document.getElementById('prl-left-btn');
  const prlRightBtn = document.getElementById('prl-right-btn');
  const prlLeftGlyph = document.getElementById('prl-left-glyph');
  const prlLeftName = document.getElementById('prl-left-name');
  const prlRightGlyph = document.getElementById('prl-right-glyph');
  const prlRightName = document.getElementById('prl-right-name');
  const prlScreenResults = document.getElementById('prl-screen-results');
  const prlResOpt = document.getElementById('prl-res-opt');
  const prlResPercentile = document.getElementById('prl-res-percentile');
  const prlResPoints = document.getElementById('prl-res-points');
  const prlResPersev = document.getElementById('prl-res-persev');
  const prlResReversals = document.getElementById('prl-res-reversals');
  const prlResWinStay = document.getElementById('prl-res-winstay');
  const prlResLoseShift = document.getElementById('prl-res-loseshift');
  const prlRunAgainBtn = document.getElementById('prl-run-again-btn');
  const prlInfoSection = document.getElementById('prl-info-section');
  const prlStatsChart = document.getElementById('prl-stats-chart');

  // Inspection Time (IT) Elements
  const itScreenStart = document.getElementById('it-screen-start');
  const itStartBtn = document.getElementById('it-start-btn');
  const itScreenPlay = document.getElementById('it-screen-play');
  const itTrialPill = document.getElementById('it-trial-pill');
  const itSoaPill = document.getElementById('it-soa-pill');
  const itFixation = document.getElementById('it-fixation');
  const itStimulusSvg = document.getElementById('it-stimulus-svg');
  const itMaskSvg = document.getElementById('it-mask-svg');
  const itPromptKicker = document.getElementById('it-prompt-kicker');
  const itChoiceRow = document.getElementById('it-choice-row');
  const itLeftBtn = document.getElementById('it-left-btn');
  const itRightBtn = document.getElementById('it-right-btn');
  const itScreenResults = document.getElementById('it-screen-results');
  const itResThreshold = document.getElementById('it-res-threshold');
  const itResPercentile = document.getElementById('it-res-percentile');
  const itResAccuracy = document.getElementById('it-res-accuracy');
  const itResMinSoa = document.getElementById('it-res-min-soa');
  const itResReversals = document.getElementById('it-res-reversals');
  const itRunAgainBtn = document.getElementById('it-run-again-btn');
  const itInfoSection = document.getElementById('it-info-section');
  const itStatsChart = document.getElementById('it-stats-chart');

  // Subitizing & Enumeration Elements
  const seScreenStart = document.getElementById('se-screen-start');
  const seStartBtn = document.getElementById('se-start-btn');
  const seModeSelector = document.getElementById('se-mode-selector');
  const seMinDotsInput = document.getElementById('se-min-dots');
  const seMaxDotsInput = document.getElementById('se-max-dots');
  const seScreenPlay = document.getElementById('se-screen-play');
  const seTrialPill = document.getElementById('se-trial-pill');
  const seModePill = document.getElementById('se-mode-pill');
  const seCorrectPill = document.getElementById('se-correct-pill');
  const seFixation = document.getElementById('se-fixation');
  const seDotLayer = document.getElementById('se-dot-layer');
  const seMaskLayer = document.getElementById('se-mask-layer');
  const seInputWrap = document.getElementById('se-input-wrap');
  const seInputForm = document.getElementById('se-input-form');
  const seAnswerInput = document.getElementById('se-answer-input');
  const seFeedbackLine = document.getElementById('se-feedback-line');
  const seScreenResults = document.getElementById('se-screen-results');
  const seResPrimaryLabel = document.getElementById('se-res-primary-label');
  const seResSpan = document.getElementById('se-res-span');
  const seResAccuracy = document.getElementById('se-res-accuracy');
  const seResPercentile = document.getElementById('se-res-percentile');
  const seResMode = document.getElementById('se-res-mode');
  const seResRange = document.getElementById('se-res-range');
  const seResWeber = document.getElementById('se-res-weber');
  const seResTrials = document.getElementById('se-res-trials');
  const seResRtSub = document.getElementById('se-res-rt-sub');
  const seResRtEnum = document.getElementById('se-res-rt-enum');
  const seResRtMean = document.getElementById('se-res-rt-mean');
  const seRtChart = document.getElementById('se-rt-chart');
  const seRunAgainBtn = document.getElementById('se-run-again-btn');
  const seInfoSection = document.getElementById('se-info-section');

  // Attentional Blink (RSVP) Elements
  const abScreenStart = document.getElementById('ab-screen-start');
  const abStartBtn = document.getElementById('ab-start-btn');
  const abScreenPlay = document.getElementById('ab-screen-play');
  const abTrialPill = document.getElementById('ab-trial-pill');
  const abPhasePill = document.getElementById('ab-phase-pill');
  const abRsvpChar = document.getElementById('ab-rsvp-char');
  const abResponsePanel = document.getElementById('ab-response-panel');
  const abPromptKicker = document.getElementById('ab-prompt-kicker');
  const abChoiceGrid = document.getElementById('ab-choice-grid');
  const abScreenResults = document.getElementById('ab-screen-results');
  const abResT2 = document.getElementById('ab-res-t2');
  const abResPercentile = document.getElementById('ab-res-percentile');
  const abResT1 = document.getElementById('ab-res-t1');
  const abResBlink = document.getElementById('ab-res-blink');
  const abResMag = document.getElementById('ab-res-mag');
  const abResRecovery = document.getElementById('ab-res-recovery');
  const abRunAgainBtn = document.getElementById('ab-run-again-btn');
  const abInfoSection = document.getElementById('ab-info-section');
  const abStatsChart = document.getElementById('ab-stats-chart');

  // Hick-Hyman Choice RT Elements
  const hkScreenStart = document.getElementById('hk-screen-start');
  const hkStartBtn = document.getElementById('hk-start-btn');
  const hkScreenPlay = document.getElementById('hk-screen-play');
  const hkTrialPill = document.getElementById('hk-trial-pill');
  const hkBitsPill = document.getElementById('hk-bits-pill');
  const hkBannerKicker = document.getElementById('hk-banner-kicker');
  const hkPadsRow = document.getElementById('hk-pads-row');
  const hkScreenResults = document.getElementById('hk-screen-results');
  const hkResSlope = document.getElementById('hk-res-slope');
  const hkResPercentile = document.getElementById('hk-res-percentile');
  const hkResRate = document.getElementById('hk-res-rate');
  const hkResRt1 = document.getElementById('hk-res-rt1');
  const hkResRt2 = document.getElementById('hk-res-rt2');
  const hkResRt3 = document.getElementById('hk-res-rt3');
  const hkRunAgainBtn = document.getElementById('hk-run-again-btn');
  const hkInfoSection = document.getElementById('hk-info-section');
  const hkStatsChart = document.getElementById('hk-stats-chart');

  // BART Elements
  const bartScreenStart = document.getElementById('bart-screen-start');
  const bartStartBtn = document.getElementById('bart-start-btn');
  const bartScreenPlay = document.getElementById('bart-screen-play');
  const bartTrialPill = document.getElementById('bart-trial-pill');
  const bartTempPill = document.getElementById('bart-temp-pill');
  const bartBankPill = document.getElementById('bart-bank-pill');
  const bartBalloon = document.getElementById('bart-balloon');
  const bartPumpsLabel = document.getElementById('bart-pumps-label');
  const bartStatusText = document.getElementById('bart-status-text');
  const bartPumpBtn = document.getElementById('bart-pump-btn');
  const bartCashBtn = document.getElementById('bart-cash-btn');
  const bartScreenResults = document.getElementById('bart-screen-results');
  const bartResBanked = document.getElementById('bart-res-banked');
  const bartResPercentile = document.getElementById('bart-res-percentile');
  const bartResAdj = document.getElementById('bart-res-adj');
  const bartResCashed = document.getElementById('bart-res-cashed');
  const bartResPopped = document.getElementById('bart-res-popped');
  const bartRunAgainBtn = document.getElementById('bart-run-again-btn');
  const bartInfoSection = document.getElementById('bart-info-section');
  const bartStatsChart = document.getElementById('bart-stats-chart');

  // Shepard-Metzler 3D Elements
  const sm3ScreenStart = document.getElementById('sm3-screen-start');
  const sm3StartBtn = document.getElementById('sm3-start-btn');
  const sm3ScreenPlay = document.getElementById('sm3-screen-play');
  const sm3TrialPill = document.getElementById('sm3-trial-pill');
  const sm3AnglePill = document.getElementById('sm3-angle-pill');
  const sm3Canvas = document.getElementById('sm3-canvas');
  const sm3SameBtn = document.getElementById('sm3-same-btn');
  const sm3MirrorBtn = document.getElementById('sm3-mirror-btn');
  const sm3ScreenResults = document.getElementById('sm3-screen-results');
  const sm3ResSlope = document.getElementById('sm3-res-slope');
  const sm3ResPercentile = document.getElementById('sm3-res-percentile');
  const sm3ResAcc = document.getElementById('sm3-res-acc');
  const sm3ResRt = document.getElementById('sm3-res-rt');
  const sm3ResRt0 = document.getElementById('sm3-res-rt0');
  const sm3RunAgainBtn = document.getElementById('sm3-run-again-btn');
  const sm3InfoSection = document.getElementById('sm3-info-section');
  const sm3StatsChart = document.getElementById('sm3-stats-chart');

  // Perspective Taking (3D) Elements
  const ptScreenStart = document.getElementById('pt-screen-start');
  const ptStartBtn = document.getElementById('pt-start-btn');
  const ptScreenPlay = document.getElementById('pt-screen-play');
  const ptTrialPill = document.getElementById('pt-trial-pill');
  const ptCorrectPill = document.getElementById('pt-correct-pill');
  const ptCanvas = document.getElementById('pt-canvas');
  const ptChoicesGrid = document.getElementById('pt-choices-grid');
  const ptScreenResults = document.getElementById('pt-screen-results');
  const ptResAcc = document.getElementById('pt-res-acc');
  const ptResPercentile = document.getElementById('pt-res-percentile');
  const ptResRt = document.getElementById('pt-res-rt');
  const ptResHits = document.getElementById('pt-res-hits');
  const ptResScore = document.getElementById('pt-res-score');
  const ptRunAgainBtn = document.getElementById('pt-run-again-btn');
  const ptInfoSection = document.getElementById('pt-info-section');
  const ptStatsChart = document.getElementById('pt-stats-chart');

  // Paper Folding (Origami) Elements
  const pfScreenStart = document.getElementById('pf-screen-start');
  const pfStartBtn = document.getElementById('pf-start-btn');
  const pfScreenPlay = document.getElementById('pf-screen-play');
  const pfTrialPill = document.getElementById('pf-trial-pill');
  const pfCorrectPill = document.getElementById('pf-correct-pill');
  const pfSequenceWrap = document.getElementById('pf-sequence-wrap');
  const pfChoicesGrid = document.getElementById('pf-choices-grid');
  const pfScreenResults = document.getElementById('pf-screen-results');
  const pfResAcc = document.getElementById('pf-res-acc');
  const pfResPercentile = document.getElementById('pf-res-percentile');
  const pfResRt = document.getElementById('pf-res-rt');
  const pfResHits = document.getElementById('pf-res-hits');
  const pfResScore = document.getElementById('pf-res-score');
  const pfRunAgainBtn = document.getElementById('pf-run-again-btn');
  const pfInfoSection = document.getElementById('pf-info-section');
  const pfStatsChart = document.getElementById('pf-stats-chart');

  // Temporal Reproduction Elements
  const trScreenStart = document.getElementById('tr-screen-start');
  const trStartBtn = document.getElementById('tr-start-btn');
  const trScreenPlay = document.getElementById('tr-screen-play');
  const trTrialPill = document.getElementById('tr-trial-pill');
  const trDistractorDigit = document.getElementById('tr-distractor-digit');
  const trCueOrb = document.getElementById('tr-cue-orb');
  const trLogList = document.getElementById('tr-log-list');
  const trResLogList = document.getElementById('tr-res-log-list');
  const trScreenResults = document.getElementById('tr-screen-results');
  const trResErr = document.getElementById('tr-res-err');
  const trResPercentile = document.getElementById('tr-res-percentile');
  const trResCv = document.getElementById('tr-res-cv');
  const trResSub = document.getElementById('tr-res-sub');
  const trResSupra = document.getElementById('tr-res-supra');
  const trResBias = document.getElementById('tr-res-bias');
  const trRunAgainBtn = document.getElementById('tr-run-again-btn');
  const trInfoSection = document.getElementById('tr-info-section');
  const aimScreenStart = document.getElementById('aim-screen-start');
  const aimScreenPlay = document.getElementById('aim-screen-play');
  const aimScreenResults = document.getElementById('aim-screen-results');
  const aimStartBtn = document.getElementById('aim-start-btn');
  const aimField = document.getElementById('aim-field');
  const aimTarget = document.getElementById('aim-target');
  const aimRemainingNum = document.getElementById('aim-remaining-num');
  const aimResultsScore = document.getElementById('aim-results-score');
  const aimResultsPercentile = document.getElementById('aim-results-percentile');
  const aimResultsMisses = document.getElementById('aim-results-misses');
  const aimResultsBest = document.getElementById('aim-results-best');
  const aimPlayAgainBtn = document.getElementById('aim-play-again-btn');
  const aimInfoSection = document.getElementById('aim-info-section');
  const aimStatsChart = document.getElementById('aim-stats-chart');

  const aimState = {
    phase: 'start',
    hits: 0,
    totalHits: 30,
    misses: 0,
    startedAt: 0,
    bestMs: loadBest(STORAGE_KEYS.aimBest)
  };
  const trStatsChart = document.getElementById('tr-stats-chart');

  // All Scores Table Elements
  const scoresScreen = document.getElementById('scores-screen');
  const scoresMainHeading = document.getElementById('scores-main-heading');
  const tabScoreTableBtn = document.getElementById('tab-score-table-btn');
  const tabBrainMapBtn = document.getElementById('tab-brain-map-btn');
  const scoresTableView = document.getElementById('scores-table-view');
  const brainMapView = document.getElementById('brain-map-view');
  const scoresTableBody = document.getElementById('scores-table-body');
  const scoresBackBtn = document.getElementById('scores-back-btn');
  const scoresSortTaskBtn = document.getElementById('scores-sort-task');
  const scoresSortScoresBtn = document.getElementById('scores-sort-scores');
  const scoresExportCsvBtn = document.getElementById('scores-export-csv-btn');
  const scoresImportCsvBtn = document.getElementById('scores-import-csv-btn');
  const scoresImportCsvInput = document.getElementById('scores-import-csv-input');
  const scoresCsvStatus = document.getElementById('scores-csv-status');
  let scoresSortMode = 'recent'; // 'recent' | 'percentile' | 'default'
  const bmSvgContainer = document.getElementById('bm-svg-container');
  const bmCanvasSubtitle = document.getElementById('bm-canvas-subtitle');
  const bmDetailPanel = document.getElementById('bm-detail-panel');

  // Shared Sound & Drawer Elements
  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  const soundIconOn = document.getElementById('sound-icon-on');
  const soundIconOff = document.getElementById('sound-icon-off');

  const customizeDrawer = document.getElementById('customize-drawer');
  const openCustomizeBtn = document.getElementById('open-customize-btn');
  const closeCustomizeBtn = document.getElementById('close-customize-btn');
  const cfgStartLevel = document.getElementById('cfg-start-level');
  const cfgStartLevelVal = document.getElementById('cfg-start-level-val');
  const cfgVmStartLevel = document.getElementById('cfg-vm-start-level');
  const cfgVmStartLevelVal = document.getElementById('cfg-vm-start-level-val');
  const cfgNmStartLevel = document.getElementById('cfg-nm-start-level');
  const cfgNmStartLevelVal = document.getElementById('cfg-nm-start-level-val');
  const cfgNmTimeScale = document.getElementById('cfg-nm-time-scale');
  const cfgNmTimeScaleVal = document.getElementById('cfg-nm-time-scale-val');
  const cfgSmStartLevel = document.getElementById('cfg-sm-start-level');
  const cfgSmStartLevelVal = document.getElementById('cfg-sm-start-level-val');
  const cfgFkPause = document.getElementById('cfg-fk-pause');
  const cfgFkPauseVal = document.getElementById('cfg-fk-pause-val');
  const cfgRtDelay = document.getElementById('cfg-rt-delay');
  const cfgRtDelayVal = document.getElementById('cfg-rt-delay-val');
  const cfgNbLevel = document.getElementById('cfg-nb-level');
  const cfgNbLevelVal = document.getElementById('cfg-nb-level-val');
  const cfgColorNameTag = document.getElementById('cfg-color-name-tag');
  const cfgCanvasWheel = document.getElementById('cfg-canvas-wheel');
  const cfgAccentWheel = document.getElementById('cfg-accent-wheel');
  const applySettingsBtn = document.getElementById('apply-settings-btn');
  const resetBestBtn = document.getElementById('reset-best-btn');

  /* =========================================================
     CONTINUOUS N-BACK IMPLEMENTATION (SINGLE / DUAL / QUAD)
     ========================================================= */
  const NBACK_LETTERS = ['C', 'H', 'K', 'L', 'Q', 'R', 'S', 'T'];
  const NBACK_POSITIONS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const NBACK_COLORS = [
    { id: 'gold', hex: '#ffd154' },
    { id: 'cyan', hex: '#38bdf8' },
    { id: 'coral', hex: '#fb7185' },
    { id: 'emerald', hex: '#34d399' }
  ];
  const NBACK_SHAPES = ['circle', 'triangle', 'square', 'diamond'];

  function generateChannelStream(values, n, totalItems, matchRate = 0.30) {
    const items = [];
    const targets = [];
    for (let i = 0; i < n; i++) {
      let val = values[Math.floor(Math.random() * values.length)];
      if (i > 0 && val === items[i - 1]) {
        val = values[(values.indexOf(val) + 1) % values.length];
      }
      items.push(val);
      targets.push(false);
    }

    const scorableCount = totalItems - n;
    const targetCount = Math.max(1, Math.round(scorableCount * matchRate));
    const flags = Array.from({ length: scorableCount }, (_, idx) => idx < targetCount);
    for (let i = flags.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = flags[i];
      flags[i] = flags[j];
      flags[j] = tmp;
    }

    for (let k = 0; k < scorableCount; k++) {
      const idx = n + k;
      const nBackVal = items[idx - n];
      if (flags[k]) {
        items.push(nBackVal);
        targets.push(true);
      } else {
        const others = values.filter((v) => v !== nBackVal);
        items.push(others[Math.floor(Math.random() * others.length)]);
        targets.push(false);
      }
    }
    return { items, targets };
  }

  function buildNBackSequence(n, modality) {
    const totalItems = 20 + n * 2;
    const letterStream = generateChannelStream(NBACK_LETTERS, n, totalItems, 0.30);
    const posStream = generateChannelStream(NBACK_POSITIONS, n, totalItems, 0.30);
    const colorIds = NBACK_COLORS.map((c) => c.id);
    const colorStream = generateChannelStream(colorIds, n, totalItems, 0.30);
    const shapeStream = generateChannelStream(NBACK_SHAPES, n, totalItems, 0.30);

    const seq = [];
    for (let i = 0; i < totalItems; i++) {
      seq.push({
        letter: letterStream.items[i],
        pos: posStream.items[i],
        color: colorStream.items[i],
        shape: shapeStream.items[i],
        targets: {
          letter: letterStream.targets[i],
          pos: posStream.targets[i],
          color: colorStream.targets[i],
          shape: shapeStream.targets[i]
        }
      });
    }
    return seq;
  }

  function getActiveNBackChannels(modality) {
    if (modality === 'quad') return ['pos', 'color', 'shape', 'letter'];
    if (modality === 'dual') return ['pos', 'letter'];
    return ['letter'];
  }

  function renderNBackSpatialStimulus(item, modality) {
    nbSpatialGrid.innerHTML = '';
    const colorObj = NBACK_COLORS.find((c) => c.id === item.color) || NBACK_COLORS[0];
    const fillHex = modality === 'quad' ? colorObj.hex : '#ffd154';

    for (let cellIdx = 0; cellIdx < 9; cellIdx++) {
      const cell = document.createElement('div');
      const isActive = cellIdx === item.pos;
      cell.className = `nb-grid-cell${isActive ? ' active-cell' : ''}`;

      if (isActive) {
        if (modality === 'dual') {
          cell.innerHTML = `<span style="font-size:1.75rem;font-weight:800;color:#ffffff;line-height:1;">${item.letter}</span>`;
        } else {
          let shapeSvg = '';
          if (item.shape === 'circle') {
            shapeSvg = `<circle cx="24" cy="24" r="18" fill="${fillHex}" />`;
          } else if (item.shape === 'square') {
            shapeSvg = `<rect x="7" y="7" width="34" height="34" rx="5" fill="${fillHex}" />`;
          } else if (item.shape === 'triangle') {
            shapeSvg = `<polygon points="24,5 43,41 5,41" fill="${fillHex}" />`;
          } else {
            shapeSvg = `<polygon points="24,4 44,24 24,44 4,24" fill="${fillHex}" />`;
          }
          cell.innerHTML = `
            <div style="position:relative;width:48px;height:48px;display:flex;align-items:center;justify-content:center;">
              <svg width="48" height="48" viewBox="0 0 48 48" style="position:absolute;inset:0;">${shapeSvg}</svg>
              <span style="position:relative;z-index:2;font-size:1.25rem;font-weight:900;color:#111827;line-height:1;">${item.letter}</span>
            </div>
          `;
        }
      }
      nbSpatialGrid.appendChild(cell);
    }
  }

  function updateNBackHud() {
    const total = nbState.sequence.length || (20 + prefs.nbLevel * 2);
    const shown = nbState.phase === 'start'
      ? 0
      : Math.min(total, nbState.currentIndex + (nbState.phase === 'results' ? 0 : 1));
    if (nbHudTrial) nbHudTrial.textContent = `${shown} / ${total}`;
    if (nbHudLevel) nbHudLevel.textContent = `${prefs.nbLevel}-Back`;
    if (nbMatchLabel) nbMatchLabel.textContent = `Match (${prefs.nbLevel}-Back)`;
  }

  function showNBackScreen(name) {
    hideAllScreens();
    if (name === 'start') nbScreenStart.classList.remove('hidden');
    if (name === 'play') nbScreenPlay.classList.remove('hidden');
    if (name === 'results') nbScreenResults.classList.remove('hidden');
    updateNBackHud();
  }

  function runNextNBackItem() {
    clearNBackTimers();
    if (nbState.currentIndex >= nbState.sequence.length) {
      finishNBackRun();
      return;
    }

    const item = nbState.sequence[nbState.currentIndex];
    const total = nbState.sequence.length;
    const modLabel = nbState.modality === 'quad' ? 'QUAD' : nbState.modality === 'dual' ? 'DUAL' : 'SINGLE';

    nbState.phase = 'stream';
    nbState.pressedChannels = new Set();
    nbState.stepTimestamp = performance.now();

    nbTrialCounter.textContent = `ITEM ${nbState.currentIndex + 1} OF ${total} · ${modLabel} ${nbState.n}-BACK`;

    // Toggle Single vs Dual/Quad stimulus & controls
    const isSingle = nbState.modality === 'single';
    nbLetterBox.classList.toggle('hidden', !isSingle);
    nbSpatialGrid.classList.toggle('hidden', isSingle);
    nbMatchBtn.classList.toggle('hidden', !isSingle);
    nbDualControls.classList.toggle('hidden', nbState.modality !== 'dual');
    nbQuadControls.classList.toggle('hidden', nbState.modality !== 'quad');

    document.querySelectorAll('.nb-mod-btn').forEach((btn) => btn.classList.remove('pressed'));

    if (isSingle) {
      nbLetterBox.classList.remove('responded');
      nbLetterDisplay.textContent = item.letter;
      nbLetterDisplay.classList.remove('hidden');
    } else {
      renderNBackSpatialStimulus(item, nbState.modality);
    }

    showNBackScreen('play');

    const stimDurationMs = nbState.modality === 'quad' ? 950 : nbState.modality === 'dual' ? 750 : 500;
    const stepIntervalMs = nbState.modality === 'quad' ? 3200 : nbState.modality === 'dual' ? 2800 : 2500;

    scheduleNBackTimer(() => {
      if (nbState.phase !== 'stream' || activeTask !== 'nback') return;
      if (isSingle) {
        nbLetterDisplay.classList.add('hidden');
      } else {
        nbSpatialGrid.querySelectorAll('.nb-grid-cell').forEach((c) => {
          c.classList.remove('active-cell');
          c.innerHTML = '';
        });
      }
    }, stimDurationMs);

    scheduleNBackTimer(() => {
      if (nbState.phase !== 'stream' || activeTask !== 'nback') return;
      const channels = getActiveNBackChannels(nbState.modality);
      const pressedSnapshot = new Set(nbState.pressedChannels);
      nbState.records.push({
        index: nbState.currentIndex,
        scorable: nbState.currentIndex >= nbState.n,
        targets: { ...item.targets },
        pressed: pressedSnapshot,
        channels
      });
      nbState.currentIndex += 1;
      runNextNBackItem();
    }, stepIntervalMs);
  }

  function handleNBackChannelPress(channel) {
    if (activeTask !== 'nback') return;
    if (nbState.phase !== 'stream') return;
    const allowed = getActiveNBackChannels(nbState.modality);
    if (!allowed.includes(channel) || nbState.pressedChannels.has(channel)) return;

    nbState.pressedChannels.add(channel);
    const item = nbState.sequence[nbState.currentIndex];
    const isHit = Boolean(item && item.targets[channel]);

    if (nbState.modality === 'single') {
      nbLetterBox.classList.add('responded');
    } else {
      const btn = document.querySelector(`.nb-mod-btn[data-nb-channel="${channel}"]`);
      if (btn) btn.classList.add('pressed');
    }

    playChimpTone(isHit ? 'pick' : 'error', isHit ? 8 : 4);
  }

  function handleNBackMatchPress() {
    handleNBackChannelPress('letter');
  }

  /* =========================================================
     WEB AUDIO API FEEDBACK
     ========================================================= */
  let audioCtx = null;

  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playChimpTone(type, stepIndex = 1) {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'pick') {
        const freq = Math.min(920, 320 + stepIndex * 24);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (type === 'win') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.07);
        osc.frequency.setValueAtTime(783.99, now + 0.14);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.31);
      } else if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(165, now);
        osc.frequency.linearRampToValueAtTime(115, now + 0.24);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.start(now);
        osc.stop(now + 0.27);
      }
    } catch (e) {}
  }

  function playVisualCue(type, comboCount = 1) {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'reveal') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(293.66, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.14);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.23);
      } else if (type === 'recall') {
        const semitoneStep = Math.min(18, comboCount - 1);
        const freq = 349.23 * Math.pow(2, semitoneStep / 12);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === 'mistake') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(146.83, now);
        osc.frequency.linearRampToValueAtTime(110, now + 0.18);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.21);
      } else if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(1046.5, now + 0.16);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.start(now);
        osc.stop(now + 0.35);
      }
    } catch (e) {}
  }

  const SEQUENCE_TILE_FREQS = [
    261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25, 587.33
  ];

  function playSequenceTileTone(tileIndex) {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const freq = SEQUENCE_TILE_FREQS[tileIndex % SEQUENCE_TILE_FREQS.length] || 440;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.25);
    } catch (e) {}
  }

  /* =========================================================
     TIMER CLEANUP UTILITIES
     ========================================================= */
  function clearChimpTimers() {
    if (chimpState.studyTimerId !== null) {
      clearTimeout(chimpState.studyTimerId);
      chimpState.studyTimerId = null;
    }
    if (chimpState.feedbackTimerId !== null) {
      clearTimeout(chimpState.feedbackTimerId);
      chimpState.feedbackTimerId = null;
    }
    timerBarWrap.classList.add('hidden');
    timerBarFill.style.transition = 'none';
    timerBarFill.style.transform = 'scaleX(1)';
  }

  function clearVisualTimers() {
    while (vmState.timers.length > 0) {
      clearTimeout(vmState.timers.pop());
    }
  }

  function scheduleVisualTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = vmState.timers.indexOf(id);
      if (idx !== -1) vmState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    vmState.timers.push(id);
    return id;
  }

  let nmStudyInterval = null;
  let nmTimerHidden = false;
  let nmTimerLastText = '0.0s';

  function updateNmStudyTimerText(text) {
    nmTimerLastText = text;
    if (!nmStudyTimer) return;
    nmStudyTimer.textContent = nmTimerHidden ? 'Timer Hidden' : text;
    nmStudyTimer.classList.toggle('is-hidden-timer', nmTimerHidden);
  }

  if (nmStudyTimer) {
    nmStudyTimer.addEventListener('click', () => {
      nmTimerHidden = !nmTimerHidden;
      updateNmStudyTimerText(nmTimerLastText);
    });
  }

  function clearNumberTimers() {
    while (nmState.timers.length > 0) {
      clearTimeout(nmState.timers.pop());
    }
    if (nmStudyInterval !== null) {
      clearInterval(nmStudyInterval);
      nmStudyInterval = null;
    }
  }

  function scheduleNumberTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = nmState.timers.indexOf(id);
      if (idx !== -1) nmState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    nmState.timers.push(id);
    return id;
  }

  function clearSequenceTimers() {
    while (smState.timers.length > 0) {
      clearTimeout(smState.timers.pop());
    }
  }

  function scheduleSequenceTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = smState.timers.indexOf(id);
      if (idx !== -1) smState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    smState.timers.push(id);
    return id;
  }

  function clearReactionTimers() {
    if (rtState.waitTimerId !== null) {
      clearTimeout(rtState.waitTimerId);
      rtState.waitTimerId = null;
    }
    if (rtState.stopwatchRafId !== null && rtState.stopwatchRafId !== undefined) {
      cancelAnimationFrame(rtState.stopwatchRafId);
      rtState.stopwatchRafId = null;
    }
    const swEl = document.getElementById('rt-stopwatch');
    if (swEl) {
      swEl.classList.add('hidden');
      swEl.textContent = '0 ms';
    }
  }

  function clearFlankerTimers() {
    while (fkState.timers.length > 0) {
      clearTimeout(fkState.timers.pop());
    }
  }

  function scheduleFlankerTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = fkState.timers.indexOf(id);
      if (idx !== -1) fkState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    fkState.timers.push(id);
    return id;
  }

  function clearPosnerTimers() {
    while (pcState.timers.length > 0) {
      clearTimeout(pcState.timers.pop());
    }
  }

  function schedulePosnerTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = pcState.timers.indexOf(id);
      if (idx !== -1) pcState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    pcState.timers.push(id);
    return id;
  }

  function clearStopSignalTimers() {
    while (sstState.timers.length > 0) {
      clearTimeout(sstState.timers.pop());
    }
  }

  function scheduleStopSignalTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = sstState.timers.indexOf(id);
      if (idx !== -1) sstState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    sstState.timers.push(id);
    return id;
  }

  function clearGoNoGoTimers() {
    while (gngState.timers.length > 0) {
      clearTimeout(gngState.timers.pop());
    }
  }

  function scheduleGoNoGoTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = gngState.timers.indexOf(id);
      if (idx !== -1) gngState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    gngState.timers.push(id);
    return id;
  }

  function clearVisualSearchTimers() {
    while (vsState.timers.length > 0) {
      clearTimeout(vsState.timers.pop());
    }
  }

  function scheduleVisualSearchTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = vsState.timers.indexOf(id);
      if (idx !== -1) vsState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    vsState.timers.push(id);
    return id;
  }

  function clearMentalRotationTimers() {
    while (mrState.timers.length > 0) {
      clearTimeout(mrState.timers.pop());
    }
  }

  function scheduleMentalRotationTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = mrState.timers.indexOf(id);
      if (idx !== -1) mrState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    mrState.timers.push(id);
    return id;
  }

  function clearNBackTimers() {
    while (nbState.timers.length > 0) {
      clearTimeout(nbState.timers.pop());
    }
  }

  function scheduleNBackTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = nbState.timers.indexOf(id);
      if (idx !== -1) nbState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    nbState.timers.push(id);
    return id;
  }

  function clearTaskSwitchingTimers() {
    while (tsState.timers.length > 0) {
      clearTimeout(tsState.timers.pop());
    }
  }

  function scheduleTaskSwitchingTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = tsState.timers.indexOf(id);
      if (idx !== -1) tsState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    tsState.timers.push(id);
    return id;
  }

  function clearStroopTimers() {
    while (stState.timers.length > 0) {
      clearTimeout(stState.timers.pop());
    }
  }

  function scheduleStroopTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = stState.timers.indexOf(id);
      if (idx !== -1) stState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    stState.timers.push(id);
    return id;
  }

  function clearTrailMakingTimers() {
    if (tmtState.rafId !== null) {
      cancelAnimationFrame(tmtState.rafId);
      tmtState.rafId = null;
    }
  }

  function clearTolTimers() {
    while (tolState.timers.length > 0) {
      clearTimeout(tolState.timers.pop());
    }
  }

  function scheduleTolTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = tolState.timers.indexOf(id);
      if (idx !== -1) tolState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    tolState.timers.push(id);
    return id;
  }

  function clearOspanTimers() {
    while (ospanState.timers.length > 0) {
      clearTimeout(ospanState.timers.pop());
    }
  }

  function scheduleOspanTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = ospanState.timers.indexOf(id);
      if (idx !== -1) ospanState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    ospanState.timers.push(id);
    return id;
  }

  function clearUfovTimers() {
    while (ufovState.timers.length > 0) {
      clearTimeout(ufovState.timers.pop());
    }
  }

  function scheduleUfovTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = ufovState.timers.indexOf(id);
      if (idx !== -1) ufovState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    ufovState.timers.push(id);
    return id;
  }

  function clearMotTimers() {
    if (motState.rafId !== null) {
      cancelAnimationFrame(motState.rafId);
      motState.rafId = null;
    }
    while (motState.timers.length > 0) {
      clearTimeout(motState.timers.pop());
    }
  }

  function scheduleMotTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = motState.timers.indexOf(id);
      if (idx !== -1) motState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    motState.timers.push(id);
    return id;
  }

  function clearMtTimers() {
    while (mtState.timers.length > 0) {
      clearTimeout(mtState.timers.pop());
    }
  }

  function scheduleMtTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = mtState.timers.indexOf(id);
      if (idx !== -1) mtState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    mtState.timers.push(id);
    return id;
  }

  function clearOlTimers() {
    while (olState.timers.length > 0) {
      clearTimeout(olState.timers.pop());
    }
  }

  function scheduleOlTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = olState.timers.indexOf(id);
      if (idx !== -1) olState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    olState.timers.push(id);
    return id;
  }

  function clearBmtTimers() {
    while (bmtState.timers.length > 0) {
      clearTimeout(bmtState.timers.pop());
    }
    if (bmtState.rafId !== null) {
      cancelAnimationFrame(bmtState.rafId);
      bmtState.rafId = null;
    }
  }

  function scheduleBmtTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = bmtState.timers.indexOf(id);
      if (idx !== -1) bmtState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    bmtState.timers.push(id);
    return id;
  }

  function clearPrlTimers() {
    while (prlState.timers.length > 0) {
      clearTimeout(prlState.timers.pop());
    }
  }

  function schedulePrlTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = prlState.timers.indexOf(id);
      if (idx !== -1) prlState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    prlState.timers.push(id);
    return id;
  }

  function clearItTimers() {
    while (itState.timers.length > 0) {
      clearTimeout(itState.timers.pop());
    }
    if (itState.rafId !== null) {
      cancelAnimationFrame(itState.rafId);
      itState.rafId = null;
    }
  }

  function scheduleItTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = itState.timers.indexOf(id);
      if (idx !== -1) itState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    itState.timers.push(id);
    return id;
  }

  function clearAbTimers() {
    while (abState.timers.length > 0) {
      clearTimeout(abState.timers.pop());
    }
  }

  function scheduleAbTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = abState.timers.indexOf(id);
      if (idx !== -1) abState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    abState.timers.push(id);
    return id;
  }

  function clearHkTimers() {
    while (hkState.timers.length > 0) {
      clearTimeout(hkState.timers.pop());
    }
  }

  function scheduleHkTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = hkState.timers.indexOf(id);
      if (idx !== -1) hkState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    hkState.timers.push(id);
    return id;
  }

  function clearBartTimers() {
    while (bartState.timers.length > 0) {
      clearTimeout(bartState.timers.pop());
    }
  }

  function scheduleBartTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = bartState.timers.indexOf(id);
      if (idx !== -1) bartState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    bartState.timers.push(id);
    return id;
  }

  function clearSm3Timers() {
    while (sm3State.timers.length > 0) {
      clearTimeout(sm3State.timers.pop());
    }
  }

  function scheduleSm3Timer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = sm3State.timers.indexOf(id);
      if (idx !== -1) sm3State.timers.splice(idx, 1);
      fn();
    }, delayMs);
    sm3State.timers.push(id);
    return id;
  }

  function clearPtTimers() {
    while (ptState.timers.length > 0) {
      clearTimeout(ptState.timers.pop());
    }
  }

  function clearPfTimers() {
    while (pfState.timers.length > 0) {
      clearTimeout(pfState.timers.pop());
    }
  }

  function clearTrTimers() {
    while (trState.timers.length > 0) {
      clearTimeout(trState.timers.pop());
    }
    if (trState.distractorInterval !== null) {
      clearInterval(trState.distractorInterval);
      trState.distractorInterval = null;
    }
  }

  function scheduleTrTimer(fn, delayMs) {
    const id = setTimeout(() => {
      const idx = trState.timers.indexOf(id);
      if (idx !== -1) trState.timers.splice(idx, 1);
      fn();
    }, delayMs);
    trState.timers.push(id);
    return id;
  }

  /* =========================================================
     MODE SWITCHING (SEARCHABLE DROPDOWN + LAST 3 PLAYED)
     ========================================================= */
  function formatTaskNum(num) {
    return `#${String(num).padStart(2, '0')}`;
  }

  function renderTaskDropdownLists(filterQuery = '') {
    const query = filterQuery.trim().toLowerCase();
    const currentMeta = TASKS_CATALOG.find((t) => t.id === activeTask);
    if (currentMeta) {
      if (taskCurrentNum) taskCurrentNum.textContent = formatTaskNum(currentMeta.number);
      taskCurrentLabel.textContent = currentMeta.name;
      if (taskCurrentTag) taskCurrentTag.textContent = currentMeta.tag;
    }

    if (!query && recentTasks.length > 0) {
      taskRecentSection.classList.remove('hidden');
      taskAllLabel.textContent = 'All Tasks (A–Z)';
      taskRecentList.innerHTML = '';

      recentTasks.slice(0, 3).forEach((taskId) => {
        const item = TASKS_CATALOG.find((t) => t.id === taskId);
        if (!item) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `task-option${item.id === activeTask ? ' active' : ''}`;
        btn.innerHTML = `<span class="task-option-num">${formatTaskNum(item.number)}</span><span class="task-option-body"><span>${item.name}</span><span class="task-option-tag">${item.tag}</span></span>`;
        btn.addEventListener('click', () => {
          closeTaskDropdown();
          switchTask(item.id);
        });
        taskRecentList.appendChild(btn);
      });
    } else {
      taskRecentSection.classList.add('hidden');
      taskAllLabel.textContent = query ? 'Matching Tasks' : 'All Tasks (A–Z)';
    }

    const filtered = TASKS_CATALOG.filter(
      (t) =>
        t.name.toLowerCase().includes(query) ||
        t.tag.toLowerCase().includes(query) ||
        formatTaskNum(t.number).includes(query) ||
        `#${t.number}`.includes(query)
    );
    if (query) {
      const rank = (t) => {
        const name = t.name.toLowerCase();
        if (name.startsWith(query)) return 0;
        if (name.includes(query)) return 1;
        return 2;
      };
      filtered.sort((a, b) => rank(a) - rank(b) || a.number - b.number);
    }

    taskAllList.innerHTML = '';
    if (taskAllLabel) taskAllLabel.classList.add('hidden');
    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'task-empty-msg';
      empty.textContent = 'No matching games found';
      taskAllList.appendChild(empty);
      return;
    }

    const UNNORMED_TASKS = new Set(['bimanual', 'melodytap', 'prl', 'subitizing']);
    const normedItems = filtered.filter((t) => !UNNORMED_TASKS.has(t.id));
    const unnormedItems = filtered.filter((t) => UNNORMED_TASKS.has(t.id));

    let renderedCount = 0;
    const renderTaskGroup = (label, items) => {
      if (items.length === 0) return;
      const header = document.createElement('div');
      header.className = 'task-section-label';
      header.style.marginTop = renderedCount > 0 ? '10px' : '0';
      header.textContent = label;
      taskAllList.appendChild(header);

      items.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.taskId = item.id;
        btn.className = `task-option${item.id === activeTask ? ' active' : ''}${query && renderedCount === 0 ? ' highlighted' : ''}`;
        btn.innerHTML = `<span class="task-option-num">${formatTaskNum(item.number)}</span><span class="task-option-body"><span>${item.name}</span><span class="task-option-tag">${item.tag}</span></span>`;
        btn.addEventListener('click', () => {
          closeTaskDropdown();
          switchTask(item.id);
        });
        taskAllList.appendChild(btn);
        renderedCount += 1;
      });
    };

    renderTaskGroup('With Norms', normedItems);
    renderTaskGroup('Without Norms (Practice)', unnormedItems);
  }

  function openTaskDropdown() {
    taskDropdown.classList.add('open');
    taskDropdownMenu.classList.remove('hidden');
    taskDropdownTrigger.setAttribute('aria-expanded', 'true');
    taskSearchInput.value = '';
    renderTaskDropdownLists('');
    requestAnimationFrame(() => taskSearchInput.focus());
  }

  function closeTaskDropdown() {
    taskDropdown.classList.remove('open');
    taskDropdownMenu.classList.add('hidden');
    taskDropdownTrigger.setAttribute('aria-expanded', 'false');
  }

  function hideAllScreens() {
    if (hudScoresBtn) {
      hudScoresBtn.classList.remove('is-active');
      hudScoresBtn.setAttribute('aria-pressed', 'false');
    }
    screenStart.classList.add('hidden');
    screenBoard.classList.add('hidden');
    screenIntermission.classList.add('hidden');
    screenResults.classList.add('hidden');
    vmScreenStart.classList.add('hidden');
    vmScreenBoard.classList.add('hidden');
    vmScreenResults.classList.add('hidden');
    nmScreenStart.classList.add('hidden');
    nmScreenReveal.classList.add('hidden');
    nmScreenRecall.classList.add('hidden');
    nmScreenFeedback.classList.add('hidden');
    smScreenStart.classList.add('hidden');
    smScreenBoard.classList.add('hidden');
    smScreenResults.classList.add('hidden');
    vbmScreenStart.classList.add('hidden');
    vbmScreenPlay.classList.add('hidden');
    vbmScreenResults.classList.add('hidden');
    rtScreenStart.classList.add('hidden');
    rtScreenPlay.classList.add('hidden');
    rtScreenResults.classList.add('hidden');
    fkScreenStart.classList.add('hidden');
    fkScreenPlay.classList.add('hidden');
    fkScreenResults.classList.add('hidden');
    pcScreenStart.classList.add('hidden');
    pcScreenPlay.classList.add('hidden');
    pcScreenResults.classList.add('hidden');
    sstScreenStart.classList.add('hidden');
    sstScreenPlay.classList.add('hidden');
    sstScreenBreak.classList.add('hidden');
    sstScreenResults.classList.add('hidden');
    gngScreenStart.classList.add('hidden');
    gngScreenPlay.classList.add('hidden');
    gngScreenResults.classList.add('hidden');
    vsScreenStart.classList.add('hidden');
    vsScreenPlay.classList.add('hidden');
    vsScreenResults.classList.add('hidden');
    mrScreenStart.classList.add('hidden');
    mrScreenPlay.classList.add('hidden');
    mrScreenResults.classList.add('hidden');
    nbScreenStart.classList.add('hidden');
    nbScreenPlay.classList.add('hidden');
    nbScreenResults.classList.add('hidden');
    tsScreenStart.classList.add('hidden');
    tsScreenPlay.classList.add('hidden');
    tsScreenResults.classList.add('hidden');
    stScreenStart.classList.add('hidden');
    stScreenPlay.classList.add('hidden');
    stScreenResults.classList.add('hidden');
    tolScreenStart.classList.add('hidden');
    tolScreenPlay.classList.add('hidden');
    tolScreenResults.classList.add('hidden');
    tmtScreenIntro.classList.add('hidden');
    tmtScreenPlay.classList.add('hidden');
    tmtScreenResults.classList.add('hidden');
    ospanScreenStart.classList.add('hidden');
    ospanScreenPlay.classList.add('hidden');
    ospanScreenResults.classList.add('hidden');
    ufovScreenStart.classList.add('hidden');
    ufovScreenPlay.classList.add('hidden');
    ufovScreenResults.classList.add('hidden');
    motScreenStart.classList.add('hidden');
    motScreenPlay.classList.add('hidden');
    motScreenResults.classList.add('hidden');
    mtScreenStart.classList.add('hidden');
    mtScreenPlay.classList.add('hidden');
    mtScreenResults.classList.add('hidden');
    olScreenStart.classList.add('hidden');
    olScreenPlay.classList.add('hidden');
    olScreenResults.classList.add('hidden');
    bmtScreenStart.classList.add('hidden');
    bmtScreenPlay.classList.add('hidden');
    bmtScreenResults.classList.add('hidden');
    prlScreenStart.classList.add('hidden');
    prlScreenPlay.classList.add('hidden');
    prlScreenResults.classList.add('hidden');
    itScreenStart.classList.add('hidden');
    itScreenPlay.classList.add('hidden');
    itScreenResults.classList.add('hidden');
    if (seScreenStart) seScreenStart.classList.add('hidden');
    if (seScreenPlay) seScreenPlay.classList.add('hidden');
    if (seScreenResults) seScreenResults.classList.add('hidden');
    abScreenStart.classList.add('hidden');
    abScreenPlay.classList.add('hidden');
    abScreenResults.classList.add('hidden');
    hkScreenStart.classList.add('hidden');
    hkScreenPlay.classList.add('hidden');
    hkScreenResults.classList.add('hidden');
    bartScreenStart.classList.add('hidden');
    bartScreenPlay.classList.add('hidden');
    bartScreenResults.classList.add('hidden');
    sm3ScreenStart.classList.add('hidden');
    sm3ScreenPlay.classList.add('hidden');
    sm3ScreenResults.classList.add('hidden');
    if (ptScreenStart) ptScreenStart.classList.add('hidden');
    if (ptScreenPlay) ptScreenPlay.classList.add('hidden');
    if (ptScreenResults) ptScreenResults.classList.add('hidden');
    if (pfScreenStart) pfScreenStart.classList.add('hidden');
    if (pfScreenPlay) pfScreenPlay.classList.add('hidden');
    if (pfScreenResults) pfScreenResults.classList.add('hidden');
    if (trScreenStart) trScreenStart.classList.add('hidden');
    if (trScreenPlay) trScreenPlay.classList.add('hidden');
    if (trScreenResults) trScreenResults.classList.add('hidden');
    if (aimScreenStart) aimScreenStart.classList.add('hidden');
    if (aimScreenPlay) aimScreenPlay.classList.add('hidden');
    if (aimScreenResults) aimScreenResults.classList.add('hidden');
    scoresScreen.classList.add('hidden');
    stageEl.classList.remove('rt-wait', 'rt-go', 'rt-interactive');
  }

  function switchTask(mode) {
    if (activeTask === mode) {
      recordRecentTask(mode);
      renderTaskDropdownLists('');
      if (!scoresScreen.classList.contains('hidden')) {
        resetActiveTaskToStart();
      }
      return;
    }
    clearChimpTimers();
    clearVisualTimers();
    clearNumberTimers();
    clearSequenceTimers();
    clearReactionTimers();
    clearFlankerTimers();
    clearPosnerTimers();
    clearStopSignalTimers();
    clearGoNoGoTimers();
    clearVisualSearchTimers();
    clearMentalRotationTimers();
    clearNBackTimers();
    clearTaskSwitchingTimers();
    clearStroopTimers();
    clearTolTimers();
    clearTrailMakingTimers();
    clearOspanTimers();
    clearUfovTimers();
    clearMotTimers();
    clearMtTimers();
    clearOlTimers();
    clearBmtTimers();
    clearPrlTimers();
    clearItTimers();
    clearAbTimers();
    clearHkTimers();
    clearBartTimers();
    clearSm3Timers();
    clearPtTimers();
    clearPfTimers();
    clearTrTimers();
    activeTask = mode;
    try {
      localStorage.setItem(STORAGE_KEYS.activeTask, mode);
    } catch (e) {}
    recordRecentTask(mode);
    renderTaskDropdownLists('');

    [
      chimpHudStats, vmHudStats, nmHudStats, smHudStats, vbmHudStats,
      rtHudStats, fkHudStats, pcHudStats, sstHudStats, gngHudStats,
      vsHudStats, mrHudStats, nbHudStats, tsHudStats, stHudStats
    ].forEach((el) => {
      if (el) el.classList.add('hidden');
    });

    chimpInfoSection.classList.toggle('hidden', mode !== 'chimp');
    vmInfoSection.classList.toggle('hidden', mode !== 'visual');
    nmInfoSection.classList.toggle('hidden', mode !== 'number');
    smInfoSection.classList.toggle('hidden', mode !== 'sequence');
    vbmInfoSection.classList.toggle('hidden', mode !== 'verbal');
    rtInfoSection.classList.toggle('hidden', mode !== 'reaction');
    fkInfoSection.classList.toggle('hidden', mode !== 'flanker');
    pcInfoSection.classList.toggle('hidden', mode !== 'posner');
    sstInfoSection.classList.toggle('hidden', mode !== 'stopsignal');
    gngInfoSection.classList.toggle('hidden', mode !== 'gonogo');
    vsInfoSection.classList.toggle('hidden', mode !== 'visualsearch');
    mrInfoSection.classList.toggle('hidden', mode !== 'mentalrotation');
    nbInfoSection.classList.toggle('hidden', mode !== 'nback');
    tsInfoSection.classList.toggle('hidden', mode !== 'taskswitching');
    stInfoSection.classList.toggle('hidden', mode !== 'stroop');
    tolInfoSection.classList.toggle('hidden', mode !== 'toweroflondon');
    tmtInfoSection.classList.toggle('hidden', mode !== 'trailmaking');
    ospanInfoSection.classList.toggle('hidden', mode !== 'ospan');
    ufovInfoSection.classList.toggle('hidden', mode !== 'ufov');
    motInfoSection.classList.toggle('hidden', mode !== 'visualtracking');
    mtInfoSection.classList.toggle('hidden', mode !== 'melodytap');
    olInfoSection.classList.toggle('hidden', mode !== 'objectlocation');
    bmtInfoSection.classList.toggle('hidden', mode !== 'bimanual');
    prlInfoSection.classList.toggle('hidden', mode !== 'prl');
    itInfoSection.classList.toggle('hidden', mode !== 'inspectiontime');
    if (seInfoSection) seInfoSection.classList.toggle('hidden', mode !== 'subitizing');
    abInfoSection.classList.toggle('hidden', mode !== 'attentionalblink');
    hkInfoSection.classList.toggle('hidden', mode !== 'hick');
    bartInfoSection.classList.toggle('hidden', mode !== 'bart');
    sm3InfoSection.classList.toggle('hidden', mode !== 'shepardmetzler');
    if (ptInfoSection) ptInfoSection.classList.toggle('hidden', mode !== 'perspectivetaking');
    if (pfInfoSection) pfInfoSection.classList.toggle('hidden', mode !== 'paperfolding');
    if (trInfoSection) trInfoSection.classList.toggle('hidden', mode !== 'temporalreproduction');
    if (aimInfoSection) aimInfoSection.classList.toggle('hidden', mode !== 'aim');

    if (mode !== 'chimp') {
      hudRetryBtn.classList.add('hidden');
    }

    if (mode === 'chimp') {
      resetChimpToStart();
    } else if (mode === 'visual') {
      resetVisualToStart();
    } else if (mode === 'number') {
      resetNumberToStart();
    } else if (mode === 'sequence') {
      resetSequenceToStart();
    } else if (mode === 'verbal') {
      resetVerbalToStart();
    } else if (mode === 'reaction') {
      resetReactionToStart();
    } else if (mode === 'flanker') {
      resetFlankerToStart();
    } else if (mode === 'posner') {
      resetPosnerToStart();
    } else if (mode === 'stopsignal') {
      resetStopSignalToStart();
    } else if (mode === 'gonogo') {
      resetGoNoGoToStart();
    } else if (mode === 'visualsearch') {
      resetVisualSearchToStart();
    } else if (mode === 'mentalrotation') {
      resetMentalRotationToStart();
    } else if (mode === 'nback') {
      resetNBackToStart();
    } else if (mode === 'taskswitching') {
      resetTaskSwitchingToStart();
    } else if (mode === 'stroop') {
      resetStroopToStart();
    } else if (mode === 'toweroflondon') {
      resetTowerOfLondonToStart();
    } else if (mode === 'trailmaking') {
      resetTrailMakingToStart();
    } else if (mode === 'ospan') {
      resetOspanToStart();
    } else if (mode === 'ufov') {
      resetUfovToStart();
    } else if (mode === 'visualtracking') {
      resetMotToStart();
    } else if (mode === 'melodytap') {
      resetMtToStart();
    } else if (mode === 'objectlocation') {
      resetOlToStart();
    } else if (mode === 'bimanual') {
      resetBmtToStart();
    } else if (mode === 'prl') {
      resetPrlToStart();
    } else if (mode === 'inspectiontime') {
      resetItToStart();
    } else if (mode === 'subitizing') {
      resetSeToStart();
    } else if (mode === 'attentionalblink') {
      resetAbToStart();
    } else if (mode === 'hick') {
      resetHkToStart();
    } else if (mode === 'bart') {
      resetBartToStart();
    } else if (mode === 'shepardmetzler') {
      resetSm3ToStart();
    } else if (mode === 'perspectivetaking') {
      resetPtToStart();
    } else if (mode === 'paperfolding') {
      resetPfToStart();
    } else if (mode === 'temporalreproduction') {
      resetTrToStart();
    } else if (mode === 'aim') {
      resetAimToStart();
    } else {
      resetBmtToStart();
    }
  }

  /* =========================================================
     ALL SCORES TABLE VIEW
     ========================================================= */
  function getTaskScoreRowData(taskId) {
    const saved = sessionScores[taskId];

    if (taskId === 'chimp' && chimpState.bestScore > 0) {
      const bestPct = `${computeChimpPercentile(chimpState.bestScore).toFixed(1)}%`;
      return {
        completed: true,
        completedAt: saved?.completedAt || 1,
        best: `${chimpState.bestScore} numbers`,
        latest: saved?.latest || `${chimpState.bestScore} numbers`,
        percentile: bestPct
      };
    }
    if (taskId === 'visual' && vmState.bestLevel > 0) {
      const bestPct = `${computeVisualPercentile(vmState.bestLevel).toFixed(1)}%`;
      return {
        completed: true,
        completedAt: saved?.completedAt || 1,
        best: `Level ${vmState.bestLevel}`,
        latest: saved?.latest || `Level ${vmState.bestLevel}`,
        percentile: bestPct
      };
    }
    if (taskId === 'number' && nmState.bestScore > 0) {
      const bestPct = `${computeNumberMemoryPercentile(nmState.bestScore).toFixed(1)}%`;
      return {
        completed: true,
        completedAt: saved?.completedAt || 1,
        best: `Level ${nmState.bestScore}`,
        latest: saved?.latest || `Level ${nmState.bestScore}`,
        percentile: bestPct
      };
    }
    if (taskId === 'sequence' && smState.bestScore > 0) {
      const bestPct = `${computeSequenceMemoryPercentile(smState.bestScore).toFixed(1)}%`;
      return {
        completed: true,
        completedAt: saved?.completedAt || 1,
        best: `Level ${smState.bestScore}`,
        latest: saved?.latest || `Level ${smState.bestScore}`,
        percentile: bestPct
      };
    }
    if (taskId === 'verbal' && vbmState.bestScore > 0) {
      const bestPct = `${computeVerbalMemoryPercentile(vbmState.bestScore).toFixed(1)}%`;
      return {
        completed: true,
        completedAt: saved?.completedAt || 1,
        best: `${vbmState.bestScore} words`,
        latest: saved?.latest || `${vbmState.bestScore} words`,
        percentile: bestPct
      };
    }
    if (taskId === 'reaction' && rtState.bestMean > 0) {
      const bestPct = `${computeReactionTimePercentile(rtState.bestMean).toFixed(1)}%`;
      return {
        completed: true,
        completedAt: saved?.completedAt || 1,
        best: saved?.best || `${Math.round(rtState.bestMean)} ms`,
        latest: saved?.latest || `${Math.round(rtState.bestMean)} ms`,
        percentile: bestPct
      };
    }

    if (saved && (saved.best || saved.latest || saved.score)) {
      const hasBestRating = saved.bestRating !== undefined && saved.bestRating !== null && Number.isFinite(Number(saved.bestRating));
      const hasLatestRating = saved.latestRating !== undefined && saved.latestRating !== null && Number.isFinite(Number(saved.latestRating));
      return {
        completed: true,
        completedAt: saved.completedAt || 1,
        best: saved.best || saved.score || '—',
        latest: saved.latest || saved.score || '—',
        percentile: saved.bestPercentile || saved.percentile || '—',
        latestPercentile: saved.latestPercentile || saved.bestPercentile || saved.percentile || '—',
        bestRating: hasBestRating ? Number(saved.bestRating).toFixed(1) : null,
        latestRating: hasLatestRating ? Number(saved.latestRating).toFixed(1) : null
      };
    }

    return {
      completed: false,
      completedAt: 0,
      best: 'Not played yet',
      latest: '—',
      percentile: '—',
      bestRating: null,
      latestRating: null
    };
  }

  function deleteTaskScoreEntry(taskId) {
    if (taskId === 'chimp') {
      chimpState.bestScore = 0;
      saveBest(STORAGE_KEYS.chimpBest, 0);
      updateChimpHud();
    } else if (taskId === 'visual') {
      vmState.bestLevel = 0;
      saveBest(STORAGE_KEYS.vmBest, 0);
      updateVisualHud();
    } else if (taskId === 'number') {
      nmState.bestScore = 0;
      saveBest(STORAGE_KEYS.nmBest, 0);
      updateNumberHud();
    } else if (taskId === 'sequence') {
      smState.bestScore = 0;
      saveBest(STORAGE_KEYS.smBest, 0);
      updateSequenceHud();
    } else if (taskId === 'verbal') {
      vbmState.bestScore = 0;
      saveBest(STORAGE_KEYS.vbmBest, 0);
      updateVerbalHud();
    } else if (taskId === 'reaction') {
      rtState.bestMean = 0;
      saveBest(STORAGE_KEYS.rtBest, 0);
      updateReactionHud();
    }

    delete sessionScores[taskId];
    try {
      localStorage.setItem(STORAGE_KEYS.sessionScores, JSON.stringify(sessionScores));
    } catch (e) {}

    renderScoresTableRows();
  }

  function updateScoresSortButtons() {
    if (scoresSortTaskBtn) scoresSortTaskBtn.classList.toggle('active', scoresSortMode === 'recent');
    if (scoresSortScoresBtn) scoresSortScoresBtn.classList.toggle('active', scoresSortMode === 'percentile');
  }

  let scoresCsvStatusTimer = null;
  function setScoresCsvStatus(msg, type = '') {
    if (!scoresCsvStatus) return;
    scoresCsvStatus.textContent = msg;
    scoresCsvStatus.classList.remove('is-error', 'is-success');
    if (type === 'error') scoresCsvStatus.classList.add('is-error');
    if (type === 'success') scoresCsvStatus.classList.add('is-success');
    if (scoresCsvStatusTimer) clearTimeout(scoresCsvStatusTimer);
    if (msg) {
      scoresCsvStatusTimer = setTimeout(() => {
        scoresCsvStatus.textContent = '';
        scoresCsvStatus.classList.remove('is-error', 'is-success');
      }, 6000);
    }
  }

  function csvEscapeField(value) {
    if (value === null || value === undefined) return '';
    const str = String(value);
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function parseCsvRows(text) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          row.push(field);
          field = '';
        } else if (ch === '\r') {
          if (text[i + 1] === '\n') i++;
          row.push(field);
          field = '';
          if (row.length > 1 || row[0] !== '') rows.push(row);
          row = [];
        } else if (ch === '\n') {
          row.push(field);
          field = '';
          if (row.length > 1 || row[0] !== '') rows.push(row);
          row = [];
        } else {
          field += ch;
        }
      }
    }
    if (field !== '' || row.length > 0) {
      row.push(field);
      if (row.length > 1 || row[0] !== '') rows.push(row);
    }
    return rows;
  }

  function exportScoresToCsv() {
    const header = ['taskId', 'taskName', 'timestamp', 'isoDate', 'score', 'percentile', 'numericValue', 'lowerIsBetter', 'rating', 'detailsJson'];
    const lines = [header.join(',')];
    let count = 0;

    TASKS_CATALOG.forEach((task) => {
      const saved = sessionScores[task.id];
      if (!saved) return;
      const history = Array.isArray(saved.history) && saved.history.length > 0
        ? saved.history
        : ((saved.best || saved.latest || saved.score) ? [{
            ts: saved.completedAt || Date.now(),
            score: saved.latest || saved.best || saved.score || '',
            percentile: (() => {
              const p = parseFloat(saved.latestPercentile || saved.bestPercentile || saved.percentile);
              return Number.isFinite(p) ? p : null;
            })(),
            numericValue: saved.bestNumeric ?? null,
            lowerIsBetter: false,
            rating: saved.latestRating ?? saved.bestRating ?? null,
            details: []
          }] : []);

      history.forEach((entry) => {
        const ts = Number.isFinite(Number(entry.ts)) ? Number(entry.ts) : '';
        const isoDate = ts ? new Date(ts).toISOString() : '';
        const detailsJson = Array.isArray(entry.details) && entry.details.length > 0 ? JSON.stringify(entry.details) : '';
        const row = [
          task.id,
          task.name,
          ts,
          isoDate,
          entry.score ?? '',
          entry.percentile ?? '',
          entry.numericValue ?? '',
          entry.lowerIsBetter ? 'true' : 'false',
          entry.rating ?? '',
          detailsJson
        ];
        lines.push(row.map(csvEscapeField).join(','));
        count++;
      });
    });

    if (count === 0) {
      setScoresCsvStatus('No scores to export yet.', 'error');
      return;
    }

    const csvContent = lines.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const today = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `cognite-scores-${today}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setScoresCsvStatus(`Exported ${count} score ${count === 1 ? 'entry' : 'entries'} to CSV.`, 'success');
  }

  function recomputeTaskScoreSummary(taskId, history) {
    const sorted = history.slice().sort((a, b) => (a.ts || 0) - (b.ts || 0));
    const latestItem = sorted[sorted.length - 1];
    let bestItem = sorted[0];
    for (const item of sorted) {
      if (item.numericValue !== null && item.numericValue !== undefined && Number.isFinite(item.numericValue) &&
          bestItem.numericValue !== null && bestItem.numericValue !== undefined && Number.isFinite(bestItem.numericValue)) {
        const isBetter = item.lowerIsBetter
          ? item.numericValue < bestItem.numericValue
          : item.numericValue > bestItem.numericValue;
        if (isBetter) bestItem = item;
      } else if (item.percentile !== null && item.percentile !== undefined && Number.isFinite(item.percentile)) {
        if (bestItem.percentile === null || bestItem.percentile === undefined || !Number.isFinite(bestItem.percentile) || item.percentile > bestItem.percentile) {
          bestItem = item;
        }
      }
    }
    const ratings = sorted
      .map((h) => (h.rating !== null && h.rating !== undefined && Number.isFinite(Number(h.rating)) ? Number(h.rating) : null))
      .filter((r) => r !== null);
    const bestRating = ratings.length > 0 ? Math.max(...ratings) : null;
    const latestRating = latestItem.rating !== null && latestItem.rating !== undefined && Number.isFinite(Number(latestItem.rating))
      ? Number(latestItem.rating)
      : null;
    const fmtPct = (v) => (v !== null && v !== undefined && Number.isFinite(v) ? `${Number(v).toFixed(1)}%` : 'N/A');

    sessionScores[taskId] = {
      best: bestItem.score || '—',
      bestNumeric: bestItem.numericValue ?? null,
      bestPercentile: fmtPct(bestItem.percentile),
      latest: latestItem.score || '—',
      latestPercentile: fmtPct(latestItem.percentile),
      bestRating,
      latestRating,
      completedAt: latestItem.ts || Date.now(),
      history: sorted
    };
  }

  function syncTaskBestFromSession(taskId) {
    const saved = sessionScores[taskId];
    if (!saved) return;
    let bestNum = saved.bestNumeric !== null && saved.bestNumeric !== undefined && Number.isFinite(Number(saved.bestNumeric))
      ? Number(saved.bestNumeric)
      : NaN;
    if (!Number.isFinite(bestNum) && typeof saved.best === 'string') {
      const m = saved.best.match(/(-?\d+(?:\.\d+)?)/);
      if (m) bestNum = parseFloat(m[1]);
    }
    if (!Number.isFinite(bestNum) || bestNum <= 0) return;

    if (taskId === 'chimp' && typeof chimpState !== 'undefined') {
      chimpState.bestScore = bestNum;
      saveBest(STORAGE_KEYS.chimpBest, bestNum);
    } else if (taskId === 'visual' && typeof vmState !== 'undefined') {
      vmState.bestLevel = bestNum;
      saveBest(STORAGE_KEYS.vmBest, bestNum);
    } else if (taskId === 'number' && typeof nmState !== 'undefined') {
      nmState.bestScore = bestNum;
      saveBest(STORAGE_KEYS.nmBest, bestNum);
    } else if (taskId === 'sequence' && typeof smState !== 'undefined') {
      smState.bestScore = bestNum;
      saveBest(STORAGE_KEYS.smBest, bestNum);
    } else if (taskId === 'verbal' && typeof vbmState !== 'undefined') {
      vbmState.bestScore = bestNum;
      saveBest(STORAGE_KEYS.vbmBest, bestNum);
    } else if (taskId === 'reaction' && typeof rtState !== 'undefined') {
      rtState.bestMean = bestNum;
      saveBest(STORAGE_KEYS.rtBest, bestNum);
    } else if (taskId === 'aim') {
      saveBest(STORAGE_KEYS.aimBest, bestNum);
    }
  }

  function importScoresFromCsvText(rawText) {
    const cleanText = rawText.replace(/^\uFEFF/, '');
    const rows = parseCsvRows(cleanText);
    if (rows.length < 2) {
      setScoresCsvStatus('CSV file is empty or missing score rows.', 'error');
      return;
    }

    const header = rows[0].map((h) => h.trim().toLowerCase());
    const idxTaskId = header.indexOf('taskid');
    const idxScore = header.indexOf('score');
    if (idxTaskId === -1 || idxScore === -1) {
      setScoresCsvStatus('Invalid CSV header. Expected at least taskId and score columns.', 'error');
      return;
    }
    const idxTs = header.indexOf('timestamp');
    const idxIso = header.indexOf('isodate');
    const idxPct = header.indexOf('percentile');
    const idxNum = header.indexOf('numericvalue');
    const idxLower = header.indexOf('lowerisbetter');
    const idxRating = header.indexOf('rating');
    const idxDetails = header.indexOf('detailsjson');

    const validTaskIds = new Set(TASKS_CATALOG.map((t) => t.id));
    let importedCount = 0;
    let skippedDupes = 0;
    const touchedTasks = new Map();

    for (let i = 1; i < rows.length; i++) {
      const cols = rows[i];
      const taskId = (cols[idxTaskId] || '').trim();
      const score = (cols[idxScore] || '').trim();
      if (!taskId || !validTaskIds.has(taskId) || !score) continue;

      let ts = idxTs !== -1 ? Number(cols[idxTs]) : NaN;
      if (!Number.isFinite(ts) && idxIso !== -1 && cols[idxIso]) {
        const parsed = Date.parse(cols[idxIso].trim());
        if (Number.isFinite(parsed)) ts = parsed;
      }
      if (!Number.isFinite(ts)) ts = Date.now() + i;

      const pctRaw = idxPct !== -1 ? parseFloat(cols[idxPct]) : NaN;
      const percentile = Number.isFinite(pctRaw) ? Number(pctRaw.toFixed(1)) : null;

      const numRaw = idxNum !== -1 ? parseFloat(cols[idxNum]) : NaN;
      const numericValue = Number.isFinite(numRaw) ? numRaw : null;

      const lowerIsBetter = idxLower !== -1 ? String(cols[idxLower]).trim().toLowerCase() === 'true' : false;

      const ratingRaw = idxRating !== -1 ? parseFloat(cols[idxRating]) : NaN;
      const rating = Number.isFinite(ratingRaw) ? Number(ratingRaw.toFixed(1)) : null;

      let details = [];
      if (idxDetails !== -1 && cols[idxDetails]) {
        try {
          const parsedDetails = JSON.parse(cols[idxDetails]);
          if (Array.isArray(parsedDetails)) details = parsedDetails;
        } catch (e) {}
      }

      if (!touchedTasks.has(taskId)) {
        const existingHistory = Array.isArray(sessionScores[taskId]?.history)
          ? sessionScores[taskId].history.slice()
          : [];
        touchedTasks.set(taskId, existingHistory);
      }

      const history = touchedTasks.get(taskId);
      const isDupe = history.some((h) => h.ts === ts && h.score === score && (h.numericValue ?? null) === numericValue);
      if (isDupe) {
        skippedDupes++;
        continue;
      }

      history.push({ ts, score, percentile, numericValue, lowerIsBetter, rating, details });
      importedCount++;
    }

    if (importedCount === 0) {
      if (skippedDupes > 0) {
        setScoresCsvStatus(`All ${skippedDupes} entries were already imported.`, '');
      } else {
        setScoresCsvStatus('No valid score entries found in CSV.', 'error');
      }
      return;
    }

    touchedTasks.forEach((history, taskId) => {
      if (history.length > 0) {
        recomputeTaskScoreSummary(taskId, history);
        syncTaskBestFromSession(taskId);
      }
    });

    try {
      localStorage.setItem(STORAGE_KEYS.sessionScores, JSON.stringify(sessionScores));
    } catch (e) {}

    renderScoresTableRows();
    const dupeNote = skippedDupes > 0 ? ` (${skippedDupes} duplicate${skippedDupes === 1 ? '' : 's'} skipped)` : '';
    setScoresCsvStatus(`Imported ${importedCount} score ${importedCount === 1 ? 'entry' : 'entries'}${dupeNote}.`, 'success');
  }

  function renderScoresTableRows() {
    scoresTableBody.innerHTML = '';
    updateScoresSortButtons();

    const rows = TASKS_CATALOG.map((task) => ({
      task,
      info: getTaskScoreRowData(task.id)
    }));

    if (scoresSortMode === 'recent') {
      rows.sort((a, b) => {
        if (a.info.completed !== b.info.completed) {
          return a.info.completed ? -1 : 1;
        }
        if (a.info.completed && b.info.completed && a.info.completedAt !== b.info.completedAt) {
          return b.info.completedAt - a.info.completedAt;
        }
        return a.task.number - b.task.number;
      });
    } else if (scoresSortMode === 'percentile') {
      rows.sort((a, b) => {
        if (a.info.completed !== b.info.completed) {
          return a.info.completed ? -1 : 1;
        }
        const pa = parseFloat(a.info.percentile);
        const pb = parseFloat(b.info.percentile);
        const va = Number.isFinite(pa) ? pa : -1;
        const vb = Number.isFinite(pb) ? pb : -1;
        if (vb !== va) return vb - va;
        return a.task.number - b.task.number;
      });
    }

    rows.forEach(({ task, info }) => {
      const tr = document.createElement('tr');
      const bestRr = info.bestRating ? ` <span class="scores-rr-tag">(RR: ${info.bestRating})</span>` : '';
      const bestPctPill = info.percentile && info.percentile !== '—' ? `<span class="scores-pct-pill">${info.percentile}</span>` : '';
      const scoresHtml = !info.completed
        ? `<span style="color:rgba(255,255,255,0.42);font-weight:600;">Not played yet</span>`
        : `<div class="scores-best-line">Best: ${info.best}${bestRr}${bestPctPill}</div>`;
      tr.innerHTML = `
        <td style="opacity:0.6;font-weight:700;">${formatTaskNum(task.number)}</td>
        <td>
          <div class="scores-task-cell">
            <span class="scores-task-name">${task.name}</span>
            <span class="scores-task-domain">${task.tag}</span>
          </div>
        </td>
        <td>${scoresHtml}</td>
      `;
      tr.addEventListener('click', () => {
        openScoreHistoryModal(task.id);
      });
      scoresTableBody.appendChild(tr);
    });
  }

  function deleteScoreHistoryEntry(taskId, idx) {
    const saved = sessionScores[taskId];
    const history = Array.isArray(saved?.history) ? saved.history.slice() : [];
    if (history.length === 0 || idx < 0 || idx >= history.length) {
      deleteTaskScoreEntry(taskId);
      closeScoreHistoryModal();
      return;
    }

    history.splice(idx, 1);
    if (history.length === 0) {
      deleteTaskScoreEntry(taskId);
      closeScoreHistoryModal();
      return;
    }

    const latestItem = history[history.length - 1];
    let bestItem = history[0];
    for (const item of history) {
      if (item.numericValue !== null && item.numericValue !== undefined && Number.isFinite(item.numericValue) &&
          bestItem.numericValue !== null && bestItem.numericValue !== undefined && Number.isFinite(bestItem.numericValue)) {
        const isBetter = item.lowerIsBetter
          ? item.numericValue < bestItem.numericValue
          : item.numericValue > bestItem.numericValue;
        if (isBetter) bestItem = item;
      } else if (item.percentile !== null && Number.isFinite(item.percentile)) {
        if (bestItem.percentile === null || !Number.isFinite(bestItem.percentile) || item.percentile > bestItem.percentile) {
          bestItem = item;
        }
      }
    }

    const ratings = history
      .map((h) => (h.rating !== null && h.rating !== undefined && Number.isFinite(Number(h.rating)) ? Number(h.rating) : null))
      .filter((r) => r !== null);
    const bestRating = ratings.length > 0 ? Math.max(...ratings) : null;
    const latestRating = latestItem.rating !== null && latestItem.rating !== undefined && Number.isFinite(Number(latestItem.rating))
      ? Number(latestItem.rating)
      : null;

    const fmtPct = (v) => (v !== null && v !== undefined && Number.isFinite(v) ? `${Number(v).toFixed(1)}%` : 'N/A');

    sessionScores[taskId] = {
      best: bestItem.score || '—',
      bestNumeric: bestItem.numericValue ?? null,
      bestPercentile: fmtPct(bestItem.percentile),
      latest: latestItem.score || '—',
      latestPercentile: fmtPct(latestItem.percentile),
      bestRating,
      latestRating,
      completedAt: latestItem.ts || Date.now(),
      history
    };

    if (taskId === 'chimp') {
      chimpState.bestScore = Number(bestItem.numericValue) || 0;
      saveBest(STORAGE_KEYS.chimpBest, chimpState.bestScore);
      updateChimpHud();
    } else if (taskId === 'visual') {
      vmState.bestLevel = Number(bestItem.numericValue) || 0;
      saveBest(STORAGE_KEYS.vmBest, vmState.bestLevel);
      updateVisualHud();
    } else if (taskId === 'number') {
      nmState.bestScore = Number(bestItem.numericValue) || 0;
      saveBest(STORAGE_KEYS.nmBest, nmState.bestScore);
      updateNumberHud();
    } else if (taskId === 'sequence') {
      smState.bestScore = Number(bestItem.numericValue) || 0;
      saveBest(STORAGE_KEYS.smBest, smState.bestScore);
      updateSequenceHud();
    } else if (taskId === 'verbal') {
      vbmState.bestScore = Number(bestItem.numericValue) || 0;
      saveBest(STORAGE_KEYS.vbmBest, vbmState.bestScore);
      updateVerbalHud();
    } else if (taskId === 'reaction') {
      rtState.bestMean = Number(bestItem.numericValue) || 0;
      saveBest(STORAGE_KEYS.rtBest, rtState.bestMean);
      updateReactionHud();
    }

    try {
      localStorage.setItem(STORAGE_KEYS.sessionScores, JSON.stringify(sessionScores));
    } catch (e) {}

    renderScoresTableRows();
    openScoreHistoryModal(taskId);
  }

  const scoreHistoryModal = document.getElementById('score-history-modal');
  const shModalTitle = document.getElementById('sh-modal-title');
  const shModalSubtitle = document.getElementById('sh-modal-subtitle');
  const shCloseBtn = document.getElementById('sh-close-btn');
  const shSummaryRow = document.getElementById('sh-summary-row');
  const shChartWrap = document.getElementById('sh-chart-wrap');
  const shDetailCard = document.getElementById('sh-detail-card');

  function closeScoreHistoryModal() {
    if (scoreHistoryModal) scoreHistoryModal.classList.add('hidden');
  }

  if (shCloseBtn) shCloseBtn.addEventListener('click', closeScoreHistoryModal);
  if (scoreHistoryModal) {
    scoreHistoryModal.addEventListener('click', (e) => {
      if (e.target === scoreHistoryModal) closeScoreHistoryModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && scoreHistoryModal && !scoreHistoryModal.classList.contains('hidden')) {
      closeScoreHistoryModal();
    }
  });

  function openScoreHistoryModal(taskId) {
    if (!scoreHistoryModal) return;
    const task = TASKS_CATALOG.find((t) => t.id === taskId);
    if (!task) return;

    const info = getTaskScoreRowData(taskId);
    const saved = sessionScores[taskId] || {};
    let history = Array.isArray(saved.history) ? saved.history.slice() : [];
    if (history.length === 0 && info.completed) {
      const parsedPct = parseFloat(info.percentile);
      history = [{
        ts: info.completedAt || Date.now(),
        score: info.latest !== '—' ? info.latest : info.best,
        percentile: Number.isFinite(parsedPct) ? parsedPct : null,
        rating: info.latestRating ? Number(info.latestRating) : (info.bestRating ? Number(info.bestRating) : null),
        details: []
      }];
    }

    shModalTitle.textContent = `${formatTaskNum(task.number)} ${task.name}`;
    shModalSubtitle.textContent = task.tag;

    if (history.length === 0) {
      shSummaryRow.innerHTML = '';
      shChartWrap.innerHTML = `<div style="padding:26px 12px;text-align:center;color:rgba(255,255,255,0.52);font-size:0.86rem;">No runs recorded yet. Play this task to track your percentile and results history.</div>`;
      shDetailCard.innerHTML = `<div style="color:rgba(255,255,255,0.55);font-size:0.84rem;text-align:center;">Complete at least one run to inspect attempt details.</div>`;
      scoreHistoryModal.classList.remove('hidden');
      return;
    }

    if (taskId === 'subitizing') {
      const seModesList = [
        {
          id: 'standard',
          label: 'Standard Flash (250 ms)',
          unit: 'Span',
          lowerIsBetter: false,
          match: (h) => /250\s*ms/i.test(h.score || '') || (!/150\s*ms|untimed|ms\/item/i.test(h.score || '') && /span/i.test(h.score || '')),
          parseVal: (h) => {
            const m = (h.score || '').match(/span\s+(\d+(?:\.\d+)?)/i);
            return m ? Number(m[1]) : (Number.isFinite(h.numericValue) ? h.numericValue : null);
          },
          fmt: (v) => `Span ${Math.round(v)}`
        },
        {
          id: 'speed',
          label: 'Speed Flash (150 ms)',
          unit: 'Span',
          lowerIsBetter: false,
          match: (h) => /150\s*ms/i.test(h.score || ''),
          parseVal: (h) => {
            const m = (h.score || '').match(/span\s+(\d+(?:\.\d+)?)/i);
            return m ? Number(m[1]) : (Number.isFinite(h.numericValue) ? h.numericValue : null);
          },
          fmt: (v) => `Span ${Math.round(v)}`
        },
        {
          id: 'untimed',
          label: 'Untimed Count (ms/item)',
          unit: 'ms',
          lowerIsBetter: true,
          match: (h) => /untimed|ms\/item/i.test(h.score || ''),
          parseVal: (h) => {
            const m = (h.score || '').match(/(\d+(?:\.\d+)?)\s*ms\/item/i);
            return m ? Number(m[1]) : (Number.isFinite(h.numericValue) ? h.numericValue : null);
          },
          fmt: (v) => `${Math.round(v)} ms/item`
        }
      ];

      // Start on whichever mode the most recent run belongs to
      const latestEntry = history[history.length - 1];
      let activeModeIdx = seModesList.findIndex((m) => m.match(latestEntry));
      if (activeModeIdx < 0) activeModeIdx = 0;

      const renderSeHistoryMode = () => {
        const mode = seModesList[activeModeIdx];
        const filtered = history
          .filter((h) => mode.match(h))
          .map((h) => ({ item: h, val: mode.parseVal(h) }));
        const validVals = filtered.map((x) => x.val).filter((v) => v !== null && Number.isFinite(v));
        const bestVal = validVals.length > 0
          ? (mode.lowerIsBetter ? Math.min(...validVals) : Math.max(...validVals))
          : null;

        shSummaryRow.innerHTML = `
          <span class="sh-summary-pill">Runs: <strong>${filtered.length}</strong></span>
          <span class="sh-summary-pill">Best: <strong>${bestVal !== null ? mode.fmt(bestVal) : '—'}</strong></span>
          <span class="sh-summary-pill">Percentile: <strong>N/A</strong></span>
        `;

        const switcherHtml = `
          <div class="sh-mode-switcher">
            <button type="button" class="sh-mode-arrow" id="sh-se-prev" aria-label="Previous mode">&lsaquo;</button>
            <div class="sh-mode-label">${mode.label}</div>
            <button type="button" class="sh-mode-arrow" id="sh-se-next" aria-label="Next mode">&rsaquo;</button>
          </div>
        `;

        if (filtered.length === 0 || validVals.length === 0) {
          shChartWrap.innerHTML = `${switcherHtml}<div style="padding:26px 12px;text-align:center;color:rgba(255,255,255,0.52);font-size:0.86rem;">No ${mode.label} runs recorded yet.</div>`;
          shDetailCard.innerHTML = `<div style="color:rgba(255,255,255,0.55);font-size:0.84rem;text-align:center;">Play this mode to track its graph here.</div>`;
        } else {
          const W = 560;
          const H = 175;
          const padL = 48;
          const padR = 18;
          const padT = 18;
          const padB = 26;
          const plotW = W - padL - padR;
          const plotH = H - padT - padB;
          const maxRaw = Math.max(...validVals, mode.lowerIsBetter ? 200 : 6);
          const minRaw = 0;
          const span = Math.max(1, maxRaw - minRaw);

          const coords = filtered.map((entry, idx) => {
            const x = filtered.length === 1
              ? padL + plotW / 2
              : padL + (idx / (filtered.length - 1)) * plotW;
            const v = entry.val !== null && Number.isFinite(entry.val) ? entry.val : minRaw;
            const y = padT + (1 - (v - minRaw) / span) * plotH;
            return { x, y, v, idx, item: entry.item };
          });

          const accentColor = mode.lowerIsBetter ? '#38bdf8' : '#ffd154';
          const ticks = [0, 0.25, 0.5, 0.75, 1];
          const gridSvg = ticks.map((t) => {
            const val = minRaw + t * span;
            const y = padT + (1 - t) * plotH;
            return `
              <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
              <text x="${padL - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="rgba(255,255,255,0.45)" font-size="9.5" font-weight="600">${Math.round(val)}</text>
            `;
          }).join('');

          const polyPts = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
          const dotsSvg = coords.map((c) => `
            <g class="sh-dot-group" data-idx="${c.idx}">
              <circle class="sh-dot-ring" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="8" fill="${accentColor}" fill-opacity="0.22" opacity="0"/>
              <circle class="sh-dot" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="${accentColor}" stroke="#0f172a" stroke-width="1.5"/>
              <text x="${c.x.toFixed(1)}" y="${(c.y - 9).toFixed(1)}" text-anchor="middle" fill="#e2e8f0" font-size="9.5" font-weight="700">${Math.round(c.v)}</text>
              <circle class="sh-dot-hit" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="14" fill="transparent"/>
            </g>
          `).join('');

          const xLabelsSvg = coords.length <= 12
            ? coords.map((c) => `<text x="${c.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="rgba(255,255,255,0.45)" font-size="9.5" font-weight="600">#${c.idx + 1}</text>`).join('')
            : `<text x="${coords[0].x.toFixed(1)}" y="${H - 6}" text-anchor="start" fill="rgba(255,255,255,0.45)" font-size="9.5">#1</text>
               <text x="${coords[coords.length - 1].x.toFixed(1)}" y="${H - 6}" text-anchor="end" fill="rgba(255,255,255,0.45)" font-size="9.5">#${coords.length}</text>`;

          shChartWrap.innerHTML = `
            ${switcherHtml}
            <div class="sh-chart-kicker">${mode.lowerIsBetter ? 'Mean ms/item Over Time (Lower is Faster)' : 'Max Exact Span Over Time (Higher is Better)'}</div>
            <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;overflow:visible;">
              ${gridSvg}
              ${coords.length > 1 ? `<polyline points="${polyPts}" fill="none" stroke="${accentColor}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
              ${xLabelsSvg}
              ${dotsSvg}
            </svg>
          `;

          const renderSeAttempt = (idx) => {
            const c = coords[idx];
            if (!c) return;
            const entry = c.item;
            const dateStr = entry.ts ? new Date(entry.ts).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

            // Collect saved details into a lookup map so we can dedupe & organize cleanly
            const dMap = {};
            if (Array.isArray(entry.details)) {
              entry.details.forEach((d) => {
                if (d && d.label) dMap[d.label.trim().toLowerCase()] = d.value;
              });
            }

            const runInfo = [
              { label: 'Score', value: entry.score || '—' },
              { label: 'Mode', value: dMap['mode'] || mode.label },
              { label: 'Dot Range', value: dMap['dot range'] || '—' },
              { label: 'Trials', value: dMap['trials completed'] || '—' },
              { label: 'Exact Accuracy', value: dMap['exact accuracy'] || '—' },
              { label: 'Mean Error % (5+)', value: dMap['mean error % (n ≥ 5)'] || dMap['mean error % (n >= 5)'] || '—' }
            ].filter((r) => r.value !== '—');

            const timingInfo = [
              { label: 'Mean RT', value: dMap['mean rt'] || '—' },
              { label: 'Subitizing (1–4)', value: dMap['subitizing (1–4)'] || '—' },
              { label: 'Enumeration (5+)', value: dMap['enumeration (5+)'] || '—' }
            ].filter((r) => r.value !== '—');

            const renderCol = (title, items) => items.length === 0 ? '' : `
              <div class="sh-se-col">
                <div class="sh-se-col-title">${title}</div>
                ${items.map((r) => `<div class="sh-detail-item"><span>${r.label}</span><strong>${r.value}</strong></div>`).join('')}
              </div>
            `;

            shDetailCard.innerHTML = `
              <div class="sh-detail-head">
                <span class="sh-detail-title">Attempt #${idx + 1}</span>
                <span class="sh-detail-date">${dateStr}</span>
              </div>
              <div class="sh-se-detail-cols">
                ${renderCol('Run Info', runInfo)}
                ${renderCol('Timing (ms)', timingInfo)}
              </div>
            `;
            shChartWrap.querySelectorAll('.sh-dot-group').forEach((g) => {
              const isAct = Number(g.dataset.idx) === idx;
              const ring = g.querySelector('.sh-dot-ring');
              if (ring) ring.style.opacity = isAct ? '1' : '0';
            });
          };

          renderSeAttempt(coords.length - 1);
          shChartWrap.querySelectorAll('.sh-dot-group').forEach((g) => {
            const idx = Number(g.dataset.idx);
            g.addEventListener('mouseenter', () => renderSeAttempt(idx));
            g.addEventListener('click', () => renderSeAttempt(idx));
          });
        }

        const prevBtn = document.getElementById('sh-se-prev');
        const nextBtn = document.getElementById('sh-se-next');
        if (prevBtn) prevBtn.addEventListener('click', () => {
          activeModeIdx = (activeModeIdx - 1 + seModesList.length) % seModesList.length;
          renderSeHistoryMode();
        });
        if (nextBtn) nextBtn.addEventListener('click', () => {
          activeModeIdx = (activeModeIdx + 1) % seModesList.length;
          renderSeHistoryMode();
        });
      };

      renderSeHistoryMode();
      scoreHistoryModal.classList.remove('hidden');
      return;
    }

    shSummaryRow.innerHTML = `
      <span class="sh-summary-pill">Runs: <strong>${history.length}</strong></span>
      <span class="sh-summary-pill">Best: <strong>${info.best}</strong></span>
      <span class="sh-summary-pill">Best Percentile: <strong>${info.percentile}</strong></span>
      ${info.bestRating ? `<span class="sh-summary-pill">Best RR: <strong>${info.bestRating} / 10</strong></span>` : ''}
    `;

    const W = 560;
    const H = 175;
    const padL = 36;
    const padR = 18;
    const padT = 16;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const coords = history.map((item, idx) => {
      const x = history.length === 1
        ? padL + plotW / 2
        : padL + (idx / (history.length - 1)) * plotW;
      const hasPct = item.percentile !== null && Number.isFinite(item.percentile);
      const pctVal = hasPct ? Math.max(0, Math.min(100, item.percentile)) : 0;
      const y = padT + (1 - pctVal / 100) * plotH;
      return { x, y, pctVal, hasPct, idx, item };
    });

    const gridSvg = [0, 25, 50, 75, 100].map((v) => {
      const y = padT + (1 - v / 100) * plotH;
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
        <text x="${padL - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="rgba(255,255,255,0.45)" font-size="9.5" font-weight="600">${v}%</text>
      `;
    }).join('');

    const polyPts = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const areaPts = coords.length > 1
      ? `${coords[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} ${polyPts} ${coords[coords.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)}`
      : '';

    const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--chart-line').trim() || '#38bdf8';

    const dotsSvg = coords.map((c) => `
      <g class="sh-dot-group" data-idx="${c.idx}">
        <circle class="sh-dot-ring" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="8" fill="${c.hasPct ? accentColor : '#94a3b8'}" fill-opacity="0.22" opacity="0"/>
        <circle class="sh-dot" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="${c.hasPct ? accentColor : '#94a3b8'}" stroke="#0f172a" stroke-width="1.5"/>
        <circle class="sh-dot-hit" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="14" fill="transparent"/>
      </g>
    `).join('');

    const xLabelsSvg = coords.length <= 12
      ? coords.map((c) => `<text x="${c.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="rgba(255,255,255,0.45)" font-size="9.5" font-weight="600">#${c.idx + 1}</text>`).join('')
      : `<text x="${coords[0].x.toFixed(1)}" y="${H - 6}" text-anchor="start" fill="rgba(255,255,255,0.45)" font-size="9.5">#1</text>
         <text x="${coords[coords.length - 1].x.toFixed(1)}" y="${H - 6}" text-anchor="end" fill="rgba(255,255,255,0.45)" font-size="9.5">#${coords.length}</text>`;

    shChartWrap.innerHTML = `
      <div class="sh-chart-kicker">Percentile Over Time (Hover Dots for Full Results)</div>
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;overflow:visible;">
        <defs>
          <linearGradient id="shAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${accentColor}" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="${accentColor}" stop-opacity="0.0"/>
          </linearGradient>
        </defs>
        ${gridSvg}
        ${areaPts ? `<polygon points="${areaPts}" fill="url(#shAreaGrad)"/>` : ''}
        ${coords.length > 1 ? `<polyline points="${polyPts}" fill="none" stroke="${accentColor}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
        ${xLabelsSvg}
        ${dotsSvg}
      </svg>
    `;

    const renderAttemptDetail = (idx) => {
      const entry = history[idx];
      if (!entry) return;
      const dateStr = entry.ts ? new Date(entry.ts).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
      const pctStr = entry.percentile !== null && Number.isFinite(entry.percentile) ? `${entry.percentile.toFixed(1)}%` : 'N/A';

      // Top overview pills: always consistent across every task
      const overviewRows = [
        { label: 'Score', value: entry.score || '—' },
        { label: 'Percentile', value: pctStr }
      ];
      if (entry.rating !== null && entry.rating !== undefined && Number.isFinite(Number(entry.rating))) {
        overviewRows.push({ label: 'Run Rating', value: `${Number(entry.rating).toFixed(1)} / 10` });
      }

      const normVal = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
      const scoreNorm = normVal(entry.score);
      const timingRows = [];
      const statRows = [];
      const wideRows = [];
      const seenKeys = new Set();

      if (Array.isArray(entry.details)) {
        entry.details.forEach((d) => {
          if (!d || !d.label || !d.value) return;
          const lbl = d.label.trim();
          const val = String(d.value).trim();
          const lLow = lbl.toLowerCase();
          if (lLow === 'score' || lLow === 'percentile' || lLow === 'run rating') return;

          // Skip exact duplicates of the top Score line
          if (scoreNorm && normVal(val) === scoreNorm) return;

          const dedupeKey = `${lLow}::${normVal(val)}`;
          if (seenKeys.has(dedupeKey)) return;
          seenKeys.add(dedupeKey);

          // Full-width rows for long text / breakdowns / logs
          if (lLow.includes('breakdown') || lLow.includes('trial log') || val.length > 36) {
            wideRows.push({ label: lbl, value: val });
            return;
          }

          // Group timing/speed metrics together
          const isTiming = /\b(ms|rt|latency|duration|slope|time|speed|threshold|it|ssrt)\b/i.test(lbl) || /\bms\b/i.test(val);
          if (isTiming) {
            timingRows.push({ label: lbl, value: val });
          } else {
            statRows.push({ label: lbl, value: val });
          }
        });
      }

      const rtInputsList = taskId === 'reaction'
        ? (Array.isArray(prefs.rtInputs) && prefs.rtInputs.length > 0
            ? prefs.rtInputs
            : [{ id: 'default', name: 'Default', delayMs: Math.max(0, Number(prefs.rtDelayMs) || 0) }])
        : [];
      const currentInputId = entry.inputId || (rtInputsList[0] && rtInputsList[0].id) || 'default';
      const rtInputRowHtml = taskId === 'reaction'
        ? `<div class="sh-detail-item"><span>Input Source</span><select class="sh-rt-input-select" id="sh-rt-input-select">${rtInputsList.map((inp) => `<option value="${inp.id}"${inp.id === currentInputId ? ' selected' : ''}>${inp.name} (−${inp.delayMs} ms)</option>`).join('')}</select></div>`
        : '';

      const renderCol = (title, items) => items.length === 0 ? '' : `
        <div class="sh-se-col">
          <div class="sh-se-col-title">${title}</div>
          ${items.map((r) => `<div class="sh-detail-item"><span>${r.label}</span><strong>${r.value}</strong></div>`).join('')}
        </div>
      `;

      const hasBothCols = (statRows.length > 0 || rtInputRowHtml) && timingRows.length > 0;
      const bodyHtml = hasBothCols
        ? `
          <div class="sh-se-detail-cols">
            <div class="sh-se-col">
              <div class="sh-se-col-title">Metrics</div>
              ${rtInputRowHtml}
              ${statRows.map((r) => `<div class="sh-detail-item"><span>${r.label}</span><strong>${r.value}</strong></div>`).join('')}
            </div>
            ${renderCol('Timing', timingRows)}
          </div>
        `
        : (statRows.length > 0 || timingRows.length > 0 || rtInputRowHtml)
          ? `<div class="sh-detail-grid">${rtInputRowHtml}${[...statRows, ...timingRows].map((r) => `<div class="sh-detail-item"><span>${r.label}</span><strong>${r.value}</strong></div>`).join('')}</div>`
          : '';

      const wideHtml = wideRows.length > 0
        ? `<div class="sh-wide-rows">${wideRows.map((r) => `<div class="sh-wide-item"><span>${r.label}</span><strong>${r.value}</strong></div>`).join('')}</div>`
        : '';

      shDetailCard.innerHTML = `
        <div class="sh-detail-head">
          <span class="sh-detail-title">Attempt #${idx + 1} of ${history.length}</span>
          <div class="sh-detail-actions">
            <span class="sh-detail-time">${dateStr}</span>
            <button type="button" class="sh-delete-run-btn" title="Delete this attempt" aria-label="Delete this attempt">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>
        <div class="sh-overview-strip">
          ${overviewRows.map((r) => `<div class="sh-overview-cell"><span>${r.label}</span><strong>${r.value}</strong></div>`).join('')}
        </div>
        ${bodyHtml}
        ${wideHtml}
      `;

      const rtInputSelect = shDetailCard.querySelector('#sh-rt-input-select');
      if (rtInputSelect) {
        rtInputSelect.addEventListener('change', (e) => {
          updateReactionEntryInput(idx, e.target.value);
        });
      }

      const delRunBtn = shDetailCard.querySelector('.sh-delete-run-btn');
      if (delRunBtn) {
        delRunBtn.addEventListener('click', () => deleteScoreHistoryEntry(taskId, idx));
      }

      shChartWrap.querySelectorAll('.sh-dot-group').forEach((g) => {
        const gIdx = Number(g.getAttribute('data-idx'));
        const ring = g.querySelector('.sh-dot-ring');
        const dot = g.querySelector('.sh-dot');
        if (ring) ring.setAttribute('opacity', gIdx === idx ? '1' : '0');
        if (dot) dot.setAttribute('r', gIdx === idx ? '5.8' : '4.2');
      });
    };

    shChartWrap.querySelectorAll('.sh-dot-group').forEach((g) => {
      const idx = Number(g.getAttribute('data-idx'));
      g.addEventListener('mouseenter', () => renderAttemptDetail(idx));
      g.addEventListener('click', () => renderAttemptDetail(idx));
    });

    renderAttemptDetail(history.length - 1);
    scoreHistoryModal.classList.remove('hidden');
  }

  function openScoresTableView() {
    clearChimpTimers();
    clearVisualTimers();
    clearNumberTimers();
    clearSequenceTimers();
    clearReactionTimers();
    clearFlankerTimers();
    clearPosnerTimers();
    clearStopSignalTimers();
    clearGoNoGoTimers();
    clearVisualSearchTimers();
    clearMentalRotationTimers();
    clearNBackTimers();
    clearTaskSwitchingTimers();
    clearStroopTimers();
    clearTolTimers();
    clearTrailMakingTimers();
    clearOspanTimers();
    clearUfovTimers();
    clearMotTimers();
    clearMtTimers();
    clearOlTimers();

    hideAllScreens();
    if (hudScoresBtn) {
      hudScoresBtn.classList.add('is-active');
      hudScoresBtn.setAttribute('aria-pressed', 'true');
    }
    switchScoresSubTab('table');
    scoresScreen.classList.remove('hidden');
  }

  /* =========================================================
     BRAIN MAP ONTOLOGY, RESEARCH MAPPINGS & INTERACTIVE VIEW
     ========================================================= */
  const SKILLS_CATALOG = {
    visuospatial_seq_span: { id: 'visuospatial_seq_span', domain: 'Memory', label: 'Ordered spatial memory' },
    wm_updating: { id: 'wm_updating', domain: 'Executive Control', label: 'Working-memory updating' },
    sustained_monitoring: { id: 'sustained_monitoring', domain: 'Attention', label: 'Continuous target monitoring' },
    distractor_filtering: { id: 'distractor_filtering', domain: 'Executive Control', label: 'Perceptual interference suppression' },
    response_restraint: { id: 'response_restraint', domain: 'Executive Control', label: 'Prepotent motor restraint' },
    implicit_semantic_assoc: { id: 'implicit_semantic_assoc', domain: 'Semantic & Categorization', label: 'Automatic category-valence association' },
    mental_rotation_2d: { id: 'mental_rotation_2d', domain: 'Visuospatial', label: '2D mental spatial rotation' },
    phonological_span: { id: 'phonological_span', domain: 'Memory', label: 'Phonological digit rehearsal' },
    dual_task_maintenance: { id: 'dual_task_maintenance', domain: 'Executive Control', label: 'Holding items in mind while solving problems' },
    serial_order_recall: { id: 'serial_order_recall', domain: 'Memory', label: 'Serial order recall' },
    covert_orienting: { id: 'covert_orienting', domain: 'Attention', label: 'Covert spatial attentional orienting' },
    visuomotor_speed: { id: 'visuomotor_speed', domain: 'Processing Speed', label: 'Visuomotor speed' },
    spatiotemporal_seq: { id: 'spatiotemporal_seq', domain: 'Memory', label: 'Spatiotemporal sequence recall' },
    action_cancellation: { id: 'action_cancellation', domain: 'Executive Control', label: 'Triggered motor action cancellation' },
    semantic_conflict: { id: 'semantic_conflict', domain: 'Executive Control', label: 'Semantic conflict resolution' },
    cognitive_shifting: { id: 'cognitive_shifting', domain: 'Executive Control', label: 'Cognitive rule shifting' },
    lookahead_planning: { id: 'lookahead_planning', domain: 'Executive Control', label: 'Sub-goal look-ahead planning' },
    visual_search_scan: { id: 'visual_search_scan', domain: 'Attention', label: 'Visual search' },
    alternating_num_letter: { id: 'alternating_num_letter', domain: 'Executive Control', label: 'Alternating between numbers and letters' },
    ordered_sequence_follow: { id: 'ordered_sequence_follow', domain: 'Attention', label: 'Following an ordered sequence' },
    divided_visual_attention: { id: 'divided_visual_attention', domain: 'Attention', label: 'Divided central-peripheral visual attention' },
    multifocal_tracking: { id: 'multifocal_tracking', domain: 'Attention', label: 'Dynamic multifocal object tracking' },
    verbal_recognition: { id: 'verbal_recognition', domain: 'Memory', label: 'Verbal item recognition' },
    static_visuospatial: { id: 'static_visuospatial', domain: 'Memory', label: 'Static visuospatial pattern recall' },
    conjunction_search: { id: 'conjunction_search', domain: 'Attention', label: 'Feature-conjunction visual search' },
    melodic_pitch_contour: { id: 'melodic_pitch_contour', domain: 'Auditory Perception', label: 'Melodic pitch contour & interval encoding' },
    left_hand_rhythm_motor: { id: 'left_hand_rhythm_motor', domain: 'Motor & Sequencing', label: 'Left-hand rhythmic finger synchronization' },
    object_location_binding: { id: 'object_location_binding', domain: 'Memory', label: 'Allocentric object-location relational binding' },
    interval_timing: { id: 'interval_timing', domain: 'Timing', label: 'Sub- & supra-second interval timing' }
  };

  const BRAIN_REGIONS_CATALOG = [
    {
      id: 'dlpfc',
      name: 'Dorsolateral Prefrontal Cortex (DLPFC)',
      shortLabel: 'DLPFC',
      view: 'outside',
      domain: 'Executive Control',
      description: 'Maintains active working-memory representations, updates rules under load, and plans multi-step sub-goal sequences.'
    },
    {
      id: 'vlpfc',
      name: 'Ventrolateral Prefrontal / Inferior Frontal Gyrus (VLPFC / IFG)',
      shortLabel: 'VLPFC / IFG',
      view: 'outside',
      domain: 'Executive Control',
      description: 'Right IFG drives motor response inhibition and action cancellation; left IFG supports phonological rehearsal and verbal selection.'
    },
    {
      id: 'fef_premotor',
      name: 'Frontal Eye Fields & Premotor Cortex (FEF / PMC)',
      shortLabel: 'FEF / Premotor',
      view: 'outside',
      domain: 'Attention & Motor',
      description: 'Directs covert spatial attention shifts, oculomotor scanning, and rapid visuomotor action preparation.'
    },
    {
      id: 'motor_somato',
      name: 'Primary Sensorimotor Cortex (M1 / S1)',
      shortLabel: 'Sensorimotor',
      view: 'outside',
      domain: 'Processing Speed',
      description: 'Executes rapid contralateral keypress responses and precise visuomotor pointer movements.'
    },
    {
      id: 'spl',
      name: 'Superior Parietal Lobule (SPL)',
      shortLabel: 'Superior Parietal',
      view: 'outside',
      domain: 'Visuospatial & Attention',
      description: 'Performs 2D mental rotation, spatial coordinate transformations, and top-down attentional orienting.'
    },
    {
      id: 'ipl_tpj',
      name: 'Inferior Parietal Lobule & TPJ (IPL / TPJ)',
      shortLabel: 'IPL / TPJ',
      view: 'outside',
      domain: 'Attention & Memory',
      description: 'Supports phonological short-term storage (left supramarginal gyrus) and stimulus-driven reorienting (right TPJ).'
    },
    {
      id: 'occipital',
      name: 'Occipital Visual Cortex (V1–V4)',
      shortLabel: 'Visual Cortex',
      view: 'outside',
      domain: 'Perception',
      description: 'Processes early visual features, color-word form discrimination, and dense target-distractor arrays.'
    },
    {
      id: 'temporal_lang',
      name: 'Lateral Temporal & Semantic Cortex',
      shortLabel: 'Temporal Cortex',
      view: 'outside',
      domain: 'Semantic & Language',
      description: 'Stores lexical representations, word meanings, and automatic semantic category associations.'
    },
    {
      id: 'acc_presma',
      name: 'Anterior Cingulate Cortex & pre-SMA (ACC / pre-SMA)',
      shortLabel: 'ACC / pre-SMA',
      view: 'inside',
      domain: 'Executive Control',
      description: 'Monitors response conflict (Stroop, Flanker), detects errors, and energizes rule switching.'
    },
    {
      id: 'hippocampus_mtl',
      name: 'Hippocampus & Medial Temporal Lobe (MTL)',
      shortLabel: 'Hippocampus / MTL',
      view: 'inside',
      domain: 'Memory',
      description: 'Encodes and retrieves item recognition traces, spatial locations, and temporal order across trials.'
    },
    {
      id: 'basal_ganglia',
      name: 'Basal Ganglia & Striatum (Caudate / Putamen)',
      shortLabel: 'Basal Ganglia',
      view: 'inside',
      domain: 'Executive Control',
      description: 'Gates working-memory updating, habit-versus-goal switching, and frontostriatal stopping loops.'
    },
    {
      id: 'cerebellum',
      name: 'Cerebellum',
      shortLabel: 'Cerebellum',
      view: 'inside',
      domain: 'Motor & Sequencing',
      description: 'Calibrates movement timing, sequential motor chunking, and predictive visuomotor coordination.'
    },
    {
      id: 'corpus_callosum',
      name: 'Corpus Callosum',
      shortLabel: 'Corpus Callosum',
      view: 'inside',
      domain: 'Interhemispheric Integration',
      description: 'Dense white-matter commissural tract integrating bilateral visual fields, cross-hemisphere attention shifts, and bimanual coordination.'
    },
    {
      id: 'vmpfc',
      name: 'Ventromedial Prefrontal / Orbitofrontal Cortex (vmPFC / OFC)',
      shortLabel: 'vmPFC / OFC',
      view: 'inside',
      domain: 'Value & Decision',
      description: 'Tracks expected reward value, updates stimulus-outcome contingencies during probabilistic reversals, and inhibits perseverative responding.'
    },
    {
      id: 'insula',
      name: 'Anterior Insula',
      shortLabel: 'Anterior Insula',
      view: 'inside',
      domain: 'Salience & Risk',
      description: 'Encodes interoceptive uncertainty, escalating loss anticipation, and salience signals during risky decision-making.'
    },
    {
      id: 'precuneus',
      name: 'Precuneus (Medial Parietal)',
      shortLabel: 'Precuneus',
      view: 'inside',
      domain: 'Imagery & Episodic',
      description: 'Supports visuospatial mental imagery, 2D/3D spatial perspective transformations, and episodic memory retrieval.'
    },
    {
      id: 'ba10',
      name: 'Frontopolar Cortex (BA10)',
      shortLabel: 'BA10',
      view: 'outside',
      domain: 'Metacognition & Planning',
      description: 'Anterior prefrontal pole coordinating subgoal branching, relational integration, and prospective memory.'
    },
    {
      id: 'fusiform',
      name: 'Anterior Temporal & Fusiform (ATL / IT)',
      shortLabel: 'Fusiform / ATL',
      view: 'outside',
      domain: 'Object & Pattern',
      description: 'Ventral visual stream hub for complex object, symbol, and pattern recognition across memory and search.'
    },
    {
      id: 'pcc',
      name: 'Posterior Cingulate Cortex (PCC)',
      shortLabel: 'PCC',
      view: 'inside',
      domain: 'Attention & DMN',
      description: 'Core Default Mode Network hub regulating internally directed attention, episodic retrieval, and vigilance.'
    },
    {
      id: 'amygdala',
      name: 'Amygdala',
      shortLabel: 'Amygdala',
      view: 'inside',
      domain: 'Salience & Affect',
      description: 'Processes emotional salience, threat/loss arousal, and affective value learning under uncertainty.'
    },
    {
      id: 'thalamus',
      name: 'Thalamus',
      shortLabel: 'Thalamus',
      view: 'inside',
      domain: 'Relay & Gating',
      description: 'Central sensory-motor relay and pulvinar spatial-attention gating hub projecting to cortex.'
    },
    {
      id: 'brainstem',
      name: 'Brainstem & Pons',
      shortLabel: 'Brainstem',
      view: 'inside',
      domain: 'Alerting & Arousal',
      description: 'Reticular activating system and locus coeruleus driving phasic alerting and arousal readiness.'
    }
  ];

  // Editable research-backed game-to-skill and game-to-region ontology
  const GAME_BRAIN_MAPPINGS = {
    chimp: {
      comparisonGroup: 'Web benchmark cohort (N = 28,000+ runs)',
      metricLabel: 'Ordered spatial recall',
      skills: ['visuospatial_seq_span', 'visual_search_scan', 'visuomotor_speed'],
      regions: [
        { regionId: 'spl', weight: 0.80, hemisphere: 'bilateral', source: 'Corbetta & Shulman (2002); Inoue & Matsuzawa (2007)', rationale: 'Encodes parallel spatial coordinates of scattered numbered tiles (w = 0.80).' },
        { regionId: 'occipital', weight: 0.45, hemisphere: 'bilateral', source: 'Vogel et al. (2001)', rationale: 'Early visual cortex encodes iconic multi-digit spatial snapshots during brief <500 ms exposure (w = 0.45).' },
        { regionId: 'dlpfc', weight: 0.40, hemisphere: 'bilateral', source: 'Owen et al. (2005)', rationale: 'Maintains rapid spatial-numerical mappings across brief visual masking (w = 0.40).' },
        { regionId: 'fusiform', weight: 0.35, hemisphere: 'bilateral', source: 'Dehaene & Cohen (2011)', rationale: 'Ventral occipitotemporal cortex rapidly identifies numeral symbols across the array (w = 0.35).' }
      ]
    },
    nback: {
      comparisonGroup: 'Adult 2-back norms (Haatveit et al., 2010)',
      metricLabel: 'Target discrimination in the specific mode played',
      skills: ['wm_updating', 'sustained_monitoring'],
      regions: [
        { regionId: 'dlpfc', weight: 0.95, hemisphere: 'bilateral', source: 'Owen et al. (2005) NeuroImage meta-analysis', rationale: 'Core node for continuous working-memory updating and temporal tagging (w = 0.95).' },
        { regionId: 'spl', weight: 0.85, hemisphere: 'bilateral', source: 'Owen et al. (2005); Rottschy et al. (2012)', rationale: 'Supports attentional refreshing and spatial stream tracking in Dual/Quad modes (w = 0.85).' },
        { regionId: 'acc_presma', weight: 0.45, hemisphere: 'bilateral', source: 'Niendam et al. (2012)', rationale: 'Resolves lure interference from N-1 and N+1 distractors (w = 0.45).' },
        { regionId: 'basal_ganglia', weight: 0.30, hemisphere: 'bilateral', source: 'McNab & Klingberg (2008)', rationale: 'Filters relevant target updates into frontoparietal working memory (w = 0.30).' }
      ]
    },
    flanker: {
      comparisonGroup: 'Adult arrow-flanker norms (PMC9646795)',
      metricLabel: 'Incongruent vs. congruent cost',
      skills: ['distractor_filtering', 'visuomotor_speed'],
      regions: [
        { regionId: 'acc_presma', weight: 0.80, hemisphere: 'bilateral', source: 'Botvinick et al. (2001); Fan et al. (2005)', rationale: 'Detects response conflict triggered by incongruent flanking arrows (w = 0.80).' },
        { regionId: 'dlpfc', weight: 0.55, hemisphere: 'bilateral', source: 'Nee et al. (2007) Cogn. Affect. Behav. Neurosci.', rationale: 'Enforces top-down attentional focus on the central target arrow (w = 0.55).' },
        { regionId: 'vlpfc', weight: 0.35, hemisphere: 'bilateral', source: 'Aron et al. (2014)', rationale: 'Suppresses competing flanker-induced motor tendencies (w = 0.35).' }
      ]
    },
    gonogo: {
      comparisonGroup: 'Adult Go/No-Go norms (PMC11117662)',
      metricLabel: 'No-Go commission errors, interpreted alongside Go hits and RT',
      skills: ['response_restraint', 'sustained_monitoring', 'visuomotor_speed'],
      regions: [
        { regionId: 'vlpfc', weight: 0.80, hemisphere: 'right', source: 'Simmonds et al. (2008) NeuroImage', rationale: 'Right inferior frontal cortex (R IFG) brakes prepotent responses on infrequent No-Go cues (w = 0.80).' },
        { regionId: 'acc_presma', weight: 0.75, hemisphere: 'bilateral', source: 'Mostofsky & Simmonds (2008)', rationale: 'pre-SMA and dorsal ACC mediate rapid action selection vs. withholding (w = 0.75).' },
        { regionId: 'insula', weight: 0.50, hemisphere: 'bilateral', source: 'Swick et al. (2011) NeuroImage', rationale: 'Anterior insula relays salient No-Go cue detection to frontostriatal inhibition networks (w = 0.50).' },
        { regionId: 'basal_ganglia', weight: 0.40, hemisphere: 'bilateral', source: 'Aron & Poldrack (2006)', rationale: 'Frontostriatal indirect/hyperdirect pathways gate motor execution (w = 0.40).' }
      ]
    },
    melodytap: {
      comparisonGroup: 'Adult auditory-motor synchronization norms (Zatorre et al., 2002; Repp & Su, 2013)',
      metricLabel: 'Pitch sequence accuracy + inter-tap beat timing',
      skills: ['melodic_pitch_contour', 'left_hand_rhythm_motor', 'serial_order_recall'],
      regions: [
        { regionId: 'temporal_lang', weight: 0.85, hemisphere: 'right', source: 'Zatorre, Belin & Penhune (2002) TiCS', rationale: 'Right superior temporal gyrus encodes fine pitch contours and melodic intervals (w = 0.85).' },
        { regionId: 'motor_somato', weight: 0.75, hemisphere: 'left', source: 'Chen, Penhune & Zatorre (2008) J. Cogn. Neurosci.', rationale: 'Contralateral left primary sensorimotor cortex (M1/S1) executes right-hand tapping (w = 0.75).' },
        { regionId: 'acc_presma', weight: 0.60, hemisphere: 'bilateral', source: 'Grahn & Brett (2007); Chen et al. (2008)', rationale: 'SMA / pre-SMA serves as the primary internal beat and rhythm-timing generator (w = 0.60).' },
        { regionId: 'cerebellum', weight: 0.55, hemisphere: 'right', source: 'Ivry & Spencer (2004); Repp & Su (2013)', rationale: 'Ipsilateral right cerebellum calibrates millisecond inter-tap rhythm intervals (w = 0.55).' }
      ]
    },
    mentalrotation: {
      comparisonGroup: 'Adult chronometric rotation norms (Cooper & Shepard)',
      metricLabel: 'RT increase with rotation angle on correct trials',
      skills: ['mental_rotation_2d'],
      regions: [
        { regionId: 'spl', weight: 0.95, hemisphere: 'bilateral', source: 'Zacks (2008) J. Cogn. Neurosci. meta-analysis', rationale: 'SPL/IPS computes continuous analog spatial transformations across angular disparities (w = 0.95).' },
        { regionId: 'precuneus', weight: 0.55, hemisphere: 'bilateral', source: 'Cavanna & Trimble (2006) Brain', rationale: 'Precuneus supports visuospatial mental imagery during 2D character rotation (w = 0.55).' },
        { regionId: 'fef_premotor', weight: 0.45, hemisphere: 'bilateral', source: 'Kosslyn et al. (2001)', rationale: 'Dorsal premotor cortex simulates motor-assisted mental rotation of characters (w = 0.45).' }
      ]
    },
    number: {
      comparisonGroup: 'Digit span benchmark cohort (N = 24,000+ runs)',
      metricLabel: 'Forward digit recall',
      skills: ['phonological_span', 'serial_order_recall'],
      regions: [
        { regionId: 'ipl_tpj', weight: 0.75, hemisphere: 'left', source: 'Baddeley (2003) Nat. Rev. Neurosci.', rationale: 'Left supramarginal gyrus serves as the phonological short-term store (w = 0.75).' },
        { regionId: 'vlpfc', weight: 0.70, hemisphere: 'left', source: 'Paulesu et al. (1993) Nature', rationale: 'Left IFG / Broca’s area drives subvocal articulatory rehearsal of digit strings (w = 0.70).' },
        { regionId: 'dlpfc', weight: 0.25, hemisphere: 'left', source: 'Owen et al. (2000)', rationale: 'Left DLPFC chunks and organizes multi-digit sequences exceeding immediate span (w = 0.25).' },
        { regionId: 'cerebellum', weight: 0.20, hemisphere: 'bilateral', source: 'Marvel & Desmond (2010) Neuropsychol. Rev.', rationale: 'Cerebellum supports articulatory timing and inner-speech phonological rehearsal (w = 0.20).' }
      ]
    },
    objectlocation: {
      comparisonGroup: 'Adult spatial paired-associates norms (Burgess et al., 2002; Crane & Milner, 2005)',
      metricLabel: 'Object-to-grid location recall accuracy across 4–7 item loads',
      skills: ['object_location_binding', 'static_visuospatial'],
      regions: [
        { regionId: 'hippocampus_mtl', weight: 0.85, hemisphere: 'right', source: 'Burgess et al. (2002); Crane & Milner (2005) Neuropsychologia', rationale: 'Right hippocampus & parahippocampal gyrus bind distinct object identities to allocentric grid locations (w = 0.85).' },
        { regionId: 'precuneus', weight: 0.70, hemisphere: 'bilateral', source: 'Cavanna & Trimble (2006) Brain; Burgess et al. (2002)', rationale: 'Precuneus retrieves egocentric/allocentric visuospatial episodic context for object locations (w = 0.70).' },
        { regionId: 'spl', weight: 0.65, hemisphere: 'right', source: 'Todd & Marois (2004) Nature', rationale: 'Right SPL/IPS maintains spatial coordinate slots across the 4×4 array (w = 0.65).' },
        { regionId: 'temporal_lang', weight: 0.40, hemisphere: 'right', source: 'Ungerleider & Haxby (1994)', rationale: 'Right ventral occipitotemporal cortex encodes distinct visual object identities (w = 0.40).' },
        { regionId: 'fusiform', weight: 0.65, hemisphere: 'right', source: 'Kanwisher & Yovel (2006)', rationale: 'Fusiform gyrus binds detailed visual object/symbol forms to spatial coordinates (w = 0.65).' }
      ]
    },
    bimanual: {
      comparisonGroup: 'Adult asynchronous bimanual coordination norms (Swinnen, 2002; Kennerley et al., 2002)',
      metricLabel: 'Simultaneous dual-cursor on-target lock % across 3 × 12s rounds',
      skills: ['bimanual_inhibition', 'visuomotor_tracking'],
      regions: [
        { regionId: 'corpus_callosum', weight: 1.00, hemisphere: 'bilateral', source: 'Kennerley et al. (2002) Nat. Neurosci.; Eliassen et al. (2000)', rationale: 'Callosal motor fibers inhibit interhemispheric mirroring so left and right hands track unrelated trajectories simultaneously (w = 1.00).' },
        { regionId: 'motor_somato', weight: 0.70, hemisphere: 'bilateral', source: 'Swinnen (2002) Nat. Rev. Neurosci.', rationale: 'Bilateral M1/S1 independently drives left-hand WASD steering and right-hand pointer tracking (w = 0.70).' },
        { regionId: 'cerebellum', weight: 0.55, hemisphere: 'bilateral', source: 'Debaere et al. (2001) NeuroImage', rationale: 'Cerebellar networks coordinate asynchronous bimanual timing and continuous trajectory error correction (w = 0.55).' },
        { regionId: 'acc_presma', weight: 0.50, hemisphere: 'bilateral', source: 'Swinnen (2002); Sadato et al. (1997)', rationale: 'SMA-proper coordinates asynchronous bimanual motor timing across both hemispheres (w = 0.50).' },
        { regionId: 'spl', weight: 0.40, hemisphere: 'bilateral', source: 'Wenderoth et al. (2004)', rationale: 'Superior parietal lobule monitors two independent visuospatial target coordinates across both hemifields (w = 0.40).' }
      ]
    },
    prl: {
      comparisonGroup: 'Adult probabilistic reversal learning norms (Cools et al., 2002; Fellows & Farah, 2003)',
      metricLabel: 'Optimal 80/20 stimulus choice % across 60 trials & 3 reversals',
      skills: ['value_updating', 'reversal_flexibility'],
      regions: [
        { regionId: 'vmpfc', weight: 1.00, hemisphere: 'bilateral', source: 'Fellows & Farah (2003) Brain; O’Doherty et al. (2001)', rationale: 'Ventromedial / orbitofrontal cortex updates expected reward value when contingencies reverse (w = 1.00).' },
        { regionId: 'basal_ganglia', weight: 0.75, hemisphere: 'bilateral', source: 'Cools et al. (2002) J. Neurosci.', rationale: 'Ventral striatum computes reward prediction errors under noisy 80/20 feedback (w = 0.75).' },
        { regionId: 'amygdala', weight: 0.55, hemisphere: 'bilateral', source: 'Rygula et al. (2010)', rationale: 'Amygdala signals unexpected negative outcome shifts during probabilistic reversals (w = 0.55).' },
        { regionId: 'acc_presma', weight: 0.55, hemisphere: 'bilateral', source: 'Bush et al. (2002); Rushworth et al. (2007)', rationale: 'Anterior cingulate cortex monitors outcome volatility and signals when to switch strategies (w = 0.55).' },
        { regionId: 'vlpfc', weight: 0.40, hemisphere: 'right', source: 'Cools et al. (2002)', rationale: 'Right IFG inhibits perseverative selection of the previously rewarded stimulus (w = 0.40).' }
      ]
    },
    inspectiontime: {
      comparisonGroup: 'Adult Inspection Time (IT) perceptual speed norms (Deary et al., 2004, M = 58 ms, SD = 22 ms)',
      metricLabel: 'Backward-masked 2-alternative visual inspection threshold (ms)',
      skills: ['perceptual_speed', 'visual_encoding'],
      regions: [
        { regionId: 'occipital', weight: 0.95, hemisphere: 'bilateral', source: 'Deary & Stough (1996); Waiter et al. (2008)', rationale: 'Early visual cortex (V1–V4) rapidly encodes leg-length disparity before backward masking halts iconic memory (w = 0.95).' },
        { regionId: 'insula', weight: 0.65, hemisphere: 'bilateral', source: 'Deary et al. (2004) NeuroImage', rationale: 'Bilateral anterior insula tracks perceptual evidence accumulation under extreme temporal masking (w = 0.65).' },
        { regionId: 'spl', weight: 0.55, hemisphere: 'bilateral', source: 'Deary et al. (2004) NeuroImage', rationale: 'Superior parietal lobule performs rapid relative-length spatial comparison across brief exposures (w = 0.55).' },
        { regionId: 'acc_presma', weight: 0.45, hemisphere: 'bilateral', source: 'Deary et al. (2004) NeuroImage', rationale: 'Dorsal ACC / pre-SMA regulates attentional readiness during threshold-level micro-flashes (w = 0.45).' },
        { regionId: 'fef_premotor', weight: 0.35, hemisphere: 'bilateral', source: 'Waiter et al. (2008)', rationale: 'Frontal eye fields maintain central attentional readiness during brief micro-flashes (w = 0.35).' }
      ]
    },
    attentionalblink: {
      comparisonGroup: 'Adult RSVP Attentional Blink norms (Raymond et al., 1992; Marois et al., 2000)',
      metricLabel: 'T2 | T1 working-memory consolidation accuracy across Lag 2–7',
      skills: ['wm_updating', 'sustained_vigilance'],
      regions: [
        { regionId: 'spl', weight: 0.85, hemisphere: 'bilateral', source: 'Marois et al. (2000) Neuron', rationale: 'Superior parietal lobule & IPS limit capacity-bound T1→T2 consolidation during rapid streams (w = 0.85).' },
        { regionId: 'dlpfc', weight: 0.70, hemisphere: 'bilateral', source: 'Marcantoni et al. (2003)', rationale: 'Dorsolateral prefrontal cortex stabilizes T1 in working memory while gating T2 access (w = 0.70).' },
        { regionId: 'ipl_tpj', weight: 0.70, hemisphere: 'right', source: 'Shapiro et al. (2002)', rationale: 'Right TPJ mediates rapid temporal target re-engagement after blink recovery (w = 0.70).' },
        { regionId: 'insula', weight: 0.50, hemisphere: 'bilateral', source: 'Marois et al. (2004)', rationale: 'Anterior insula mediates the salience bottleneck during rapid T1–T2 target competition (w = 0.50).' },
        { regionId: 'occipital', weight: 0.45, hemisphere: 'bilateral', source: 'Vogel et al. (1998)', rationale: 'Visual cortex resolves rapid 10 Hz RSVP letter streams prior to consolidation bottleneck (w = 0.45).' },
        { regionId: 'pcc', weight: 0.25, hemisphere: 'bilateral', source: 'Weissman et al. (2006) Nat. Neurosci.', rationale: 'DMN/PCC deactivation prevents mind-wandering lapses during rapid 10 Hz consolidation (w = 0.25).' }
      ]
    },
    hick: {
      comparisonGroup: 'Adult Hick-Hyman Choice RT norms (Hick, 1952; Jensen, 2006, M = 115 ms/bit)',
      metricLabel: 'Information-entropy RT slope across 1, 2, and 3 bits (ms/bit)',
      skills: ['motor_speed', 'response_inhibition'],
      regions: [
        { regionId: 'acc_presma', weight: 0.70, hemisphere: 'bilateral', source: 'Nachev et al. (2008)', rationale: 'pre-SMA resolves competing S–R mappings as choice entropy increases from 2 to 8 keys (w = 0.70).' },
        { regionId: 'dlpfc', weight: 0.65, hemisphere: 'bilateral', source: 'Dux et al. (2006) Neuron', rationale: 'Prefrontal response-selection bottleneck scales latency with stimulus-response alternatives (w = 0.65).' },
        { regionId: 'spl', weight: 0.60, hemisphere: 'bilateral', source: 'Schumacher et al. (2003)', rationale: 'SPL/IPS executes spatial-to-finger S–R mapping across log2(n) choice alternatives (w = 0.60).' },
        { regionId: 'fef_premotor', weight: 0.55, hemisphere: 'bilateral', source: 'Dux et al. (2006)', rationale: 'Premotor cortex prepares competing finger response programs across choice sets (w = 0.55).' },
        { regionId: 'motor_somato', weight: 0.55, hemisphere: 'bilateral', source: 'Jensen (2006)', rationale: 'Bilateral sensorimotor cortex executes rapid 8-finger home-row responses (w = 0.55).' },
        { regionId: 'basal_ganglia', weight: 0.55, hemisphere: 'bilateral', source: 'Bogacz et al. (2010)', rationale: 'Striatal action-gating thresholds scale with the number of competing alternatives (w = 0.55).' }
      ]
    },
    bart: {
      comparisonGroup: 'Adult BART risk-calibration norms (Lejuez et al., 2002; Paulus et al., 2003)',
      metricLabel: 'Total banked points across 15 balloons (optimal EV = 16 pumps)',
      skills: ['value_updating', 'response_inhibition'],
      regions: [
        { regionId: 'insula', weight: 0.95, hemisphere: 'bilateral', source: 'Paulus et al. (2003) NeuroImage; Kuhnen & Knutson (2005)', rationale: 'Anterior insula tracks escalating pop uncertainty and loss anticipation across successive pumps (w = 0.95).' },
        { regionId: 'acc_presma', weight: 0.80, hemisphere: 'bilateral', source: 'Brown & Braver (2007)', rationale: 'Dorsal ACC signals escalating risk conflict as balloon volume approaches threshold (w = 0.80).' },
        { regionId: 'basal_ganglia', weight: 0.70, hemisphere: 'bilateral', source: 'Rao et al. (2008) NeuroImage', rationale: 'Ventral striatum encodes incremental reward anticipation and risk-value scaling on each pump (w = 0.70).' },
        { regionId: 'vmpfc', weight: 0.65, hemisphere: 'bilateral', source: 'Fecteau et al. (2007)', rationale: 'vmPFC / OFC weighs cumulative expected reward against catastrophic burst risk (w = 0.65).' },
        { regionId: 'dlpfc', weight: 0.50, hemisphere: 'bilateral', source: 'Fecteau et al. (2007); Rao et al. (2008)', rationale: 'DLPFC mediates top-down risk-control and strategic cashing-out decisions (w = 0.50).' },
        { regionId: 'amygdala', weight: 0.30, hemisphere: 'bilateral', source: 'De Martino et al. (2006) Science', rationale: 'Amygdala provides secondary arousal sensitivity to potential burst loss (w = 0.30).' }
      ]
    },
    ospan: {
      comparisonGroup: 'Adult Automated O-Span norms (Redick et al., 2012, N = 6,217)',
      metricLabel: 'Letter recall with adequate arithmetic accuracy',
      skills: ['dual_task_maintenance', 'serial_order_recall', 'wm_updating'],
      regions: [
        { regionId: 'dlpfc', weight: 0.85, hemisphere: 'bilateral', source: 'Kane & Engle (2002); Osaka et al. (2003)', rationale: 'Coordinates executive attention between arithmetic verification and letter maintenance (w = 0.85).' },
        { regionId: 'spl', weight: 0.65, hemisphere: 'bilateral', source: 'Rottschy et al. (2012)', rationale: 'SPL/IPS supports attentional refreshing across interleaved processing steps (w = 0.65).' },
        { regionId: 'vlpfc', weight: 0.45, hemisphere: 'left', source: 'Unsworth et al. (2005)', rationale: 'Left IFG drives subvocal rehearsal of target consonants during math verification (w = 0.45).' },
        { regionId: 'ipl_tpj', weight: 0.40, hemisphere: 'left', source: 'Unsworth et al. (2005)', rationale: 'Left supramarginal gyrus maintains phonological letter traces across distractions (w = 0.40).' },
        { regionId: 'acc_presma', weight: 0.35, hemisphere: 'bilateral', source: 'Osaka et al. (2003) NeuroImage', rationale: 'Supports dual-task resource allocation and interference control (w = 0.35).' }
      ]
    },
    posner: {
      comparisonGroup: 'Adult spatial cueing norms (PMC7377885, N = 94)',
      metricLabel: 'Valid-cue benefit and invalid-cue cost',
      skills: ['covert_orienting', 'visuomotor_speed'],
      regions: [
        { regionId: 'spl', weight: 0.85, hemisphere: 'bilateral', source: 'Corbetta & Shulman (2002) Nat. Rev. Neurosci.', rationale: 'SPL/IPS shifts covert spatial attention following central cues during orienting (w = 0.85).' },
        { regionId: 'fef_premotor', weight: 0.80, hemisphere: 'bilateral', source: 'Hopfinger et al. (2000)', rationale: 'FEF maintains spatial attention priority at the cued peripheral box (w = 0.80).' },
        { regionId: 'ipl_tpj', weight: 0.75, hemisphere: 'right', source: 'Corbetta et al. (2008)', rationale: 'Right TPJ disengages and reorients attention on invalid-cue cost trials (w = 0.75).' }
      ]
    },
    reaction: {
      comparisonGroup: 'Woods et al. (2015) true physiological RT norms (N = 1,469; M = 213 ms, SD = 28 ms)',
      metricLabel: 'Simple visual RT',
      skills: ['visuomotor_speed', 'sustained_monitoring'],
      regions: [
        { regionId: 'motor_somato', weight: 0.60, hemisphere: 'bilateral', source: 'Naito et al. (2000)', rationale: 'Sensorimotor cortex triggers immediate corticospinal motor output upon onset (w = 0.60).' },
        { regionId: 'occipital', weight: 0.50, hemisphere: 'bilateral', source: 'Thorpe et al. (1996)', rationale: 'Visual cortex rapidly detects global luminance/color shift from red to green (w = 0.50).' },
        { regionId: 'thalamus', weight: 0.40, hemisphere: 'bilateral', source: 'Fan et al. (2005)', rationale: 'Thalamocortical relay gates phasic alerting signals to visual and motor cortices (w = 0.40).' },
        { regionId: 'cerebellum', weight: 0.30, hemisphere: 'bilateral', source: 'Ivry & Spencer (2004)', rationale: 'Cerebellum tracks variable foreperiod timing to prime readiness (w = 0.30).' },
        { regionId: 'brainstem', weight: 0.30, hemisphere: 'bilateral', source: 'Aston-Jones & Cohen (2005)', rationale: 'Reticular activating system and locus coeruleus drive phasic alerting readiness (w = 0.30).' }
      ]
    },
    sequence: {
      comparisonGroup: 'Spatial sequence benchmark cohort (N = 36,000+ runs)',
      metricLabel: 'Ordered spatial sequence recall',
      skills: ['spatiotemporal_seq', 'visuospatial_seq_span'],
      regions: [
        { regionId: 'spl', weight: 0.80, hemisphere: 'bilateral', source: 'Toepper et al. (2010)', rationale: 'SPL/IPS tracks sequential Corsi-style spatial transitions across the 3×3 grid (w = 0.80).' },
        { regionId: 'dlpfc', weight: 0.50, hemisphere: 'bilateral', source: 'Bor et al. (2003) Neuron', rationale: 'Chunks sequential spatial steps into structured working-memory representations (w = 0.50).' },
        { regionId: 'fef_premotor', weight: 0.50, hemisphere: 'bilateral', source: 'Postle et al. (2000)', rationale: 'Frontal eye fields rehearse sequential oculomotor vectors across Corsi locations (w = 0.50).' },
        { regionId: 'hippocampus_mtl', weight: 0.35, hemisphere: 'right', source: 'Toepper et al. (2010)', rationale: 'Right MTL binds temporal order to spatial grid sequences (w = 0.35).' }
      ]
    },
    shepardmetzler: {
      comparisonGroup: 'Adult Shepard & Metzler (1971) 3D Mental Rotation norms (M = 4.2 ms/deg, SD = 1.6)',
      metricLabel: '3D 10-cube angular disparity RT slope across 0°–160° (ms/deg)',
      skills: ['mental_rotation', 'static_visuospatial'],
      regions: [
        { regionId: 'spl', weight: 1.00, hemisphere: 'bilateral', source: 'Cohen et al. (1996) Brain; Zacks (2008)', rationale: 'Superior parietal lobule & IPS execute continuous volumetric 3D mental rotation (w = 1.00).' },
        { regionId: 'precuneus', weight: 0.65, hemisphere: 'bilateral', source: 'Cavanna & Trimble (2006) Brain', rationale: 'Medial parietal precuneus builds and inspects 3D spatial object imagery (w = 0.65).' },
        { regionId: 'fef_premotor', weight: 0.60, hemisphere: 'bilateral', source: 'Kosslyn et al. (2001)', rationale: 'Premotor cortex simulates motor-assisted 3D object rotation imagery (w = 0.60).' },
        { regionId: 'occipital', weight: 0.50, hemisphere: 'bilateral', source: 'Podzebenko et al. (2002)', rationale: 'Extrastriate visual cortex resolves 3D isometric occlusion and arm-segment depth (w = 0.50).' },
        { regionId: 'fusiform', weight: 0.40, hemisphere: 'bilateral', source: 'Zacks (2008)', rationale: 'Ventral temporal / fusiform cortex extracts 3D structural junctions for comparison (w = 0.40).' },
        { regionId: 'dlpfc', weight: 0.35, hemisphere: 'bilateral', source: 'Zacks (2008)', rationale: 'DLPFC maintains orthogonal 3D arm-bend configurations during comparison (w = 0.35).' }
      ]
    },
    perspectivetaking: {
      comparisonGroup: 'Adult spatial perspective-taking norms (Kozhevnikov & Hegarty, 2001; M = 74%, SD = 16%)',
      metricLabel: '3D external viewpoint accuracy % & transformation RT',
      skills: ['mental_rotation', 'static_visuospatial'],
      regions: [
        { regionId: 'ipl_tpj', weight: 0.90, hemisphere: 'bilateral', source: 'Zacks & Michelon (2005) Psychon. Bull. Rev.', rationale: 'Temporoparietal junction (TPJ / IPL) computes egocentric viewpoint shifts to external camera angles (w = 0.90).' },
        { regionId: 'precuneus', weight: 0.80, hemisphere: 'bilateral', source: 'Cavanna & Trimble (2006) Brain', rationale: 'Medial parietal precuneus constructs and rotates allocentric 3D scene perspectives (w = 0.80).' },
        { regionId: 'spl', weight: 0.75, hemisphere: 'bilateral', source: 'Lambrey et al. (2012)', rationale: 'Superior parietal lobule transforms 3D block-array coordinates across viewing axes (w = 0.75).' },
        { regionId: 'dlpfc', weight: 0.45, hemisphere: 'bilateral', source: 'Zacks & Michelon (2005)', rationale: 'DLPFC inhibits the default egocentric camera view when judging from opposite/side arrows (w = 0.45).' },
        { regionId: 'occipital', weight: 0.40, hemisphere: 'bilateral', source: 'Podzebenko et al. (2002)', rationale: 'Extrastriate visual cortex resolves 3D block occlusion and front-to-back depth ordering (w = 0.40).' }
      ]
    },
    paperfolding: {
      comparisonGroup: 'Adult ETS Paper Folding (VZ-2) norms (Ekstrom et al., 1976; M = 68%, SD = 18%)',
      metricLabel: 'Sequential paper-unfolding hole-pattern accuracy %',
      skills: ['mental_rotation', 'static_visuospatial'],
      regions: [
        { regionId: 'spl', weight: 0.95, hemisphere: 'bilateral', source: 'Milivojevic et al. (2009) J. Cogn. Neurosci.', rationale: 'Superior parietal lobule & IPS execute sequential spatial reflection transformations (w = 0.95).' },
        { regionId: 'precuneus', weight: 0.75, hemisphere: 'bilateral', source: 'Cavanna & Trimble (2006) Brain', rationale: 'Medial parietal precuneus simulates multi-step unfolding imagery across fold lines (w = 0.75).' },
        { regionId: 'dlpfc', weight: 0.65, hemisphere: 'bilateral', source: 'Milivojevic et al. (2009)', rationale: 'DLPFC maintains intermediate fold states in working memory during reverse unfolding (w = 0.65).' },
        { regionId: 'fef_premotor', weight: 0.55, hemisphere: 'bilateral', source: 'Kosslyn et al. (2001)', rationale: 'Premotor cortex simulates motor-guided folding actions along crease axes (w = 0.55).' },
        { regionId: 'occipital', weight: 0.45, hemisphere: 'bilateral', source: 'Milivojevic et al. (2009)', rationale: 'Visual cortex extracts bilateral symmetry and hole-array configurations (w = 0.45).' }
      ]
    },
    stopsignal: {
      comparisonGroup: 'Adult SSRT norms (Friedman et al., 2016, N = 735)',
      metricLabel: 'Valid stop-signal reaction time (SSRT)',
      skills: ['action_cancellation', 'visuomotor_speed'],
      regions: [
        { regionId: 'vlpfc', weight: 1.00, hemisphere: 'right', source: 'Aron, Robbins & Poldrack (2014) TiCS', rationale: 'Right IFG initiates rapid stopping once the delayed red stop signal appears (w = 1.00).' },
        { regionId: 'acc_presma', weight: 0.95, hemisphere: 'bilateral', source: 'Sharp et al. (2010) J. Neurosci.', rationale: 'pre-SMA interacts with rIFG to halt initiated motor commands (w = 0.95).' },
        { regionId: 'basal_ganglia', weight: 0.85, hemisphere: 'bilateral', source: 'Aron & Poldrack (2006) J. Neurosci.', rationale: 'Subthalamic nucleus (STN) & basal ganglia hyperdirect loop cancels motor drive (w = 0.85).' },
        { regionId: 'insula', weight: 0.65, hemisphere: 'right', source: 'Cai et al. (2014) J. Neurosci.', rationale: 'Right anterior insula co-activates with rIFG and STN as a core stop-signal salience relay (w = 0.65).' }
      ]
    },
    stroop: {
      comparisonGroup: 'Adult 4-choice Stroop norms (Friedman et al., 2016, N = 737)',
      metricLabel: 'Incongruent vs. congruent cost',
      skills: ['semantic_conflict', 'distractor_filtering'],
      regions: [
        { regionId: 'acc_presma', weight: 0.85, hemisphere: 'bilateral', source: 'MacDonald et al. (2000) Science', rationale: 'ACC/pre-SMA detects conflict between automatic word reading and ink naming (w = 0.85).' },
        { regionId: 'dlpfc', weight: 0.65, hemisphere: 'bilateral', source: 'MacDonald et al. (2000); Kerns et al. (2004)', rationale: 'DLPFC biases processing toward task-relevant ink color goals (w = 0.65).' },
        { regionId: 'vlpfc', weight: 0.50, hemisphere: 'left', source: 'Nee et al. (2007)', rationale: 'Left IFG resolves lexical-semantic interference during color-word competition (w = 0.50).' }
      ]
    },
    taskswitching: {
      comparisonGroup: 'Adult Number-Letter norms (Friedman et al., 2016, N = 748)',
      metricLabel: 'Switch vs. repeat cost',
      skills: ['cognitive_shifting', 'alternating_num_letter'],
      regions: [
        { regionId: 'vlpfc', weight: 0.85, hemisphere: 'left', source: 'Brass & von Cramon (2004); Derrfuss et al. (2005)', rationale: 'Left inferior frontal junction (IFJ / VLPFC) updates and reconfigures active task rules (w = 0.85).' },
        { regionId: 'spl', weight: 0.75, hemisphere: 'bilateral', source: 'Wager et al. (2004) NeuroImage', rationale: 'SPL/IPS shifts spatial-attentional focus between top and bottom grid quadrants (w = 0.75).' },
        { regionId: 'acc_presma', weight: 0.65, hemisphere: 'bilateral', source: 'Kim et al. (2012) Hum. Brain Mapp.', rationale: 'pre-SMA / ACC coordinates rapid task-set reconfiguration and response-rule switching (w = 0.65).' },
        { regionId: 'dlpfc', weight: 0.45, hemisphere: 'bilateral', source: 'Braver et al. (2003); Monsell (2003)', rationale: 'Maintains active task-set goals across rule transitions (w = 0.45).' },
        { regionId: 'basal_ganglia', weight: 0.35, hemisphere: 'bilateral', source: 'Cools et al. (2004)', rationale: 'Facilitates flexible gating when task rules switch across consecutive trials (w = 0.35).' },
        { regionId: 'insula', weight: 0.35, hemisphere: 'right', source: 'Dosenbach et al. (2006)', rationale: 'Right anterior insula signals salient rule transitions between parity and vowel/consonant sets (w = 0.35).' }
      ]
    },
    temporalreproduction: {
      comparisonGroup: 'Approx. adult interval timing norms (M = 24.0% error, SD = 8.5%; CV M = 0.18, SD = 0.06)',
      metricLabel: 'Mean absolute % timing error & CV across 450 ms – 3.5 s intervals',
      skills: ['interval_timing', 'sustained_monitoring'],
      regions: [
        { regionId: 'basal_ganglia', weight: 0.95, hemisphere: 'bilateral', source: 'Buhusi & Meck (2005) Nat. Rev. Neurosci.', rationale: 'Striatal dopamine-modulated internal clock paces supra-second intervals (1.4–3.5 s) (w = 0.95).' },
        { regionId: 'acc_presma', weight: 0.85, hemisphere: 'bilateral', source: 'Macar et al. (2002) Exp. Brain Res.', rationale: 'SMA / pre-SMA serves as the temporal accumulator tracking elapsed duration (w = 0.85).' },
        { regionId: 'cerebellum', weight: 0.80, hemisphere: 'bilateral', source: 'Ivry & Spencer (2004) Curr. Opin. Neurobiol.', rationale: 'Cerebellum governs automatic millisecond precision on sub-second intervals (<1,000 ms) (w = 0.80).' },
        { regionId: 'dlpfc', weight: 0.55, hemisphere: 'right', source: 'Lewis & Miall (2003)', rationale: 'Right DLPFC holds target duration in working memory while resisting distractor-digit interference (w = 0.55).' },
        { regionId: 'insula', weight: 0.40, hemisphere: 'bilateral', source: 'Craig (2009)', rationale: 'Anterior insula integrates subjective bodily time awareness during reproduction (w = 0.40).' }
      ]
    },
    aim: {
      comparisonGroup: 'Estimated from public Human Benchmark profiles (P50 ≈ 459 ms, P90 ≈ 345 ms)',
      metricLabel: 'Mean time per target (ms/target) across 30 hits',
      skills: ['visuomotor_speed', 'hand_eye_coordination'],
      regions: [
        { regionId: 'cerebellum', weight: 0.90, hemisphere: 'bilateral', source: 'Miall & Wolpert (1996)', rationale: 'Cerebellar forward models calibrate rapid ballistic endpoints and correct visuomotor aiming errors (w = 0.90).' },
        { regionId: 'ppc', weight: 0.85, hemisphere: 'bilateral', source: 'Andersen & Buneo (2002)', rationale: 'Posterior parietal cortex transforms retinal target coordinates into hand-centered reaching plans (w = 0.85).' },
        { regionId: 'basal_ganglia', weight: 0.65, hemisphere: 'bilateral', source: 'Turner & Desmurget (2010)', rationale: 'Basal ganglia regulate movement vigor and speed-accuracy scaling across repeated ballistic clicks (w = 0.65).' }
      ]
    },
    toweroflondon: {
      comparisonGroup: 'Adult ToL norms (Culbertson & Zillmer, 2001)',
      metricLabel: 'Planning accuracy / excess moves',
      skills: ['lookahead_planning', 'dual_task_maintenance'],
      regions: [
        { regionId: 'dlpfc', weight: 0.95, hemisphere: 'bilateral', source: 'Newman et al. (2003); van den Heuvel et al. (2003)', rationale: 'Mid-DLPFC generates multi-step look-ahead move trees and resolves sub-goal conflicts (w = 0.95).' },
        { regionId: 'ba10', weight: 0.75, hemisphere: 'bilateral', source: 'Koechlin et al. (1999) Nature; Burgess et al. (2007)', rationale: 'Frontopolar cortex (BA10) coordinates cognitive branching and subgoal trees during 4–7 move planning (w = 0.75).' },
        { regionId: 'spl', weight: 0.60, hemisphere: 'bilateral', source: 'van den Heuvel et al. (2003)', rationale: 'Posterior parietal cortex (SPL/IPS) simulates visuospatial ball configurations (w = 0.60).' },
        { regionId: 'basal_ganglia', weight: 0.50, hemisphere: 'bilateral', source: 'Dagher et al. (1999) Brain', rationale: 'Frontostriatal loops sequence intermediate moves toward the goal arrangement (w = 0.50).' }
      ]
    },
    trailmaking: {
      comparisonGroup: 'Adult TMT B−A norms (Tombaugh, 2004)',
      metricLabel: 'Part A completion time & Part B switching cost (B − A)',
      skills: ['visual_search_scan', 'alternating_num_letter', 'ordered_sequence_follow', 'visuomotor_speed'],
      regions: [
        { regionId: 'spl', weight: 0.85, hemisphere: 'bilateral', source: 'Jacobson et al. (2011)', rationale: 'SPL/IPS maps spatial layout during Part A (w = 0.50) and Part B switching (w = 0.35).' },
        { regionId: 'dlpfc', weight: 0.65, hemisphere: 'bilateral', source: 'Zakzanis et al. (2005) JINS', rationale: 'Coordinates alternating number-letter set-shifting during Part B (w = 0.65).' },
        { regionId: 'fef_premotor', weight: 0.45, hemisphere: 'bilateral', source: 'Allen et al. (2011)', rationale: 'Guides rapid visual search saccades during Part A scanning (w = 0.45).' },
        { regionId: 'vlpfc', weight: 0.40, hemisphere: 'left', source: 'Moll et al. (2002)', rationale: 'Left IFG supports sequential alphanumeric tracking during Part B (w = 0.40).' },
        { regionId: 'motor_somato', weight: 0.30, hemisphere: 'bilateral', source: 'Zakzanis et al. (2005)', rationale: 'Sensorimotor cortex drives rapid pointer/tap trajectories during Part A (w = 0.30).' }
      ]
    },
    ufov: {
      comparisonGroup: 'Adult UFOV Subtest 2/3 norms (Edwards et al., 2006)',
      metricLabel: 'Exposure threshold for center identification plus peripheral localization',
      skills: ['divided_visual_attention', 'visual_search_scan', 'visuomotor_speed'],
      regions: [
        { regionId: 'spl', weight: 0.80, hemisphere: 'bilateral', source: 'Scalf et al. (2007) Neuropsychology', rationale: 'SPL/IPS expands the spatial spotlight across central and peripheral fields (w = 0.80).' },
        { regionId: 'fef_premotor', weight: 0.70, hemisphere: 'bilateral', source: 'Corbetta & Shulman (2002)', rationale: 'FEF allocates parallel attentional priority across radial spokes (w = 0.70).' },
        { regionId: 'occipital', weight: 0.50, hemisphere: 'bilateral', source: 'Owsley et al. (1998); Ball et al. (2002)', rationale: 'Visual cortex extracts rapid form and peripheral features prior to masking (w = 0.50).' },
        { regionId: 'thalamus', weight: 0.45, hemisphere: 'bilateral', source: 'Saalmann et al. (2012) Science', rationale: 'Pulvinar nucleus of the thalamus gates divided spatial attention across central and peripheral fields (w = 0.45).' },
        { regionId: 'dlpfc', weight: 0.35, hemisphere: 'bilateral', source: 'Scalf et al. (2007)', rationale: 'Coordinates dual-task central discrimination and peripheral localization (w = 0.35).' }
      ]
    },
    verbal: {
      comparisonGroup: 'Verbal recognition cohort (N = 25,000+ runs)',
      metricLabel: 'Old/new word discrimination',
      skills: ['verbal_recognition'],
      regions: [
        { regionId: 'temporal_lang', weight: 0.65, hemisphere: 'left', source: 'Binder et al. (2009)', rationale: 'Left temporal cortex processes lexical and semantic word representations (w = 0.65).' },
        { regionId: 'hippocampus_mtl', weight: 0.65, hemisphere: 'left', source: 'Squire et al. (2004); Diana et al. (2007)', rationale: 'Left medial temporal lobe distinguishes studied words from novel foils (w = 0.65).' },
        { regionId: 'precuneus', weight: 0.50, hemisphere: 'bilateral', source: 'Wagner et al. (2005) Trends Cogn. Sci.', rationale: 'Posterior medial precuneus supports episodic old/new recognition memory retrieval (w = 0.50).' },
        { regionId: 'vlpfc', weight: 0.40, hemisphere: 'left', source: 'Wagner et al. (1998) Science', rationale: 'Left IFG supports deep semantic encoding and recognition familiarity evaluation (w = 0.40).' }
      ]
    },
    visual: {
      comparisonGroup: 'Visual pattern memory cohort (N = 26,000+ runs)',
      metricLabel: 'Grid-pattern recall accuracy',
      skills: ['static_visuospatial'],
      regions: [
        { regionId: 'spl', weight: 0.85, hemisphere: 'bilateral', source: 'Todd & Marois (2004) Nature', rationale: 'SPL/IPS encodes simultaneous multi-item visual grid arrays (w = 0.85).' },
        { regionId: 'fusiform', weight: 0.70, hemisphere: 'right', source: 'Grill-Spector et al. (2001)', rationale: 'Ventral occipitotemporal / fusiform cortex encodes holistic grid configurations (w = 0.70).' },
        { regionId: 'occipital', weight: 0.55, hemisphere: 'bilateral', source: 'Harrison & Tong (2009)', rationale: 'Visual cortex retains sensory pattern traces across the retention delay (w = 0.55).' },
        { regionId: 'dlpfc', weight: 0.40, hemisphere: 'bilateral', source: 'Courtney et al. (1998)', rationale: 'Maintains high-load grid configurations in active working memory (w = 0.40).' }
      ]
    },
    visualsearch: {
      comparisonGroup: 'Adult conjunction search norms (Wolfe, 1998)',
      metricLabel: 'RT increase per added distractor on correct trials',
      skills: ['conjunction_search', 'visual_search_scan'],
      regions: [
        { regionId: 'spl', weight: 0.85, hemisphere: 'bilateral', source: 'Donner et al. (2000); Nobre et al. (2003)', rationale: 'SPL/IPS guides serial spatial shifts across rotated T and L distractors (w = 0.85).' },
        { regionId: 'fef_premotor', weight: 0.80, hemisphere: 'bilateral', source: 'Corbetta et al. (1995)', rationale: 'FEF controls covert and overt visual search scanning across set sizes (w = 0.80).' },
        { regionId: 'occipital', weight: 0.45, hemisphere: 'bilateral', source: 'Treisman & Gelade (1980)', rationale: 'Visual cortex binds T-junction line features during discrimination (w = 0.45).' }
      ]
    },
    visualtracking: {
      comparisonGroup: 'Adult MOT capacity norms (Pylyshyn & Storm, 1988; Alvarez & Franconeri, 2007)',
      metricLabel: 'Tracking accuracy across target loads',
      skills: ['multifocal_tracking', 'sustained_monitoring'],
      regions: [
        { regionId: 'spl', weight: 1.00, hemisphere: 'bilateral', source: 'Culham et al. (1998) J. Neurophysiol.; Howe et al. (2009)', rationale: 'SPL/IPS maintains continuous spatial indices for multiple moving targets (w = 1.00).' },
        { regionId: 'fef_premotor', weight: 0.75, hemisphere: 'bilateral', source: 'Jovicich et al. (2001) J. Cogn. Neurosci.', rationale: 'FEF updates dynamic attentional pointers along moving trajectories (w = 0.75).' },
        { regionId: 'occipital', weight: 0.70, hemisphere: 'bilateral', source: 'Culham et al. (2001)', rationale: 'Extrastriate motion cortex (MT+/V5) tracks continuous object velocity vectors (w = 0.70).' },
        { regionId: 'dlpfc', weight: 0.35, hemisphere: 'bilateral', source: 'Tomasi et al. (2004)', rationale: 'Sustains multifocal attentional load and suppresses identical moving distractors (w = 0.35).' }
      ]
    }
  };

  const brainMapState = {
    activeTab: 'table', // 'table' | 'brain'
    mode: 'game', // 'game' (default) | 'region'
    view: 'outside', // 'outside' | 'inside'
    hemisphere: 'left', // 'left' | 'right'
    selectedGameId: 'attentionalblink',
    selectedRegionId: 'dlpfc'
  };

  function getComparableGamePercentile(taskId) {
    const mapCfg = GAME_BRAIN_MAPPINGS[taskId];
    if (mapCfg && mapCfg.excludeFromColorScale) return null;

    const row = getTaskScoreRowData(taskId);
    if (!row || !row.completed) return null;
    const bestPctRaw = row.bestPercentile || row.percentile;
    if (!bestPctRaw || bestPctRaw === '—') return null;
    const parsed = parseFloat(String(bestPctRaw).replace('%', ''));
    return Number.isFinite(parsed) ? parsed : null;
  }

  function computeRegionStats(regionId, hemisphere = brainMapState.hemisphere) {
    const linkedEntries = [];
    for (const task of TASKS_CATALOG) {
      const mapping = GAME_BRAIN_MAPPINGS[task.id];
      if (!mapping || !Array.isArray(mapping.regions)) continue;
      const link = mapping.regions.find((r) => r.regionId === regionId);
      if (!link) continue;
      if (hemisphere && link.hemisphere !== 'bilateral' && link.hemisphere !== hemisphere) continue;

      const row = getTaskScoreRowData(task.id);
      const pct = getComparableGamePercentile(task.id);
      linkedEntries.push({
        task,
        link,
        mapping,
        row,
        comparablePercentile: pct
      });
    }

    // Weighted average across linked games with an eligible percentile and weight > 0
    const weightedEntries = linkedEntries.filter(
      (e) => e.comparablePercentile !== null && (e.link.weight ?? 1) > 0
    );

    const totalWeight = weightedEntries.reduce((acc, e) => acc + (e.link.weight ?? 1), 0);
    const weightedSum = weightedEntries.reduce(
      (acc, e) => acc + e.comparablePercentile * (e.link.weight ?? 1),
      0
    );

    const avgPercentile = totalWeight > 0
      ? weightedSum / totalWeight
      : null;

    return {
      linkedEntries,
      contributingCount: weightedEntries.length,
      avgPercentile
    };
  }

  const HEMISPHERE_REGION_OVERRIDES = {
    dlpfc: {
      left: { name: 'Left Dorsolateral Prefrontal Cortex (Left DLPFC)', description: 'Drives rule-set reconfiguration, multi-step look-ahead planning, sequential alphanumeric switching, and top-down Stroop color-goal biasing.' },
      right: { name: 'Right Dorsolateral Prefrontal Cortex (Right DLPFC)', description: 'Maintains high-load visuospatial configurations, chunks spatial sequences, and sustains attentional vigilance across trials.' }
    },
    vlpfc: {
      left: { name: 'Left Ventrolateral Prefrontal / Broca’s Area (Left IFG)', description: 'Controls subvocal articulatory rehearsal, phonological digit/letter maintenance, and lexical-semantic conflict resolution.' },
      right: { name: 'Right Ventrolateral Prefrontal Cortex (Right IFG)', description: 'Primary motor braking hub responsible for cancelling initiated actions (Stop-Signal) and restraining prepotent responses (Go / No-Go).' }
    },
    motor_somato: {
      left: { name: 'Left Primary Sensorimotor Cortex (Left M1 / S1)', description: 'Executes rapid corticospinal motor output and keypress responses during raw visuomotor speed tasks.' },
      right: { name: 'Right Primary Sensorimotor Cortex (Right M1 / S1)', description: 'Executes rapid corticospinal motor output and keypress responses during raw visuomotor speed tasks.' }
    },
    spl: {
      left: { name: 'Left Superior Parietal Lobule (Left SPL)', description: 'Coordinates dorsal attentional shifts, quadrant rule transitions, and spatial search guidance.' },
      right: { name: 'Right Superior Parietal Lobule (Right SPL)', description: 'Dominant for 2D mental spatial rotation, parallel coordinate encoding, and serial visuospatial search arrays.' }
    },
    ipl_tpj: {
      left: { name: 'Left Inferior Parietal / Supramarginal Gyrus (Left IPL)', description: 'Houses the phonological short-term store for digit span and dual-task Operation Span letter rehearsal.' },
      right: { name: 'Right Temporoparietal Junction (Right TPJ)', description: 'Ventral attention hub that disengages and reorients focus when spatial cues are invalid.' }
    },
    temporal_lang: {
      left: { name: 'Left Lateral Temporal & Ventral Visual-Semantic Cortex', description: 'Stores lexical word representations, verbal recognition familiarity, and ventral-stream object-form discrimination.' },
      right: { name: 'Right Lateral Temporal & Ventral Visual-Form Cortex', description: 'Processes rapid ventral-stream visual object geometry and silhouette discrimination under brief exposure.' }
    },
    spl: {
      left: { name: 'Left Superior Parietal Lobule (Left SPL)', description: 'Coordinates dorsal attentional shifts, quadrant rule transitions, and spatial search guidance.' },
      right: { name: 'Right Superior Parietal Lobule (Right SPL)', description: 'Dominant for 2D mental spatial rotation, parallel coordinate encoding, and serial visuospatial search arrays.' }
    },
    ipl_tpj: {
      left: { name: 'Left Inferior Parietal / Supramarginal Gyrus (Left IPL)', description: 'Houses the phonological short-term store for digit span and dual-task Operation Span letter rehearsal.' },
      right: { name: 'Right Temporoparietal Junction (Right TPJ)', description: 'Ventral attention hub that disengages and reorients focus when spatial cues are invalid.' }
    },
    temporal_lang: {
      left: { name: 'Left Lateral Temporal & Semantic Cortex', description: 'Stores lexical word representations, verbal recognition familiarity, and automatic concept-valence associations.' },
      right: { name: 'Right Lateral Temporal Cortex', description: 'Secondary bilateral semantic/perceptual processing; primary lexical-semantic task links are left-lateralized.' }
    },
    hippocampus_mtl: {
      left: { name: 'Left Hippocampus & Medial Temporal Lobe', description: 'Specializes in verbal episodic word recognition and distinguishing studied words from novel foils.' },
      right: { name: 'Right Hippocampus & Medial Temporal Lobe', description: 'Binds spatial tile locations and temporal order across multi-step spatial sequences.' }
    }
  };

  function getHemisphereRegionMeta(region, hemisphere) {
    const override = HEMISPHERE_REGION_OVERRIDES[region.id]?.[hemisphere];
    const hemiPrefix = hemisphere === 'right' ? 'Right' : 'Left';
    return {
      name: override ? override.name : `${hemiPrefix} ${region.name}`,
      description: override ? override.description : region.description
    };
  }

  function percentileToRegionFill(avgPct) {
    if (avgPct === null || !Number.isFinite(avgPct)) {
      return '#4b5563'; // Gray when no eligible scores exist
    }
    const t = Math.max(0, Math.min(100, avgPct)) / 100;
    // 0th = Red (#ef4444) -> 50th = Yellow (#eab308) -> 100th = Green (#22c55e)
    const lerp = (a, b, u) => Math.round(a + (b - a) * u);
    let r, g, b;
    if (t < 0.5) {
      const u = t / 0.5;
      r = lerp(239, 234, u);
      g = lerp(68, 179, u);
      b = lerp(68, 8, u);
    } else {
      const u = (t - 0.5) / 0.5;
      r = lerp(234, 34, u);
      g = lerp(179, 197, u);
      b = lerp(8, 94, u);
    }
    return `rgb(${r}, ${g}, ${b})`;
  }

  function getRegionHighlightStyle(regionId) {
    const stats = computeRegionStats(regionId);

    if (brainMapState.mode === 'game') {
      const mapping = GAME_BRAIN_MAPPINGS[brainMapState.selectedGameId];
      const link = mapping && mapping.regions ? mapping.regions.find((r) => r.regionId === regionId) : null;
      const baseFill = percentileToRegionFill(stats.avgPercentile);
      const matchesSide = Boolean(link && (link.hemisphere === 'bilateral' || link.hemisphere === brainMapState.hemisphere));
      if (!matchesSide) {
        return {
          fill: baseFill,
          fillOpacity: 0.16,
          stroke: 'rgba(255,255,255,0.14)',
          strokeWidth: 1,
          badgeText: '',
          isHighlighted: false
        };
      }
      return {
        fill: baseFill,
        fillOpacity: 0.42,
        stroke: 'var(--btn-gold)',
        strokeWidth: 3,
        badgeText: link.hemisphere === 'bilateral' ? 'BILAT' : link.hemisphere.toUpperCase(),
        isHighlighted: true
      };
    }

    // 'region' mode: color all regions by percentile and outline the active region
    const isSelected = brainMapState.selectedRegionId === regionId;
    return {
      fill: percentileToRegionFill(stats.avgPercentile),
      fillOpacity: isSelected ? 0.92 : (stats.avgPercentile === null ? 0.56 : 0.78),
      stroke: isSelected ? 'var(--btn-gold)' : 'rgba(255, 255, 255, 0.26)',
      strokeWidth: isSelected ? 3 : 1.4,
      badgeText: stats.avgPercentile !== null ? `${Math.round(stats.avgPercentile)}%` : '—',
      isHighlighted: isSelected
    };
  }

  function renderBrainMapSvg() {
    if (!bmSvgContainer) return;
    const isOutside = brainMapState.view === 'outside';
    const isRight = brainMapState.hemisphere === 'right';
    const hemiTitle = isRight ? 'Right Hemisphere' : 'Left Hemisphere';
    bmCanvasSubtitle.textContent = isOutside
      ? `Lateral Cortical Surface · ${hemiTitle}`
      : `Medial Cutaway & Subcortical Structures · ${hemiTitle}`;

    // Gap-free, anatomically proportioned lateral cortex regions with angled sulci (Central, Sylvian, IPS) & shared outer contour
    const outsideRegions = [
      {
        id: 'ba10',
        label: 'BA10',
        lx: 91, ly: 122,
        fontSize: 9.5,
        d: 'M 68 140 C 68 104, 86 76, 114 64 L 114 178 C 86 176, 68 162, 68 140 Z'
      },
      {
        id: 'dlpfc',
        label: 'DLPFC',
        lx: 152, ly: 88,
        d: 'M 114 64 C 140 52, 166 48, 192 48 L 190 122 L 114 126 Z'
      },
      {
        id: 'vlpfc',
        label: 'VLPFC / IFG',
        lx: 151, ly: 153,
        fontSize: 9.2,
        d: 'M 114 126 L 190 122 L 190 166 L 168 182 C 144 184, 126 182, 114 178 Z'
      },
      {
        id: 'fef_premotor',
        label: 'FEF / PMC',
        lx: 209, ly: 96,
        fontSize: 7.4,
        d: 'M 192 48 C 208 46, 224 46, 240 47 L 218 154 L 190 166 L 190 122 Z'
      },
      {
        id: 'motor_somato',
        label: 'M1 / S1',
        lx: 251, ly: 96,
        fontSize: 9.0,
        d: 'M 240 47 C 256 48, 270 50, 284 54 L 258 144 L 218 154 Z'
      },
      {
        id: 'spl',
        label: 'SPL',
        lx: 318, ly: 82,
        d: 'M 284 54 C 324 60, 354 78, 372 108 L 268 104 Z'
      },
      {
        id: 'ipl_tpj',
        label: 'IPL / TPJ',
        lx: 316, ly: 132,
        fontSize: 9.6,
        d: 'M 268 104 L 372 108 L 352 162 L 258 144 Z'
      },
      {
        id: 'occipital',
        label: 'Visual',
        lx: 382, ly: 172,
        d: 'M 372 108 C 408 134, 416 184, 392 214 C 376 226, 356 228, 340 226 L 344 196 L 352 162 Z'
      },
      {
        id: 'temporal_lang',
        label: 'Temporal',
        lx: 256, ly: 176,
        fontSize: 9.8,
        d: 'M 168 182 L 190 166 L 218 154 L 258 144 L 352 162 L 344 196 L 160 204 C 156 196, 160 188, 168 182 Z'
      },
      {
        id: 'fusiform',
        label: 'Fusiform / ATL',
        lx: 254, ly: 216,
        fontSize: 9.0,
        d: 'M 160 204 L 344 196 L 340 226 C 288 238, 200 238, 168 220 C 160 214, 158 209, 160 204 Z'
      },
      {
        id: 'cerebellum',
        label: 'Cerebellum',
        lx: 342, ly: 256,
        d: 'M 284 234 C 306 232, 324 229, 340 226 C 360 228, 384 236, 390 255 C 392 274, 356 286, 314 282 C 288 278, 280 252, 284 234 Z'
      },
      {
        id: 'brainstem',
        label: 'Brainstem',
        lx: 263, ly: 256,
        fontSize: 7.4,
        d: 'M 243 234 L 284 234 C 277 240, 277 250, 282 260 L 284 284 L 252 284 L 248 258 C 238 248, 237 239, 243 234 Z'
      }
    ];

    // Medial & subcortical cutaway: shares exact outer cerebrum contour; Thalamus, Basal Ganglia, Insula, Amygdala, Hippocampus cleanly separated
    const insideRegions = [
      {
        id: 'ba10',
        label: 'BA10',
        lx: 91, ly: 116,
        fontSize: 9.2,
        d: 'M 68 140 C 68 104, 86 76, 114 64 L 114 148 C 92 150, 74 150, 68 140 Z'
      },
      {
        id: 'vmpfc',
        label: 'vmPFC / OFC',
        lx: 101, ly: 163,
        fontSize: 8.4,
        d: 'M 68 140 C 74 150, 92 150, 114 148 L 132 148 C 134 162, 128 176, 114 178 C 86 176, 68 162, 68 140 Z'
      },
      {
        id: 'acc_presma',
        label: 'ACC / pre-SMA',
        lx: 176, ly: 70,
        fontSize: 9.8,
        d: 'M 114 64 C 140 52, 166 48, 192 48 C 208 46, 224 46, 240 47 L 238 86 C 188 86, 146 106, 134 140 L 114 148 Z'
      },
      {
        id: 'precuneus',
        label: 'Precuneus',
        lx: 324, ly: 82,
        fontSize: 9.4,
        d: 'M 240 47 C 256 48, 270 50, 284 54 C 324 60, 354 78, 372 108 L 324 142 L 314 132 C 312 96, 282 68, 238 74 Z'
      },
      {
        id: 'pcc',
        label: 'PCC',
        lx: 282, ly: 90,
        fontSize: 8.4,
        d: 'M 238 74 C 282 68, 312 96, 314 132 C 304 108, 276 88, 238 86 Z'
      },
      {
        id: 'corpus_callosum',
        label: 'Corpus Callosum',
        lx: 222, ly: 100,
        fontSize: 9.0,
        d: 'M 134 140 C 146 106, 188 86, 238 86 C 276 88, 304 108, 314 132 C 298 136, 276 118, 238 114 C 192 110, 158 124, 134 140 Z'
      },
      {
        id: 'basal_ganglia',
        label: 'Basal Ganglia',
        lx: 214, ly: 132,
        fontSize: 8.6,
        d: 'M 162 152 C 166 130, 192 119, 228 121 C 254 123, 270 130, 274 140 C 248 135, 212 136, 194 152 C 186 164, 172 164, 162 152 Z'
      },
      {
        id: 'insula',
        label: 'Ant. Insula',
        lx: 151, ly: 170,
        fontSize: 7.6,
        dashed: true,
        d: 'M 137 160 C 144 152, 160 154, 165 166 C 165 178, 156 186, 144 183 C 135 178, 134 168, 137 160 Z'
      },
      {
        id: 'amygdala',
        label: 'Amyg.',
        lx: 188, ly: 199,
        fontSize: 8.0,
        d: 'M 176 192 C 184 184, 200 186, 204 198 C 204 208, 192 214, 180 210 C 172 204, 170 198, 176 192 Z'
      },
      {
        id: 'occipital',
        label: 'Medial Visual',
        lx: 368, ly: 174,
        fontSize: 9.2,
        d: 'M 372 108 C 408 134, 416 184, 392 214 C 376 226, 356 228, 340 226 L 324 142 Z'
      },
      {
        id: 'thalamus',
        label: 'Thalamus',
        lx: 244, ly: 162,
        fontSize: 8.8,
        d: 'M 206 146 C 230 138, 266 140, 282 154 C 288 168, 272 182, 244 184 C 216 184, 198 170, 206 146 Z'
      },
      {
        id: 'hippocampus_mtl',
        label: 'Hippocampus',
        lx: 266, ly: 198,
        fontSize: 9.0,
        d: 'M 206 194 C 228 188, 262 186, 284 174 C 300 164, 308 148, 314 136 C 322 146, 322 174, 300 196 C 276 216, 232 220, 204 210 Z'
      },
      {
        id: 'brainstem',
        label: 'Brainstem',
        lx: 263, ly: 248,
        fontSize: 7.4,
        d: 'M 246 214 C 260 214, 274 211, 284 206 L 286 226 C 278 234, 276 248, 282 260 L 284 284 L 252 284 L 248 258 C 236 246, 236 232, 244 222 Z'
      },
      {
        id: 'cerebellum',
        label: 'Cerebellum',
        lx: 342, ly: 256,
        d: 'M 284 234 C 306 232, 324 229, 340 226 C 360 228, 384 236, 390 255 C 392 274, 356 286, 314 282 C 288 278, 280 252, 284 234 Z'
      }
    ];

    const activeRegions = isOutside ? outsideRegions : insideRegions;

    // Sort so highlighted / selected regions render LAST (on top of neighbor shared lines)
    const orderedRegions = activeRegions
      .map((reg) => ({ reg, st: getRegionHighlightStyle(reg.id) }))
      .sort((a, b) => (a.st.isHighlighted === b.st.isHighlighted ? 0 : a.st.isHighlighted ? 1 : -1));

    const regionsSvg = orderedRegions.map(({ reg, st }) => {
      const meta = BRAIN_REGIONS_CATALOG.find((r) => r.id === reg.id);
      const isSel = brainMapState.mode === 'region' && brainMapState.selectedRegionId === reg.id;
      const labelTransform = isRight ? `translate(${reg.lx * 2}, 0) scale(-1, 1)` : '';
      const fSize = reg.fontSize || 10.2;
      const dashAttr = reg.dashed ? 'stroke-dasharray="3 2"' : '';

      return `
        <g>
          <path
            d="${reg.d}"
            fill="${st.fill}"
            fill-opacity="${st.fillOpacity}"
            stroke="${st.stroke}"
            stroke-width="${st.strokeWidth}"
            stroke-linejoin="round"
            ${dashAttr}
            pointer-events="all"
            class="bm-region-shape${isSel ? ' is-selected' : ''}"
            data-region-id="${reg.id}"
            tabindex="0"
            role="button"
            aria-label="${meta ? meta.name : reg.label}"
          />
          <g transform="${labelTransform}" pointer-events="none">
            <text x="${reg.lx}" y="${reg.ly - (st.badgeText ? 4 : 0)}" fill="#ffffff" font-size="${fSize}" font-weight="800" font-family="Inter, sans-serif" text-anchor="middle" dominant-baseline="central" style="text-shadow:0 1px 3px rgba(0,0,0,0.85);">${reg.label}</text>
            ${st.badgeText ? `<text x="${reg.lx}" y="${reg.ly + 8}" fill="rgba(255,255,255,0.88)" font-size="8.2" font-weight="700" font-family="Inter, sans-serif" text-anchor="middle" dominant-baseline="central">${st.badgeText}</text>` : ''}
          </g>
        </g>
      `;
    }).join('');

    const medialLandmark = (d, lx, ly, text, fontSize = 8.2) => {
      const tx = isRight ? `translate(${lx * 2}, 0) scale(-1, 1)` : '';
      return `
        <path d="${d}" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.16)" stroke-width="1.1" stroke-dasharray="3 3" pointer-events="none" />
        <g transform="${tx}" pointer-events="none">
          <text x="${lx}" y="${ly}" fill="rgba(255,255,255,0.34)" font-size="${fontSize}" font-weight="600" font-family="Inter, sans-serif" text-anchor="middle" dominant-baseline="central">${text}</text>
        </g>
      `;
    };

    const brainSilhouetteSvg = isOutside
      ? `
        <line x1="262" y1="50" x2="238" y2="149" stroke="rgba(255,255,255,0.22)" stroke-width="1.1" stroke-dasharray="3 3" pointer-events="none" />
      `
      : `
        <path d="M 68 140 C 68 104, 86 76, 114 64 C 140 52, 166 48, 192 48 C 208 46, 224 46, 240 47 C 256 48, 270 50, 284 54 C 324 60, 354 78, 372 108 C 408 134, 416 184, 392 214 C 376 226, 356 228, 340 226 C 288 238, 200 238, 168 220 C 156 212, 156 196, 168 182 C 144 184, 126 182, 114 178 C 86 176, 68 162, 68 140 Z" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.28)" stroke-width="1.5" pointer-events="none" />
      `;

    const mirrorTransform = isRight ? 'translate(484, 0) scale(-1, 1)' : '';

    bmSvgContainer.innerHTML = `
      <svg class="bm-brain-svg" viewBox="56 36 372 256" role="img" aria-label="Interactive 2D Anatomical Brain Map">
        <g transform="${mirrorTransform}">
          ${brainSilhouetteSvg}
          ${regionsSvg}
        </g>
      </svg>
    `;

    bmSvgContainer.querySelectorAll('.bm-region-shape').forEach((el) => {
      const selectRegion = () => {
        const rId = el.dataset.regionId;
        if (!rId) return;
        brainMapState.selectedRegionId = rId;
        brainMapState.mode = 'region';
        renderBrainMapWorkspace();
      };
      el.addEventListener('click', selectRegion);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectRegion();
        }
      });
    });
  }

  function renderBrainMapDetailPanel() {
    if (!bmDetailPanel) return;

    // Always show a keyboard/tap accessible region directory at the bottom of the panel for mobile & keyboard parity
    const regionDirectoryHtml = `
      <div class="bm-subpanel">
        <div style="font-size:0.74rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:rgba(255,255,255,0.58);margin-bottom:8px;">
          Regions (${brainMapState.hemisphere === 'right' ? 'Right' : 'Left'} Hemisphere)
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          ${BRAIN_REGIONS_CATALOG.map((reg) => {
            const st = computeRegionStats(reg.id, brainMapState.hemisphere);
            const activeCls = brainMapState.mode === 'region' && brainMapState.selectedRegionId === reg.id ? ' active' : '';
            const viewTag = reg.view === 'inside' ? 'Inside' : 'Outside';
            const avgBadge = st.avgPercentile !== null ? `${st.avgPercentile.toFixed(1)}%` : 'N/A';
            return `
              <button type="button" class="bm-region-list-btn${activeCls}" data-dir-region="${reg.id}">
                <span>${reg.shortLabel} <span style="opacity:0.55;font-size:0.74rem;">(${viewTag})</span></span>
                <span style="color:${st.avgPercentile !== null ? 'var(--accent-highlight)' : 'rgba(255,255,255,0.48)'};font-weight:700;">${avgBadge}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    if (brainMapState.mode === 'game') {
      const selectedTask = TASKS_CATALOG.find((t) => t.id === brainMapState.selectedGameId) || TASKS_CATALOG[0];
      const mapping = GAME_BRAIN_MAPPINGS[selectedTask.id];
      const row = getTaskScoreRowData(selectedTask.id);

      const skillsHtml = mapping && Array.isArray(mapping.skills)
        ? mapping.skills.map((sid) => {
            const sk = SKILLS_CATALOG[sid];
            return sk ? `<span class="bm-skill-chip">${sk.label}</span>` : '';
          }).join('')
        : '<span style="font-size:0.8rem;color:rgba(255,255,255,0.5);">No specific skills mapped yet.</span>';

      const regionsHtml = mapping && Array.isArray(mapping.regions) && mapping.regions.length > 0
        ? mapping.regions.map((link) => {
            const reg = BRAIN_REGIONS_CATALOG.find((r) => r.id === link.regionId);
            if (!reg) return '';
            const wVal = typeof link.weight === 'number' ? link.weight.toFixed(2) : '1.00';
            const hemiLabel = link.hemisphere === 'bilateral' ? 'Bilateral' : `${link.hemisphere[0].toUpperCase()}${link.hemisphere.slice(1)} hemisphere`;
            return `
              <div style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.08);">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <strong style="font-size:0.85rem;color:var(--text-pure);">${reg.name}</strong>
                  <span style="font-size:0.72rem;font-weight:700;color:var(--accent-highlight);white-space:nowrap;">w = ${wVal} · ${hemiLabel}</span>
                </div>
                <p style="font-size:0.8rem;color:rgba(255,255,255,0.78);margin:4px 0 3px;line-height:1.45;">${link.rationale}</p>
                <div style="font-size:0.71rem;color:rgba(255,255,255,0.5);">Source: ${link.source}</div>
              </div>
            `;
          }).join('')
        : '<p style="font-size:0.82rem;color:rgba(255,255,255,0.55);">Uncertain or unassigned neural mapping for this game.</p>';

      bmDetailPanel.innerHTML = `
        <div class="bm-subpanel">
          <div style="display:block;font-size:0.74rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent-highlight);margin-bottom:6px;">Select a Game</div>
          <div class="task-dropdown bm-game-dropdown" id="bm-game-dropdown">
            <button type="button" class="task-dropdown-trigger" id="bm-game-dropdown-trigger" aria-haspopup="listbox" aria-expanded="false">
              <span class="task-dropdown-trigger-left">
                <span class="task-trigger-num">${formatTaskNum(selectedTask.number)}</span>
                <span class="task-trigger-body">
                  <span style="font-size:0.84rem;font-weight:700;line-height:1.15;color:var(--text-pure);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%;">${selectedTask.name}</span>
                  <span style="font-size:0.68rem;font-weight:500;line-height:1.15;color:rgba(255,255,255,0.56);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%;">${selectedTask.tag}</span>
                </span>
              </span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
            <div class="task-dropdown-menu hidden" id="bm-game-dropdown-menu" role="listbox" aria-label="Select a Game">
              <div class="task-search-wrap">
                <svg class="task-search-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input type="text" id="bm-game-search-input" class="task-search-input" placeholder="Search games..." autocomplete="off" />
              </div>
              <div class="task-option-list" id="bm-game-option-list"></div>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-top:12px;">
            <div>
              <div style="font-size:0.74rem;color:rgba(255,255,255,0.58);">
                Comparison group: ${mapping ? mapping.comparisonGroup : 'Adult web cohort'}
              </div>
              ${mapping && mapping.metricLabel ? `<div style="font-size:0.74rem;color:rgba(255,255,255,0.72);margin-top:2px;">Voting metric: <strong style="color:var(--text-pure);">${mapping.metricLabel}</strong></div>` : ''}
            </div>
            <div style="display:flex;align-items:flex-start;gap:14px;flex-shrink:0;text-align:right;">
              <div>
                <div style="font-size:0.7rem;text-transform:uppercase;color:rgba(255,255,255,0.55);font-weight:700;">Percentile</div>
                <div style="font-size:1.05rem;font-weight:800;color:var(--accent-highlight);">${row.percentile}</div>
              </div>
              <div>
                <div style="font-size:0.7rem;text-transform:uppercase;color:rgba(255,255,255,0.55);font-weight:700;">Run Rating</div>
                <div style="font-size:1.05rem;font-weight:800;color:${row.runRating && row.runRating !== '—' ? 'var(--accent-highlight)' : 'rgba(255,255,255,0.5)'};" title="${row.runRatingTitle || ''}">${row.runRating || '—'}</div>
              </div>
            </div>
          </div>

          <div style="margin-top:10px;">
            <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:rgba(255,255,255,0.58);">Specific Skills Drawn On</div>
            <div class="bm-chip-list">${skillsHtml}</div>
          </div>
        </div>

        <div class="bm-subpanel">
          <div style="font-size:0.74rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:rgba(255,255,255,0.62);margin-bottom:4px;">Associated Brain Regions</div>
          ${regionsHtml}
        </div>
      `;

      const bmDropdown = document.getElementById('bm-game-dropdown');
      const bmDropdownTrigger = document.getElementById('bm-game-dropdown-trigger');
      const bmDropdownMenu = document.getElementById('bm-game-dropdown-menu');
      const bmSearchInput = document.getElementById('bm-game-search-input');
      const bmOptionList = document.getElementById('bm-game-option-list');

      const selectBmGame = (gameId) => {
        brainMapState.selectedGameId = gameId;
        const nextMap = GAME_BRAIN_MAPPINGS[brainMapState.selectedGameId];
        if (nextMap && nextMap.regions.length > 0) {
          const firstReg = BRAIN_REGIONS_CATALOG.find((r) => r.id === nextMap.regions[0].regionId);
          if (firstReg) brainMapState.view = firstReg.view;
          if (nextMap.regions[0].hemisphere === 'right') brainMapState.hemisphere = 'right';
          else if (nextMap.regions[0].hemisphere === 'left') brainMapState.hemisphere = 'left';
        }
        renderBrainMapWorkspace();
      };

      const renderBmGameOptions = (filterQuery = '') => {
        if (!bmOptionList) return;
        const q = filterQuery.trim().toLowerCase();
        const matches = TASKS_CATALOG.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.tag.toLowerCase().includes(q) ||
            formatTaskNum(t.number).includes(q) ||
            `#${t.number}`.includes(q)
        );
        bmOptionList.innerHTML = '';
        if (matches.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'task-empty-msg';
          empty.textContent = 'No matching games found';
          bmOptionList.appendChild(empty);
          return;
        }
        matches.forEach((t, idx) => {
          const hasMap = Boolean(GAME_BRAIN_MAPPINGS[t.id] && GAME_BRAIN_MAPPINGS[t.id].regions.length > 0);
          const optBtn = document.createElement('button');
          optBtn.type = 'button';
          optBtn.dataset.gameId = t.id;
          optBtn.className = `task-option${t.id === selectedTask.id ? ' active' : ''}${q && idx === 0 ? ' highlighted' : ''}`;
          optBtn.innerHTML = `<span class="task-option-num">${formatTaskNum(t.number)}</span><span class="task-option-body"><span>${t.name}${hasMap ? '' : ' (Unmapped)'}</span><span class="task-option-tag">${t.tag}</span></span>`;
          optBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            selectBmGame(t.id);
          });
          bmOptionList.appendChild(optBtn);
        });
      };

      const openBmDropdown = () => {
        if (!bmDropdown || !bmDropdownMenu || !bmDropdownTrigger || !bmSearchInput) return;
        bmDropdown.classList.add('open');
        bmDropdownMenu.classList.remove('hidden');
        bmDropdownTrigger.setAttribute('aria-expanded', 'true');
        bmSearchInput.value = '';
        renderBmGameOptions('');
        requestAnimationFrame(() => bmSearchInput.focus());
      };

      const closeBmDropdown = () => {
        if (!bmDropdown || !bmDropdownMenu || !bmDropdownTrigger) return;
        bmDropdown.classList.remove('open');
        bmDropdownMenu.classList.add('hidden');
        bmDropdownTrigger.setAttribute('aria-expanded', 'false');
      };

      if (bmDropdownTrigger) {
        bmDropdownTrigger.addEventListener('click', (e) => {
          e.stopPropagation();
          if (bmDropdownMenu.classList.contains('hidden')) {
            openBmDropdown();
          } else {
            closeBmDropdown();
          }
        });
      }

      if (bmSearchInput) {
        bmSearchInput.addEventListener('input', () => {
          renderBmGameOptions(bmSearchInput.value);
        });
        bmSearchInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            const firstOpt = bmOptionList.querySelector('.task-option');
            if (firstOpt && firstOpt.dataset.gameId) {
              selectBmGame(firstOpt.dataset.gameId);
            }
          } else if (e.key === 'Escape') {
            e.preventDefault();
            closeBmDropdown();
            bmDropdownTrigger.focus();
          }
        });
      }

      if (bmDropdownMenu) {
        bmDropdownMenu.addEventListener('wheel', (e) => {
          e.stopPropagation();
          const atTop = bmDropdownMenu.scrollTop <= 0 && e.deltaY < 0;
          const atBottom = bmDropdownMenu.scrollTop + bmDropdownMenu.clientHeight >= bmDropdownMenu.scrollHeight - 1 && e.deltaY > 0;
          if (atTop || atBottom) e.preventDefault();
        }, { passive: false });

        let bmMenuTouchY = 0;
        bmDropdownMenu.addEventListener('touchstart', (e) => {
          e.stopPropagation();
          if (e.touches && e.touches.length > 0) bmMenuTouchY = e.touches[0].clientY;
        }, { passive: true });

        bmDropdownMenu.addEventListener('touchmove', (e) => {
          e.stopPropagation();
          const deltaY = bmMenuTouchY - e.touches[0].clientY;
          const atTop = bmDropdownMenu.scrollTop <= 0 && deltaY < 0;
          const atBottom = bmDropdownMenu.scrollTop + bmDropdownMenu.clientHeight >= bmDropdownMenu.scrollHeight - 1 && deltaY > 0;
          if (atTop || atBottom) e.preventDefault();
        }, { passive: false });
      }

      const launchBtn = document.getElementById('bm-launch-selected-game');
      if (launchBtn) {
        launchBtn.addEventListener('click', () => switchTask(selectedTask.id));
      }
    } else {
      // By Region View (filtered by active Left / Right hemisphere)
      const region = BRAIN_REGIONS_CATALOG.find((r) => r.id === brainMapState.selectedRegionId) || BRAIN_REGIONS_CATALOG[0];
      const hemiMeta = getHemisphereRegionMeta(region, brainMapState.hemisphere);
      const stats = computeRegionStats(region.id, brainMapState.hemisphere);

      const linkedGamesHtml = stats.linkedEntries.length > 0
        ? stats.linkedEntries.map(({ task, link, mapping, row, comparablePercentile }) => {
            const wVal = typeof link.weight === 'number' ? link.weight.toFixed(2) : '1.00';
            const pctDisplay = comparablePercentile !== null ? `${comparablePercentile.toFixed(1)}%` : 'Not played yet';
            return `
              <div style="padding:9px 0;border-bottom:1px solid rgba(255,255,255,0.08);">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <div>
                    <strong style="font-size:0.86rem;color:var(--text-pure);">${formatTaskNum(task.number)} ${task.name}</strong>
                    <div style="font-size:0.72rem;color:rgba(255,255,255,0.56);">
                      Weight: <strong style="color:var(--accent-highlight);">w = ${wVal}</strong> · Percentile: <strong style="color:${comparablePercentile !== null ? 'var(--accent-highlight)' : 'rgba(255,255,255,0.5)'};">${pctDisplay}</strong>
                    </div>
                  </div>
                  <button type="button" class="scores-play-mini" data-bm-jump-task="${task.id}">Play</button>
                </div>
                <p style="font-size:0.8rem;color:rgba(255,255,255,0.78);margin:5px 0 3px;line-height:1.45;">${link.rationale}</p>
                <div style="font-size:0.71rem;color:rgba(255,255,255,0.5);">Source: ${link.source}</div>
              </div>
            `;
          }).join('')
        : `<p style="font-size:0.82rem;color:rgba(255,255,255,0.55);">No ${brainMapState.hemisphere}-hemisphere tasks mapped to this region.</p>`;

      const selectedTaskForBack = TASKS_CATALOG.find((t) => t.id === brainMapState.selectedGameId) || TASKS_CATALOG[0];
      const backLabel = selectedTaskForBack ? selectedTaskForBack.name : 'Back to Game';

      bmDetailPanel.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:flex-start;margin-bottom:8px;">
          <button type="button" id="bm-back-to-game" style="display:inline-flex;align-items:center;gap:4px;padding:5px 11px 5px 8px;border-radius:999px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.16);color:var(--accent-highlight);font-size:0.78rem;font-weight:700;cursor:pointer;">
            <span style="font-size:1.05rem;line-height:1;">‹</span>
            <span>${backLabel}</span>
          </button>
        </div>
        <div class="bm-subpanel">
          <div style="font-size:0.74rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent-highlight);margin-bottom:4px;">${brainMapState.hemisphere === 'right' ? 'Right' : 'Left'} Hemisphere · ${region.view === 'inside' ? 'Inside View' : 'Outside View'}</div>
          <div style="font-size:1.05rem;font-weight:800;color:var(--text-pure);margin-bottom:4px;">${hemiMeta.name}</div>
          <p style="font-size:0.83rem;color:rgba(255,255,255,0.78);line-height:1.5;margin-bottom:10px;">${hemiMeta.description}</p>

          <div style="display:flex;gap:16px;flex-wrap:wrap;background:rgba(0,0,0,0.24);padding:8px 10px;border-radius:8px;font-size:0.82rem;">
            <div>
              <span style="color:rgba(255,255,255,0.6);">Weighted percentile:</span>
              <strong style="color:var(--accent-highlight);margin-left:4px;">${stats.avgPercentile !== null ? `${stats.avgPercentile.toFixed(1)}%` : 'N/A'}</strong>
            </div>
            <div>
              <span style="color:rgba(255,255,255,0.6);">Contributing games:</span>
              <strong style="color:var(--text-pure);margin-left:4px;">${stats.contributingCount} of ${stats.linkedEntries.length}</strong>
            </div>
          </div>
        </div>

        <div class="bm-subpanel">
          <div style="font-size:0.74rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:rgba(255,255,255,0.62);margin-bottom:4px;">Linked Games &amp; Research Rationales</div>
          ${linkedGamesHtml}
        </div>

        ${regionDirectoryHtml}
      `;
    }

    const backToGameBtn = document.getElementById('bm-back-to-game');
    if (backToGameBtn) {
      backToGameBtn.addEventListener('click', () => {
        brainMapState.mode = 'game';
        renderBrainMapWorkspace();
      });
    }

    bmDetailPanel.querySelectorAll('[data-dir-region]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetRegId = btn.dataset.dirRegion;
        const regMeta = BRAIN_REGIONS_CATALOG.find((r) => r.id === targetRegId);
        brainMapState.selectedRegionId = targetRegId;
        brainMapState.mode = 'region';
        if (regMeta) brainMapState.view = regMeta.view;
        renderBrainMapWorkspace();
      });
    });

    bmDetailPanel.querySelectorAll('[data-bm-jump-task]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTask(btn.dataset.bmJumpTask);
      });
    });
  }

  function renderBrainMapWorkspace() {
    const flipBtn = document.getElementById('bm-flip-hemi-btn');
    const viewBtn = document.getElementById('bm-toggle-view-btn');
    if (flipBtn) flipBtn.classList.toggle('is-active', brainMapState.hemisphere === 'right');
    if (viewBtn) viewBtn.classList.toggle('is-active', brainMapState.view === 'inside');

    renderBrainMapSvg();
    renderBrainMapDetailPanel();
  }

  function switchScoresSubTab(tabName) {
    brainMapState.activeTab = tabName;
    const isBrain = tabName === 'brain';
    tabScoreTableBtn.classList.toggle('active', !isBrain);
    tabScoreTableBtn.setAttribute('aria-selected', String(!isBrain));
    tabBrainMapBtn.classList.toggle('active', isBrain);
    tabBrainMapBtn.setAttribute('aria-selected', String(isBrain));

    scoresTableView.classList.toggle('hidden', isBrain);
    brainMapView.classList.toggle('hidden', !isBrain);
    if (scoresMainHeading) {
      scoresMainHeading.textContent = isBrain ? 'Cognitive Brain Map' : 'All Task Scores';
    }

    if (isBrain) {
      renderBrainMapWorkspace();
    } else {
      renderScoresTableRows();
    }
  }

  function updateChimpBoardDimensions() {
    const cols = prefs.cols;
    const rows = prefs.rows;
    const baseTile = 80;
    const baseGap = 10;
    const baseRadius = 10;
    const baseNumeral = 50;

    const naturalWidth = cols * baseTile + (cols - 1) * baseGap;
    const naturalHeight = rows * baseTile + (rows - 1) * baseGap;

    const availWidth = Math.max(260, window.innerWidth - 32);
    const availHeight = Math.max(220, window.innerHeight - 130);

    const scale = Math.min(1, availWidth / naturalWidth, availHeight / naturalHeight);

    const tileSize = Math.floor(baseTile * scale);
    const gapSize = Math.max(4, Math.round(baseGap * scale));
    const radiusSize = Math.max(5, Math.round(baseRadius * scale));
    const numeralSize = Math.max(18, Math.round(baseNumeral * scale));

    const boardWidth = cols * tileSize + (cols - 1) * gapSize;
    const boardHeight = rows * tileSize + (rows - 1) * gapSize;

    const root = document.documentElement;
    root.style.setProperty('--grid-cols', String(cols));
    root.style.setProperty('--grid-rows', String(rows));
    root.style.setProperty('--tile-size', `${tileSize}px`);
    root.style.setProperty('--grid-gap', `${gapSize}px`);
    root.style.setProperty('--tile-radius', `${radiusSize}px`);
    root.style.setProperty('--numeral-size', `${numeralSize}px`);
    root.style.setProperty('--board-width', `${boardWidth}px`);
    root.style.setProperty('--board-height', `${boardHeight}px`);
  }

  function showChimpScreen(name) {
    hideAllScreens();
    if (name === 'start') screenStart.classList.remove('hidden');
    if (name === 'board') {
      screenBoard.classList.remove('hidden');
  updateChimpBoardDimensions();
    }
    if (name === 'intermission') screenIntermission.classList.remove('hidden');
    if (name === 'results') screenResults.classList.remove('hidden');
    updateChimpHud();
  }

  function updateChimpHud() {
    if (hudLevel) hudLevel.textContent = String(chimpState.currentLevel);
    if (hudStrikes) {
      hudStrikes.textContent = prefs.maxStrikes >= 999
        ? `${chimpState.strikes} / ∞`
        : `${chimpState.strikes} / ${prefs.maxStrikes}`;
    }
    if (hudBest) hudBest.textContent = String(chimpState.bestScore);

    const showRetry = chimpState.phase === 'study' || chimpState.phase === 'recall' || chimpState.phase === 'intermission';
    if (hudRetryBtn) hudRetryBtn.classList.toggle('hidden', !showRetry);
  }

  function shufflePositions(totalCells) {
    const indices = Array.from({ length: totalCells }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = indices[i];
      indices[i] = indices[j];
      indices[j] = tmp;
    }
    return indices;
  }

  function startChimpRound(reuseLayout = false) {
    clearChimpTimers();

    const totalCells = prefs.cols * prefs.rows;
    const count = Math.min(chimpState.currentLevel, totalCells);
    chimpState.currentLevel = count;
    chimpState.nextExpected = 1;
    chimpState.phase = 'study';

    const gridData = Array.from({ length: totalCells }, (_, idx) => ({
      index: idx,
      number: null,
      removed: false,
      state: 'empty'
    }));

    let assignedSlots = [];
    if (reuseLayout && chimpState.lastRoundLayout.length === count) {
      assignedSlots = [...chimpState.lastRoundLayout];
    } else {
      const shuffled = shufflePositions(totalCells);
      assignedSlots = shuffled.slice(0, count);
      chimpState.lastRoundLayout = [...assignedSlots];
    }

    for (let n = 1; n <= count; n++) {
      const cellIndex = assignedSlots[n - 1];
      gridData[cellIndex].number = n;
      gridData[cellIndex].state = 'visible';
    }

    chimpState.cells = gridData;
    chimpState.focusedIndex = assignedSlots[0];

    renderChimpBoard();
    showChimpScreen('board');

    if (prefs.studyTimeMs > 0) {
      timerBarWrap.classList.remove('hidden');
      timerBarFill.style.transition = 'none';
      timerBarFill.style.transform = 'scaleX(1)';
      void timerBarFill.offsetWidth;
      timerBarFill.style.transition = `transform ${prefs.studyTimeMs}ms linear`;
      timerBarFill.style.transform = 'scaleX(0)';

      chimpState.studyTimerId = setTimeout(() => {
        if (chimpState.phase === 'study') {
          maskRemainingTiles();
        }
      }, prefs.studyTimeMs);
    }
  }

  function maskRemainingTiles() {
    chimpState.phase = 'recall';
    timerBarWrap.classList.add('hidden');

    for (let i = 0; i < chimpState.cells.length; i++) {
      const cell = chimpState.cells[i];
      if (cell.number !== null && !cell.removed) {
        cell.state = 'masked';
      }
    }
    renderChimpBoard();
  }

  function renderChimpBoard() {
    gridBoard.innerHTML = '';
    const frag = document.createDocumentFragment();

    for (let i = 0; i < chimpState.cells.length; i++) {
      const cell = chimpState.cells[i];
      const el = document.createElement('div');
      el.setAttribute('role', 'gridcell');
      el.dataset.index = String(i);

      if (cell.number === null || cell.removed) {
        el.className = 'cell empty';
        el.setAttribute('aria-hidden', 'true');
      } else {
        el.className = `cell occupied ${cell.state}`;
        if (i === chimpState.focusedIndex && (chimpState.phase === 'study' || chimpState.phase === 'recall')) {
          el.classList.add('kbd-focus');
        }
        el.tabIndex = 0;

        if (cell.state === 'visible' || cell.state.startsWith('reveal-')) {
          el.textContent = String(cell.number);
          el.setAttribute('aria-label', `Tile ${cell.number}`);
        } else {
          el.textContent = '';
          el.setAttribute('aria-label', 'Hidden tile');
        }

        el.addEventListener('pointerdown', (e) => {
          if (e.button !== undefined && e.button !== 0) return;
          e.preventDefault();
          handleChimpTileSelect(i);
        });
      }

      frag.appendChild(el);
    }

    gridBoard.appendChild(frag);
  }

  function handleChimpTileSelect(cellIndex) {
    if (chimpState.phase !== 'study' && chimpState.phase !== 'recall') return;

    const cell = chimpState.cells[cellIndex];
    if (!cell || cell.number === null || cell.removed) return;

    chimpState.focusedIndex = cellIndex;

    if (cell.number === chimpState.nextExpected) {
      playChimpTone('pick', chimpState.nextExpected);
      cell.removed = true;
      cell.state = 'empty';

      if (chimpState.nextExpected === 1) {
        if (chimpState.studyTimerId !== null) {
          clearTimeout(chimpState.studyTimerId);
          chimpState.studyTimerId = null;
        }
        timerBarWrap.classList.add('hidden');
        chimpState.phase = 'recall';
        for (let i = 0; i < chimpState.cells.length; i++) {
          if (chimpState.cells[i].number !== null && !chimpState.cells[i].removed) {
            chimpState.cells[i].state = 'masked';
          }
        }
      }

      chimpState.nextExpected += 1;

      if (chimpState.nextExpected > chimpState.currentLevel) {
        handleChimpRoundWin();
      } else {
        renderChimpBoard();
      }
    } else {
      handleChimpRoundLoss(cellIndex);
    }
  }

  function handleChimpRoundWin() {
    clearChimpTimers();
    chimpState.phase = 'intermission';
    chimpState.lastRoundWon = true;
    playChimpTone('win');

    if (chimpState.currentLevel > chimpState.highestPassed) {
      chimpState.highestPassed = chimpState.currentLevel;
    }
    chimpState.wonAnyRound = true;
    if (chimpState.currentLevel > chimpState.bestScore) {
      chimpState.bestScore = chimpState.currentLevel;
      saveBest(STORAGE_KEYS.chimpBest, chimpState.bestScore);
    }

    const totalCells = prefs.cols * prefs.rows;
    if (chimpState.currentLevel >= totalCells) {
      finishChimpRun(chimpState.currentLevel);
      return;
    }

    chimpState.currentLevel += 1;

    intermissionNumbers.textContent = String(chimpState.currentLevel);
    intermissionStrikes.textContent = prefs.maxStrikes >= 999
      ? `STRIKES ${chimpState.strikes} of ∞`
      : `STRIKES ${chimpState.strikes} of ${prefs.maxStrikes}`;
    replayLayoutBtn.classList.add('hidden');
    showChimpScreen('intermission');
    continueBtn.focus();
  }

  function handleChimpRoundLoss(wrongCellIndex) {
    clearChimpTimers();
    chimpState.phase = 'feedback';
    chimpState.lastRoundWon = false;
    chimpState.strikes += 1;
    playChimpTone('error');

    for (let i = 0; i < chimpState.cells.length; i++) {
      const c = chimpState.cells[i];
      if (c.number !== null && !c.removed) {
        if (i === wrongCellIndex) {
          c.state = 'reveal-wrong';
        } else if (c.number === chimpState.nextExpected) {
          c.state = 'reveal-expected';
        } else {
          c.state = 'reveal-missed';
        }
      }
    }
    renderChimpBoard();
    updateChimpHud();

    chimpState.feedbackTimerId = setTimeout(() => {
      if (chimpState.strikes >= prefs.maxStrikes) {
        finishChimpRun(chimpState.currentLevel);
      } else {
        chimpState.phase = 'intermission';
        intermissionNumbers.textContent = String(chimpState.currentLevel);
        intermissionStrikes.textContent = prefs.maxStrikes >= 999
          ? `STRIKES ${chimpState.strikes} of ∞`
          : `STRIKES ${chimpState.strikes} of ${prefs.maxStrikes}`;
        replayLayoutBtn.classList.remove('hidden');
        showChimpScreen('intermission');
        continueBtn.focus();
      }
    }, 1200);
  }

  function finishChimpRun(finalScore) {
    clearChimpTimers();
    chimpState.phase = 'gameover';

    if (chimpState.bestScore === 0 && sessionScores.chimp?.bestNumeric > 0) {
      chimpState.bestScore = Number(sessionScores.chimp.bestNumeric);
    }
    const isNewBest = Boolean(chimpState.wonAnyRound) && chimpState.highestPassed > (chimpState.runStartBest || 0);
    const percentile = computeChimpPercentile(finalScore);
    recordTaskScore('chimp', `${finalScore} numbers`, percentile, finalScore, false);

    resultsScore.textContent = String(finalScore);
    resultsPassed.textContent = String(chimpState.highestPassed);
    resultsPercentile.textContent = `${percentile.toFixed(1)}%`;
    resultsBest.textContent = String(chimpState.bestScore);
    renderChimpStatsChart(finalScore);
    showChimpScreen('results');
    playAgainBtn.focus();
  }

  function renderDistributionChart(containerEl, countsArray, maxCount, highlightScore, gradId, ariaLabel, maxAxisLevel = 24, yCeiling = 1.0, labelStep = 1, labelOffset = 0, formatLabelFn = null) {
    if (!containerEl) return;
    const chartPoints = countsArray.slice(0, maxAxisLevel + 1).map((count, level) => ({
      x: labelOffset + level * labelStep,
      binIndex: level,
      y: Math.min(yCeiling, count / maxCount) / yCeiling
    }));

    const width = 440;
    const height = 228;
    const padLeft = 14;
    const padRight = 14;
    const padTop = 22;
    const padBottom = 28;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const coords = chartPoints.map((pt, idx) => {
      const px = padLeft + (idx / Math.max(1, chartPoints.length - 1)) * plotW;
      const py = padTop + (1 - pt.y) * plotH;
      return { x: px, y: py, level: pt.x, binIndex: pt.binIndex };
    });

    function buildSmoothPath(pts) {
      if (pts.length === 0) return '';
      let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i === 0 ? i : i - 1];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];

        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = Math.min(padTop + plotH, Math.max(padTop, p1.y + (p2.y - p0.y) / 6));
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = Math.min(padTop + plotH, Math.max(padTop, p2.y - (p3.y - p1.y) / 6));

        d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
      }
      return d;
    }

    const linePath = buildSmoothPath(coords);
    const baselineY = (padTop + plotH).toFixed(2);
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(2)} ${baselineY} L ${coords[0].x.toFixed(2)} ${baselineY} Z`;

    // Clean horizontal dashed guides (3 tiers)
    let horizGuides = '';
    [0.25, 0.55, 0.85].forEach((ratio) => {
      const gy = (padTop + (1 - ratio) * plotH).toFixed(2);
      horizGuides += `<line x1="${padLeft}" y1="${gy}" x2="${width - padRight}" y2="${gy}" stroke="rgba(255,255,255,0.055)" stroke-width="1" stroke-dasharray="3 4" />`;
    });
    horizGuides += `<line x1="${padLeft}" y1="${baselineY}" x2="${width - padRight}" y2="${baselineY}" stroke="rgba(255,255,255,0.12)" stroke-width="1" />`;

    // Intelligently thinned horizontal x-axis labels (no awkward tilted text)
    const maxVisibleLabels = 8;
    const stride = Math.max(1, Math.ceil((coords.length - 1) / (maxVisibleLabels - 1)));
    let xLabels = '';
    coords.forEach((pt, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === coords.length - 1;
      const showTick = isFirst || isLast || (idx % stride === 0 && (coords.length - 1 - idx) >= Math.ceil(stride * 0.55));
      if (!showTick) return;

      const labelStr = formatLabelFn ? formatLabelFn(pt.level) : String(pt.level);
      const anchor = isFirst ? 'start' : isLast ? 'end' : 'middle';
      xLabels += `<line x1="${pt.x.toFixed(2)}" y1="${baselineY}" x2="${pt.x.toFixed(2)}" y2="${(padTop + plotH + 4).toFixed(2)}" stroke="rgba(255,255,255,0.16)" stroke-width="1" />`;
      xLabels += `<text x="${pt.x.toFixed(2)}" y="${(padTop + plotH + 18).toFixed(2)}" fill="#7f8794" font-size="10.5" font-weight="600" font-family="Inter, sans-serif" text-anchor="${anchor}">${labelStr}</text>`;
    });

    // Subtle nodes + highlighted user callout pin
    let dots = '';
    coords.forEach((pt) => {
      dots += `<circle cx="${pt.x.toFixed(2)}" cy="${pt.y.toFixed(2)}" r="2" fill="#181b20" stroke="var(--chart-line)" stroke-width="1.5" opacity="0.85" />`;
    });

    let userOverlay = '';
    if (highlightScore !== null && Number.isFinite(highlightScore) && coords.length > 0) {
      const pos = Math.max(0, Math.min(maxAxisLevel, highlightScore));
      const i0 = Math.min(coords.length - 1, Math.floor(pos));
      const i1 = Math.min(coords.length - 1, i0 + 1);
      const t = pos - i0;
      const ux = coords[i0].x + (coords[i1].x - coords[i0].x) * t;
      const uy = coords[i0].y + (coords[i1].y - coords[i0].y) * t;
      const pillW = 36;
      const pillH = 16;
      const clampedX = Math.max(padLeft + pillW / 2, Math.min(width - padRight - pillW / 2, ux));
      const pillY = Math.max(2, uy - 24);
      userOverlay = `
        <line x1="${ux.toFixed(2)}" y1="${(pillY + pillH).toFixed(2)}" x2="${ux.toFixed(2)}" y2="${baselineY}" stroke="var(--accent-highlight)" stroke-width="1.4" stroke-dasharray="2.5 2.5" opacity="0.7" />
        <rect x="${(clampedX - pillW / 2).toFixed(2)}" y="${pillY.toFixed(2)}" width="${pillW}" height="${pillH}" rx="8" fill="var(--accent-highlight)" />
        <text x="${clampedX.toFixed(2)}" y="${(pillY + 11.5).toFixed(2)}" fill="#11141a" font-size="9" font-weight="800" letter-spacing="0.04em" font-family="Inter, sans-serif" text-anchor="middle">YOU</text>
        <circle cx="${ux.toFixed(2)}" cy="${uy.toFixed(2)}" r="7.5" fill="var(--accent-highlight)" opacity="0.22" />
        <circle cx="${ux.toFixed(2)}" cy="${uy.toFixed(2)}" r="4.5" fill="var(--accent-highlight)" stroke="#ffffff" stroke-width="2" />
      `;
    }

    containerEl.innerHTML = `
      <svg class="stats-chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${ariaLabel}">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--chart-line)" stop-opacity="0.32" />
            <stop offset="100%" stop-color="var(--chart-line)" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        ${horizGuides}
        <path d="${areaPath}" fill="url(#${gradId})" />
        <path d="${linePath}" fill="none" stroke="var(--chart-line)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
        ${dots}
        ${userOverlay}
        ${xLabels}
      </svg>
    `;
  }

  function renderChimpStatsChart(highlightScore = null) {
    renderDistributionChart(chimpStatsChart, chimpCounts, 5739, highlightScore, 'chimpAreaGrad', 'Chimp Test Score Distribution Chart', 24, 1.0, 1);
  }

  function renderVisualStatsChart(highlightLevel = null) {
    renderDistributionChart(vmStatsChart, countsByLevel, 5268, highlightLevel, 'vmAreaGrad', 'Visual Memory Level Distribution Chart', 24, 1.0, 1);
  }

  function renderNumberStatsChart(highlightScore = null) {
    renderDistributionChart(nmStatsChart, numberMemoryCounts, 5461, highlightScore, 'nmAreaGrad', 'Number Memory Score Distribution Chart', 19, 1.1, 1);
  }

  function renderSequenceStatsChart(highlightScore = null) {
    renderDistributionChart(smStatsChart, sequenceMemoryCounts, 4142, highlightScore, 'smAreaGrad', 'Sequence Memory Score Distribution Chart', 29, 1.1, 1);
  }

  function renderVerbalStatsChart(highlightScore = null) {
    const highlightBin = highlightScore === null ? null : Math.min(19, Math.max(0, highlightScore) / 10);
    renderDistributionChart(vbmStatsChart, verbalMemoryCounts, 3660, highlightBin, 'vbmAreaGrad', 'Verbal Memory Score Distribution Chart', 19, 1.1, 10);
  }

  function renderReactionStatsChart(highlightMeanMs = null) {
    const highlightBin = highlightMeanMs === null ? null : Math.max(0, Math.min(15, (highlightMeanMs - 100) / 15));
    renderDistributionChart(rtStatsChart, reactionTimeCounts, 1240, highlightBin, 'rtAreaGrad', 'True Physiological RT Distribution (Woods et al., 2015)', 15, 1.1, 15, 100);
  }

  function renderFlankerStatsChart(highlightEffectMs = null) {
    const bin = highlightEffectMs === null ? null : Math.max(0, Math.min(14, highlightEffectMs / 10));
    renderDistributionChart(fkStatsChart, flankerEffectCounts, 1180, bin, 'fkAreaGrad', 'Flanker Effect Distribution Chart', 14, 1.1, 10, 0);
  }

  function renderPosnerStatsChart(highlightEffectMs = null) {
    const bin = highlightEffectMs === null ? null : Math.max(0, Math.min(14, (highlightEffectMs + 20) / 15));
    renderDistributionChart(pcStatsChart, posnerEffectCounts, 1120, bin, 'pcAreaGrad', 'Posner Cueing Effect Distribution Chart', 14, 1.1, 15, -20);
  }

  function renderStopSignalStatsChart(highlightSsrtMs = null) {
    const bin = highlightSsrtMs === null ? null : Math.max(0, Math.min(13, (highlightSsrtMs - 100) / 20));
    renderDistributionChart(sstStatsChart, stopSignalSsrtCounts, 1240, bin, 'sstAreaGrad', 'Adult SSRT Distribution Chart', 13, 1.1, 20, 100);
  }

  function renderGoNoGoStatsChart(highlightMeanRtMs = null) {
    const bin = highlightMeanRtMs === null ? null : Math.max(0, Math.min(15, (highlightMeanRtMs - 200) / 25));
    renderDistributionChart(gngStatsChart, goNoGoRtCounts, 1260, bin, 'gngAreaGrad', 'Go/No-Go Hit RT Distribution Chart', 15, 1.1, 25, 200);
  }

  function renderVisualSearchStatsChart(highlightSlope = null) {
    const bin = highlightSlope === null ? null : Math.max(0, Math.min(14, highlightSlope / 4));
    renderDistributionChart(vsStatsChart, visualSearchSlopeCounts, 1220, bin, 'vsAreaGrad', 'Visual Search Slope Distribution Chart', 14, 1.1, 4, 0);
  }

  function renderMentalRotationStatsChart(highlightSlope = null) {
    const bin = highlightSlope === null ? null : Math.max(0, Math.min(14, highlightSlope / 0.4));
    renderDistributionChart(mrStatsChart, mentalRotationSlopeCounts, 1190, bin, 'mrAreaGrad', 'Mental Rotation Slope Distribution Chart', 14, 1.1, 0.4, 0, (v) => v.toFixed(1));
  }

  function renderNBackStatsChart(highlightDPrime = null) {
    const bin = highlightDPrime === null ? null : Math.max(0, Math.min(14, highlightDPrime / 0.3));
    renderDistributionChart(nbStatsChart, nBackDPrimeCounts, 1290, bin, 'nbAreaGrad', 'Continuous N-Back Sensitivity d-prime Distribution Chart', 14, 1.1, 0.3, 0, (v) => v.toFixed(1));
  }

  function renderTaskSwitchingStatsChart(highlightSwitchCost = null) {
    const bin = highlightSwitchCost === null ? null : Math.max(0, Math.min(14, highlightSwitchCost / 50));
    renderDistributionChart(tsStatsChart, taskSwitchCostCounts, 1210, bin, 'tsAreaGrad', 'Task-Switching Switch Cost Distribution Chart', 14, 1.1, 50, 0);
  }

  function renderStroopStatsChart(highlightEffectMs = null) {
    const bin = highlightEffectMs === null ? null : Math.max(0, Math.min(14, highlightEffectMs / 25));
    renderDistributionChart(stStatsChart, stroopInterferenceCounts, 1240, bin, 'stAreaGrad', 'Stroop Interference Distribution Chart', 14, 1.1, 25, 0);
  }

  function renderTowerOfLondonStatsChart(highlightExcessMoves = null) {
    const bin = highlightExcessMoves === null ? null : Math.max(0, Math.min(14, highlightExcessMoves / 3));
    renderDistributionChart(tolStatsChart, towerOfLondonExcessCounts, 1230, bin, 'tolAreaGrad', 'Tower of London Total Excess Moves Distribution Chart', 14, 1.1, 3, 0);
  }

  function renderTrailMakingStatsChart(highlightDiffSec = null) {
    const bin = highlightDiffSec === null ? null : Math.max(0, Math.min(14, (highlightDiffSec - 5) / 5));
    renderDistributionChart(tmtStatsChart, trailMakingDiffCounts, 1220, bin, 'tmtAreaGrad', 'Trail Making B minus A Extra Time Distribution Chart', 14, 1.1, 5, 5, (v) => `${v}s`);
  }

  function renderOspanStatsChart(highlightPartialPct = null) {
    const bin = highlightPartialPct === null ? null : Math.max(0, Math.min(14, (highlightPartialPct - 30) / 5));
    renderDistributionChart(ospanStatsChart, ospanPartialPctCounts, 1250, bin, 'ospanAreaGrad', 'Operation Span Partial Recall Percentage Distribution Chart', 14, 1.1, 5, 30, (v) => `${v}%`);
  }

  function renderUfovStatsChart(highlightThresholdMs = null) {
    const bin = highlightThresholdMs === null ? null : Math.max(0, Math.min(14, (highlightThresholdMs - 20) / 20));
    renderDistributionChart(ufovStatsChart, ufovThresholdCounts, 1240, bin, 'ufovAreaGrad', 'UFOV Divided Attention Threshold Distribution Chart', 14, 1.1, 20, 20, (v) => `${v}`);
  }

  function renderMotStatsChart(highlightCapacity = null) {
    const bin = highlightCapacity === null ? null : Math.max(0, Math.min(14, (highlightCapacity - 1.5) / 0.35));
    renderDistributionChart(motStatsChart, motCapacityCounts, 1230, bin, 'motAreaGrad', 'Visual Tracking Capacity Distribution Chart', 14, 1.1, 0.35, 1.5, (v) => v.toFixed(1));
  }

  function renderMtStatsChart(highlightScore = null) {
    const bin = highlightScore === null ? null : Math.max(0, Math.min(14, (highlightScore - 25) / 5));
    renderDistributionChart(mtStatsChart, melodyTapScoreCounts, 1230, bin, 'mtAreaGrad', 'Left-Hand Melody and Rhythm Score Distribution Chart', 14, 1.1, 5, 0);
  }

  function renderOlStatsChart(highlightAccPct = null) {
    const bin = highlightAccPct === null ? null : Math.max(0, Math.min(14, (highlightAccPct - 30) / 5));
    renderDistributionChart(olStatsChart, objectLocationAccCounts, 1240, bin, 'olAreaGrad', 'Object-Location Memory Accuracy Distribution Chart', 14, 1.1, 5, 30, (v) => `${v}%`);
  }

  function renderBmtStatsChart(highlightLockPct = null) {
    const bin = highlightLockPct === null ? null : Math.max(0, Math.min(14, (highlightLockPct - 20) / 5));
    renderDistributionChart(bmtStatsChart, bimanualLockCounts, 1180, bin, 'bmtAreaGrad', 'Bimanual Dual-Cursor Tracking Lock Distribution Chart', 14, 1.1, 5, 20, (v) => `${v}%`);
  }

  function renderPrlStatsChart(highlightScore = null) {
    const bin = highlightScore === null ? null : Math.max(0, Math.min(14, (highlightScore - 25) / 5));
    renderDistributionChart(prlStatsChart, prlOptCounts, 1260, bin, 'prlAreaGrad', 'Probabilistic Reversal Learning Reversal Score Distribution Chart', 14, 1.1, 5, 25);
  }

  function renderItStatsChart(highlightMs = null) {
    const bin = highlightMs === null ? null : Math.max(0, Math.min(15, (highlightMs - 15) / 8));
    renderDistributionChart(itStatsChart, inspectionTimeCounts, 1340, bin, 'itAreaGrad', 'Inspection Time Threshold Distribution Chart', 15, 1.1, 8, 15, (v) => `${v}ms`);
  }

  function renderAbStatsChart(highlightPct = null) {
    const bin = highlightPct === null ? null : Math.max(0, Math.min(14, (highlightPct - 30) / 5));
    renderDistributionChart(abStatsChart, abConsolidationCounts, 1210, bin, 'abAreaGrad', 'Attentional Blink Consolidation Distribution Chart', 14, 1.1, 5, 30, (v) => `${v}%`);
  }

  function renderHkStatsChart(highlightSlope = null) {
    const bin = highlightSlope === null ? null : Math.max(0, Math.min(15, (highlightSlope - 20) / 15));
    renderDistributionChart(hkStatsChart, hkSlopeCounts, 1290, bin, 'hkAreaGrad', 'Hick-Hyman Slope Distribution Chart', 15, 1.1, 15, 20, (v) => `${v}`);
  }

  function renderBartStatsChart(highlightPts = null) {
    const bin = highlightPts === null ? null : Math.max(0, Math.min(14, (highlightPts - 180) / 60));
    renderDistributionChart(bartStatsChart, bartBankedCounts, 1240, bin, 'bartAreaGrad', 'BART Banked Points Distribution Chart', 14, 1.1, 60, 180);
  }

  function renderSm3StatsChart(highlightSlope = null) {
    const bin = highlightSlope === null ? null : Math.max(0, Math.min(15, highlightSlope));
    renderDistributionChart(sm3StatsChart, sm3SlopeCounts, 1250, bin, 'sm3AreaGrad', 'Shepard-Metzler 3D Rotation Slope Distribution Chart', 15, 1.1, 1.0, 0, (v) => `${v}`);
  }

  function renderPtStatsChart(highlightAcc = null) {
    const bin = highlightAcc === null ? null : Math.max(0, Math.min(14, (highlightAcc - 25) / 5));
    renderDistributionChart(ptStatsChart, perspectiveTakingAccCounts, 1240, bin, 'ptAreaGrad', 'Perspective Taking (3D) Accuracy Distribution Chart', 14, 1.1, 5, 25, (v) => `${v}%`);
  }

  function renderPfStatsChart(highlightAcc = null) {
    const bin = highlightAcc === null ? null : Math.max(0, Math.min(14, (highlightAcc - 25) / 5));
    renderDistributionChart(pfStatsChart, paperFoldingAccCounts, 1220, bin, 'pfAreaGrad', 'Paper Folding (Origami) Accuracy Distribution Chart', 14, 1.1, 5, 25, (v) => `${v}%`);
  }

  function renderTrStatsChart(highlightErrPct = null) {
    const bin = highlightErrPct === null ? null : Math.max(0, Math.min(15, highlightErrPct / 3.5));
    renderDistributionChart(trStatsChart, temporalReproErrorCounts, 1240, bin, 'trAreaGrad', 'Temporal Reproduction Mean Error Distribution Chart', 15, 1.1, 3.5, 0, (v) => `${v}%`);
  }

  function renderAimStatsChart(highlightMs = null) {
    const bin = highlightMs === null ? null : Math.max(0, Math.min(14, (highlightMs - 220) / 35));
    renderDistributionChart(aimStatsChart, aimTrainerCounts, 1240, bin, 'aimAreaGrad', 'Aim Trainer Time Per Target Distribution Chart', 14, 1.1, 35, 220, (v) => `${v}`);
  }

  function startNewChimpRun() {
    clearChimpTimers();
    const maxCells = prefs.cols * prefs.rows;
    const clampedStart = Math.max(1, Math.min(maxCells, Number(startLevelInput ? startLevelInput.value : prefs.startLevel) || prefs.startLevel));
    prefs.startLevel = clampedStart;
    savePrefs(prefs);
    syncStartLevelUI(clampedStart);

    chimpState.currentLevel = clampedStart;
    chimpState.highestPassed = Math.max(0, clampedStart - 1);
    chimpState.strikes = 0;
    chimpState.wonAnyRound = false;
    if (chimpState.bestScore === 0 && sessionScores.chimp?.bestNumeric > 0) {
      chimpState.bestScore = Number(sessionScores.chimp.bestNumeric);
    }
    chimpState.runStartBest = chimpState.bestScore;
    startChimpRound(false);
  }

  function retryCurrentChimpLevel() {
    if (activeTask !== 'chimp') return;
    if (chimpState.phase !== 'study' && chimpState.phase !== 'recall' && chimpState.phase !== 'intermission') return;
    startChimpRound(false);
  }

  function resetChimpToStart() {
    clearChimpTimers();
    chimpState.phase = 'start';
    chimpState.currentLevel = prefs.startLevel;
    chimpState.strikes = 0;
    syncStartLevelUI(prefs.startLevel);
    showChimpScreen('start');
  }

  /* =========================================================
     VISUAL MEMORY IMPLEMENTATION
     ========================================================= */
  function getVisualSide(level) {
    return Math.floor(Math.sqrt(9 + 3 * level));
  }

  function getVisualTargetCount(level, side) {
    return Math.min(side * side, level + 2);
  }

  function updateVisualBoardDimensions() {
    const side = vmState.side;
    const maxSidePx = Math.min(390, window.innerWidth - 36, window.innerHeight - 210);
    const gap = Math.max(5, Math.round(12 * (3 / side)));
    const tile = Math.max(24, Math.floor((maxSidePx - gap * (side - 1)) / side));
    const boardSize = tile * side + gap * (side - 1);
    const radius = Math.max(4, Math.min(10, Math.round(tile * 0.11)));

    const root = document.documentElement;
    root.style.setProperty('--vm-side', String(side));
    root.style.setProperty('--vm-tile', `${tile}px`);
    root.style.setProperty('--vm-gap', `${gap}px`);
    root.style.setProperty('--vm-radius', `${radius}px`);
    root.style.setProperty('--vm-board-size', `${boardSize}px`);
  }

  function updateVisualHud() {
    if (vmHudLevel) vmHudLevel.textContent = String(vmState.level);
    if (vmHudLives) vmHudLives.textContent = `${vmState.lives} / 3`;
    if (vmHudBest) vmHudBest.textContent = String(vmState.bestLevel);
    if (vmBoardLevel) vmBoardLevel.textContent = String(vmState.level);

    vmHearts.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'currentColor');
      svg.setAttribute('class', i < vmState.lives ? 'vm-heart' : 'vm-heart lost');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z');
      svg.appendChild(path);
      vmHearts.appendChild(svg);
    }
  }

  function showVisualScreen(name) {
    hideAllScreens();
    if (name === 'start') vmScreenStart.classList.remove('hidden');
    if (name === 'board') {
      vmScreenBoard.classList.remove('hidden');
      updateVisualBoardDimensions();
    }
    if (name === 'results') vmScreenResults.classList.remove('hidden');
    updateVisualHud();
  }

  function buildVisualBoardDOM(totalCells) {
    vmBoard.innerHTML = '';
    const frag = document.createDocumentFragment();

    for (let i = 0; i < totalCells; i++) {
      const cell = document.createElement('div');
      cell.className = 'vm-cell disabled';
      cell.setAttribute('role', 'gridcell');
      cell.dataset.index = String(i);

      cell.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        handleVisualCellTap(i);
      });

      frag.appendChild(cell);
    }

    vmBoard.appendChild(frag);
  }

  function renderVisualBoard() {
    const totalCells = vmState.side * vmState.side;
    if (vmBoard.children.length !== totalCells) {
      buildVisualBoardDOM(totalCells);
    }

    const cells = vmBoard.children;
    for (let i = 0; i < totalCells; i++) {
      const cell = cells[i];
      const isRecall = vmState.phase === 'recall';
      const isLit = vmState.phase === 'reveal'
        ? vmState.targets.has(i)
        : (vmState.phase === 'recall' || vmState.phase === 'feedback') && vmState.pickedCorrect.has(i);
      const isWrong = (vmState.phase === 'recall' || vmState.phase === 'feedback') && vmState.pickedWrong.has(i);
      const isMissed = vmState.phase === 'feedback' && !vmState.pickedCorrect.has(i) && vmState.targets.has(i);

      cell.classList.toggle('disabled', !isRecall);
      cell.classList.toggle('lit', isLit);
      cell.classList.toggle('wrong', isWrong);
      cell.classList.toggle('missed-target', isMissed);
    }
  }

  function startVisualAttempt() {
    clearVisualTimers();

    const side = getVisualSide(vmState.level);
    const totalCells = side * side;
    const targetCount = getVisualTargetCount(vmState.level, side);
    const isPractice = Boolean(prefs.vmPractice);
    const timeScale = isPractice && Number.isFinite(prefs.vmTimeScale) ? prefs.vmTimeScale : 1;
    const isUnlimited = isPractice && timeScale === 0;
    const flashMs = Math.round(1200 * timeScale);

    const vmPracticeKicker = document.getElementById('vm-practice-kicker');
    const vmSkipFlashBtn = document.getElementById('vm-skip-flash-btn');
    if (vmPracticeKicker) vmPracticeKicker.classList.toggle('hidden', !isPractice);
    if (vmSkipFlashBtn) vmSkipFlashBtn.classList.add('hidden');

    const enterVmRecall = () => {
      if (vmState.phase !== 'reveal') return;
      clearVisualTimers();
      vmState.phase = 'recall';
      if (vmSkipFlashBtn) vmSkipFlashBtn.classList.add('hidden');
      renderVisualBoard();
    };

    if (vmSkipFlashBtn) {
      vmSkipFlashBtn.onclick = enterVmRecall;
    }

    vmState.side = side;
    vmState.targets = new Set(shufflePositions(totalCells).slice(0, targetCount));
    vmState.pickedCorrect.clear();
    vmState.pickedWrong.clear();
    vmState.lastShakenTile = null;
    vmState.phase = 'blank';

    vmBoard.classList.remove('board-success');
    buildVisualBoardDOM(totalCells);
    renderVisualBoard();
    showVisualScreen('board');
    updateVisualHud();

    scheduleVisualTimer(() => {
      vmState.phase = 'reveal';
      playVisualCue('reveal');
      renderVisualBoard();
      if (isPractice && vmSkipFlashBtn) {
        vmSkipFlashBtn.classList.remove('hidden');
      }
      if (!isUnlimited) {
        scheduleVisualTimer(enterVmRecall, flashMs);
      }
    }, 500);
  }

  function handleVisualCellTap(index) {
    if (vmState.phase !== 'recall') return;
    if (vmState.pickedCorrect.has(index) || vmState.pickedWrong.has(index)) return;

    if (vmState.targets.has(index)) {
      vmState.lastShakenTile = null;
      vmState.pickedCorrect.add(index);
      playVisualCue('recall', vmState.pickedCorrect.size);
      renderVisualBoard();

      if (vmState.pickedCorrect.size === vmState.targets.size) {
        vmState.phase = 'feedback';
        vmBoard.classList.add('board-success');
        playVisualCue('success');
        renderVisualBoard();

        if (!prefs.vmPractice && vmState.level > vmState.bestLevel) {
          vmState.bestLevel = vmState.level;
          saveBest(STORAGE_KEYS.vmBest, vmState.bestLevel);
          updateVisualHud();
        }

        scheduleVisualTimer(() => {
          vmState.level += 1;
          startVisualAttempt();
        }, 500);
      }
    } else {
      vmState.pickedWrong.add(index);
      vmState.lastShakenTile = index;
      playVisualCue('mistake');
      renderVisualBoard();

      const tappedCell = vmBoard.children[index];
      if (tappedCell) {
        tappedCell.classList.remove('shake-once');
        void tappedCell.offsetWidth;
        tappedCell.classList.add('shake-once');
        scheduleVisualTimer(() => {
          tappedCell.classList.remove('shake-once');
          if (vmState.lastShakenTile === index) {
            vmState.lastShakenTile = null;
          }
        }, 240);
      }

      if (vmState.pickedWrong.size >= 3) {
        vmState.phase = 'feedback';
        vmState.lives -= 1;
        updateVisualHud();
        renderVisualBoard();

        scheduleVisualTimer(() => {
          if (vmState.lives <= 0) {
            finishVisualRun();
          } else {
            startVisualAttempt();
          }
        }, 500);
      }
    }
  }

  function finishVisualRun() {
    clearVisualTimers();
    vmState.phase = 'gameover';

    const finalLevel = vmState.level;
    const isPractice = Boolean(prefs.vmPractice);
    const percentile = isPractice ? null : computeVisualPercentile(finalLevel);
    const isNewBest = !isPractice && finalLevel > vmState.bestLevel;
    if (isNewBest) {
      vmState.bestLevel = finalLevel;
      saveBest(STORAGE_KEYS.vmBest, vmState.bestLevel);
    }
    recordTaskScore('visual', isPractice ? `Level ${finalLevel} (Practice)` : `Level ${finalLevel}`, percentile, isPractice ? null : finalLevel, false);

    vmResultsScore.textContent = `Level ${finalLevel}`;
    vmResultsPercentile.textContent = isPractice ? 'N/A' : `${percentile.toFixed(1)}%`;
    vmResultsBest.textContent = `Level ${vmState.bestLevel}`;
    renderVisualStatsChart(isPractice ? null : finalLevel);
    showVisualScreen('results');
    vmPlayAgainBtn.focus();
  }

  function startNewVisualRun() {
    clearVisualTimers();
    const clampedStart = Math.max(1, Math.min(50, Number(vmStartLevelInput ? vmStartLevelInput.value : prefs.vmStartLevel) || prefs.vmStartLevel));
    prefs.vmStartLevel = clampedStart;
    savePrefs(prefs);
    syncVmStartLevelUI(clampedStart);

    vmState.level = clampedStart;
    vmState.lives = 3;
    startVisualAttempt();
  }

  function resetVisualToStart() {
    clearVisualTimers();
    vmState.phase = 'start';
    vmState.level = prefs.vmStartLevel;
    vmState.lives = 3;
    syncVmStartLevelUI(prefs.vmStartLevel);
    showVisualScreen('start');
  }

  /* =========================================================
     NUMBER MEMORY IMPLEMENTATION
     ========================================================= */
  function generateRandomDigits(length) {
    const digits = [];
    digits.push(String(Math.floor(Math.random() * 9) + 1));
    for (let i = 1; i < length; i++) {
      digits.push(String(Math.floor(Math.random() * 10)));
    }
    return digits.join('');
  }

  function updateNumberHud() {
    if (nmHudLevel) nmHudLevel.textContent = String(nmState.level);
    if (nmHudBest) nmHudBest.textContent = String(nmState.bestScore);
  }

  function showNumberScreen(name) {
    hideAllScreens();
    if (name === 'start') nmScreenStart.classList.remove('hidden');
    if (name === 'reveal') nmScreenReveal.classList.remove('hidden');
    if (name === 'recall') nmScreenRecall.classList.remove('hidden');
    if (name === 'feedback') nmScreenFeedback.classList.remove('hidden');
    updateNumberHud();
  }

  const MAJOR_SYSTEM_MAP = {
    '0': ['S', 'Z'],
    '1': ['T', 'D'],
    '2': ['N'],
    '3': ['M'],
    '4': ['R'],
    '5': ['L'],
    '6': ['J', 'SH', 'CH'],
    '7': ['K', 'G'],
    '8': ['F', 'V'],
    '9': ['P', 'B']
  };

  function renderNumberMajorGuide(targetStr) {
    if (!nmMajorGuide) return;
    nmMajorGuide.innerHTML = '';
    for (const ch of targetStr) {
      const pair = document.createElement('div');
      pair.className = 'nm-major-pair';

      const digitEl = document.createElement('span');
      digitEl.className = 'nm-major-digit-big';
      digitEl.textContent = ch;

      const chip = document.createElement('div');
      chip.className = 'nm-major-chip';
      const sounds = MAJOR_SYSTEM_MAP[ch] || ['?'];
      for (const s of sounds) {
        const line = document.createElement('span');
        line.textContent = s;
        chip.appendChild(line);
      }

      pair.appendChild(digitEl);
      pair.appendChild(chip);
      nmMajorGuide.appendChild(pair);
    }
  }

  function startNumberRound() {
    clearNumberTimers();
    const digitsCount = nmState.level;
    const target = generateRandomDigits(digitsCount);
    const timeScale = Number.isFinite(prefs.nmTimeScale) ? prefs.nmTimeScale : 1;
    const isUnlimited = timeScale === 0;
    const revealDurationMs = Math.round((1000 + 800 * digitsCount) * timeScale);

    nmState.phase = 'reveal';
    nmState.targetNumber = target;
    nmState.userAnswer = '';
    nmState.buttonsReady = false;

    nmDisplayNumber.textContent = target;
    const showMajor = Boolean(prefs.nmMajorPractice);
    if (nmPracticeKicker) nmPracticeKicker.classList.toggle('hidden', !showMajor);
    if (nmDisplayNumber) nmDisplayNumber.classList.toggle('hidden', showMajor);
    if (nmMajorGuide) {
      nmMajorGuide.classList.toggle('hidden', !showMajor);
      if (showMajor) {
        renderNumberMajorGuide(target);
      } else {
        nmMajorGuide.innerHTML = '';
      }
    }
    showNumberScreen('reveal');

    const progressTrack = nmProgressFill ? nmProgressFill.parentElement : null;
    const studyStartMs = performance.now();
    if (isUnlimited) {
      if (progressTrack) progressTrack.classList.add('hidden');
      if (nmSkipRevealBtn) nmSkipRevealBtn.textContent = 'Continue';
      if (nmStudyTimer) {
        updateNmStudyTimerText('0.0s');
        nmStudyInterval = setInterval(() => {
          const elapsedSec = (performance.now() - studyStartMs) / 1000;
          updateNmStudyTimerText(`${elapsedSec.toFixed(1)}s`);
        }, 100);
      }
      return;
    }

    if (progressTrack) progressTrack.classList.remove('hidden');
    if (nmSkipRevealBtn) nmSkipRevealBtn.textContent = 'Skip Timer';
    if (nmStudyTimer) {
      updateNmStudyTimerText(`${(revealDurationMs / 1000).toFixed(1)}s`);
      nmStudyInterval = setInterval(() => {
        const remainingSec = Math.max(0, (revealDurationMs - (performance.now() - studyStartMs)) / 1000);
        updateNmStudyTimerText(`${remainingSec.toFixed(1)}s`);
      }, 100);
    }

    nmProgressFill.style.transition = 'none';
    nmProgressFill.style.transform = 'scaleX(1)';
    void nmProgressFill.offsetWidth;
    nmProgressFill.style.transition = `transform ${revealDurationMs}ms linear`;
    nmProgressFill.style.transform = 'scaleX(0)';

    scheduleNumberTimer(() => {
      enterNumberRecall();
    }, revealDurationMs);
  }

  function enterNumberRecall() {
    if (nmState.phase !== 'reveal') return;
    clearNumberTimers();
    nmState.phase = 'recall';
    nmAnswerInput.value = '';
    showNumberScreen('recall');
    nmAnswerInput.focus();
  }

  function buildNumberComparisonHTML(targetStr, answerStr) {
    let html = '';
    for (let i = 0; i < answerStr.length; i++) {
      const ch = answerStr[i];
      const safeChar = ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '&' ? '&amp;' : ch;
      if (i < targetStr.length && ch === targetStr[i]) {
        html += `<span>${safeChar}</span>`;
      } else {
        html += `<span class="nm-digit-wrong">${safeChar}</span>`;
      }
    }
    return html;
  }

  function handleNumberSubmit() {
    if (nmState.phase !== 'recall') return;
    const rawAnswer = nmAnswerInput.value;
    if (!rawAnswer || rawAnswer.trim() === '') {
      nmAnswerInput.focus();
      return;
    }

    clearNumberTimers();
    nmState.userAnswer = rawAnswer;
    const isExactMatch = rawAnswer === nmState.targetNumber;
    nmState.wasCorrect = isExactMatch;
    nmState.phase = isExactMatch ? 'feedback' : 'gameover';
    nmState.buttonsReady = false;

    nmFbCorrectWrap.classList.remove('visible');
    nmFbAnswerWrap.classList.remove('visible');
    nmFbLevelWrap.classList.remove('visible');
    nmFbActionsWrap.classList.remove('visible');

    nmFbCorrect.textContent = nmState.targetNumber;
    nmFbAnswer.innerHTML = buildNumberComparisonHTML(nmState.targetNumber, rawAnswer);
    nmFbLevel.textContent = `Level ${nmState.level}`;

    if (isExactMatch) {
      playChimpTone('win');
      if (!prefs.nmMajorPractice && nmState.level > nmState.bestScore) {
        nmState.bestScore = nmState.level;
        saveBest(STORAGE_KEYS.nmBest, nmState.bestScore);
      }
      nmFailMeta.classList.add('hidden');
      nmNextBtn.classList.remove('hidden');
      nmPlayAgainBtn.classList.add('hidden');
      nmCustomizeBtn.classList.add('hidden');
    } else {
      playChimpTone('error');
      const recordedScore = nmState.level;
      const percentile = computeNumberMemoryPercentile(recordedScore);
      const isNewBest = !prefs.nmMajorPractice && recordedScore > nmState.bestScore;
      if (isNewBest) {
        nmState.bestScore = recordedScore;
        saveBest(STORAGE_KEYS.nmBest, nmState.bestScore);
      }

      nmFailMeta.classList.remove('hidden');
      nmResultsPercentile.textContent = `${percentile.toFixed(1)}%`;
      nmResultsBest.textContent = `Level ${nmState.bestScore}`;
      if (!prefs.nmMajorPractice) {
        recordTaskScore('number', `Level ${recordedScore}`, percentile, recordedScore, false);
      }
      renderNumberStatsChart(recordedScore);

      nmNextBtn.classList.add('hidden');
      nmPlayAgainBtn.classList.remove('hidden');
      nmCustomizeBtn.classList.remove('hidden');
    }

    showNumberScreen('feedback');

    requestAnimationFrame(() => {
      nmFbCorrectWrap.classList.add('visible');
    });
    scheduleNumberTimer(() => {
      nmFbAnswerWrap.classList.add('visible');
    }, 300);
    scheduleNumberTimer(() => {
      nmFbLevelWrap.classList.add('visible');
    }, 600);
    scheduleNumberTimer(() => {
      nmFbActionsWrap.classList.add('visible');
      nmState.buttonsReady = true;
      if (isExactMatch) {
        nmNextBtn.focus();
      } else {
        nmPlayAgainBtn.focus();
      }
    }, 900);
  }

  function advanceNumberRound() {
    if (!nmState.wasCorrect || nmState.phase !== 'feedback') return;
    nmState.level += 1;
    startNumberRound();
  }

  function startNewNumberRun() {
    clearNumberTimers();
    const clampedStart = Math.max(1, Math.min(40, Number(nmStartLevelInput ? nmStartLevelInput.value : prefs.nmStartLevel) || prefs.nmStartLevel));
    prefs.nmStartLevel = clampedStart;
    savePrefs(prefs);
    syncNmStartLevelUI(clampedStart);

    nmState.level = clampedStart;
    startNumberRound();
  }

  function resetNumberToStart() {
    clearNumberTimers();
    nmState.phase = 'start';
    nmState.level = prefs.nmStartLevel;
    syncNmStartLevelUI(prefs.nmStartLevel);
    showNumberScreen('start');
  }

  /* =========================================================
     SEQUENCE MEMORY IMPLEMENTATION
     ========================================================= */
  function updateSequenceBoardDimensions() {
    const maxSidePx = Math.min(390, window.innerWidth - 36, window.innerHeight - 210);
    const gap = 14;
    const tile = Math.max(76, Math.floor((maxSidePx - gap * 2) / 3));
    const boardSize = tile * 3 + gap * 2;

    const root = document.documentElement;
    root.style.setProperty('--sm-tile', `${tile}px`);
    root.style.setProperty('--sm-gap', `${gap}px`);
    root.style.setProperty('--sm-board-size', `${boardSize}px`);
  }

  function updateSequenceHud() {
    if (smHudLevel) smHudLevel.textContent = String(smState.level);
    if (smHudBest) smHudBest.textContent = String(smState.bestScore);
    if (smBoardLevel) smBoardLevel.textContent = String(smState.level);
  }

  function showSequenceScreen(name) {
    hideAllScreens();
    if (name === 'start') smScreenStart.classList.remove('hidden');
    if (name === 'board') {
      smScreenBoard.classList.remove('hidden');
      updateSequenceBoardDimensions();
    }
    if (name === 'results') smScreenResults.classList.remove('hidden');
    updateSequenceHud();
  }

  function pickNextSequenceTile(previousTile) {
    if (previousTile === null || previousTile === undefined) {
      return Math.floor(Math.random() * 9);
    }
    const offset = Math.floor(Math.random() * 8);
    return offset >= previousTile ? offset + 1 : offset;
  }

  function buildSequenceBoardDOM() {
    smBoard.innerHTML = '';
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 9; i++) {
      const cell = document.createElement('div');
      cell.className = 'sm-cell';
      cell.setAttribute('role', 'gridcell');
      cell.dataset.index = String(i);

      cell.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        handleSequenceTileDown(i);
      });

      frag.appendChild(cell);
    }
    smBoard.appendChild(frag);
  }

  function syncSequenceBoardClasses() {
    const cells = smBoard.children;
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      cell.classList.toggle('disabled', smState.phase !== 'recall');
      cell.classList.toggle('lit', smState.litTile === i);
      cell.classList.toggle('wrong', smState.wrongTile === i);
    }
    smLast4Btn.classList.toggle('hidden', smState.phase !== 'playback' || smState.sequence.length <= 4);
  }

  function playSequenceSlice(subSequence, startDelayMs) {
    clearSequenceTimers();
    smState.phase = 'playback';
    smState.recallIndex = 0;
    smState.litTile = null;
    smState.wrongTile = null;
    syncSequenceBoardClasses();

    const stepDurationMs = 500;

    subSequence.forEach((tileIdx, step) => {
      scheduleSequenceTimer(() => {
        smState.litTile = tileIdx;
        playSequenceTileTone(tileIdx);
        syncSequenceBoardClasses();
      }, startDelayMs + step * stepDurationMs);
    });

    const totalPlaybackEndMs = startDelayMs + subSequence.length * stepDurationMs;
    scheduleSequenceTimer(() => {
      smState.litTile = null;
      smState.phase = 'recall';
      syncSequenceBoardClasses();
    }, totalPlaybackEndMs);
  }

  function startSequenceLevel() {
    clearSequenceTimers();

    while (smState.sequence.length < smState.level) {
      const prev = smState.sequence.length > 0 ? smState.sequence[smState.sequence.length - 1] : null;
      smState.sequence.push(pickNextSequenceTile(prev));
    }

    smBoard.classList.remove('board-success');

    if (smBoard.children.length !== 9) {
      buildSequenceBoardDOM();
    }
    showSequenceScreen('board');

    playSequenceSlice(smState.sequence, 1000);
  }

  function playLastFourSequence() {
    if (smState.phase !== 'playback' || smState.sequence.length <= 4) return;
    const lastFour = smState.sequence.slice(-4);
    playSequenceSlice(lastFour, 1000);
  }

  function handleSequenceTileDown(tileIndex) {
    if (smState.phase !== 'recall') return;

    const expectedTile = smState.sequence[smState.recallIndex];

    if (tileIndex === expectedTile) {
      playSequenceTileTone(tileIndex);
      smState.litTile = tileIndex;
      syncSequenceBoardClasses();

      scheduleSequenceTimer(() => {
        if (smState.litTile === tileIndex && smState.phase !== 'gameover') {
          smState.litTile = null;
          syncSequenceBoardClasses();
        }
      }, 140);

      smState.recallIndex += 1;

      if (smState.recallIndex >= smState.sequence.length) {
        smState.phase = 'transition';
        smBoard.classList.add('board-success');
        syncSequenceBoardClasses();

        if (smState.level > smState.bestScore) {
          smState.bestScore = smState.level;
          saveBest(STORAGE_KEYS.smBest, smState.bestScore);
          updateSequenceHud();
        }

        scheduleSequenceTimer(() => {
          smState.level += 1;
          startSequenceLevel();
        }, 350);
      }
    } else {
      clearSequenceTimers();
      smState.phase = 'gameover';
      smState.litTile = null;
      smState.wrongTile = tileIndex;
      playChimpTone('error');
      syncSequenceBoardClasses();

      scheduleSequenceTimer(() => {
        finishSequenceRun();
      }, 420);
    }
  }

  function finishSequenceRun() {
    clearSequenceTimers();
    smState.phase = 'gameover';

    const recordedScore = smState.level;
    const percentile = computeSequenceMemoryPercentile(recordedScore);
    const isNewBest = recordedScore > smState.bestScore;
    if (isNewBest) {
      smState.bestScore = recordedScore;
      saveBest(STORAGE_KEYS.smBest, smState.bestScore);
    }

    smResultsScore.textContent = `Level ${recordedScore}`;
    smResultsPercentile.textContent = `${percentile.toFixed(1)}%`;
    smResultsBest.textContent = `Level ${smState.bestScore}`;
    recordTaskScore('sequence', `Level ${recordedScore}`, percentile, recordedScore, false);
    renderSequenceStatsChart(recordedScore);
    showSequenceScreen('results');
    smPlayAgainBtn.focus();
  }

  function startNewSequenceRun() {
    clearSequenceTimers();
    const clampedStart = Math.max(1, Math.min(50, Number(smStartLevelInput ? smStartLevelInput.value : prefs.smStartLevel) || prefs.smStartLevel));
    prefs.smStartLevel = clampedStart;
    savePrefs(prefs);
    syncSmStartLevelUI(clampedStart);

    smState.level = clampedStart;
    smState.sequence = [];
    startSequenceLevel();
  }

  function resetSequenceToStart() {
    clearSequenceTimers();
    smState.phase = 'start';
    smState.level = prefs.smStartLevel;
    smState.sequence = [];
    syncSmStartLevelUI(prefs.smStartLevel);
    showSequenceScreen('start');
  }

  /* =========================================================
     VERBAL MEMORY IMPLEMENTATION
     ========================================================= */
  function updateVerbalHud() {
    if (vbmHudLives) vbmHudLives.textContent = String(vbmState.lives);
    if (vbmHudScore) vbmHudScore.textContent = String(vbmState.score);
    if (vbmHudBest) vbmHudBest.textContent = String(vbmState.bestScore);
    if (vbmPlayLives) vbmPlayLives.textContent = String(vbmState.lives);
    if (vbmPlayScore) vbmPlayScore.textContent = String(vbmState.score);
  }

  function showVerbalScreen(name) {
    hideAllScreens();
    if (name === 'start') vbmScreenStart.classList.remove('hidden');
    if (name === 'play') vbmScreenPlay.classList.remove('hidden');
    if (name === 'results') vbmScreenResults.classList.remove('hidden');
    updateVerbalHud();
  }

  function drawNextVerbalWord() {
    const seenList = Array.from(vbmState.seenWords);
    let candidate = '';

    while (true) {
      const useSeenPool = seenList.length > 0 && Math.random() < 0.5;
      if (useSeenPool) {
        candidate = seenList[Math.floor(Math.random() * seenList.length)];
      } else {
        candidate = verbalDictionary[Math.floor(Math.random() * verbalDictionary.length)];
      }

      if (candidate !== vbmState.currentWord) {
        break;
      }
    }

    vbmState.currentWord = candidate;
    vbmWordDisplay.textContent = candidate;
  }

  function handleVerbalChoice(choseSeen) {
    if (vbmState.phase !== 'play') return;

    const word = vbmState.currentWord;
    const isActuallySeen = vbmState.seenWords.has(word);
    const isCorrect = choseSeen === isActuallySeen;

    vbmState.seenWords.add(word);

    if (isCorrect) {
      vbmState.score += 1;
      playChimpTone('pick', Math.min(20, (vbmState.score % 12) + 1));
      if (vbmState.score > vbmState.bestScore) {
        vbmState.bestScore = vbmState.score;
        saveBest(STORAGE_KEYS.vbmBest, vbmState.bestScore);
      }
      updateVerbalHud();
      drawNextVerbalWord();
    } else {
      vbmState.lives -= 1;
      playChimpTone('error');
      updateVerbalHud();

      if (vbmState.lives <= 0) {
        finishVerbalRun();
      } else {
        drawNextVerbalWord();
      }
    }
  }

  function finishVerbalRun() {
    vbmState.phase = 'gameover';
    const finalScore = vbmState.score;
    const percentile = computeVerbalMemoryPercentile(finalScore);
    const isNewBest = finalScore > 0 && finalScore >= vbmState.bestScore;

    vbmResultsScore.textContent = `${finalScore} words`;
    vbmResultsPercentile.textContent = `${percentile.toFixed(1)}%`;
    vbmResultsBest.textContent = `${vbmState.bestScore} words`;
    recordTaskScore('verbal', `${finalScore} words`, percentile, finalScore, false);
    renderVerbalStatsChart(finalScore);
    showVerbalScreen('results');
    vbmPlayAgainBtn.focus();
  }

  function startNewVerbalRun() {
    vbmState.phase = 'play';
    vbmState.lives = 3;
    vbmState.score = 0;
    vbmState.currentWord = null;
    vbmState.seenWords.clear();
    drawNextVerbalWord();
    showVerbalScreen('play');
  }

  function resetVerbalToStart() {
    vbmState.phase = 'start';
    vbmState.lives = 3;
    vbmState.score = 0;
    vbmState.currentWord = null;
    vbmState.seenWords.clear();
    showVerbalScreen('start');
  }

  /* =========================================================
     REACTION TIME IMPLEMENTATION
     ========================================================= */
  function updateReactionHud() {
    if (rtHudAttempt) rtHudAttempt.textContent = `${rtState.times.length} / 5`;
    if (rtHudBest) rtHudBest.textContent = rtState.bestMean > 0 ? `${Math.round(rtState.bestMean)} ms` : '—';

    const dotEls = rtDots.children;
    for (let i = 0; i < dotEls.length; i++) {
      dotEls[i].classList.toggle('done', i < rtState.times.length);
    }
  }

  function showReactionScreen(name) {
    hideAllScreens();
    if (name === 'start') {
      rtScreenStart.classList.remove('hidden');
      stageEl.classList.add('rt-interactive');
    } else if (name === 'play') {
      rtScreenPlay.classList.remove('hidden');
      stageEl.classList.add('rt-interactive');
      if (rtState.phase === 'wait') {
        stageEl.classList.add('rt-wait');
      } else if (rtState.phase === 'go') {
        stageEl.classList.add('rt-go');
      }
    } else if (name === 'results') {
      rtScreenResults.classList.remove('hidden');
    }
    updateReactionHud();
  }

  function startReactionAttempt() {
    clearReactionTimers();
    rtState.phase = 'wait';
    rtPlayIcon.innerHTML = `
      <svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="5" cy="12" r="2.4"></circle>
        <circle cx="12" cy="12" r="2.4"></circle>
        <circle cx="19" cy="12" r="2.4"></circle>
      </svg>
    `;
    rtPlayTitle.textContent = 'Wait for green';
    rtPlaySub.textContent = '';
    showReactionScreen('play');

    const delayMs = 2500 + Math.floor(Math.random() * 2500);
    rtState.waitTimerId = setTimeout(() => {
      rtState.waitTimerId = null;
      if (rtState.phase !== 'wait' || activeTask !== 'reaction') return;
      rtState.phase = 'go';
      rtPlayIcon.innerHTML = `
        <svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="5" cy="12" r="2.4"></circle>
          <circle cx="12" cy="12" r="2.4"></circle>
          <circle cx="19" cy="12" r="2.4"></circle>
        </svg>
      `;
      rtPlayTitle.textContent = 'Click!';
      rtPlaySub.textContent = '';
      showReactionScreen('play');
      const swEl = document.getElementById('rt-stopwatch');
      // Start timer strictly on the rendered green frame
      rtState.stopwatchRafId = requestAnimationFrame(() => {
        if (rtState.phase !== 'go' || activeTask !== 'reaction') {
          rtState.stopwatchRafId = null;
          return;
        }
        rtState.goTimestamp = performance.now();
        if (swEl && prefs.rtShowStopwatch) {
          swEl.textContent = '0 ms';
          swEl.classList.remove('hidden');
          const tickSw = () => {
            if (rtState.phase !== 'go' || activeTask !== 'reaction') {
              rtState.stopwatchRafId = null;
              return;
            }
            const elapsed = Math.max(0, Math.round(performance.now() - rtState.goTimestamp));
            swEl.textContent = `${elapsed} ms`;
            rtState.stopwatchRafId = requestAnimationFrame(tickSw);
          };
          rtState.stopwatchRafId = requestAnimationFrame(tickSw);
        } else {
          rtState.stopwatchRafId = null;
          if (swEl) swEl.classList.add('hidden');
        }
      });
    }, delayMs);
  }

  function handleReactionPress() {
    if (activeTask !== 'reaction') return;

    if (rtState.phase === 'start') {
      rtState.times = [];
      startReactionAttempt();
      return;
    }

    if (rtState.phase === 'wait') {
      clearReactionTimers();
      rtState.phase = 'early';
      playChimpTone('error');
      rtPlayIcon.innerHTML = `
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
      `;
      rtPlayTitle.textContent = 'Too soon!';
      rtPlaySub.textContent = 'Click to try again.';
      showReactionScreen('play');
      return;
    }

    if (rtState.phase === 'go') {
      const elapsedMs = Math.max(1, Math.round(performance.now() - rtState.goTimestamp));
      rtState.times.push(elapsedMs);
      playChimpTone('pick', rtState.times.length * 2);

      if (rtState.times.length >= 5) {
        finishReactionRun();
      } else {
        rtState.phase = 'step';
        rtPlayIcon.innerHTML = `
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
        `;
        rtPlayTitle.textContent = `${elapsedMs} ms`;
        rtPlaySub.textContent = 'Click to keep going';
        showReactionScreen('play');
      }
      return;
    }

    if (rtState.phase === 'early' || rtState.phase === 'step') {
      startReactionAttempt();
    }
  }

  function finishReactionRun() {
    clearReactionTimers();
    rtState.phase = 'gameover';

    const sum = rtState.times.reduce((acc, v) => acc + v, 0);
    const rawMean = sum / rtState.times.length;
    const rawRounded = Math.round(rawMean);
    const activeInput = (Array.isArray(prefs.rtInputs) && prefs.rtInputs.find((i) => i.id === prefs.rtActiveInputId))
      || (Array.isArray(prefs.rtInputs) && prefs.rtInputs[0])
      || { id: 'default', name: 'Default', delayMs: Math.max(0, Number(prefs.rtDelayMs) || 0) };
    const delayMs = Math.max(0, Math.min(150, Number(activeInput.delayMs) || 0));
    prefs.rtDelayMs = delayMs;
    const adjustedTrueMean = Math.max(1, rawMean - delayMs);
    const adjustedRounded = Math.round(adjustedTrueMean);
    const percentile = computeReactionTimePercentile(adjustedRounded);

    const isNewBest = rtState.bestMean === 0 || adjustedTrueMean < rtState.bestMean;
    if (isNewBest) {
      rtState.bestMean = adjustedTrueMean;
      saveBest(STORAGE_KEYS.rtBest, adjustedTrueMean);
    }

    rtResultsScore.textContent = `${adjustedRounded} ms`;
    if (rtResultsRaw) rtResultsRaw.textContent = `${rawRounded} ms`;
    if (rtResultsDelay) rtResultsDelay.textContent = `−${delayMs} ms`;
    rtResultsPercentile.textContent = `${percentile.toFixed(1)}%`;
    rtResultsBest.textContent = `${Math.round(rtState.bestMean)} ms`;

    const rawTimes = rtState.times.map((v) => Math.round(v));
    const variance = rtState.times.length > 1
      ? rtState.times.reduce((acc, v) => acc + Math.pow(v - rawMean, 2), 0) / rtState.times.length
      : 0;
    const sd = Math.sqrt(variance);
    const minRt = Math.min(...rtState.times);
    const maxRt = Math.max(...rtState.times);
    const rangeMs = maxRt - minRt;
    const hasPreClick = minRt < 120;

    // Sensitive consistency rating penalizing high variation and suspiciously fast pre-clicks
    let rtRating = 10.0 - Math.max(0, sd - 10) * 0.14 - Math.max(0, rangeMs - 30) * 0.025;
    if (hasPreClick) rtRating = Math.min(rtRating - 2.5, minRt < 100 ? 2.5 : 4.5);
    rtRating = Number(Math.max(1.0, Math.min(10.0, rtRating)).toFixed(1));

    const rtAttemptsEl = document.getElementById('rt-results-attempts');
    const rtSdEl = document.getElementById('rt-results-sd');
    if (rtAttemptsEl) rtAttemptsEl.textContent = rawTimes.map((t) => `${t} ms`).join(' · ');
    if (rtSdEl) rtSdEl.textContent = `${Math.round(sd)} ms`;

    const rtBragEl = document.getElementById('rt-brag-card');
    if (rtBragEl) {
      const varClass = (!hasPreClick && sd <= 20) ? 'good' : (!hasPreClick && sd <= 38) ? 'warn' : 'bad';
      const varTag = hasPreClick ? 'Pre-Click?' : sd <= 20 ? 'Consistent' : sd <= 38 ? 'Moderate Spread' : 'Erratic';
      const rangeClass = rangeMs <= 45 ? 'good' : rangeMs <= 85 ? 'warn' : 'bad';
      rtBragEl.innerHTML = `
        <div class="brag-rating-left">
          <span class="brag-rating-kicker">Run Rating</span>
          <span class="brag-rating-score">${rtRating.toFixed(1)} <small>/ 10</small></span>
        </div>
        <div class="brag-rating-badges">
          <span class="brag-badge ${varClass}">SD: ${Math.round(sd)} ms (${varTag})</span>
          <span class="brag-badge ${rangeClass}">Range: ${Math.round(rangeMs)} ms</span>
        </div>
      `;
      rtBragEl.classList.remove('hidden');
    }

    recordTaskScore('reaction', `${adjustedRounded} ms (${rawRounded} ms)`, percentile, adjustedTrueMean, true);
    if (sessionScores.reaction && Array.isArray(sessionScores.reaction.history) && sessionScores.reaction.history.length > 0) {
      const lastEntry = sessionScores.reaction.history[sessionScores.reaction.history.length - 1];
      lastEntry.inputId = activeInput.id;
      lastEntry.inputName = activeInput.name;
      lastEntry.delayMs = delayMs;
      lastEntry.rawMean = rawMean;
      try {
        localStorage.setItem(STORAGE_KEYS.sessionScores, JSON.stringify(sessionScores));
      } catch (e) {}
    }
    saveTaskRunRating('reaction', rtRating);
    renderReactionStatsChart(adjustedRounded);
    showReactionScreen('results');
    captureTaskResultsDetails('reaction');
    if (sessionScores.reaction && Array.isArray(sessionScores.reaction.history) && sessionScores.reaction.history.length > 0) {
      const lastEntry = sessionScores.reaction.history[sessionScores.reaction.history.length - 1];
      if (!Array.isArray(lastEntry.details)) lastEntry.details = [];
      if (!lastEntry.details.some((d) => d && /input/i.test(d.label || ''))) {
        lastEntry.details.push({ label: 'Input Source', value: `${activeInput.name} (−${delayMs} ms)` });
        try {
          localStorage.setItem(STORAGE_KEYS.sessionScores, JSON.stringify(sessionScores));
        } catch (e) {}
      }
    }
    rtPlayAgainBtn.focus();
  }

  function updateReactionEntryInput(idx, inputId) {
    const saved = sessionScores.reaction;
    if (!saved || !Array.isArray(saved.history) || idx < 0 || idx >= saved.history.length) return;
    const inputs = Array.isArray(prefs.rtInputs) && prefs.rtInputs.length > 0
      ? prefs.rtInputs
      : [{ id: 'default', name: 'Default', delayMs: Math.max(0, Number(prefs.rtDelayMs) || 0) }];
    const selected = inputs.find((i) => i.id === inputId) || inputs[0];
    const delay = Math.max(0, Math.min(150, Number(selected.delayMs) || 0));

    const history = saved.history.map((e) => ({
      ...e,
      details: Array.isArray(e.details) ? e.details.map((d) => ({ ...d })) : []
    }));
    const entry = history[idx];

    let rawMs = Number(entry.rawMean);
    if (!Number.isFinite(rawMs) && typeof entry.score === 'string') {
      const parenMatch = entry.score.match(/\(\s*(\d+(?:\.\d+)?)\s*ms\s*\)/i);
      if (parenMatch) rawMs = parseFloat(parenMatch[1]);
    }
    if (!Number.isFinite(rawMs) && Array.isArray(entry.details)) {
      const rawDetail = entry.details.find((d) => d && /raw/i.test(d.label || ''));
      if (rawDetail && typeof rawDetail.value === 'string') {
        const valMatch = rawDetail.value.match(/(\d+(?:\.\d+)?)\s*ms/i);
        if (valMatch) rawMs = parseFloat(valMatch[1]);
      }
    }
    if (!Number.isFinite(rawMs) && entry.numericValue !== null && entry.numericValue !== undefined && Number.isFinite(Number(entry.numericValue))) {
      rawMs = Number(entry.numericValue) + (Number.isFinite(Number(entry.delayMs)) ? Number(entry.delayMs) : Number(prefs.rtDelayMs) || 0);
    }
    if (!Number.isFinite(rawMs)) return;

    const adjusted = Math.max(1, rawMs - delay);
    const adjustedRounded = Math.round(adjusted);
    const rawRounded = Math.round(rawMs);
    const pct = Number(computeReactionTimePercentile(adjustedRounded).toFixed(1));

    entry.score = `${adjustedRounded} ms (${rawRounded} ms)`;
    entry.numericValue = adjusted;
    entry.percentile = pct;
    entry.lowerIsBetter = true;
    entry.inputId = selected.id;
    entry.inputName = selected.name;
    entry.delayMs = delay;
    entry.rawMean = rawMs;

    let hasInputDetail = false;
    entry.details.forEach((d) => {
      if (d && /delay/i.test(d.label || '')) d.value = `−${delay} ms`;
      if (d && /input/i.test(d.label || '')) {
        d.value = `${selected.name} (−${delay} ms)`;
        hasInputDetail = true;
      }
    });
    if (!hasInputDetail) {
      entry.details.push({ label: 'Input Source', value: `${selected.name} (−${delay} ms)` });
    }

    recomputeTaskScoreSummary('reaction', history);
    syncTaskBestFromSession('reaction');
    try {
      localStorage.setItem(STORAGE_KEYS.sessionScores, JSON.stringify(sessionScores));
    } catch (e) {}
    if (typeof renderScoresTableRows === 'function') renderScoresTableRows();
    openScoreHistoryModal('reaction');
  }

  function recomputeReactionScoresForDelay(newDelayMs, prevDelayMs = 0) {
    const saved = sessionScores.reaction;
    if (!saved) return;
    const delay = Math.max(0, Math.min(150, Number(newDelayMs) || 0));
    const prevDelay = Math.max(0, Math.min(150, Number(prevDelayMs) || 0));
    const history = Array.isArray(saved.history) ? saved.history.map((e) => ({
      ...e,
      details: Array.isArray(e.details) ? e.details.map((d) => ({ ...d })) : []
    })) : [];
    if (history.length === 0) return;

    let changed = false;
    history.forEach((entry) => {
      let rawMs = NaN;
      if (typeof entry.score === 'string') {
        const parenMatch = entry.score.match(/\(\s*(\d+(?:\.\d+)?)\s*ms\s*\)/i);
        if (parenMatch) rawMs = parseFloat(parenMatch[1]);
      }
      if (!Number.isFinite(rawMs) && Array.isArray(entry.details)) {
        const rawDetail = entry.details.find((d) => d && /raw/i.test(d.label || ''));
        if (rawDetail && typeof rawDetail.value === 'string') {
          const valMatch = rawDetail.value.match(/(\d+(?:\.\d+)?)\s*ms/i);
          if (valMatch) rawMs = parseFloat(valMatch[1]);
        }
      }
      if (!Number.isFinite(rawMs) && entry.numericValue !== null && entry.numericValue !== undefined && Number.isFinite(Number(entry.numericValue))) {
        rawMs = Number(entry.numericValue) + prevDelay;
      }
      if (!Number.isFinite(rawMs)) return;

      const adjusted = Math.max(1, rawMs - delay);
      const adjustedRounded = Math.round(adjusted);
      const rawRounded = Math.round(rawMs);
      const pct = Number(computeReactionTimePercentile(adjustedRounded).toFixed(1));

      entry.score = `${adjustedRounded} ms (${rawRounded} ms)`;
      entry.numericValue = adjusted;
      entry.percentile = pct;
      entry.lowerIsBetter = true;

      if (Array.isArray(entry.details)) {
        entry.details.forEach((d) => {
          if (d && /delay/i.test(d.label || '')) {
            d.value = `−${delay} ms`;
          }
        });
      }
      changed = true;
    });

    if (!changed) return;

    recomputeTaskScoreSummary('reaction', history);
    const updatedBest = sessionScores.reaction.bestNumeric;
    if (updatedBest !== null && updatedBest !== undefined && Number.isFinite(updatedBest)) {
      rtState.bestMean = updatedBest;
      saveBest(STORAGE_KEYS.rtBest, updatedBest);
    }
    try {
      localStorage.setItem(STORAGE_KEYS.sessionScores, JSON.stringify(sessionScores));
    } catch (e) {}
    if (typeof renderScoresTableRows === 'function') {
      renderScoresTableRows();
    }
  }

  function resetReactionToStart() {
    clearReactionTimers();
    rtState.phase = 'start';
    rtState.times = [];
    showReactionScreen('start');
  }

  /* =========================================================
     FLANKER TASK IMPLEMENTATION
     ========================================================= */
  const FLANKER_TRIAL_TEMPLATES = [
    { stimulus: '←←←←←', condition: 'congruent', targetDirection: 'left' },
    { stimulus: '→→→→→', condition: 'congruent', targetDirection: 'right' },
    { stimulus: '→→←→→', condition: 'incongruent', targetDirection: 'left' },
    { stimulus: '←←→←←', condition: 'incongruent', targetDirection: 'right' }
  ];

  function buildShuffledFlankerTrials(mode) {
    const repsPerType = mode === 'full' ? 10 : 4;
    const list = [];
    for (let r = 0; r < repsPerType; r++) {
      for (const tpl of FLANKER_TRIAL_TEMPLATES) {
        list.push({ ...tpl });
      }
    }
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  function updateFlankerHud() {
    const total = prefs.fkMode === 'full' ? 40 : 16;
    const currentShown = fkState.phase === 'start'
      ? 0
      : Math.min(total, fkState.currentIndex + (fkState.phase === 'results' ? 0 : 1));
    if (fkHudTrial) fkHudTrial.textContent = `${currentShown} / ${total}`;
    if (fkHudMode) fkHudMode.textContent = prefs.fkMode === 'full' ? 'Full (40)' : 'Quick (16)';
  }

  function showFlankerScreen(name) {
    hideAllScreens();
    if (name === 'start') fkScreenStart.classList.remove('hidden');
    if (name === 'play') fkScreenPlay.classList.remove('hidden');
    if (name === 'results') fkScreenResults.classList.remove('hidden');
    updateFlankerHud();
  }

  function runNextFlankerTrial() {
    clearFlankerTimers();
    if (fkState.currentIndex >= fkState.trials.length) {
      finishFlankerRun();
      return;
    }

    const trial = fkState.trials[fkState.currentIndex];
    fkState.phase = 'fixation';
    fkTrialCounter.textContent = `TRIAL ${fkState.currentIndex + 1} OF ${fkState.trials.length}`;
    fkFixation.textContent = '+';
    fkFixation.classList.remove('hidden');
    fkArrows.classList.add('hidden');
    showFlankerScreen('play');

    scheduleFlankerTimer(() => {
      if (fkState.phase !== 'fixation' || activeTask !== 'flanker') return;
      fkState.phase = 'stimulus';
      fkState.stimulusTimestamp = performance.now();
      fkFixation.classList.add('hidden');
      fkArrows.textContent = trial.stimulus;
      fkArrows.classList.remove('hidden');

      scheduleFlankerTimer(() => {
        if (fkState.phase !== 'stimulus' || activeTask !== 'flanker') return;
        recordFlankerOutcome(null, true);
      }, 2000);
    }, 500);
  }

  function recordFlankerOutcome(responseDir, timedOut) {
    clearFlankerTimers();
    const trial = fkState.trials[fkState.currentIndex];
    const rtMs = timedOut ? null : Math.max(0, performance.now() - fkState.stimulusTimestamp);
    const correct = !timedOut && responseDir === trial.targetDirection;

    fkState.records.push({
      condition: trial.condition,
      targetDirection: trial.targetDirection,
      response: responseDir,
      correct,
      reactionTime: rtMs,
      timedOut
    });

    if (timedOut) {
      playChimpTone('error');
    } else {
      playChimpTone(correct ? 'pick' : 'error', 6);
    }

    fkState.currentIndex += 1;

    if (fkState.currentIndex >= fkState.trials.length) {
      finishFlankerRun();
      return;
    }

    fkState.phase = 'iti';
    fkFixation.classList.add('hidden');
    fkArrows.classList.add('hidden');

    if (prefs.fkPauseMs > 0) {
      scheduleFlankerTimer(() => {
        if (activeTask !== 'flanker') return;
        runNextFlankerTrial();
      }, prefs.fkPauseMs);
    } else {
      runNextFlankerTrial();
    }
  }

  function handleFlankerResponse(direction) {
    if (activeTask !== 'flanker') return;
    if (fkState.phase !== 'stimulus') return;
    recordFlankerOutcome(direction, false);
  }

  function summarizeFlankerCondition(records, conditionName) {
    const subset = records.filter((r) => r.condition === conditionName);
    const totalCount = subset.length;
    const correctCount = subset.filter((r) => r.correct).length;
    const accuracyPct = totalCount > 0 ? (correctCount / totalCount) * 100 : 0;
    const errorRatePct = 100 - accuracyPct;

    const eligibleRts = subset
      .filter((r) => r.correct && !r.timedOut && r.reactionTime !== null && r.reactionTime >= 150)
      .map((r) => r.reactionTime);

    const meanRt = eligibleRts.length > 0
      ? eligibleRts.reduce((acc, v) => acc + v, 0) / eligibleRts.length
      : null;

    return {
      totalCount,
      accuracyPct,
      errorRatePct,
      meanRt
    };
  }

  function finishFlankerRun() {
    clearFlankerTimers();
    fkState.phase = 'results';

    const cong = summarizeFlankerCondition(fkState.records, 'congruent');
    const incong = summarizeFlankerCondition(fkState.records, 'incongruent');

    fkCongCount.textContent = String(cong.totalCount);
    fkCongAcc.textContent = `${cong.accuracyPct.toFixed(1)}%`;
    fkCongRt.textContent = cong.meanRt !== null ? `${Math.round(cong.meanRt)} ms` : 'Not enough data';

    fkIncongCount.textContent = String(incong.totalCount);
    fkIncongAcc.textContent = `${incong.accuracyPct.toFixed(1)}%`;
    fkIncongRt.textContent = incong.meanRt !== null ? `${Math.round(incong.meanRt)} ms` : 'Not enough data';

    if (cong.meanRt !== null && incong.meanRt !== null) {
      const diffMs = Math.round(incong.meanRt - cong.meanRt);
      const pct = computeLowerIsBetterPercentile(flankerEffectCounts, diffMs, 0, 10);
      fkResEffect.textContent = `${diffMs >= 0 ? '+' : ''}${diffMs} ms`;
      fkResPercentile.textContent = `${pct.toFixed(1)}%`;
      recordTaskScore('flanker', `${diffMs >= 0 ? '+' : ''}${diffMs} ms`, pct, diffMs, true);
      renderFlankerStatsChart(diffMs);
      const fkTotalAcc = fkState.records.length > 0
        ? (fkState.records.filter((r) => !r.timedOut && r.correct).length / fkState.records.length) * 100
        : 0;
      const fkRating = renderBragRatingCard('fk-brag-card', {
        pct,
        accPct: fkTotalAcc,
        baselineVal: cong.meanRt,
        fastVal: 380,
        slowVal: 720,
        speedLabel: `Speed (${Math.round(cong.meanRt)} ms)`
      });
      saveTaskRunRating('flanker', fkRating);
      renderConditionSlopeChart('fk-cond-chart', 'fk-cond-chart-card', {
        points: [
          { label: 'Congruent (Easy)', value: cong.meanRt },
          { label: 'Incongruent (Hard)', value: incong.meanRt }
        ],
        unit: 'ms',
        normBaseline: 420,
        slowThreshold: 720
      });
    } else {
      fkResEffect.textContent = 'Not enough data';
      fkResPercentile.textContent = '—';
      renderFlankerStatsChart(null);
      renderBragRatingCard('fk-brag-card', null);
      renderConditionSlopeChart('fk-cond-chart', 'fk-cond-chart-card', null);
    }

    const accCost = incong.errorRatePct - cong.errorRatePct;
    fkResCost.textContent = `${accCost >= 0 ? '+' : ''}${accCost.toFixed(1)}%`;

    showFlankerScreen('results');
    fkRunAgainBtn.focus();
  }

  function startNewFlankerRun() {
    clearFlankerTimers();
    fkState.trials = buildShuffledFlankerTrials(prefs.fkMode);
    fkState.currentIndex = 0;
    fkState.records = [];
    fkState.phase = 'countdown';

    fkTrialCounter.textContent = 'GET READY · HANDS ON ← → KEYS';
    fkArrows.classList.add('hidden');
    fkFixation.textContent = '3';
    fkFixation.classList.remove('hidden');
    showFlankerScreen('play');

    scheduleFlankerTimer(() => {
      if (fkState.phase !== 'countdown' || activeTask !== 'flanker') return;
      fkFixation.textContent = '2';
    }, 800);

    scheduleFlankerTimer(() => {
      if (fkState.phase !== 'countdown' || activeTask !== 'flanker') return;
      fkFixation.textContent = '1';
    }, 1600);

    scheduleFlankerTimer(() => {
      if (fkState.phase !== 'countdown' || activeTask !== 'flanker') return;
      fkFixation.textContent = '+';
      runNextFlankerTrial();
    }, 2400);
  }

  function resetFlankerToStart() {
    clearFlankerTimers();
    fkState.phase = 'start';
    fkState.trials = [];
    fkState.currentIndex = 0;
    fkState.records = [];
    fkFixation.textContent = '+';
    syncFkModeUI(prefs.fkMode);
    showFlankerScreen('start');
  }

  /* =========================================================
     POSNER CUEING IMPLEMENTATION
     ========================================================= */
  function buildShuffledPosnerTrials(mode) {
    const validPerSide = mode === 'full' ? 16 : 8;
    const invalidPerSide = mode === 'full' ? 4 : 2;
    const list = [];

    for (let i = 0; i < validPerSide; i++) {
      list.push({ validity: 'valid', cueSide: 'left', targetSide: 'left' });
      list.push({ validity: 'valid', cueSide: 'right', targetSide: 'right' });
    }
    for (let i = 0; i < invalidPerSide; i++) {
      list.push({ validity: 'invalid', cueSide: 'right', targetSide: 'left' });
      list.push({ validity: 'invalid', cueSide: 'left', targetSide: 'right' });
    }

    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  function updatePosnerHud() {
    const total = prefs.pcMode === 'full' ? 40 : 20;
    const currentShown = pcState.phase === 'start'
      ? 0
      : Math.min(total, pcState.currentIndex + (pcState.phase === 'results' ? 0 : 1));
    if (pcHudTrial) pcHudTrial.textContent = `${currentShown} / ${total}`;
    if (pcHudMode) pcHudMode.textContent = prefs.pcMode === 'full' ? 'Full (40)' : 'Quick (20)';
  }

  function showPosnerScreen(name) {
    hideAllScreens();
    if (name === 'start') pcScreenStart.classList.remove('hidden');
    if (name === 'play') pcScreenPlay.classList.remove('hidden');
    if (name === 'results') pcScreenResults.classList.remove('hidden');
    updatePosnerHud();
  }

  function runNextPosnerTrial() {
    clearPosnerTimers();
    if (pcState.currentIndex >= pcState.trials.length) {
      finishPosnerRun();
      return;
    }

    const trial = pcState.trials[pcState.currentIndex];
    pcState.phase = 'fixation';
    pcTrialCounter.textContent = `TRIAL ${pcState.currentIndex + 1} OF ${pcState.trials.length}`;

    pcDotLeft.classList.add('hidden');
    pcDotRight.classList.add('hidden');
    pcCueArrow.classList.add('hidden');
    pcFixation.classList.remove('hidden');
    showPosnerScreen('play');

    schedulePosnerTimer(() => {
      if (pcState.phase !== 'fixation' || activeTask !== 'posner') return;

      pcState.phase = 'cue';
      pcFixation.classList.add('hidden');
      pcCueArrow.textContent = trial.cueSide === 'left' ? '←' : '→';
      pcCueArrow.classList.remove('hidden');

      schedulePosnerTimer(() => {
        if (pcState.phase !== 'cue' || activeTask !== 'posner') return;

        pcState.phase = 'target';
        pcState.targetTimestamp = performance.now();
        pcCueArrow.classList.add('hidden');
        pcFixation.classList.remove('hidden');
        if (trial.targetSide === 'left') {
          pcDotLeft.classList.remove('hidden');
        } else {
          pcDotRight.classList.remove('hidden');
        }

        schedulePosnerTimer(() => {
          if (pcState.phase !== 'target' || activeTask !== 'posner') return;
          recordPosnerOutcome({ falseStart: false, timedOut: true, correct: false, reactionTime: null });
        }, 1500);
      }, 300);
    }, 500);
  }

  function recordPosnerOutcome({ falseStart, timedOut, correct, reactionTime }) {
    clearPosnerTimers();
    const trial = pcState.trials[pcState.currentIndex];

    pcState.records.push({
      validity: trial.validity,
      cueSide: trial.cueSide,
      targetSide: trial.targetSide,
      falseStart,
      timedOut,
      correct,
      reactionTime
    });

    if (falseStart || timedOut || !correct) {
      playChimpTone('error');
    } else {
      playChimpTone('pick', 6);
    }

    pcState.currentIndex += 1;

    if (pcState.currentIndex >= pcState.trials.length) {
      finishPosnerRun();
      return;
    }

    pcState.phase = 'iti';
    pcDotLeft.classList.add('hidden');
    pcDotRight.classList.add('hidden');
    pcCueArrow.classList.add('hidden');
    pcFixation.classList.remove('hidden');

    schedulePosnerTimer(() => {
      if (activeTask !== 'posner') return;
      runNextPosnerTrial();
    }, 300);
  }

  function handlePosnerResponse(side) {
    if (activeTask !== 'posner') return;
    if (pcState.phase === 'fixation' || pcState.phase === 'cue') {
      recordPosnerOutcome({ falseStart: true, timedOut: false, correct: false, reactionTime: null });
      return;
    }
    if (pcState.phase === 'target') {
      const trial = pcState.trials[pcState.currentIndex];
      const rtMs = Math.max(0, performance.now() - pcState.targetTimestamp);
      const isCorrect = side === trial.targetSide;
      recordPosnerOutcome({ falseStart: false, timedOut: false, correct: isCorrect, reactionTime: rtMs });
    }
  }

  function summarizePosnerCondition(records, validityName) {
    const subset = records.filter((r) => r.validity === validityName);
    const totalTrials = subset.length;
    const usable = subset.filter(
      (r) => !r.falseStart && !r.timedOut && r.correct && r.reactionTime !== null && r.reactionTime >= 150
    );
    const meanRt = usable.length > 0
      ? usable.reduce((acc, r) => acc + r.reactionTime, 0) / usable.length
      : null;

    return {
      totalTrials,
      usableCount: usable.length,
      meanRt
    };
  }

  function finishPosnerRun() {
    clearPosnerTimers();
    pcState.phase = 'results';

    const validStats = summarizePosnerCondition(pcState.records, 'valid');
    const invalidStats = summarizePosnerCondition(pcState.records, 'invalid');
    const missedTrials = pcState.records.filter((r) => r.falseStart || r.timedOut || !r.correct).length;

    pcValidRt.textContent = validStats.meanRt !== null ? `${Math.round(validStats.meanRt)} ms` : 'Not enough data';
    pcValidUsed.textContent = `${validStats.usableCount} / ${validStats.totalTrials}`;

    pcInvalidRt.textContent = invalidStats.meanRt !== null ? `${Math.round(invalidStats.meanRt)} ms` : 'Not enough data';
    pcInvalidUsed.textContent = `${invalidStats.usableCount} / ${invalidStats.totalTrials}`;

    pcResMissed.textContent = String(missedTrials);

    if (validStats.meanRt !== null && invalidStats.meanRt !== null) {
      const effectMs = Math.round(invalidStats.meanRt - validStats.meanRt);
      const pct = computeLowerIsBetterPercentile(posnerEffectCounts, effectMs, -20, 15);
      pcResEffect.textContent = `${effectMs >= 0 ? '+' : ''}${effectMs} ms`;
      pcResPercentile.innerHTML = formatPercentileHtml(pct, effectMs < -5);
      recordTaskScore('posner', `${effectMs >= 0 ? '+' : ''}${effectMs} ms`, pct, effectMs, true);
      renderPosnerStatsChart(effectMs);
      const pcAccPct = pcState.records.length > 0
        ? ((pcState.records.length - missedTrials) / pcState.records.length) * 100
        : 0;
      const pcRating = renderBragRatingCard('pc-brag-card', {
        pct,
        accPct: pcAccPct,
        baselineVal: validStats.meanRt,
        fastVal: 300,
        slowVal: 580,
        speedLabel: `Speed (${Math.round(validStats.meanRt)} ms)`
      });
      saveTaskRunRating('posner', pcRating);
      renderConditionSlopeChart('pc-cond-chart', 'pc-cond-chart-card', {
        points: [
          { label: 'Valid Cue (Easy)', value: validStats.meanRt },
          { label: 'Invalid Cue (Hard)', value: invalidStats.meanRt }
        ],
        unit: 'ms',
        normBaseline: 340,
        slowThreshold: 580
      });
    } else {
      pcResEffect.textContent = 'Not enough data';
      pcResPercentile.textContent = '—';
      renderPosnerStatsChart(null);
      renderBragRatingCard('pc-brag-card', null);
      renderConditionSlopeChart('pc-cond-chart', 'pc-cond-chart-card', null);
    }

    showPosnerScreen('results');
    pcRunAgainBtn.focus();
  }

  function startNewPosnerRun() {
    clearPosnerTimers();
    pcState.trials = buildShuffledPosnerTrials(prefs.pcMode);
    pcState.currentIndex = 0;
    pcState.records = [];
    runNextPosnerTrial();
  }

  function resetPosnerToStart() {
    clearPosnerTimers();
    pcState.phase = 'start';
    pcState.trials = [];
    pcState.currentIndex = 0;
    pcState.records = [];
    syncPcModeUI(prefs.pcMode);
    showPosnerScreen('start');
  }

  /* =========================================================
     STOP-SIGNAL TASK IMPLEMENTATION
     ========================================================= */
  function buildBalancedStopSignalBlock(blockTrialsCount) {
    const goCount = Math.round(blockTrialsCount * 0.75);
    const stopCount = blockTrialsCount - goCount;
    const goPerDir = Math.floor(goCount / 2);
    const stopPerDir = Math.floor(stopCount / 2);
    const list = [];

    for (let i = 0; i < goPerDir; i++) {
      list.push({ type: 'go', direction: 'left' });
      list.push({ type: 'go', direction: 'right' });
    }
    for (let i = 0; i < stopPerDir; i++) {
      list.push({ type: 'stop', direction: 'left' });
      list.push({ type: 'stop', direction: 'right' });
    }

    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  function updateStopSignalHud() {
    const total = prefs.sstMode === 'full' ? 200 : 40;
    const shownTrial = sstState.phase === 'start'
      ? 0
      : Math.min(total, sstState.completedTrials + (sstState.phase === 'results' || sstState.phase === 'break' ? 0 : 1));
    if (sstHudTrial) sstHudTrial.textContent = `${shownTrial} / ${total}`;
    if (sstHudSsd) sstHudSsd.textContent = `${sstState.ssdMs} ms`;
    if (sstHudMode) sstHudMode.textContent = prefs.sstMode === 'full' ? 'Full (200)' : 'Quick (40)';
  }

  function showStopSignalScreen(name) {
    hideAllScreens();
    if (name === 'start') sstScreenStart.classList.remove('hidden');
    if (name === 'play') sstScreenPlay.classList.remove('hidden');
    if (name === 'break') sstScreenBreak.classList.remove('hidden');
    if (name === 'results') sstScreenResults.classList.remove('hidden');
    updateStopSignalHud();
  }

  function runNextStopSignalTrial() {
    clearStopSignalTimers();

    if (sstState.blockIndex >= sstState.blocks.length) {
      finishStopSignalRun();
      return;
    }

    const currentBlock = sstState.blocks[sstState.blockIndex];
    if (sstState.trialInBlockIndex >= currentBlock.length) {
      sstState.blockIndex += 1;
      sstState.trialInBlockIndex = 0;

      if (sstState.blockIndex >= sstState.blocks.length) {
        finishStopSignalRun();
        return;
      }

      sstState.phase = 'break';
      sstBreakKicker.textContent = `BLOCK ${sstState.blockIndex} OF ${sstState.blocks.length} COMPLETE`;
      showStopSignalScreen('break');
      sstContinueBlockBtn.focus();
      return;
    }

    const trial = currentBlock[sstState.trialInBlockIndex];
    sstState.phase = 'fixation';
    sstState.stopShown = false;
    sstState.respondedThisTrial = false;

    const blockLabel = sstState.blocks.length > 1 ? ` · BLOCK ${sstState.blockIndex + 1}/${sstState.blocks.length}` : '';
    sstTrialCounter.textContent = `TRIAL ${sstState.completedTrials + 1} OF ${sstState.totalTrials}${blockLabel}`;

    sstFixation.classList.remove('hidden');
    sstArrow.classList.add('hidden');
    sstArrow.classList.remove('stop-active');
    sstStopBadge.classList.add('hidden');
    showStopSignalScreen('play');

    scheduleStopSignalTimer(() => {
      if (sstState.phase !== 'fixation' || activeTask !== 'stopsignal') return;

      sstState.phase = 'stimulus';
      sstState.stimulusTimestamp = performance.now();
      sstFixation.classList.add('hidden');
      sstArrow.textContent = trial.direction === 'left' ? '←' : '→';
      sstArrow.classList.remove('hidden', 'stop-active');
      sstStopBadge.classList.add('hidden');

      const trialSsd = sstState.ssdMs;

      if (trial.type === 'stop') {
        scheduleStopSignalTimer(() => {
          if (sstState.phase !== 'stimulus' || activeTask !== 'stopsignal') return;
          sstState.stopShown = true;
          sstArrow.classList.add('stop-active');
          sstStopBadge.classList.remove('hidden');
        }, trialSsd);
      }

      scheduleStopSignalTimer(() => {
        if (sstState.phase !== 'stimulus' || activeTask !== 'stopsignal') return;
        finalizeStopSignalTrial(null);
      }, 1000);
    }, 500);
  }

  function finalizeStopSignalTrial(responseDir) {
    clearStopSignalTimers();
    const currentBlock = sstState.blocks[sstState.blockIndex];
    const trial = currentBlock[sstState.trialInBlockIndex];
    const trialSsd = sstState.ssdMs;
    const rtMs = responseDir !== null ? Math.max(0, performance.now() - sstState.stimulusTimestamp) : null;

    if (trial.type === 'go') {
      const correct = responseDir === trial.direction;
      const missed = responseDir === null;
      sstState.records.push({
        type: 'go',
        direction: trial.direction,
        response: responseDir,
        correct,
        missed,
        reactionTime: rtMs,
        ssdUsed: null
      });
      playChimpTone(correct ? 'pick' : 'error', 6);
    } else {
      const stopSuccess = responseDir === null;
      sstState.records.push({
        type: 'stop',
        direction: trial.direction,
        response: responseDir,
        stopSuccess,
        reactionTime: rtMs,
        ssdUsed: trialSsd
      });

      if (stopSuccess) {
        playChimpTone('pick', 10);
        sstState.ssdMs = Math.min(900, sstState.ssdMs + 50);
      } else {
        playChimpTone('error');
        sstState.ssdMs = Math.max(50, sstState.ssdMs - 50);
      }
    }

    sstState.trialInBlockIndex += 1;
    sstState.completedTrials += 1;
    updateStopSignalHud();

    sstState.phase = 'iti';
    sstFixation.classList.add('hidden');
    sstArrow.classList.add('hidden');
    sstArrow.classList.remove('stop-active');
    sstStopBadge.classList.add('hidden');

    scheduleStopSignalTimer(() => {
      if (activeTask !== 'stopsignal') return;
      runNextStopSignalTrial();
    }, 300);
  }

  function handleStopSignalResponse(direction) {
    if (activeTask !== 'stopsignal') return;
    if (sstState.phase !== 'stimulus') return;
    if (sstState.respondedThisTrial) return;
    sstState.respondedThisTrial = true;
    finalizeStopSignalTrial(direction);
  }

  function computeIntegrationSSRT(goRecords, meanSsdMs, pRespondStop) {
    if (goRecords.length === 0) return null;
    const observedRts = goRecords
      .filter((r) => r.reactionTime !== null)
      .map((r) => r.reactionTime);

    if (observedRts.length === 0) return null;
    const maxObservedRt = Math.max(...observedRts);

    const allGoDistribution = goRecords
      .map((r) => (r.reactionTime !== null ? r.reactionTime : maxObservedRt))
      .sort((a, b) => a - b);

    const clampedP = Math.min(1, Math.max(0, pRespondStop));
    const nthIndex = Math.min(
      allGoDistribution.length - 1,
      Math.max(0, Math.ceil(clampedP * allGoDistribution.length) - 1)
    );
    const nthGoRt = allGoDistribution[nthIndex];
    return Math.round(nthGoRt - meanSsdMs);
  }

  function finishStopSignalRun() {
    clearStopSignalTimers();
    sstState.phase = 'results';

    const goRecords = sstState.records.filter((r) => r.type === 'go');
    const stopRecords = sstState.records.filter((r) => r.type === 'stop');

    const correctGo = goRecords.filter((r) => r.correct);
    const missedGoCount = goRecords.filter((r) => r.missed).length;
    const goAccPct = goRecords.length > 0 ? (correctGo.length / goRecords.length) * 100 : 0;

    const meanCorrectGoRt = correctGo.length > 0
      ? correctGo.reduce((acc, r) => acc + r.reactionTime, 0) / correctGo.length
      : null;

    const successfulStops = stopRecords.filter((r) => r.stopSuccess).length;
    const stopSuccessRatePct = stopRecords.length > 0 ? (successfulStops / stopRecords.length) * 100 : 0;
    const pRespondStop = stopRecords.length > 0 ? (stopRecords.length - successfulStops) / stopRecords.length : 0;

    const meanSsd = stopRecords.length > 0
      ? stopRecords.reduce((acc, r) => acc + r.ssdUsed, 0) / stopRecords.length
      : sstState.ssdMs;

    sstResStopRate.textContent = `${stopSuccessRatePct.toFixed(1)}%`;
    sstResMeanSsd.textContent = `${Math.round(meanSsd)} ms`;
    sstResGoAcc.textContent = `${goAccPct.toFixed(1)}%`;
    sstResGoRt.textContent = meanCorrectGoRt !== null ? `${Math.round(meanCorrectGoRt)} ms` : 'Not enough data';
    sstResGoMissed.textContent = String(missedGoCount);
    sstResStopCount.textContent = `${successfulStops} / ${stopRecords.length}`;
    sstResFinalSsd.textContent = `${sstState.ssdMs} ms`;
    sstResModeLabel.textContent = prefs.sstMode === 'full' ? 'Full (200)' : 'Quick (40)';

    const estimatedSsrt = computeIntegrationSSRT(goRecords, meanSsd, pRespondStop);
    sstSsrtMetaBlock.classList.remove('hidden');
    sstPercentileMetaBlock.classList.remove('hidden');
    if (estimatedSsrt !== null) {
      const pct = computeLowerIsBetterPercentile(stopSignalSsrtCounts, estimatedSsrt, 100, 20);
      sstResSsrt.textContent = `${estimatedSsrt} ms`;
      sstResPercentile.textContent = `${pct.toFixed(1)}%`;
      recordTaskScore('stopsignal', `${estimatedSsrt} ms SSRT`, pct, estimatedSsrt, true);
      renderStopSignalStatsChart(estimatedSsrt);
    } else {
      sstResSsrt.textContent = 'Not enough data';
      sstResPercentile.textContent = '—';
      renderStopSignalStatsChart(null);
    }

    showStopSignalScreen('results');
    sstRunAgainBtn.focus();
  }

  function startNewStopSignalRun() {
    clearStopSignalTimers();
    sstState.ssdMs = 250;
    sstState.records = [];
    sstState.blockIndex = 0;
    sstState.trialInBlockIndex = 0;
    sstState.completedTrials = 0;

    if (prefs.sstMode === 'full') {
      sstState.blocks = [
        buildBalancedStopSignalBlock(50),
        buildBalancedStopSignalBlock(50),
        buildBalancedStopSignalBlock(50),
        buildBalancedStopSignalBlock(50)
      ];
      sstState.totalTrials = 200;
    } else {
      sstState.blocks = [buildBalancedStopSignalBlock(40)];
      sstState.totalTrials = 40;
    }

    runNextStopSignalTrial();
  }

  function resetStopSignalToStart() {
    clearStopSignalTimers();
    sstState.phase = 'start';
    sstState.ssdMs = 250;
    sstState.blocks = [];
    sstState.blockIndex = 0;
    sstState.trialInBlockIndex = 0;
    sstState.completedTrials = 0;
    sstState.records = [];
    syncSstModeUI(prefs.sstMode);
    showStopSignalScreen('start');
  }

  /* =========================================================
     GO / NO-GO IMPLEMENTATION
     ========================================================= */
  function buildShuffledGoNoGoTrials() {
    const list = [];
    for (let i = 0; i < 38; i++) {
      list.push('go');
    }
    for (let i = 0; i < 12; i++) {
      list.push('nogo');
    }
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  function updateGoNoGoHud() {
    const shownTrial = gngState.phase === 'start'
      ? 0
      : Math.min(50, gngState.currentIndex + (gngState.phase === 'results' ? 0 : 1));
    if (gngHudTrial) gngHudTrial.textContent = `${shownTrial} / 50`;
  }

  function showGoNoGoScreen(name) {
    hideAllScreens();
    if (name === 'start') gngScreenStart.classList.remove('hidden');
    if (name === 'play') gngScreenPlay.classList.remove('hidden');
    if (name === 'results') gngScreenResults.classList.remove('hidden');
    updateGoNoGoHud();
  }

  function runNextGoNoGoTrial() {
    clearGoNoGoTimers();
    if (gngState.currentIndex >= gngState.trials.length) {
      finishGoNoGoRun();
      return;
    }

    const trialType = gngState.trials[gngState.currentIndex];
    gngState.phase = 'fixation';
    gngState.respondedThisTrial = false;
    gngTrialCounter.textContent = `TRIAL ${gngState.currentIndex + 1} OF 50`;

    gngCircle.classList.add('hidden');
    gngCircle.classList.remove('go', 'nogo', 'pressed');
    gngFixation.classList.remove('hidden');
    showGoNoGoScreen('play');

    scheduleGoNoGoTimer(() => {
      if (gngState.phase !== 'fixation' || activeTask !== 'gonogo') return;

      gngState.phase = 'circle';
      gngState.circleTimestamp = performance.now();
      gngFixation.classList.add('hidden');

      if (trialType === 'go') {
        gngCircle.classList.add('go');
        gngIconGo.classList.remove('hidden');
        gngIconNogo.classList.add('hidden');
      } else {
        gngCircle.classList.add('nogo');
        gngIconGo.classList.add('hidden');
        gngIconNogo.classList.remove('hidden');
      }
      gngCircle.classList.remove('hidden');

      scheduleGoNoGoTimer(() => {
        if (gngState.phase !== 'circle' || activeTask !== 'gonogo') return;
        if (!gngState.respondedThisTrial) {
          gngState.records.push({
            trialType,
            pressed: false,
            reactionTime: null
          });
        }
        gngState.currentIndex += 1;
        runNextGoNoGoTrial();
      }, 1000);
    }, 500);
  }

  function handleGoNoGoPress() {
    if (activeTask !== 'gonogo') return;
    if (gngState.phase !== 'circle' || gngState.respondedThisTrial) return;

    gngState.respondedThisTrial = true;
    const rtMs = Math.max(0, performance.now() - gngState.circleTimestamp);
    const trialType = gngState.trials[gngState.currentIndex];

    gngCircle.classList.add('pressed');
    if (trialType === 'go') {
      playChimpTone('pick', 7);
    } else {
      playChimpTone('error');
    }

    gngState.records.push({
      trialType,
      pressed: true,
      reactionTime: rtMs
    });
  }

  function finishGoNoGoRun() {
    clearGoNoGoTimers();
    gngState.phase = 'results';

    const goTrials = gngState.records.filter((r) => r.trialType === 'go');
    const nogoTrials = gngState.records.filter((r) => r.trialType === 'nogo');

    const greenHits = goTrials.filter((r) => r.pressed);
    const missedGreen = goTrials.length - greenHits.length;
    const hitRatePct = goTrials.length > 0 ? (greenHits.length / goTrials.length) * 100 : 0;

    const redFalseAlarms = nogoTrials.filter((r) => r.pressed);
    const withheldRed = nogoTrials.length - redFalseAlarms.length;
    const faRatePct = nogoTrials.length > 0 ? (redFalseAlarms.length / nogoTrials.length) * 100 : 0;

    const hitRts = greenHits.map((r) => r.reactionTime).filter((v) => v !== null);
    const meanHitRt = hitRts.length > 0
      ? hitRts.reduce((acc, v) => acc + v, 0) / hitRts.length
      : null;

    if (meanHitRt !== null) {
      const roundedHitRt = Math.round(meanHitRt);
      const pct = computeLowerIsBetterPercentile(goNoGoRtCounts, roundedHitRt, 200, 25);
      gngResMeanRt.textContent = `${roundedHitRt} ms`;
      gngResPercentile.textContent = `${pct.toFixed(1)}%`;
      recordTaskScore('gonogo', `${roundedHitRt} ms`, pct, roundedHitRt, true);
      renderGoNoGoStatsChart(roundedHitRt);
    } else {
      gngResMeanRt.textContent = 'No hits';
      gngResPercentile.textContent = '—';
      renderGoNoGoStatsChart(null);
    }
    gngResHitRate.textContent = `${hitRatePct.toFixed(1)}%`;
    gngResFaRate.textContent = `${faRatePct.toFixed(1)}%`;
    gngResHits.textContent = `${greenHits.length} / ${goTrials.length}`;
    gngResMissed.textContent = String(missedGreen);
    gngResFaCount.textContent = `${redFalseAlarms.length} / ${nogoTrials.length}`;
    gngResWithheld.textContent = `${withheldRed} / ${nogoTrials.length}`;

    showGoNoGoScreen('results');
    gngRunAgainBtn.focus();
  }

  function startNewGoNoGoRun() {
    clearGoNoGoTimers();
    gngState.trials = buildShuffledGoNoGoTrials();
    gngState.currentIndex = 0;
    gngState.respondedThisTrial = false;
    gngState.records = [];
    runNextGoNoGoTrial();
  }

  function resetGoNoGoToStart() {
    clearGoNoGoTimers();
    gngState.phase = 'start';
    gngState.trials = [];
    gngState.currentIndex = 0;
    gngState.respondedThisTrial = false;
    gngState.records = [];
    showGoNoGoScreen('start');
  }

  /* =========================================================
     VISUAL SEARCH IMPLEMENTATION
     ========================================================= */
  function buildShuffledVisualSearchTrials() {
    const setSizes = [4, 8, 16];
    const list = [];
    for (const size of setSizes) {
      for (let i = 0; i < 5; i++) {
        list.push({ setSize: size, hasT: true });
        list.push({ setSize: size, hasT: false });
      }
    }
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  function updateVisualSearchHud() {
    const shownTrial = vsState.phase === 'start'
      ? 0
      : Math.min(30, vsState.currentIndex + (vsState.phase === 'results' ? 0 : 1));
    if (vsHudTrial) vsHudTrial.textContent = `${shownTrial} / 30`;
  }

  function showVisualSearchScreen(name) {
    hideAllScreens();
    if (name === 'start') vsScreenStart.classList.remove('hidden');
    if (name === 'play') vsScreenPlay.classList.remove('hidden');
    if (name === 'results') vsScreenResults.classList.remove('hidden');
    updateVisualSearchHud();
  }

  function renderVisualSearchStimulus(setSize, hasT) {
    vsArena.innerHTML = '';
    const cols = 6;
    const rows = 4;
    const totalSlots = cols * rows;
    const pickedSlots = shufflePositions(totalSlots).slice(0, setSize);
    const tSlotIdx = hasT ? Math.floor(Math.random() * setSize) : -1;
    const rotations = [0, 90, 180, 270];

    const cellW = 100 / cols;
    const cellH = 100 / rows;
    const frag = document.createDocumentFragment();

    pickedSlots.forEach((slot, idx) => {
      const r = Math.floor(slot / cols);
      const c = slot % cols;
      const isT = idx === tSlotIdx;
      const rot = rotations[Math.floor(Math.random() * rotations.length)];

      const jitterX = (Math.random() - 0.5) * 4.2;
      const jitterY = (Math.random() - 0.5) * 4.2;
      const leftPct = (c + 0.5) * cellW + jitterX;
      const topPct = (r + 0.5) * cellH + jitterY;

      const item = document.createElement('div');
      item.className = 'vs-item';
      item.style.left = `calc(${leftPct.toFixed(2)}% - 17px)`;
      item.style.top = `calc(${topPct.toFixed(2)}% - 17px)`;
      item.style.transform = `rotate(${rot}deg)`;

      item.innerHTML = isT
        ? `<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="square"><line x1="4" y1="5" x2="22" y2="5"/><line x1="13" y1="5" x2="13" y2="22"/></svg>`
        : `<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="square"><line x1="7" y1="4" x2="7" y2="21"/><line x1="7" y1="21" x2="21" y2="21"/></svg>`;

      frag.appendChild(item);
    });

    vsArena.appendChild(frag);
  }

  function runNextVisualSearchTrial() {
    clearVisualSearchTimers();
    if (vsState.currentIndex >= vsState.trials.length) {
      finishVisualSearchRun();
      return;
    }

    const trial = vsState.trials[vsState.currentIndex];
    vsState.phase = 'search';
    vsState.respondedThisTrial = false;
    vsTrialCounter.textContent = `TRIAL ${vsState.currentIndex + 1} OF 30`;

    showVisualSearchScreen('play');
    renderVisualSearchStimulus(trial.setSize, trial.hasT);
    vsState.stimulusTimestamp = performance.now();

    scheduleVisualSearchTimer(() => {
      if (vsState.phase !== 'search' || activeTask !== 'visualsearch') return;
      finalizeVisualSearchTrial(null, true);
    }, 5000);
  }

  function finalizeVisualSearchTrial(userSaidPresent, timedOut) {
    clearVisualSearchTimers();
    const trial = vsState.trials[vsState.currentIndex];
    const rtMs = timedOut ? null : Math.max(0, performance.now() - vsState.stimulusTimestamp);
    const correct = !timedOut && userSaidPresent === trial.hasT;

    vsState.records.push({
      setSize: trial.setSize,
      hasT: trial.hasT,
      correct,
      timedOut,
      reactionTime: rtMs
    });

    if (timedOut) {
      playChimpTone('error');
    } else {
      playChimpTone(correct ? 'pick' : 'error', 7);
    }

    vsState.currentIndex += 1;
    runNextVisualSearchTrial();
  }

  function handleVisualSearchResponse(userSaidPresent) {
    if (activeTask !== 'visualsearch') return;
    if (vsState.phase !== 'search' || vsState.respondedThisTrial) return;
    vsState.respondedThisTrial = true;
    finalizeVisualSearchTrial(userSaidPresent, false);
  }

  function fitVisualSearchLinearSlope(points) {
    if (points.some((p) => p.meanRt === null)) {
      return null;
    }
    const n = points.length;
    const meanX = points.reduce((acc, p) => acc + p.setSize, 0) / n;
    const meanY = points.reduce((acc, p) => acc + p.meanRt, 0) / n;

    let num = 0;
    let den = 0;
    for (const p of points) {
      num += (p.setSize - meanX) * (p.meanRt - meanY);
      den += (p.setSize - meanX) * (p.setSize - meanX);
    }
    if (den === 0) return null;
    const slope = num / den;
    const intercept = meanY - slope * meanX;
    return { slope, intercept };
  }

  function renderVisualSearchChart(presentPoints, absentPoints, presentFit, absentFit) {
    if (!vsSlopeChart) return;
    const width = 460;
    const height = 165;
    const padLeft = 52;
    const padRight = 22;
    const padTop = 12;
    const padBottom = 28;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const allY = [
      ...presentPoints.filter((p) => p.meanRt !== null).map((p) => p.meanRt),
      ...absentPoints.filter((p) => p.meanRt !== null).map((p) => p.meanRt)
    ];
    const minY = allY.length > 0 ? Math.max(0, Math.floor((Math.min(...allY) - 100) / 100) * 100) : 0;
    const maxY = allY.length > 0 ? Math.ceil((Math.max(...allY) + 100) / 100) * 100 : 2000;
    const spanY = Math.max(200, maxY - minY);

    const mapX = (setSize) => padLeft + ((setSize - 4) / (16 - 4)) * plotW;
    const mapY = (rtMs) => padTop + (1 - (rtMs - minY) / spanY) * plotH;

    let gridSvg = '';
    const yTicks = 4;
    for (let i = 0; i <= yTicks; i++) {
      const val = minY + (spanY * i) / yTicks;
      const py = mapY(val);
      gridSvg += `<line x1="${padLeft}" y1="${py.toFixed(1)}" x2="${width - padRight}" y2="${py.toFixed(1)}" stroke="rgba(255,255,255,0.08)" stroke-width="1" />`;
      gridSvg += `<text x="${padLeft - 8}" y="${(py + 3).toFixed(1)}" fill="rgba(255,255,255,0.65)" font-size="10" font-family="Inter, sans-serif" text-anchor="end">${Math.round(val)} ms</text>`;
    }

    [4, 8, 16].forEach((sz) => {
      const px = mapX(sz);
      gridSvg += `<line x1="${px.toFixed(1)}" y1="${padTop}" x2="${px.toFixed(1)}" y2="${padTop + plotH}" stroke="rgba(255,255,255,0.08)" stroke-width="1" />`;
      gridSvg += `<text x="${px.toFixed(1)}" y="${(padTop + plotH + 18).toFixed(1)}" fill="rgba(255,255,255,0.75)" font-size="11" font-weight="600" font-family="Inter, sans-serif" text-anchor="middle">${sz} letters</text>`;
    });

    function buildSeriesSvg(points, fit, color) {
      let svg = '';
      if (fit) {
        const y4 = fit.intercept + fit.slope * 4;
        const y16 = fit.intercept + fit.slope * 16;
        svg += `<line x1="${mapX(4).toFixed(1)}" y1="${mapY(y4).toFixed(1)}" x2="${mapX(16).toFixed(1)}" y2="${mapY(y16).toFixed(1)}" stroke="${color}" stroke-width="1.6" stroke-dasharray="4 4" opacity="0.65" />`;
      }
      const validCoords = points
        .filter((p) => p.meanRt !== null)
        .map((p) => ({ x: mapX(p.setSize), y: mapY(p.meanRt), rt: p.meanRt }));

      if (validCoords.length >= 2) {
        const pathD = validCoords
          .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
          .join(' ');
        svg += `<path d="${pathD}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />`;
      }
      validCoords.forEach((c) => {
        svg += `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="${color}" stroke="#142b49" stroke-width="1.6" />`;
      });
      return svg;
    }

    const presentSvg = buildSeriesSvg(presentPoints, presentFit, '#ffd154');
    const absentSvg = buildSeriesSvg(absentPoints, absentFit, '#38bdf8');

    vsSlopeChart.innerHTML = `
      <svg class="stats-chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Visual Search Reaction Time vs Set Size">
        ${gridSvg}
        ${absentSvg}
        ${presentSvg}
      </svg>
    `;
  }

  function finishVisualSearchRun() {
    clearVisualSearchTimers();
    vsState.phase = 'results';

    const totalTrials = vsState.records.length;
    const correctTrials = vsState.records.filter((r) => r.correct).length;
    const timeoutCount = vsState.records.filter((r) => r.timedOut).length;
    const accuracyPct = totalTrials > 0 ? (correctTrials / totalTrials) * 100 : 0;

    const setSizes = [4, 8, 16];
    const buildPoints = (hasTFlag) => setSizes.map((size) => {
      const validRts = vsState.records
        .filter((r) => r.setSize === size && r.hasT === hasTFlag && r.correct && !r.timedOut && r.reactionTime !== null)
        .map((r) => r.reactionTime);

      const meanRt = validRts.length > 0
        ? validRts.reduce((acc, v) => acc + v, 0) / validRts.length
        : null;
      return { setSize: size, meanRt };
    });

    const presentPoints = buildPoints(true);
    const absentPoints = buildPoints(false);
    const presentFit = fitVisualSearchLinearSlope(presentPoints);
    const absentFit = fitVisualSearchLinearSlope(absentPoints);

    if (presentFit !== null) {
      const pct = computeLowerIsBetterPercentile(visualSearchSlopeCounts, presentFit.slope, 0, 4);
      vsResPresentSlope.textContent = `${presentFit.slope >= 0 ? '+' : ''}${presentFit.slope.toFixed(1)} ms/letter`;
      vsResPercentile.textContent = `${pct.toFixed(1)}%`;
      recordTaskScore('visualsearch', `${presentFit.slope.toFixed(1)} ms/item`, pct, presentFit.slope, true);
      renderVisualSearchStatsChart(presentFit.slope);
      const vsBaseRt = presentPoints[0] && presentPoints[0].meanRt !== null ? presentPoints[0].meanRt : null;
      const vsRating = renderBragRatingCard('vs-brag-card', {
        pct,
        accPct: accuracyPct,
        baselineVal: vsBaseRt,
        fastVal: 580,
        slowVal: 1250,
        speedLabel: vsBaseRt !== null ? `Speed (${Math.round(vsBaseRt)} ms)` : 'Speed'
      });
      saveTaskRunRating('visualsearch', vsRating);
    } else {
      vsResPresentSlope.textContent = 'Not enough data';
      vsResPercentile.textContent = '—';
      renderVisualSearchStatsChart(null);
      renderBragRatingCard('vs-brag-card', null);
    }

    vsResAbsentSlope.textContent = absentFit !== null
      ? `${absentFit.slope >= 0 ? '+' : ''}${absentFit.slope.toFixed(1)} ms/letter`
      : 'Not enough data';

    vsResAccuracy.textContent = `${accuracyPct.toFixed(1)}%`;
    vsResTimeouts.textContent = String(timeoutCount);

    renderVisualSearchChart(presentPoints, absentPoints, presentFit, absentFit);
    showVisualSearchScreen('results');
    vsRunAgainBtn.focus();
  }

  function startNewVisualSearchRun() {
    clearVisualSearchTimers();
    vsState.trials = buildShuffledVisualSearchTrials();
    vsState.currentIndex = 0;
    vsState.respondedThisTrial = false;
    vsState.records = [];
    runNextVisualSearchTrial();
  }

  function resetVisualSearchToStart() {
    clearVisualSearchTimers();
    vsState.phase = 'start';
    vsState.trials = [];
    vsState.currentIndex = 0;
    vsState.respondedThisTrial = false;
    vsState.records = [];
    showVisualSearchScreen('start');
  }

  /* =========================================================
     MENTAL ROTATION IMPLEMENTATION
     ========================================================= */
  const MENTAL_ROTATION_LETTERS = ['F', 'G', 'J', 'L', 'P', 'R'];
  const MENTAL_ROTATION_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

  function buildShuffledMentalRotationTrials() {
    const list = [];
    for (const angle of MENTAL_ROTATION_ANGLES) {
      for (let i = 0; i < 2; i++) {
        list.push({
          angle,
          mirrored: false,
          letter: MENTAL_ROTATION_LETTERS[Math.floor(Math.random() * MENTAL_ROTATION_LETTERS.length)]
        });
        list.push({
          angle,
          mirrored: true,
          letter: MENTAL_ROTATION_LETTERS[Math.floor(Math.random() * MENTAL_ROTATION_LETTERS.length)]
        });
      }
    }
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  function updateMentalRotationHud() {
    const shownTrial = mrState.phase === 'start'
      ? 0
      : Math.min(32, mrState.currentIndex + (mrState.phase === 'results' ? 0 : 1));
    if (mrHudTrial) mrHudTrial.textContent = `${shownTrial} / 32`;
  }

  function showMentalRotationScreen(name) {
    hideAllScreens();
    if (name === 'start') mrScreenStart.classList.remove('hidden');
    if (name === 'play') mrScreenPlay.classList.remove('hidden');
    if (name === 'results') mrScreenResults.classList.remove('hidden');
    updateMentalRotationHud();
  }

  function runNextMentalRotationTrial() {
    clearMentalRotationTimers();
    if (mrState.currentIndex >= mrState.trials.length) {
      finishMentalRotationRun();
      return;
    }

    const trial = mrState.trials[mrState.currentIndex];
    mrState.phase = 'fixation';
    mrState.respondedThisTrial = false;
    mrTrialCounter.textContent = `TRIAL ${mrState.currentIndex + 1} OF 32`;

    mrLetterDisplay.classList.add('hidden');
    mrFixation.classList.remove('hidden');
    showMentalRotationScreen('play');

    scheduleMentalRotationTimer(() => {
      if (mrState.phase !== 'fixation' || activeTask !== 'mentalrotation') return;

      mrState.phase = 'stimulus';
      mrState.stimulusTimestamp = performance.now();
      mrFixation.classList.add('hidden');
      mrLetterDisplay.textContent = trial.letter;
      mrLetterDisplay.style.transform = trial.mirrored
        ? `rotate(${trial.angle}deg) scaleX(-1)`
        : `rotate(${trial.angle}deg)`;
      mrLetterDisplay.classList.remove('hidden');

      scheduleMentalRotationTimer(() => {
        if (mrState.phase !== 'stimulus' || activeTask !== 'mentalrotation') return;
        finalizeMentalRotationTrial(null, true);
      }, 5000);
    }, 500);
  }

  function finalizeMentalRotationTrial(userSaidMirrored, timedOut) {
    clearMentalRotationTimers();
    const trial = mrState.trials[mrState.currentIndex];
    const rtMs = timedOut ? null : Math.max(0, performance.now() - mrState.stimulusTimestamp);
    const correct = !timedOut && userSaidMirrored === trial.mirrored;
    const foldedAngle = Math.min(trial.angle, 360 - trial.angle);

    mrState.records.push({
      angle: trial.angle,
      foldedAngle,
      mirrored: trial.mirrored,
      letter: trial.letter,
      correct,
      timedOut,
      reactionTime: rtMs
    });

    if (timedOut) {
      playChimpTone('error');
    } else {
      playChimpTone(correct ? 'pick' : 'error', 7);
    }

    mrState.currentIndex += 1;
    runNextMentalRotationTrial();
  }

  function handleMentalRotationResponse(userSaidMirrored) {
    if (activeTask !== 'mentalrotation') return;
    if (mrState.phase !== 'stimulus' || mrState.respondedThisTrial) return;
    mrState.respondedThisTrial = true;
    finalizeMentalRotationTrial(userSaidMirrored, false);
  }

  function fitMentalRotationLinearSlope(points) {
    const validPoints = points.filter((p) => p.meanRt !== null);
    if (validPoints.length < 2) {
      return null;
    }
    const n = validPoints.length;
    const meanX = validPoints.reduce((acc, p) => acc + p.angle, 0) / n;
    const meanY = validPoints.reduce((acc, p) => acc + p.meanRt, 0) / n;

    let num = 0;
    let den = 0;
    for (const p of validPoints) {
      num += (p.angle - meanX) * (p.meanRt - meanY);
      den += (p.angle - meanX) * (p.angle - meanX);
    }
    if (den === 0) return null;
    const slope = num / den;
    const intercept = meanY - slope * meanX;
    return { slope, intercept, validPoints };
  }

  function renderMentalRotationChart(anglePoints, fit) {
    if (!mrSlopeChart) return;
    const width = 460;
    const height = 175;
    const padLeft = 52;
    const padRight = 22;
    const padTop = 12;
    const padBottom = 28;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const validY = anglePoints.filter((p) => p.meanRt !== null).map((p) => p.meanRt);
    const minY = validY.length > 0 ? Math.max(0, Math.floor((Math.min(...validY) - 80) / 50) * 50) : 0;
    const maxY = validY.length > 0 ? Math.ceil((Math.max(...validY) + 80) / 50) * 50 : 1200;
    const spanY = Math.max(100, maxY - minY);

    const mapX = (deg) => padLeft + (deg / 180) * plotW;
    const mapY = (rtMs) => padTop + (1 - (rtMs - minY) / spanY) * plotH;

    let gridSvg = '';
    const yTicks = 4;
    for (let i = 0; i <= yTicks; i++) {
      const val = minY + (spanY * i) / yTicks;
      const py = mapY(val);
      gridSvg += `<line x1="${padLeft}" y1="${py.toFixed(1)}" x2="${width - padRight}" y2="${py.toFixed(1)}" stroke="rgba(255,255,255,0.08)" stroke-width="1" />`;
      gridSvg += `<text x="${padLeft - 8}" y="${(py + 3).toFixed(1)}" fill="rgba(255,255,255,0.65)" font-size="10" font-family="Inter, sans-serif" text-anchor="end">${Math.round(val)} ms</text>`;
    }

    [0, 45, 90, 135, 180].forEach((deg) => {
      const px = mapX(deg);
      gridSvg += `<line x1="${px.toFixed(1)}" y1="${padTop}" x2="${px.toFixed(1)}" y2="${padTop + plotH}" stroke="rgba(255,255,255,0.08)" stroke-width="1" />`;
      gridSvg += `<text x="${px.toFixed(1)}" y="${(padTop + plotH + 18).toFixed(1)}" fill="rgba(255,255,255,0.75)" font-size="11" font-weight="600" font-family="Inter, sans-serif" text-anchor="middle">${deg}°</text>`;
    });

    let lineSvg = '';
    if (fit) {
      const y0 = fit.intercept;
      const y180 = fit.intercept + fit.slope * 180;
      lineSvg += `<line x1="${mapX(0).toFixed(1)}" y1="${mapY(y0).toFixed(1)}" x2="${mapX(180).toFixed(1)}" y2="${mapY(y180).toFixed(1)}" stroke="#ffd154" stroke-width="1.8" stroke-dasharray="4 4" opacity="0.65" />`;
    }

    const validCoords = anglePoints
      .filter((p) => p.meanRt !== null)
      .map((p) => ({ x: mapX(p.angle), y: mapY(p.meanRt), rt: p.meanRt }));

    if (validCoords.length >= 2) {
      const pathD = validCoords
        .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
        .join(' ');
      lineSvg += `<path d="${pathD}" fill="none" stroke="#ffd154" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />`;
    }

    validCoords.forEach((c) => {
      lineSvg += `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="#ffd154" stroke="#142b49" stroke-width="1.6" />`;
    });

    mrSlopeChart.innerHTML = `
      <svg class="stats-chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Mental Rotation Reaction Time by Angular Distance">
        ${gridSvg}
        ${lineSvg}
      </svg>
    `;
  }

  function finishMentalRotationRun() {
    clearMentalRotationTimers();
    mrState.phase = 'results';

    const totalTrials = mrState.records.length;
    const correctTrials = mrState.records.filter((r) => r.correct).length;
    const timeoutCount = mrState.records.filter((r) => r.timedOut).length;
    const accuracyPct = totalTrials > 0 ? (correctTrials / totalTrials) * 100 : 0;

    const foldedDistances = [0, 45, 90, 135, 180];
    const anglePoints = foldedDistances.map((deg) => {
      const validRts = mrState.records
        .filter((r) => r.foldedAngle === deg && r.correct && !r.timedOut && r.reactionTime !== null)
        .map((r) => r.reactionTime);

      const meanRt = validRts.length > 0
        ? validRts.reduce((acc, v) => acc + v, 0) / validRts.length
        : null;
      return { angle: deg, meanRt };
    });

    const fit = fitMentalRotationLinearSlope(anglePoints);

    if (fit !== null) {
      const pct = computeLowerIsBetterPercentile(mentalRotationSlopeCounts, fit.slope, 0, 0.4);
      mrResSlope.textContent = `${fit.slope >= 0 ? '+' : ''}${fit.slope.toFixed(2)} ms/deg`;
      mrResPercentile.textContent = `${pct.toFixed(1)}%`;
      recordTaskScore('mentalrotation', `${fit.slope.toFixed(2)} ms/deg`, pct, fit.slope, true);
      renderMentalRotationStatsChart(fit.slope);
      const mrBaseRt = anglePoints[0] && anglePoints[0].meanRt !== null ? anglePoints[0].meanRt : null;
      const mrRating = renderBragRatingCard('mr-brag-card', {
        pct,
        accPct: accuracyPct,
        baselineVal: mrBaseRt,
        fastVal: 750,
        slowVal: 1700,
        speedLabel: mrBaseRt !== null ? `Speed (${Math.round(mrBaseRt)} ms)` : 'Speed'
      });
      saveTaskRunRating('mentalrotation', mrRating);
    } else {
      mrResSlope.textContent = 'Not enough data';
      mrResPercentile.textContent = '—';
      renderMentalRotationStatsChart(null);
      renderBragRatingCard('mr-brag-card', null);
    }

    mrResAccuracy.textContent = `${accuracyPct.toFixed(1)}%`;
    mrResTimeouts.textContent = String(timeoutCount);

    renderMentalRotationChart(anglePoints, fit);
    showMentalRotationScreen('results');
    mrRunAgainBtn.focus();
  }

  function startNewMentalRotationRun() {
    clearMentalRotationTimers();
    mrState.trials = buildShuffledMentalRotationTrials();
    mrState.currentIndex = 0;
    mrState.respondedThisTrial = false;
    mrState.records = [];
    runNextMentalRotationTrial();
  }

  function resetMentalRotationToStart() {
    clearMentalRotationTimers();
    mrState.phase = 'start';
    mrState.trials = [];
    mrState.currentIndex = 0;
    mrState.respondedThisTrial = false;
    mrState.records = [];
    showMentalRotationScreen('start');
  }

  function normalQuantile(p) {
    const clamped = Math.min(1 - 1e-6, Math.max(1e-6, p));
    const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    const pLow = 0.02425;
    const pHigh = 1 - pLow;
    let q, r;
    if (clamped < pLow) {
      q = Math.sqrt(-2 * Math.log(clamped));
      return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    } else if (clamped <= pHigh) {
      q = clamped - 0.5;
      r = q * q;
      return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
        (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
    } else {
      q = Math.sqrt(-2 * Math.log(1 - clamped));
      return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
  }

  function finishNBackRun() {
    clearNBackTimers();
    nbState.phase = 'results';

    const scorable = nbState.records.filter((r) => r.scorable);
    const channels = getActiveNBackChannels(nbState.modality);
    let totalTargets = 0;
    let totalLures = 0;
    let hits = 0;
    let falseAlarms = 0;

    for (const rec of scorable) {
      for (const ch of channels) {
        const isT = Boolean(rec.targets[ch]);
        const didPress = rec.pressed.has(ch);
        if (isT) {
          totalTargets += 1;
          if (didPress) hits += 1;
        } else {
          totalLures += 1;
          if (didPress) falseAlarms += 1;
        }
      }
    }

    const rawHitRate = totalTargets > 0 ? hits / totalTargets : 0;
    const rawFaRate = totalLures > 0 ? falseAlarms / totalLures : 0;

    const adjHitRate = (hits + 0.5) / (totalTargets + 1);
    const adjFaRate = (falseAlarms + 0.5) / (totalLures + 1);
    const dPrime = normalQuantile(adjHitRate) - normalQuantile(adjFaRate);

    // Difficulty bonus adjustment for Dual (+0.45) and Quad (+0.95) on normative percentile mapping
    const modalityBonus = nbState.modality === 'quad' ? 0.95 : nbState.modality === 'dual' ? 0.45 : 0;
    const effectiveDForNorm = dPrime + modalityBonus + (nbState.n - 2) * 0.35;

    const percentile = computeHigherIsBetterPercentile(nBackDPrimeCounts, effectiveDForNorm, 0, 0.3);

    const modTitle = nbState.modality === 'quad' ? 'Quad' : nbState.modality === 'dual' ? 'Dual' : 'Single';
    nbResDprime.textContent = dPrime.toFixed(2);
    nbResPercentile.textContent = `${percentile.toFixed(1)}%`;
    recordTaskScore('nback', `d′ = ${dPrime.toFixed(2)} (${modTitle} ${nbState.n}-Back)`, percentile, effectiveDForNorm, false);
    nbResHitRate.textContent = `${(rawHitRate * 100).toFixed(1)}%`;
    nbResFaRate.textContent = `${(rawFaRate * 100).toFixed(1)}%`;
    nbResHits.textContent = `${hits} / ${totalTargets}`;
    nbResMeanRt.textContent = `${channels.length} channel${channels.length > 1 ? 's' : ''}`;
    nbResFaCount.textContent = `${falseAlarms} / ${totalLures}`;
    nbResLoadLabel.textContent = `${modTitle} ${nbState.n}-Back (${nbState.sequence.length} items)`;

    renderNBackStatsChart(effectiveDForNorm);
    showNBackScreen('results');
    nbRunAgainBtn.focus();
  }

  function startNewNBackRun() {
    clearNBackTimers();
    const clampedN = Math.max(1, Math.min(9, Number(nbStartNInput ? nbStartNInput.value : prefs.nbLevel) || prefs.nbLevel));
    prefs.nbLevel = clampedN;
    savePrefs(prefs);
    syncNbLevelUI(clampedN, prefs.nbModality);

    nbState.n = clampedN;
    nbState.modality = prefs.nbModality;
    nbState.sequence = buildNBackSequence(nbState.n, nbState.modality);
    nbState.currentIndex = 0;
    nbState.pressedChannels = new Set();
    nbState.records = [];
    runNextNBackItem();
  }

  function resetNBackToStart() {
    clearNBackTimers();
    nbState.phase = 'start';
    nbState.n = prefs.nbLevel;
    nbState.modality = prefs.nbModality;
    nbState.sequence = [];
    nbState.currentIndex = 0;
    nbState.records = [];
    syncNbLevelUI(prefs.nbLevel, prefs.nbModality);
    showNBackScreen('start');
  }

  /* =========================================================
     TASK-SWITCHING / NUMBER-LETTER IMPLEMENTATION (SHIFTING)
     ========================================================= */
  const TS_VOWELS = ['A', 'E', 'I', 'U'];
  const TS_CONSONANTS = ['G', 'K', 'M', 'R'];
  const TS_ODD_DIGITS = ['3', '5', '7', '9'];
  const TS_EVEN_DIGITS = ['2', '4', '6', '8'];

  function buildShuffledTaskSwitchingTrials(totalTrials = 32) {
    const list = [];
    let currentRule = Math.random() < 0.5 ? 'letter' : 'digit';

    const transitionTypes = [
      ...Array(15).fill('repeat'),
      ...Array(16).fill('switch')
    ];
    for (let i = transitionTypes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = transitionTypes[i];
      transitionTypes[i] = transitionTypes[j];
      transitionTypes[j] = tmp;
    }

    const makeTrial = (rule, transition) => {
      const isVowel = Math.random() < 0.5;
      const isOdd = Math.random() < 0.5;
      const letter = isVowel
        ? TS_VOWELS[Math.floor(Math.random() * TS_VOWELS.length)]
        : TS_CONSONANTS[Math.floor(Math.random() * TS_CONSONANTS.length)];
      const digit = isOdd
        ? TS_ODD_DIGITS[Math.floor(Math.random() * TS_ODD_DIGITS.length)]
        : TS_EVEN_DIGITS[Math.floor(Math.random() * TS_EVEN_DIGITS.length)];

      const quadrant = rule === 'letter'
        ? (Math.random() < 0.5 ? 0 : 1)
        : (Math.random() < 0.5 ? 2 : 3);

      const expectedSide = rule === 'letter'
        ? (isVowel ? 'right' : 'left')
        : (isOdd ? 'left' : 'right');

      return {
        pair: `${letter}${digit}`,
        rule,
        transition,
        quadrant,
        expectedSide
      };
    };

    list.push(makeTrial(currentRule, 'first'));
    for (const trans of transitionTypes) {
      if (trans === 'switch') {
        currentRule = currentRule === 'letter' ? 'digit' : 'letter';
      }
      list.push(makeTrial(currentRule, trans));
    }

    return list;
  }

  function updateTaskSwitchingHud() {
    const shown = tsState.phase === 'start'
      ? 0
      : Math.min(32, tsState.currentIndex + (tsState.phase === 'results' ? 0 : 1));
    if (tsHudTrial) tsHudTrial.textContent = `${shown} / 32`;
  }

  function showTaskSwitchingScreen(name) {
    hideAllScreens();
    if (name === 'start') tsScreenStart.classList.remove('hidden');
    if (name === 'play') tsScreenPlay.classList.remove('hidden');
    if (name === 'results') tsScreenResults.classList.remove('hidden');
    updateTaskSwitchingHud();
  }

  function runNextTaskSwitchingTrial() {
    clearTaskSwitchingTimers();
    if (tsState.currentIndex >= tsState.trials.length) {
      finishTaskSwitchingRun();
      return;
    }

    const trial = tsState.trials[tsState.currentIndex];
    tsState.phase = 'stimulus';
    tsState.respondedThisTrial = false;
    tsTrialCounter.textContent = `TRIAL ${tsState.currentIndex + 1} OF 32`;

    tsPairs.forEach((el, idx) => {
      if (idx === trial.quadrant) {
        el.textContent = trial.pair;
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    });

    showTaskSwitchingScreen('play');
    tsState.stimulusTimestamp = performance.now();

    scheduleTaskSwitchingTimer(() => {
      if (tsState.phase !== 'stimulus' || activeTask !== 'taskswitching') return;
      finalizeTaskSwitchingTrial(null, true);
    }, 3000);
  }

  function finalizeTaskSwitchingTrial(side, timedOut) {
    clearTaskSwitchingTimers();
    const trial = tsState.trials[tsState.currentIndex];
    const rtMs = timedOut ? null : Math.max(0, performance.now() - tsState.stimulusTimestamp);
    const correct = !timedOut && side === trial.expectedSide;

    tsState.records.push({
      transition: trial.transition,
      rule: trial.rule,
      correct,
      timedOut,
      reactionTime: rtMs
    });

    if (timedOut) {
      playChimpTone('error');
    } else {
      playChimpTone(correct ? 'pick' : 'error', 7);
    }

    tsState.currentIndex += 1;
    if (tsState.currentIndex >= tsState.trials.length) {
      finishTaskSwitchingRun();
      return;
    }

    tsState.phase = 'iti';
    tsPairs.forEach((el) => el.classList.add('hidden'));
    scheduleTaskSwitchingTimer(() => {
      if (activeTask !== 'taskswitching') return;
      runNextTaskSwitchingTrial();
    }, 250);
  }

  function handleTaskSwitchingResponse(side) {
    if (activeTask !== 'taskswitching') return;
    if (tsState.phase !== 'stimulus' || tsState.respondedThisTrial) return;
    tsState.respondedThisTrial = true;
    finalizeTaskSwitchingTrial(side, false);
  }

  function finishTaskSwitchingRun() {
    clearTaskSwitchingTimers();
    tsState.phase = 'results';

    const totalTrials = tsState.records.length;
    const totalCorrect = tsState.records.filter((r) => r.correct).length;
    const overallAccPct = totalTrials > 0 ? (totalCorrect / totalTrials) * 100 : 0;

    const repeatTrials = tsState.records.filter((r) => r.transition === 'repeat');
    const switchTrials = tsState.records.filter((r) => r.transition === 'switch');

    const repeatCorrect = repeatTrials.filter((r) => r.correct && !r.timedOut && r.reactionTime !== null && r.reactionTime >= 150);
    const switchCorrect = switchTrials.filter((r) => r.correct && !r.timedOut && r.reactionTime !== null && r.reactionTime >= 150);

    const repeatMeanRt = repeatCorrect.length > 0
      ? repeatCorrect.reduce((acc, r) => acc + r.reactionTime, 0) / repeatCorrect.length
      : null;
    const switchMeanRt = switchCorrect.length > 0
      ? switchCorrect.reduce((acc, r) => acc + r.reactionTime, 0) / switchCorrect.length
      : null;

    const repeatAccPct = repeatTrials.length > 0
      ? (repeatTrials.filter((r) => r.correct).length / repeatTrials.length) * 100
      : 0;
    const switchAccPct = switchTrials.length > 0
      ? (switchTrials.filter((r) => r.correct).length / switchTrials.length) * 100
      : 0;

    tsResRepeatRt.textContent = repeatMeanRt !== null ? `${Math.round(repeatMeanRt)} ms` : 'Not enough data';
    tsResRepeatAcc.textContent = `${repeatAccPct.toFixed(1)}%`;
    tsResSwitchRt.textContent = switchMeanRt !== null ? `${Math.round(switchMeanRt)} ms` : 'Not enough data';
    tsResSwitchAcc.textContent = `${switchAccPct.toFixed(1)}%`;
    tsResAccuracy.textContent = `${overallAccPct.toFixed(1)}%`;

    if (repeatMeanRt !== null && switchMeanRt !== null) {
      const switchCost = Math.round(switchMeanRt - repeatMeanRt);
      const pct = computeLowerIsBetterPercentile(taskSwitchCostCounts, switchCost, 0, 50);
      tsResSwitchCost.textContent = `${switchCost >= 0 ? '+' : ''}${switchCost} ms`;
      tsResPercentile.innerHTML = formatPercentileHtml(pct, switchCost < 50);
      recordTaskScore('taskswitching', `${switchCost >= 0 ? '+' : ''}${switchCost} ms`, pct, switchCost, true);
      renderTaskSwitchingStatsChart(switchCost);
      const tsRating = renderBragRatingCard('ts-brag-card', {
        pct,
        accPct: overallAccPct,
        baselineVal: repeatMeanRt,
        fastVal: 550,
        slowVal: 1150,
        speedLabel: `Speed (${Math.round(repeatMeanRt)} ms)`
      });
      saveTaskRunRating('taskswitching', tsRating);
      renderConditionSlopeChart('ts-cond-chart', 'ts-cond-chart-card', {
        points: [
          { label: 'Repeat (Easy)', value: repeatMeanRt },
          { label: 'Switch (Hard)', value: switchMeanRt }
        ],
        unit: 'ms',
        normBaseline: 640,
        slowThreshold: 1150
      });
    } else {
      tsResSwitchCost.textContent = 'Not enough data';
      tsResPercentile.textContent = '—';
      renderTaskSwitchingStatsChart(null);
      renderBragRatingCard('ts-brag-card', null);
      renderConditionSlopeChart('ts-cond-chart', 'ts-cond-chart-card', null);
    }

    showTaskSwitchingScreen('results');
    tsRunAgainBtn.focus();
  }

  function startNewTaskSwitchingRun() {
    clearTaskSwitchingTimers();
    tsState.trials = buildShuffledTaskSwitchingTrials(32);
    tsState.currentIndex = 0;
    tsState.respondedThisTrial = false;
    tsState.records = [];
    runNextTaskSwitchingTrial();
  }

  function resetTaskSwitchingToStart() {
    clearTaskSwitchingTimers();
    tsState.phase = 'start';
    tsState.trials = [];
    tsState.currentIndex = 0;
    tsState.respondedThisTrial = false;
    tsState.records = [];
    showTaskSwitchingScreen('start');
  }

  /* =========================================================
     STROOP TEST IMPLEMENTATION (ENGLISH)
     ========================================================= */
  const STROOP_INK_HEX = {
    red: '#ef4444',
    green: '#22c55e',
    blue: '#3b82f6',
    yellow: '#facc15'
  };

  const STROOP_COLORS = ['red', 'green', 'blue', 'yellow'];
  const STROOP_COLOR_WORDS = { red: 'RED', green: 'GREEN', blue: 'BLUE', yellow: 'YELLOW' };
  const STROOP_NEUTRAL_WORDS = ['CHAIR', 'TABLE', 'WINDOW', 'BOTTLE', 'PENCIL', 'GARDEN', 'BRIDGE', 'POCKET'];

  function buildShuffledStroopTrials() {
    const trials = [];

    for (const color of STROOP_COLORS) {
      for (let r = 0; r < 4; r++) {
        trials.push({
          condition: 'congruent',
          word: STROOP_COLOR_WORDS[color],
          inkColor: color
        });
      }
    }

    for (const inkColor of STROOP_COLORS) {
      const otherColors = STROOP_COLORS.filter((c) => c !== inkColor);
      for (let r = 0; r < 4; r++) {
        const wordColor = otherColors[r % otherColors.length];
        trials.push({
          condition: 'incongruent',
          word: STROOP_COLOR_WORDS[wordColor],
          inkColor
        });
      }
    }

    const neutralPool = [...STROOP_NEUTRAL_WORDS, ...STROOP_NEUTRAL_WORDS];
    for (let i = 0; i < 16; i++) {
      const inkColor = STROOP_COLORS[i % STROOP_COLORS.length];
      trials.push({
        condition: 'neutral',
        word: neutralPool[i],
        inkColor
      });
    }

    for (let i = trials.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = trials[i];
      trials[i] = trials[j];
      trials[j] = tmp;
    }
    return trials;
  }

  function updateStroopHud() {
    const shownTrial = stState.phase === 'start'
      ? 0
      : Math.min(48, stState.trialIndex + (stState.phase === 'results' ? 0 : 1));
    if (stHudTrial) stHudTrial.textContent = `${shownTrial} / 48`;
  }

  function showStroopScreen(name) {
    hideAllScreens();
    if (name === 'start') stScreenStart.classList.remove('hidden');
    if (name === 'play') stScreenPlay.classList.remove('hidden');
    if (name === 'results') stScreenResults.classList.remove('hidden');
    updateStroopHud();
  }

  function runNextStroopTrial() {
    clearStroopTimers();
    if (stState.trialIndex >= stState.trials.length) {
      finishStroopRun();
      return;
    }

    const trial = stState.trials[stState.trialIndex];
    stState.phase = 'fixation';
    stState.respondedThisTrial = false;
    stTrialCounter.textContent = `TRIAL ${stState.trialIndex + 1} OF 48`;

    stWordText.classList.add('hidden');
    stFixation.classList.remove('hidden');
    showStroopScreen('play');

    scheduleStroopTimer(() => {
      if (stState.phase !== 'fixation' || activeTask !== 'stroop') return;
      stState.phase = 'stimulus';
      stState.stimulusTimestamp = performance.now();
      stFixation.classList.add('hidden');
      stWordText.textContent = trial.word;
      stWordText.style.color = STROOP_INK_HEX[trial.inkColor];
      stWordText.classList.remove('hidden');
    }, 400);
  }

  function handleStroopResponse(chosenInk) {
    if (activeTask !== 'stroop') return;
    if (stState.phase !== 'stimulus' || stState.respondedThisTrial) return;

    stState.respondedThisTrial = true;
    clearStroopTimers();
    const trial = stState.trials[stState.trialIndex];
    const rtMs = Math.max(0, performance.now() - stState.stimulusTimestamp);
    const correct = chosenInk === trial.inkColor;

    stState.records.push({
      condition: trial.condition,
      word: trial.word,
      inkColor: trial.inkColor,
      response: chosenInk,
      correct,
      reactionTime: rtMs
    });

    playChimpTone(correct ? 'pick' : 'error', 7);
    stState.trialIndex += 1;

    if (stState.trialIndex >= stState.trials.length) {
      finishStroopRun();
      return;
    }

    stState.phase = 'iti';
    stWordText.classList.add('hidden');
    scheduleStroopTimer(() => {
      if (activeTask !== 'stroop') return;
      runNextStroopTrial();
    }, 250);
  }

  function summarizeStroopCondition(records, conditionName) {
    const subset = records.filter((r) => r.condition === conditionName);
    const total = subset.length;
    const correct = subset.filter((r) => r.correct).length;
    const accPct = total > 0 ? (correct / total) * 100 : 0;

    const eligibleRts = subset
      .filter((r) => r.correct && r.reactionTime >= 150)
      .map((r) => r.reactionTime);
    const meanRt = eligibleRts.length > 0
      ? eligibleRts.reduce((a, b) => a + b, 0) / eligibleRts.length
      : null;

    return { accPct, meanRt };
  }

  function finishStroopRun() {
    clearStroopTimers();
    stState.phase = 'results';

    const totalCorrect = stState.records.filter((r) => r.correct).length;
    const overallAccPct = stState.records.length > 0 ? (totalCorrect / stState.records.length) * 100 : 0;

    const cong = summarizeStroopCondition(stState.records, 'congruent');
    const incong = summarizeStroopCondition(stState.records, 'incongruent');
    const neu = summarizeStroopCondition(stState.records, 'neutral');

    stResAccuracy.textContent = `${overallAccPct.toFixed(1)}%`;
    stCongRt.textContent = cong.meanRt !== null ? `${Math.round(cong.meanRt)} ms` : 'N/A';
    stCongAcc.textContent = `${cong.accPct.toFixed(1)}%`;
    stIncongRt.textContent = incong.meanRt !== null ? `${Math.round(incong.meanRt)} ms` : 'N/A';
    stIncongAcc.textContent = `${incong.accPct.toFixed(1)}%`;
    stNeuRt.textContent = neu.meanRt !== null ? `${Math.round(neu.meanRt)} ms` : 'N/A';
    stNeuAcc.textContent = `${neu.accPct.toFixed(1)}%`;

    if (cong.meanRt !== null && incong.meanRt !== null) {
      const effectMs = Math.round(incong.meanRt - cong.meanRt);
      const pct = computeLowerIsBetterPercentile(stroopInterferenceCounts, effectMs, 0, 25);
      stResEffect.textContent = `${effectMs >= 0 ? '+' : ''}${effectMs} ms`;
      stResPercentile.textContent = `${pct.toFixed(1)}%`;
      recordTaskScore('stroop', `${effectMs >= 0 ? '+' : ''}${effectMs} ms`, pct, effectMs, true);
      renderStroopStatsChart(effectMs);
      const stRating = renderBragRatingCard('st-brag-card', {
        pct,
        accPct: overallAccPct,
        baselineVal: cong.meanRt,
        fastVal: 520,
        slowVal: 1000,
        speedLabel: `Speed (${Math.round(cong.meanRt)} ms)`
      });
      saveTaskRunRating('stroop', stRating);
      const stPts = [
        { label: 'Congruent (Easy)', value: cong.meanRt },
        ...(neu.meanRt !== null ? [{ label: 'Neutral', value: neu.meanRt }] : []),
        { label: 'Incongruent (Hard)', value: incong.meanRt }
      ];
      renderConditionSlopeChart('st-cond-chart', 'st-cond-chart-card', {
        points: stPts,
        unit: 'ms',
        normBaseline: 560,
        slowThreshold: 1000
      });
    } else {
      stResEffect.textContent = 'Not enough data';
      stResPercentile.textContent = '—';
      renderStroopStatsChart(null);
      renderBragRatingCard('st-brag-card', null);
      renderConditionSlopeChart('st-cond-chart', 'st-cond-chart-card', null);
    }

    showStroopScreen('results');
    stRunAgainBtn.focus();
  }

  function startNewStroopRun() {
    clearStroopTimers();
    stState.trials = buildShuffledStroopTrials();
    stState.trialIndex = 0;
    stState.respondedThisTrial = false;
    stState.records = [];
    runNextStroopTrial();
  }

  function resetStroopToStart() {
    clearStroopTimers();
    stState.phase = 'start';
    stState.trials = [];
    stState.trialIndex = 0;
    stState.records = [];
    showStroopScreen('start');
  }

  /* =========================================================
     TOWER OF LONDON IMPLEMENTATION (SHALLICE 1982)
     ========================================================= */
  const TOL_CAPACITIES = [3, 2, 1];
  const TOL_MODE_CONFIGS = {
    '3peg': { capacities: [3, 2, 1], balls: ['R', 'G', 'B'], depths: [2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7], ranked: true },
    '4peg': { capacities: [4, 3, 2, 1], balls: ['R', 'G', 'B', 'Y'], depths: [3, 4, 5, 6, 7, 8], ranked: false },
    '5peg': { capacities: [4, 3, 2, 2, 1], balls: ['R', 'G', 'B', 'Y', 'P'], depths: [4, 5, 6, 7, 8, 9], ranked: false }
  };

  function cloneTolPegs(pegs) {
    return pegs.map((p) => p.slice());
  }

  function serializeTolPegs(pegs) {
    return pegs.map((p) => p.join('')).join('|');
  }

  function deserializeTolPegs(key) {
    return key.split('|').map((part) => (part ? part.split('') : []));
  }

  function buildAllTowerOfLondonStates() {
    // Generate all 60 valid placements of {R, G, B} onto asymmetric pegs of capacities [3, 2, 1]
    const states = [];
    const perms = [
      ['R', 'G', 'B'], ['R', 'B', 'G'],
      ['G', 'R', 'B'], ['G', 'B', 'R'],
      ['B', 'R', 'G'], ['B', 'G', 'R']
    ];
    // Compositions of 3 balls into capacities [3, 2, 1]
    const splits = [
      [3, 0, 0], [2, 1, 0], [2, 0, 1],
      [1, 2, 0], [1, 1, 1], [0, 2, 1]
    ];
    for (const perm of perms) {
      for (const [c0, c1, c2] of splits) {
        const pegs = [
          perm.slice(0, c0),
          perm.slice(c0, c0 + c1),
          perm.slice(c0 + c1, c0 + c1 + c2)
        ];
        states.push(serializeTolPegs(pegs));
      }
    }
    return states;
  }

  function getTolNeighbors(stateKey, capacities = TOL_CAPACITIES) {
    const pegs = deserializeTolPegs(stateKey);
    const nextKeys = [];
    const n = capacities.length;
    for (let from = 0; from < n; from++) {
      if (pegs[from].length === 0) continue;
      for (let to = 0; to < n; to++) {
        if (from === to) continue;
        if (pegs[to].length >= capacities[to]) continue;
        const copy = cloneTolPegs(pegs);
        copy[to].push(copy[from].pop());
        nextKeys.push(serializeTolPegs(copy));
      }
    }
    return nextKeys;
  }

  function generateCustomTolProblemSet(cfg) {
    const { capacities, balls, depths } = cfg;
    const problems = [];
    const usedPairs = new Set();

    const makeRandomState = () => {
      const pegs = capacities.map(() => []);
      const shuffled = balls.slice().sort(() => Math.random() - 0.5);
      for (const b of shuffled) {
        const open = [];
        for (let p = 0; p < capacities.length; p++) {
          if (pegs[p].length < capacities[p]) open.push(p);
        }
        pegs[open[Math.floor(Math.random() * open.length)]].push(b);
      }
      return serializeTolPegs(pegs);
    };

    for (const depth of depths) {
      let chosen = null;
      for (let attempt = 0; attempt < 25 && !chosen; attempt++) {
        const startKey = makeRandomState();
        const dist = new Map([[startKey, 0]]);
        const queue = [startKey];
        let head = 0;
        const matches = [];
        while (head < queue.length && dist.size < 12000) {
          const curr = queue[head++];
          const d = dist.get(curr);
          if (d === depth) {
            const pairId = `${startKey}->${curr}`;
            if (!usedPairs.has(pairId)) matches.push({ startKey, goalKey: curr, pairId });
            continue;
          }
          if (d > depth) break;
          for (const nxt of getTolNeighbors(curr, capacities)) {
            if (!dist.has(nxt)) {
              dist.set(nxt, d + 1);
              queue.push(nxt);
            }
          }
        }
        if (matches.length > 0) {
          chosen = matches[Math.floor(Math.random() * matches.length)];
        }
      }
      if (chosen) {
        usedPairs.add(chosen.pairId);
        problems.push({
          startPegs: deserializeTolPegs(chosen.startKey),
          goalPegs: deserializeTolPegs(chosen.goalKey),
          optimalMoves: depth
        });
      }
    }
    return problems;
  }

  function generateTowerOfLondonProblemSet() {
    const allKeys = buildAllTowerOfLondonStates();
    const distMap = new Map();

    // Exact all-pairs shortest path via BFS over the 60-state ToL graph
    for (const src of allKeys) {
      const d = new Map();
      d.set(src, 0);
      const queue = [src];
      let head = 0;
      while (head < queue.length) {
        const curr = queue[head++];
        const currDist = d.get(curr);
        for (const nxt of getTolNeighbors(curr)) {
          if (!d.has(nxt)) {
            d.set(nxt, currDist + 1);
            queue.push(nxt);
          }
        }
      }
      distMap.set(src, d);
    }

    // Standard 12-trial graded progression: 2 problems at each optimal depth 2, 3, 4, 5, 6, 7
    const targetDepths = [2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7];
    const problems = [];
    const usedPairs = new Set();

    for (const depth of targetDepths) {
      const candidates = [];
      for (const startKey of allKeys) {
        const dFromStart = distMap.get(startKey);
        for (const goalKey of allKeys) {
          if (dFromStart.get(goalKey) === depth) {
            const pairId = `${startKey}->${goalKey}`;
            if (!usedPairs.has(pairId)) {
              // Prefer trials where at least one ball starts in its goal slot (forcing sub-goal detour conflict)
              const sPegs = deserializeTolPegs(startKey);
              const gPegs = deserializeTolPegs(goalKey);
              let overlap = 0;
              for (let p = 0; p < 3; p++) {
                for (let h = 0; h < Math.min(sPegs[p].length, gPegs[p].length); h++) {
                  if (sPegs[p][h] === gPegs[p][h]) overlap += 1;
                }
              }
              candidates.push({ startKey, goalKey, pairId, overlap });
            }
          }
        }
      }
      const conflictCandidates = candidates.filter((c) => c.overlap > 0);
      const pool = conflictCandidates.length > 0 ? conflictCandidates : candidates;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      usedPairs.add(chosen.pairId);
      problems.push({
        startPegs: deserializeTolPegs(chosen.startKey),
        goalPegs: deserializeTolPegs(chosen.goalKey),
        optimalMoves: depth
      });
    }
    return problems;
  }

  function renderTolPegArena(containerEl, pegsState, isInteractive) {
    containerEl.innerHTML = '';
    const caps = tolState.capacities || TOL_CAPACITIES;
    for (let p = 0; p < pegsState.length; p++) {
      const col = document.createElement('div');
      const cap = caps[p] || 3;
      col.className = `tol-peg-col cap-${cap}${isInteractive ? '' : ' readonly'}${isInteractive && tolState.selectedPeg === p ? ' selected-peg' : ''}`;
      if (isInteractive) {
        col.setAttribute('role', 'button');
        col.setAttribute('tabindex', '0');
        col.setAttribute('aria-label', `Peg ${p + 1}, capacity ${cap}, ${pegsState[p].length} balls`);
      }

      const rod = document.createElement('div');
      rod.className = 'tol-peg-rod';
      col.appendChild(rod);

      const stack = pegsState[p];
      stack.forEach((colorCode, idx) => {
        const ball = document.createElement('div');
        const isTopLifted = isInteractive && tolState.selectedPeg === p && idx === stack.length - 1;
        ball.className = `tol-ball ${colorCode}${isTopLifted ? ' lifted' : ''}`;
        col.appendChild(ball);
      });

      if (isInteractive) {
        col.addEventListener('pointerdown', (e) => {
          if (e.button !== undefined && e.button !== 0) return;
          e.preventDefault();
          handleTolPegTap(p, col);
        });
      }

      containerEl.appendChild(col);
    }
  }

  function getCumulativeTolExcess() {
    const pastExcess = tolState.records.reduce((acc, r) => acc + r.excessMoves, 0);
    const prob = tolState.problems[tolState.problemIndex];
    const liveExcess = prob ? Math.max(0, tolState.movesThisTrial - prob.optimalMoves) : 0;
    return pastExcess + liveExcess;
  }

  function updateTolBoardUI() {
    const prob = tolState.problems[tolState.problemIndex];
    if (!prob) return;
    tolTrialPill.textContent = `Problem ${tolState.problemIndex + 1} / ${tolState.problems.length}`;
    tolTargetMoves.textContent = `${prob.optimalMoves} moves`;
    tolCurrentMoves.textContent = String(tolState.movesThisTrial);
    tolTotalExcess.textContent = String(getCumulativeTolExcess());

    renderTolPegArena(tolUserPegs, tolState.currentPegs, true);
    renderTolPegArena(tolGoalPegs, tolState.goalPegs, false);
  }

  function loadTolProblem(index) {
    tolState.problemIndex = index;
    const prob = tolState.problems[index];
    tolState.phase = 'play';
    tolState.currentPegs = cloneTolPegs(prob.startPegs);
    tolState.goalPegs = cloneTolPegs(prob.goalPegs);
    tolState.selectedPeg = null;
    tolState.movesThisTrial = 0;
    tolState.usedResetThisTrial = false;
    tolState.trialStartTimestamp = performance.now();
    tolState.firstMoveLatencyMs = null;

    hideAllScreens();
    tolScreenPlay.classList.remove('hidden');
    updateTolBoardUI();
  }

  function resetCurrentTolBoard() {
    if (activeTask !== 'toweroflondon' || tolState.phase !== 'play') return;
    const prob = tolState.problems[tolState.problemIndex];
    tolState.currentPegs = cloneTolPegs(prob.startPegs);
    tolState.selectedPeg = null;
    // Count the reset as +1 penalty move so resetting mid-trial cannot artificially inflate optimal-solve rate
    tolState.movesThisTrial += 1;
    tolState.usedResetThisTrial = true;
    playChimpTone('error');
    updateTolBoardUI();
  }

  function handleTolPegTap(pegIdx, pegEl = null) {
    if (activeTask !== 'toweroflondon' || tolState.phase !== 'play') return;

    if (tolState.selectedPeg === null) {
      if (tolState.currentPegs[pegIdx].length === 0) {
        if (pegEl) {
          pegEl.classList.remove('invalid-peg');
          void pegEl.offsetWidth;
          pegEl.classList.add('invalid-peg');
        }
        return;
      }
      tolState.selectedPeg = pegIdx;
      playChimpTone('pick', 5);
      updateTolBoardUI();
      return;
    }

    // Tapping the same peg lowers the lifted ball without spending a move
    if (tolState.selectedPeg === pegIdx) {
      tolState.selectedPeg = null;
      playChimpTone('pick', 3);
      updateTolBoardUI();
      return;
    }

    // Attempt to place lifted ball onto pegIdx
    const fromPeg = tolState.selectedPeg;
    const caps = tolState.capacities || TOL_CAPACITIES;
    if (tolState.currentPegs[pegIdx].length >= (caps[pegIdx] || 3)) {
      // Peg is at maximum asymmetric capacity (3, 2, or 1)
      playChimpTone('error');
      const targetCol = pegEl || tolUserPegs.children[pegIdx];
      if (targetCol) {
        targetCol.classList.remove('invalid-peg');
        void targetCol.offsetWidth;
        targetCol.classList.add('invalid-peg');
      }
      return;
    }

    if (tolState.firstMoveLatencyMs === null) {
      tolState.firstMoveLatencyMs = Math.max(0, performance.now() - tolState.trialStartTimestamp);
    }

    const ball = tolState.currentPegs[fromPeg].pop();
    tolState.currentPegs[pegIdx].push(ball);
    tolState.selectedPeg = null;
    tolState.movesThisTrial += 1;
    playChimpTone('pick', 8);
    updateTolBoardUI();

    // Check if current board matches Goal Arrangement
    if (serializeTolPegs(tolState.currentPegs) === serializeTolPegs(tolState.goalPegs)) {
      const prob = tolState.problems[tolState.problemIndex];
      const totalTrialTimeMs = Math.max(0, performance.now() - tolState.trialStartTimestamp);
      const excessMoves = Math.max(0, tolState.movesThisTrial - prob.optimalMoves);
      const solvedOptimally = !tolState.usedResetThisTrial && tolState.movesThisTrial === prob.optimalMoves;

      tolState.records.push({
        optimalMoves: prob.optimalMoves,
        movesTaken: tolState.movesThisTrial,
        excessMoves,
        solvedOptimally,
        planningTimeMs: tolState.firstMoveLatencyMs ?? totalTrialTimeMs,
        totalTimeMs: totalTrialTimeMs
      });

      playChimpTone('win');

      if (tolState.problemIndex + 1 < tolState.problems.length) {
        scheduleTolTimer(() => {
          if (activeTask === 'toweroflondon' && tolState.phase === 'play') {
            loadTolProblem(tolState.problemIndex + 1);
          }
        }, 320);
      } else {
        scheduleTolTimer(() => {
          if (activeTask === 'toweroflondon') {
            finishTowerOfLondonRun();
          }
        }, 340);
      }
    }
  }

  function finishTowerOfLondonRun() {
    tolState.phase = 'results';

    const totalProblems = tolState.records.length;
    const optimalMinSum = tolState.records.reduce((acc, r) => acc + r.optimalMoves, 0);
    const totalMovesTaken = tolState.records.reduce((acc, r) => acc + r.movesTaken, 0);
    const totalExcessMoves = tolState.records.reduce((acc, r) => acc + r.excessMoves, 0);
    const optimalCount = tolState.records.filter((r) => r.solvedOptimally).length;
    const optRatePct = totalProblems > 0 ? (optimalCount / totalProblems) * 100 : 0;

    const meanPlanSec = totalProblems > 0
      ? (tolState.records.reduce((acc, r) => acc + r.planningTimeMs, 0) / totalProblems) / 1000
      : 0;
    const totalExecSec = tolState.records.reduce((acc, r) => acc + r.totalTimeMs, 0) / 1000;

    const cfg = TOL_MODE_CONFIGS[tolState.mode] || TOL_MODE_CONFIGS['3peg'];
    const isRanked = cfg.ranked;
    const pct = isRanked ? computeLowerIsBetterPercentile(towerOfLondonExcessCounts, totalExcessMoves, 0, 3) : 0;

    tolResExcess.textContent = String(totalExcessMoves);
    tolResPercentile.innerHTML = isRanked
      ? formatPercentileHtml(pct, totalExcessMoves < 3)
      : 'N/A';
    tolResOptimal.textContent = `${optimalCount} / ${totalProblems}`;
    tolResTotalMoves.textContent = `${totalMovesTaken} / ${optimalMinSum} min`;
    tolResOptRate.textContent = `${optRatePct.toFixed(1)}%`;
    tolResPlanTime.textContent = `${meanPlanSec.toFixed(1)} s`;
    tolResExecTime.textContent = `${totalExecSec.toFixed(1)} s`;

    if (tolDepthBreakdown) {
      const depths = [...new Set(tolState.records.map((r) => r.optimalMoves))].sort((a, b) => a - b);
      tolDepthBreakdown.innerHTML = depths.map((d) => {
        const sub = tolState.records.filter((r) => r.optimalMoves === d);
        const excess = sub.reduce((a, r) => a + r.excessMoves, 0);
        const optSolved = sub.filter((r) => r.solvedOptimally).length;
        const badgeColor = excess === 0 ? '#4ade80' : excess <= 2 ? 'var(--accent-highlight)' : '#ff8082';
        return `
          <div style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); border-radius: 8px; padding: 6px 4px;">
            <div style="font-size: 0.7rem; font-weight: 700; color: rgba(255,255,255,0.65);">${d}-Move</div>
            <div style="font-size: 0.96rem; font-weight: 800; color: ${badgeColor}; margin: 2px 0;">+${excess}</div>
            <div style="font-size: 0.66rem; color: rgba(255,255,255,0.55);">${optSolved}/${sub.length} opt</div>
          </div>
        `;
      }).join('');
    }

    if (isRanked) {
      recordTaskScore(
        'toweroflondon',
        `+${totalExcessMoves} excess (${optimalCount}/${totalProblems} opt)`,
        pct,
        totalExcessMoves,
        true
      );
      renderTowerOfLondonStatsChart(totalExcessMoves);
    } else {
      recordTaskScore(
        'toweroflondon',
        `+${totalExcessMoves} excess (${optimalCount}/${totalProblems} opt, ${cfg.label})`,
        null,
        null,
        true
      );
      renderTowerOfLondonStatsChart(null);
    }

    hideAllScreens();
    tolScreenResults.classList.remove('hidden');
    tolRunAgainBtn.focus();
  }

  function startNewTowerOfLondonRun() {
    clearTolTimers();
    const cfg = TOL_MODE_CONFIGS[tolState.mode] || TOL_MODE_CONFIGS['3peg'];
    tolState.capacities = cfg.capacities.slice();
    tolState.problems = cfg.ranked ? generateTowerOfLondonProblemSet() : generateCustomTolProblemSet(cfg);
    tolState.records = [];
    loadTolProblem(0);
  }

  function resetTowerOfLondonToStart() {
    clearTolTimers();
    tolState.phase = 'start';
    tolState.problems = [];
    tolState.records = [];
    tolState.selectedPeg = null;
    hideAllScreens();
    tolScreenStart.classList.remove('hidden');
  }

  /* =========================================================
     TRAIL MAKING A & B IMPLEMENTATION
     ========================================================= */
  const TMT_PART_A_LABELS = Array.from({ length: 25 }, (_, i) => String(i + 1));
  const TMT_PART_B_LABELS = [
    '1', 'A', '2', 'B', '3', 'C', '4', 'D', '5', 'E', '6', 'F',
    '7', 'G', '8', 'H', '9', 'I', '10', 'J', '11', 'K', '12', 'L', '13'
  ];
  const TMT_PRACTICE_A_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8'];
  const TMT_PRACTICE_B_LABELS = ['1', 'A', '2', 'B', '3', 'C', '4', 'D'];

  function createMulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function computeTrailLength(points) {
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      const dx = points[i].x - points[i - 1].x;
      const dy = points[i].y - points[i - 1].y;
      total += Math.hypot(dx, dy);
    }
    return total;
  }

  function generateSingleTrailPoints(count, rng, minDist = 112) {
    const padX = 72;
    const padY = 58;
    const maxX = 1000 - padX;
    const maxY = 560 - padY;

    for (let attempt = 0; attempt < 180; attempt++) {
      const pts = [];
      let failed = false;
      for (let i = 0; i < count; i++) {
        let placed = false;
        for (let tries = 0; tries < 140; tries++) {
          const x = padX + rng() * (maxX - padX);
          const y = padY + rng() * (maxY - padY);
          let ok = true;
          for (let j = 0; j < pts.length; j++) {
            if (Math.hypot(x - pts[j].x, y - pts[j].y) < minDist) {
              ok = false;
              break;
            }
          }
          if (ok) {
            pts.push({ x, y });
            placed = true;
            break;
          }
        }
        if (!placed) {
          failed = true;
          break;
        }
      }
      if (!failed && pts.length === count) {
        return pts;
      }
    }

    // Guaranteed non-overlapping jittered 5x5 grid fallback if random packing saturates
    const cols = count <= 8 ? 4 : 5;
    const rows = count <= 8 ? 2 : 5;
    const cellW = (maxX - padX) / cols;
    const cellH = (maxY - padY) / rows;
    const slots = Array.from({ length: cols * rows }, (_, idx) => idx);
    for (let i = slots.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = slots[i];
      slots[i] = slots[j];
      slots[j] = tmp;
    }
    return slots.slice(0, count).map((slot) => {
      const r = Math.floor(slot / cols);
      const c = slot % cols;
      const x = padX + (c + 0.5) * cellW + (rng() - 0.5) * (cellW * 0.26);
      const y = padY + (r + 0.5) * cellH + (rng() - 0.5) * (cellH * 0.26);
      return { x, y };
    });
  }

  function generateMatchedTrailLayouts(seed) {
    const rng = createMulberry32(seed);
    const candidates = [];
    for (let i = 0; i < 24; i++) {
      const pts = generateSingleTrailPoints(25, rng, 110);
      candidates.push({ pts, length: computeTrailLength(pts) });
    }
    candidates.sort((a, b) => a.length - b.length);

    let bestPair = [candidates[0], candidates[1]];
    let smallestDelta = Infinity;
    for (let i = 0; i < candidates.length - 1; i++) {
      const delta = Math.abs(candidates[i + 1].length - candidates[i].length);
      if (delta < smallestDelta) {
        smallestDelta = delta;
        bestPair = [candidates[i], candidates[i + 1]];
      }
    }
    const swap = rng() < 0.5;
    const rawA = swap ? bestPair[1].pts : bestPair[0].pts;
    const rawB = swap ? bestPair[0].pts : bestPair[1].pts;

    const colorPts = generateSingleTrailPoints(37, rng, 82);
    const layoutColorB = colorPts.map((pt, idx) => {
      if (idx < 25) {
        const isOdd = idx % 2 === 0;
        return {
          ...pt,
          label: String(idx + 1),
          index: idx,
          isDecoy: false,
          colorClass: isOdd ? 'color-pink' : 'color-yellow'
        };
      }
      const decoyNum = idx - 25 + 2; // decoys for 2..13
      const targetIsOdd = (decoyNum - 1) % 2 === 0;
      return {
        ...pt,
        label: String(decoyNum),
        index: idx,
        isDecoy: true,
        colorClass: targetIsOdd ? 'color-yellow' : 'color-pink'
      };
    });

    return {
      layoutA: rawA.map((pt, idx) => ({ ...pt, label: TMT_PART_A_LABELS[idx], index: idx, isDecoy: false })),
      layoutB: rawB.map((pt, idx) => ({ ...pt, label: TMT_PART_B_LABELS[idx], index: idx, isDecoy: false })),
      layoutColorB
    };
  }

  function syncTmtModeUI(mode) {
    if (!tmtModeGroup) return;
    tmtModeGroup.querySelectorAll('.choice-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tmtMode === mode);
    });
  }

  function renderTrailBoard(svgEl, nodesLayerEl, nodes, completedCount, showBeginEndHints) {
    svgEl.innerHTML = '';
    const targetNodes = nodes.filter((n) => !n.isDecoy);
    for (let i = 1; i < completedCount && i < targetNodes.length; i++) {
      const prev = targetNodes[i - 1];
      const curr = targetNodes[i];
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', prev.x.toFixed(1));
      line.setAttribute('y1', prev.y.toFixed(1));
      line.setAttribute('x2', curr.x.toFixed(1));
      line.setAttribute('y2', curr.y.toFixed(1));
      line.setAttribute('stroke', '#ffd154');
      line.setAttribute('stroke-width', '5');
      line.setAttribute('stroke-linecap', 'round');
      svgEl.appendChild(line);
    }

    nodesLayerEl.innerHTML = '';
    const frag = document.createDocumentFragment();
    nodes.forEach((node, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isDone = !node.isDecoy && idx < completedCount;
      const colorCls = node.colorClass ? ` ${node.colorClass}` : '';
      btn.className = `tmt-node${colorCls}${isDone ? ' done' : ''}`;
      btn.style.left = `${(node.x / 1000) * 100}%`;
      btn.style.top = `${(node.y / 560) * 100}%`;
      btn.textContent = node.label;
      btn.setAttribute('aria-label', `Circle ${node.label}`);

      if (showBeginEndHints && idx === 0) {
        const tag = document.createElement('span');
        tag.className = 'tmt-node-tag';
        tag.textContent = 'Begin';
        btn.appendChild(tag);
      } else if (showBeginEndHints && !node.isDecoy && idx === targetNodes.length - 1) {
        const tag = document.createElement('span');
        tag.className = 'tmt-node-tag';
        tag.textContent = 'End';
        btn.appendChild(tag);
      }

      btn.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        handleTrailNodeTap(idx, btn);
      });

      frag.appendChild(btn);
    });
    nodesLayerEl.appendChild(frag);
  }

  function showTrailPracticeStage(part) {
    clearTrailMakingTimers();
    const isPartA = part === 'A';
    tmtState.phase = isPartA ? 'practiceA' : 'practiceB';
    tmtState.nextIndex = 0;

    const isColorMode = prefs.tmtMode === 'color';
    const rng = createMulberry32((tmtState.seed + (isPartA ? 17 : 73)) >>> 0);
    if (!isPartA && isColorMode) {
      const practicePts = generateSingleTrailPoints(12, rng, 105);
      tmtState.nodes = practicePts.map((pt, idx) => {
        if (idx < 8) {
          const isOdd = idx % 2 === 0;
          return { ...pt, label: String(idx + 1), index: idx, isDecoy: false, colorClass: isOdd ? 'color-pink' : 'color-yellow' };
        }
        const decoyNum = idx - 8 + 2;
        const targetIsOdd = (decoyNum - 1) % 2 === 0;
        return { ...pt, label: String(decoyNum), index: idx, isDecoy: true, colorClass: targetIsOdd ? 'color-yellow' : 'color-pink' };
      });
    } else {
      const practicePts = generateSingleTrailPoints(8, rng, 130);
      const labels = isPartA ? TMT_PRACTICE_A_LABELS : TMT_PRACTICE_B_LABELS;
      tmtState.nodes = practicePts.map((pt, idx) => ({ ...pt, label: labels[idx], index: idx, isDecoy: false }));
    }

    if (tmtModeGroup) {
      tmtModeGroup.classList.toggle('hidden', !isPartA);
      syncTmtModeUI(prefs.tmtMode);
    }

    tmtIntroKicker.textContent = isPartA ? 'PART A OF 2 · UNTIMED PRACTICE' : 'PART B OF 2 · UNTIMED PRACTICE';
    tmtIntroTitle.textContent = isPartA
      ? (isColorMode ? 'Color Trails: Part 1' : 'Trail Making: Part A')
      : (isColorMode ? 'Color Trails: Part 2' : 'Trail Making: Part B');
    tmtIntroRule.innerHTML = isPartA
      ? 'Tap the 25 circles in ascending numerical order: <strong>1 → 2 → 3 → … → 25</strong>. Try this untimed warm-up first, then press <strong>Start Part A</strong>.'
      : (isColorMode
        ? 'Alternate <strong>Pink</strong> and <strong>Yellow</strong> in numerical order: <strong>1 (Pink) → 2 (Yellow) → 3 (Pink) → … → 25 (Pink)</strong>. Ignore wrong-color decoys!'
        : 'Alternate between numbers and letters in order: <strong>1 → A → 2 → B → … → 12 → L → 13</strong>. Try this untimed warm-up first, then press <strong>Start Part B</strong>.');
    tmtStartPartBtn.textContent = isPartA ? 'Start Part A' : 'Start Part B';

    hideAllScreens();
    tmtScreenIntro.classList.remove('hidden');
    renderTrailBoard(tmtPracticeSvg, tmtPracticeNodes, tmtState.nodes, 0, true);
  }

  function startTrailActivePart(part) {
    clearTrailMakingTimers();
    const isPartA = part === 'A';
    const isColorMode = prefs.tmtMode === 'color';
    tmtState.phase = isPartA ? 'playA' : 'playB';
    tmtState.nextIndex = 0;
    const rawLayout = isPartA
      ? tmtState.layoutA
      : (isColorMode ? tmtState.layoutColorB : tmtState.layoutB);
    tmtState.nodes = rawLayout.map((n) => ({ ...n }));
    if (isPartA) {
      tmtState.mistakesA = 0;
    } else {
      tmtState.mistakesB = 0;
    }

    tmtPlayPartPill.textContent = isPartA
      ? 'Part A · 1 → 25'
      : (isColorMode ? 'Color Trails 2 · 1(P) → 2(Y) → … → 25(P)' : 'Part B · 1 → A → 2 → B … → 13');
    tmtPlayProgress.textContent = '0 / 25';
    tmtPlayTimer.textContent = '0.0s';
    tmtPlayMistakes.textContent = '0';

    hideAllScreens();
    tmtScreenPlay.classList.remove('hidden');
    renderTrailBoard(tmtPlaySvg, tmtPlayNodes, tmtState.nodes, 0, true);

    tmtState.startTimestamp = performance.now();
    const tickTimer = () => {
      if (activeTask !== 'trailmaking' || (tmtState.phase !== 'playA' && tmtState.phase !== 'playB')) return;
      const elapsedSec = (performance.now() - tmtState.startTimestamp) / 1000;
      tmtPlayTimer.textContent = `${elapsedSec.toFixed(1)}s`;
      tmtState.rafId = requestAnimationFrame(tickTimer);
    };
    tmtState.rafId = requestAnimationFrame(tickTimer);
  }

  function handleTrailNodeTap(nodeIndex, btnEl) {
    if (activeTask !== 'trailmaking') return;
    const isPractice = tmtState.phase === 'practiceA' || tmtState.phase === 'practiceB';
    const isPlay = tmtState.phase === 'playA' || tmtState.phase === 'playB';
    if (!isPractice && !isPlay) return;

    const tappedNode = tmtState.nodes[nodeIndex];
    if (!tappedNode) return;

    // Already completed target nodes do nothing
    if (!tappedNode.isDecoy && nodeIndex < tmtState.nextIndex) return;

    if (!tappedNode.isDecoy && nodeIndex === tmtState.nextIndex) {
      playChimpTone('pick', Math.min(24, tmtState.nextIndex + 1));
      tmtState.nextIndex += 1;

      const svgEl = isPractice ? tmtPracticeSvg : tmtPlaySvg;
      const layerEl = isPractice ? tmtPracticeNodes : tmtPlayNodes;
      renderTrailBoard(svgEl, layerEl, tmtState.nodes, tmtState.nextIndex, true);

      if (isPlay) {
        tmtPlayProgress.textContent = `${tmtState.nextIndex} / 25`;
        if (tmtState.nextIndex >= 25) {
          const finalSec = Math.max(0.1, (performance.now() - tmtState.startTimestamp) / 1000);
          clearTrailMakingTimers();
          tmtPlayTimer.textContent = `${finalSec.toFixed(1)}s`;
          playChimpTone('win');

          if (tmtState.phase === 'playA') {
            tmtState.timeASec = finalSec;
            showTrailPracticeStage('B');
          } else {
            tmtState.timeBSec = finalSec;
            finishTrailMakingRun();
          }
        }
      }
    } else {
      // Wrong tap: briefly flash that circle red, count one mistake, keep clock running, leave next answer unmarked
      playChimpTone('error');
      if (btnEl) {
        btnEl.classList.remove('wrong-flash');
        void btnEl.offsetWidth;
        btnEl.classList.add('wrong-flash');
        setTimeout(() => {
          if (btnEl) btnEl.classList.remove('wrong-flash');
        }, 340);
      }
      if (tmtState.phase === 'playA') {
        tmtState.mistakesA += 1;
        tmtPlayMistakes.textContent = String(tmtState.mistakesA);
      } else if (tmtState.phase === 'playB') {
        tmtState.mistakesB += 1;
        tmtPlayMistakes.textContent = String(tmtState.mistakesB);
      }
    }
  }

  function finishTrailMakingRun() {
    clearTrailMakingTimers();
    tmtState.phase = 'results';

    const diffSec = tmtState.timeBSec - tmtState.timeASec;
    const totalMistakes = tmtState.mistakesA + tmtState.mistakesB;
    const pct = computeLowerIsBetterPercentile(trailMakingDiffCounts, diffSec, 5, 5);

    tmtResDiff.textContent = `${diffSec >= 0 ? '+' : ''}${diffSec.toFixed(1)} s`;
    tmtResPercentile.textContent = `${pct.toFixed(1)}%`;
    tmtResMistakes.textContent = String(totalMistakes);

    tmtResATime.textContent = `${tmtState.timeASec.toFixed(1)} s`;
    tmtResAErr.textContent = String(tmtState.mistakesA);
    tmtResBTime.textContent = `${tmtState.timeBSec.toFixed(1)} s`;
    tmtResBErr.textContent = String(tmtState.mistakesB);

    recordTaskScore(
      'trailmaking',
      `B−A: ${diffSec >= 0 ? '+' : ''}${diffSec.toFixed(1)}s (${totalMistakes} err)`,
      pct,
      diffSec,
      true
    );
    renderTrailMakingStatsChart(diffSec);
    const tmtRating = renderBragRatingCard('tmt-brag-card', {
      pct,
      accPct: Math.max(0, 100 - totalMistakes * 5),
      baselineVal: tmtState.timeASec,
      fastVal: 20,
      slowVal: 50,
      speedLabel: `Part A (${tmtState.timeASec.toFixed(1)} s)`
    });
    saveTaskRunRating('trailmaking', tmtRating);
    renderConditionSlopeChart('tmt-cond-chart', 'tmt-cond-chart-card', {
      points: [
        { label: 'Part A (Easy)', value: tmtState.timeASec },
        { label: 'Part B (Hard)', value: tmtState.timeBSec }
      ],
      unit: 's',
      normBaseline: 24,
      slowThreshold: 50
    });

    hideAllScreens();
    tmtScreenResults.classList.remove('hidden');
    tmtPlayAgainBtn.focus();
  }

  function resetTrailMakingToStart() {
    clearTrailMakingTimers();
    tmtState.seed = Math.floor(Date.now() % 1000000007) + Math.floor(Math.random() * 9973);
    const matched = generateMatchedTrailLayouts(tmtState.seed);
    tmtState.layoutA = matched.layoutA;
    tmtState.layoutB = matched.layoutB;
    tmtState.layoutColorB = matched.layoutColorB;
    tmtState.mistakesA = 0;
    tmtState.mistakesB = 0;
    tmtState.timeASec = 0;
    tmtState.timeBSec = 0;
    showTrailPracticeStage('A');
  }

  /* =========================================================
     OPERATION SPAN (O-SPAN) IMPLEMENTATION (UNSWORTH ET AL., 2005)
     ========================================================= */
  const OSPAN_LETTERS = ['F', 'H', 'J', 'K', 'L', 'N', 'P', 'Q', 'R', 'S', 'T', 'Y'];

  function generateOspanEquation() {
    const isHard = ospanState.difficulty === 'hard';
    if (isHard) {
      const roll = Math.random();
      let trueResult, equationStr;
      if (roll < 0.36) {
        // Double multiplication/subtraction: (a × b) ± (c × d)
        const a = Math.floor(Math.random() * 8) + 4; // 4..11
        const b = Math.floor(Math.random() * 7) + 3; // 3..9
        const c = Math.floor(Math.random() * 6) + 2; // 2..7
        const d = Math.floor(Math.random() * 5) + 2; // 2..6
        const v1 = a * b;
        const v2 = c * d;
        const useAdd = v1 <= v2 || Math.random() < 0.45;
        trueResult = useAdd ? v1 + v2 : v1 - v2;
        equationStr = `(${a} × ${b}) ${useAdd ? '+' : '−'} (${c} × ${d}) = ?`;
      } else if (roll < 0.72) {
        // Harder multiplication + larger offset
        const a = Math.floor(Math.random() * 11) + 5; // 5..15
        const b = Math.floor(Math.random() * 9) + 4; // 4..12
        const firstVal = a * b;
        const c = Math.floor(Math.random() * 19) + 6; // 6..24
        const useAdd = firstVal <= c || Math.random() < 0.5;
        trueResult = useAdd ? firstVal + c : firstVal - c;
        equationStr = `(${a} × ${b}) ${useAdd ? '+' : '−'} ${c} = ?`;
      } else {
        // Harder division + larger offset
        const b = Math.floor(Math.random() * 9) + 4; // 4..12
        const firstVal = Math.floor(Math.random() * 11) + 4; // 4..14
        const a = b * firstVal;
        const c = Math.floor(Math.random() * 16) + 5; // 5..20
        const useAdd = firstVal <= c || Math.random() < 0.5;
        trueResult = useAdd ? firstVal + c : firstVal - c;
        equationStr = `(${a} / ${b}) ${useAdd ? '+' : '−'} ${c} = ?`;
      }
      const isTrue = Math.random() < 0.5;
      let proposed = trueResult;
      if (!isTrue) {
        // Deceptive ±1 or ±2 distractors
        const offsetMag = Math.random() < 0.65 ? 1 : 2;
        const sign = trueResult - offsetMag < 1 ? 1 : (Math.random() < 0.5 ? 1 : -1);
        proposed = Math.max(1, trueResult + sign * offsetMag);
        if (proposed === trueResult) proposed = trueResult + 1;
      }
      return { equationStr, proposed, isTrue };
    }

    const isMultiply = Math.random() < 0.5;
    let a, b, firstVal, exprBase;
    if (isMultiply) {
      a = Math.floor(Math.random() * 8) + 2; // 2..9
      b = Math.floor(Math.random() * 8) + 2; // 2..9
      firstVal = a * b;
      exprBase = `(${a} × ${b})`;
    } else {
      b = Math.floor(Math.random() * 7) + 2; // 2..8
      firstVal = Math.floor(Math.random() * 8) + 2; // 2..9
      a = b * firstVal;
      exprBase = `(${a} / ${b})`;
    }

    const c = Math.floor(Math.random() * 9) + 1; // 1..9
    const useAdd = firstVal <= c || Math.random() < 0.55;
    const trueResult = useAdd ? firstVal + c : firstVal - c;
    const equationStr = `${exprBase} ${useAdd ? '+' : '−'} ${c} = ?`;

    const isTrue = Math.random() < 0.5;
    let proposed = trueResult;
    if (!isTrue) {
      const offsetMag = Math.floor(Math.random() * 3) + 1; // 1..3
      const sign = trueResult - offsetMag < 1 ? 1 : (Math.random() < 0.5 ? 1 : -1);
      proposed = Math.max(1, trueResult + sign * offsetMag);
      if (proposed === trueResult) proposed = trueResult + 1;
    }

    return { equationStr, proposed, isTrue };
  }

  function buildOspanSetSchedule(mode) {
    const isHard = ospanState.difficulty === 'hard';
    if (mode === 'ultra') {
      const sizes = isHard ? [5, 6, 7] : [3, 4, 5];
      for (let i = sizes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = sizes[i];
        sizes[i] = sizes[j];
        sizes[j] = tmp;
      }
      return sizes.map((setSize) => {
        const pool = OSPAN_LETTERS.slice();
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = pool[i];
          pool[i] = pool[j];
          pool[j] = tmp;
        }
        const letters = pool.slice(0, setSize);
        const steps = letters.map((letter) => ({
          letter,
          eq: generateOspanEquation()
        }));
        return { setSize, letters, steps };
      });
    }

    const repsPerSize = mode === 'full' ? 3 : 2;
    const minSz = isHard ? 4 : 3;
    const maxSz = isHard ? 8 : 7;
    const sizes = [];
    for (let sz = minSz; sz <= maxSz; sz++) {
      for (let r = 0; r < repsPerSize; r++) {
        sizes.push(sz);
      }
    }
    for (let i = sizes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = sizes[i];
      sizes[i] = sizes[j];
      sizes[j] = tmp;
    }

    return sizes.map((setSize) => {
      const pool = OSPAN_LETTERS.slice();
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = pool[i];
        pool[i] = pool[j];
        pool[j] = tmp;
      }
      const letters = pool.slice(0, setSize);
      const steps = letters.map((letter) => ({
        letter,
        eq: generateOspanEquation()
      }));
      return { setSize, letters, steps };
    });
  }

  function updateOspanMathAccPill() {
    if (ospanState.mathTotal === 0) {
      ospanMathAccPill.textContent = '100%';
      ospanMathAccPill.style.color = 'var(--accent-highlight)';
      return;
    }
    const pct = (ospanState.mathCorrect / ospanState.mathTotal) * 100;
    ospanMathAccPill.textContent = `${Math.round(pct)}%`;
    ospanMathAccPill.style.color = pct < 85 ? '#ff8082' : 'var(--accent-highlight)';
  }

  function showOspanPlaySubpanel(panelName) {
    ospanPhaseMathEq.classList.toggle('hidden', panelName !== 'math_eq');
    ospanPhaseMathTf.classList.toggle('hidden', panelName !== 'math_tf');
    ospanPhaseLetter.classList.toggle('hidden', panelName !== 'letter');
    ospanPhaseRecall.classList.toggle('hidden', panelName !== 'recall');
  }

  function beginOspanCalibration() {
    clearOspanTimers();
    ospanState.calibEquations = Array.from({ length: 5 }, () => generateOspanEquation());
    ospanState.calibIndex = 0;
    ospanState.calibRts = [];
    ospanState.mathTotal = 0;
    ospanState.mathCorrect = 0;
    updateOspanMathAccPill();

    hideAllScreens();
    ospanScreenPlay.classList.remove('hidden');
    presentOspanCalibrationStep();
  }

  function presentOspanCalibrationStep() {
    clearOspanTimers();
    if (ospanState.calibIndex >= ospanState.calibEquations.length) {
      const rts = ospanState.calibRts;
      if (rts.length >= 2) {
        const mean = rts.reduce((a, b) => a + b, 0) / rts.length;
        const variance = rts.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (rts.length - 1);
        const sd = Math.sqrt(variance);
        const cap = ospanState.difficulty === 'hard' ? 6500 : 8000;
        const mult = ospanState.difficulty === 'hard' ? 1.8 : 2.5;
        ospanState.timeoutMs = Math.round(Math.min(cap, Math.max(1500, mean + mult * sd)));
      } else {
        ospanState.timeoutMs = 4000;
      }
      startOspanMainSets(ospanState.timeoutMs);
      return;
    }

    const eq = ospanState.calibEquations[ospanState.calibIndex];
    ospanState.currentEq = eq;
    ospanState.phase = 'calib_eq';
    ospanState.mathStartTimestamp = performance.now();

    ospanSetPill.textContent = 'Speed Calibration';
    ospanStepPill.textContent = `Warm-up ${ospanState.calibIndex + 1} / 5`;
    ospanEqKicker.textContent = 'SOLVE EQUATION AS FAST AS ACCURATELY POSSIBLE';
    ospanEquationText.textContent = eq.equationStr;

    ospanMathTimerFill.style.transition = 'none';
    ospanMathTimerFill.style.transform = 'scaleX(1)';
    showOspanPlaySubpanel('math_eq');

    scheduleOspanTimer(() => {
      if (ospanState.phase === 'calib_eq' && activeTask === 'ospan') {
        advanceOspanMathToTf(true);
      }
    }, 7000);
  }

  function startOspanMainSets(timeoutMs) {
    clearOspanTimers();
    ospanState.timeoutMs = timeoutMs;
    ospanState.sets = buildOspanSetSchedule(ospanState.mode);
    ospanState.setIndex = 0;
    ospanState.itemIndex = 0;
    ospanState.mathRts = [];
    ospanState.mathTotal = 0;
    ospanState.mathCorrect = 0;
    ospanState.setRecords = [];
    updateOspanMathAccPill();

    hideAllScreens();
    ospanScreenPlay.classList.remove('hidden');
    presentOspanMathStep();
  }

  function presentOspanMathStep() {
    clearOspanTimers();
    const currentSet = ospanState.sets[ospanState.setIndex];
    if (!currentSet) {
      finishOspanRun();
      return;
    }
    if (ospanState.itemIndex >= currentSet.setSize) {
      presentOspanRecallPhase();
      return;
    }

    const step = currentSet.steps[ospanState.itemIndex];
    ospanState.currentEq = step.eq;
    ospanState.phase = 'math_eq';
    ospanState.mathStartTimestamp = performance.now();

    ospanSetPill.textContent = `Set ${ospanState.setIndex + 1} / ${ospanState.sets.length} (Size ${currentSet.setSize})`;
    ospanStepPill.textContent = `Item ${ospanState.itemIndex + 1} / ${currentSet.setSize}`;
    ospanEqKicker.textContent = 'SOLVE EQUATION MENTALLY';
    ospanEquationText.textContent = step.eq.equationStr;

    showOspanPlaySubpanel('math_eq');
    ospanMathTimerFill.style.transition = 'none';
    ospanMathTimerFill.style.transform = 'scaleX(1)';
    void ospanMathTimerFill.offsetWidth;
    ospanMathTimerFill.style.transition = `transform ${ospanState.timeoutMs}ms linear`;
    ospanMathTimerFill.style.transform = 'scaleX(0)';

    scheduleOspanTimer(() => {
      if (ospanState.phase === 'math_eq' && activeTask === 'ospan') {
        advanceOspanMathToTf(true);
      }
    }, ospanState.timeoutMs);
  }

  function advanceOspanMathToTf(timedOut) {
    if (ospanState.phase !== 'math_eq' && ospanState.phase !== 'calib_eq') return;
    clearOspanTimers();

    const elapsedMs = Math.max(0, performance.now() - ospanState.mathStartTimestamp);
    const isCalib = ospanState.phase === 'calib_eq';

    if (isCalib) {
      if (!timedOut) ospanState.calibRts.push(elapsedMs);
      ospanState.phase = 'calib_tf';
    } else {
      if (!timedOut) ospanState.mathRts.push(elapsedMs);
      ospanState.phase = 'math_tf';
    }

    ospanProposedText.textContent = String(ospanState.currentEq.proposed);
    showOspanPlaySubpanel('math_tf');
  }

  function handleOspanTrueFalse(userSaidTrue) {
    if (activeTask !== 'ospan') return;
    if (ospanState.phase !== 'math_tf' && ospanState.phase !== 'calib_tf') return;

    const isCorrect = userSaidTrue === ospanState.currentEq.isTrue;
    ospanState.mathTotal += 1;
    if (isCorrect) {
      ospanState.mathCorrect += 1;
      playChimpTone('pick', 6);
    } else {
      playChimpTone('error');
    }
    updateOspanMathAccPill();

    if (ospanState.phase === 'calib_tf') {
      ospanState.calibIndex += 1;
      presentOspanCalibrationStep();
      return;
    }

    // Flash target consonant for 800ms
    const currentSet = ospanState.sets[ospanState.setIndex];
    const letter = currentSet.steps[ospanState.itemIndex].letter;
    ospanState.phase = 'letter';
    ospanLetterText.textContent = letter;
    showOspanPlaySubpanel('letter');

    scheduleOspanTimer(() => {
      if (ospanState.phase !== 'letter' || activeTask !== 'ospan') return;
      ospanState.itemIndex += 1;
      presentOspanMathStep();
    }, 800);
  }

  function renderOspanRecallGrid() {
    if (ospanLetterGrid.children.length === OSPAN_LETTERS.length) return;
    ospanLetterGrid.innerHTML = '';
    OSPAN_LETTERS.forEach((letter) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ospan-key-btn';
      btn.textContent = letter;
      btn.setAttribute('aria-label', `Letter ${letter}`);
      btn.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        appendOspanRecallToken(letter);
      });
      ospanLetterGrid.appendChild(btn);
    });
  }

  function renderOspanRecallSlots() {
    const currentSet = ospanState.sets[ospanState.setIndex];
    if (!currentSet) return;
    ospanSlotsRow.innerHTML = '';
    for (let i = 0; i < currentSet.setSize; i++) {
      const slot = document.createElement('div');
      const tok = ospanState.recallBuffer[i];
      if (tok === '_') {
        slot.className = 'ospan-slot blank-slot';
        slot.textContent = '—';
      } else if (tok) {
        slot.className = 'ospan-slot filled';
        slot.textContent = tok;
      } else {
        slot.className = 'ospan-slot';
        slot.textContent = '';
      }
      ospanSlotsRow.appendChild(slot);
    }
  }

  function presentOspanRecallPhase() {
    clearOspanTimers();
    const currentSet = ospanState.sets[ospanState.setIndex];
    ospanState.phase = 'recall';
    ospanState.recallBuffer = [];

    ospanStepPill.textContent = 'Serial Recall';
    ospanRecallKicker.textContent = `SELECT ${currentSet.setSize} LETTERS IN EXACT ORDER`;
    renderOspanRecallGrid();
    renderOspanRecallSlots();
    showOspanPlaySubpanel('recall');
  }

  function appendOspanRecallToken(token) {
    if (activeTask !== 'ospan' || ospanState.phase !== 'recall') return;
    const currentSet = ospanState.sets[ospanState.setIndex];
    if (!currentSet || ospanState.recallBuffer.length >= currentSet.setSize) return;
    ospanState.recallBuffer.push(token);
    playChimpTone('pick', ospanState.recallBuffer.length + 3);
    renderOspanRecallSlots();
  }

  function backspaceOspanRecall() {
    if (activeTask !== 'ospan' || ospanState.phase !== 'recall') return;
    if (ospanState.recallBuffer.length === 0) return;
    ospanState.recallBuffer.pop();
    renderOspanRecallSlots();
  }

  function clearOspanRecall() {
    if (activeTask !== 'ospan' || ospanState.phase !== 'recall') return;
    ospanState.recallBuffer = [];
    renderOspanRecallSlots();
  }

  function submitOspanRecall() {
    if (activeTask !== 'ospan' || ospanState.phase !== 'recall') return;
    const currentSet = ospanState.sets[ospanState.setIndex];
    if (!currentSet) return;

    let exactCorrectCount = 0;
    for (let i = 0; i < currentSet.setSize; i++) {
      if (ospanState.recallBuffer[i] === currentSet.letters[i]) {
        exactCorrectCount += 1;
      }
    }
    const allCorrect = exactCorrectCount === currentSet.setSize;
    playChimpTone(allCorrect ? 'win' : 'pick', 6);

    ospanState.setRecords.push({
      setSize: currentSet.setSize,
      correctCount: exactCorrectCount,
      allCorrect
    });

    ospanState.setIndex += 1;
    ospanState.itemIndex = 0;
    if (ospanState.setIndex >= ospanState.sets.length) {
      finishOspanRun();
    } else {
      presentOspanMathStep();
    }
  }

  function renderOspanSetSizeChart(sizePoints) {
    if (!ospanSetsizeChart) return;
    const width = 460;
    const height = 160;
    const padLeft = 46;
    const padRight = 22;
    const padTop = 12;
    const padBottom = 26;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const mapX = (sz) => padLeft + ((sz - 3) / 4) * plotW;
    const mapY = (pct) => padTop + (1 - pct / 100) * plotH;

    let gridSvg = '';
    [0, 25, 50, 75, 100].forEach((val) => {
      const py = mapY(val);
      gridSvg += `<line x1="${padLeft}" y1="${py.toFixed(1)}" x2="${width - padRight}" y2="${py.toFixed(1)}" stroke="rgba(255,255,255,0.08)" stroke-width="1" />`;
      gridSvg += `<text x="${padLeft - 8}" y="${(py + 3).toFixed(1)}" fill="rgba(255,255,255,0.65)" font-size="10" font-family="Inter, sans-serif" text-anchor="end">${val}%</text>`;
    });

    [3, 4, 5, 6, 7].forEach((sz) => {
      const px = mapX(sz);
      gridSvg += `<line x1="${px.toFixed(1)}" y1="${padTop}" x2="${px.toFixed(1)}" y2="${padTop + plotH}" stroke="rgba(255,255,255,0.08)" stroke-width="1" />`;
      gridSvg += `<text x="${px.toFixed(1)}" y="${(padTop + plotH + 17).toFixed(1)}" fill="rgba(255,255,255,0.75)" font-size="11" font-weight="600" font-family="Inter, sans-serif" text-anchor="middle">Size ${sz}</text>`;
    });

    const coords = sizePoints.map((p) => ({ x: mapX(p.setSize), y: mapY(p.accPct) }));
    const pathD = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
    let dotsSvg = `<path d="${pathD}" fill="none" stroke="#ffd154" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />`;
    coords.forEach((c) => {
      dotsSvg += `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="#ffd154" stroke="#142b49" stroke-width="1.6" />`;
    });

    ospanSetsizeChart.innerHTML = `
      <svg class="stats-chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Operation Span Accuracy by Set Size">
        ${gridSvg}
        ${dotsSvg}
      </svg>
    `;
  }

  function finishOspanRun() {
    clearOspanTimers();
    ospanState.phase = 'results';

    const maxPossible = ospanState.setRecords.reduce((acc, r) => acc + r.setSize, 0);
    const partialScore = ospanState.setRecords.reduce((acc, r) => acc + r.correctCount, 0);
    const absoluteScore = ospanState.setRecords.reduce((acc, r) => acc + (r.allCorrect ? r.setSize : 0), 0);
    const partialPct = maxPossible > 0 ? (partialScore / maxPossible) * 100 : 0;

    const mathAccPct = ospanState.mathTotal > 0 ? (ospanState.mathCorrect / ospanState.mathTotal) * 100 : 100;
    const meanMathRt = ospanState.mathRts.length > 0
      ? ospanState.mathRts.reduce((a, b) => a + b, 0) / ospanState.mathRts.length
      : null;

    const isHard = ospanState.difficulty === 'hard';
    const pct = isHard ? null : computeHigherIsBetterPercentile(ospanPartialPctCounts, partialPct, 30, 5);

    ospanValidityBadge.classList.toggle('hidden', mathAccPct >= 85);
    ospanResPartial.textContent = `${partialScore} / ${maxPossible}`;
    ospanResAbsolute.textContent = String(absoluteScore);
    ospanResPercentile.innerHTML = isHard ? 'N/A' : formatPercentileHtml(pct, partialPct >= 99.9);
    ospanResMathAcc.textContent = `${mathAccPct.toFixed(1)}%`;
    ospanResMathRt.textContent = meanMathRt !== null ? `${Math.round(meanMathRt).toLocaleString()} ms` : 'N/A';

    const activeSizes = ospanState.mode === 'ultra'
      ? (isHard ? [5, 6, 7] : [3, 4, 5])
      : (isHard ? [4, 5, 6, 7, 8] : [3, 4, 5, 6, 7]);
    const sizePoints = activeSizes.map((sz) => {
      const subset = ospanState.setRecords.filter((r) => r.setSize === sz);
      const got = subset.reduce((a, r) => a + r.correctCount, 0);
      const tot = subset.reduce((a, r) => a + r.setSize, 0);
      return { setSize: sz, accPct: tot > 0 ? (got / tot) * 100 : 0 };
    });

    renderOspanSetSizeChart(sizePoints);
    renderOspanStatsChart(isHard ? null : partialPct);
    recordTaskScore(
      'ospan',
      `${partialScore}/${maxPossible} (Abs ${absoluteScore}${isHard ? ', Hard' : ''})`,
      pct,
      isHard ? null : partialPct,
      false
    );

    hideAllScreens();
    ospanScreenResults.classList.remove('hidden');
    ospanRunAgainBtn.focus();
  }

  function resetOspanToStart() {
    clearOspanTimers();
    ospanState.phase = 'start';
    ospanState.sets = [];
    ospanState.setRecords = [];
    ospanState.recallBuffer = [];
    document.querySelectorAll('#ospan-start-mode-group .choice-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.ospanMode === ospanState.mode);
    });
    hideAllScreens();
    ospanScreenStart.classList.remove('hidden');
  }

  /* =========================================================
     USEFUL FIELD OF VIEW (UFOV) IMPLEMENTATION
     ========================================================= */
  const UFOV_SPOKE_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

  function renderUfovArenaContent(mode) {
    // mode: 'fixation' | 'flash' | 'mask' | 'spokes'
    ufovArena.innerHTML = '';

    // Subtle radial guide rings
    ufovArena.innerHTML = `
      <div style="position:absolute;inset:10%;border-radius:999px;border:1px dashed rgba(255,255,255,0.1);pointer-events:none;"></div>
      <div style="position:absolute;inset:28%;border-radius:999px;border:1px dashed rgba(255,255,255,0.07);pointer-events:none;"></div>
    `;

    if (mode === 'fixation') {
      ufovArena.innerHTML += `
        <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:54px;height:54px;border:2px solid rgba(255,255,255,0.45);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:1.8rem;color:#fff;">+</div>
      `;
      return;
    }

    if (mode === 'flash') {
      // Same monochrome white color and bounding box so discrimination requires cabin/bed/body shape recognition
      const vehicleSvgs = {
        car: `<svg width="38" height="22" viewBox="0 0 38 22" fill="none" stroke="#ffffff" stroke-width="2"><path d="M4 13l5-6h16l6 6h3v4H4v-4z"/><line x1="15" y1="7" x2="15" y2="13"/><circle cx="10" cy="18" r="2.2" fill="#ffffff"/><circle cx="28" cy="18" r="2.2" fill="#ffffff"/></svg>`,
        truck: `<svg width="38" height="22" viewBox="0 0 38 22" fill="none" stroke="#ffffff" stroke-width="2"><rect x="4" y="6" width="19" height="11"/><path d="M23 9h7l4 4v4H23V9z"/><circle cx="10" cy="18" r="2.2" fill="#ffffff"/><circle cx="28" cy="18" r="2.2" fill="#ffffff"/></svg>`,
        bus: `<svg width="38" height="22" viewBox="0 0 38 22" fill="none" stroke="#ffffff" stroke-width="2"><rect x="4" y="5" width="30" height="12" rx="2"/><line x1="11" y1="5" x2="11" y2="11"/><line x1="19" y1="5" x2="19" y2="11"/><line x1="27" y1="5" x2="27" y2="11"/><line x1="4" y1="11" x2="34" y2="11"/><circle cx="10" cy="18" r="2.2" fill="#ffffff"/><circle cx="28" cy="18" r="2.2" fill="#ffffff"/></svg>`,
        moto: `<svg width="38" height="22" viewBox="0 0 38 22" fill="none" stroke="#ffffff" stroke-width="2"><path d="M10 15l5-6h7l4 3 4 3"/><path d="M20 9l-2-4h4"/><circle cx="9" cy="16.5" r="3.2"/><circle cx="29" cy="16.5" r="3.2"/></svg>`
      };
      const vehicleSvg = vehicleSvgs[ufovState.centerType] || vehicleSvgs.car;

      let clutterHtml = '';
      if (ufovState.mode === 'clutter') {
        // 23 rotated monochrome triangles/diamonds across inner (18%), mid (29%), and outer (40%) eccentricities
        const rings = [18, 29, 40];
        rings.forEach((rPct, rIdx) => {
          UFOV_SPOKE_ANGLES.forEach((deg, sIdx) => {
            if (rIdx === 2 && sIdx === ufovState.periphSpoke) return;
            const jitterDeg = deg + (rIdx === 1 ? 22.5 : 0);
            const rad = (jitterDeg * Math.PI) / 180;
            const dx = 50 + rPct * Math.cos(rad);
            const dy = 50 + rPct * Math.sin(rad);
            const rot = (sIdx * 47 + rIdx * 31) % 360;
            const shape = (sIdx + rIdx) % 2 === 0
              ? `<polygon points="10,2 18,17 2,17" fill="none" stroke="rgba(255,255,255,0.72)" stroke-width="1.8"/>`
              : `<rect x="4" y="4" width="12" height="12" fill="none" stroke="rgba(255,255,255,0.72)" stroke-width="1.8"/>`;
            clutterHtml += `<div style="position:absolute;left:${dx.toFixed(1)}%;top:${dy.toFixed(1)}%;transform:translate(-50%,-50%) rotate(${rot}deg);width:20px;height:20px;display:flex;align-items:center;justify-content:center;"><svg width="20" height="20" viewBox="0 0 20 20">${shape}</svg></div>`;
          });
        });
      } else if (ufovState.mode === 'superhard') {
        // 4 dense concentric rings of rotated distractors (42 objects)
        const denseRings = [
          { r: 15, count: 8, offset: 0 },
          { r: 23, count: 12, offset: 15 },
          { r: 31.5, count: 16, offset: 11.25 },
          { r: 40, count: 8, offset: 0 }
        ];
        denseRings.forEach((ring, rIdx) => {
          for (let sIdx = 0; sIdx < ring.count; sIdx++) {
            if (rIdx === 3 && ufovState.periphTargets.includes(sIdx)) continue;
            const deg = (360 / ring.count) * sIdx + ring.offset;
            const rad = (deg * Math.PI) / 180;
            const dx = 50 + ring.r * Math.cos(rad);
            const dy = 50 + ring.r * Math.sin(rad);
            const rot = (sIdx * 53 + rIdx * 37) % 360;
            const kind = (sIdx + rIdx) % 3;
            const shape = kind === 0
              ? `<polygon points="10,2 18,17 2,17" fill="none" stroke="rgba(255,255,255,0.78)" stroke-width="1.8"/>`
              : kind === 1
                ? `<rect x="4" y="4" width="12" height="12" fill="none" stroke="rgba(255,255,255,0.78)" stroke-width="1.8"/>`
                : `<polygon points="10,2 17,6 17,14 10,18 3,14 3,6" fill="none" stroke="rgba(255,255,255,0.78)" stroke-width="1.7"/>`;
            clutterHtml += `<div style="position:absolute;left:${dx.toFixed(1)}%;top:${dy.toFixed(1)}%;transform:translate(-50%,-50%) rotate(${rot}deg);width:20px;height:20px;display:flex;align-items:center;justify-content:center;"><svg width="20" height="20" viewBox="0 0 20 20">${shape}</svg></div>`;
          }
        });
      }

      const targetsToRender = ufovState.periphTargets && ufovState.periphTargets.length > 0
        ? ufovState.periphTargets
        : [ufovState.periphSpoke];
      const targetSvg = `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="#ffffff" stroke-width="2"><circle cx="11" cy="11" r="7.5"/><line x1="11" y1="6" x2="11" y2="16"/><line x1="6" y1="11" x2="16" y2="11"/></svg>`;
      const targetsHtml = targetsToRender.map((spokeIdx) => {
        const angleRad = (UFOV_SPOKE_ANGLES[spokeIdx] * Math.PI) / 180;
        const sx = 50 + 40 * Math.cos(angleRad);
        const sy = 50 + 40 * Math.sin(angleRad);
        return `<div style="position:absolute;left:${sx.toFixed(1)}%;top:${sy.toFixed(1)}%;transform:translate(-50%,-50%);width:22px;height:22px;display:flex;align-items:center;justify-content:center;">${targetSvg}</div>`;
      }).join('');

      ufovArena.innerHTML += `
        ${clutterHtml}
        <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:54px;height:54px;border:2px solid rgba(255,255,255,0.68);border-radius:8px;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.45);">${vehicleSvg}</div>
        ${targetsHtml}
      `;
      return;
    }

    if (mode === 'mask') {
      // Full-field high-contrast visual noise mask to wipe out peripheral retinal persistence
      ufovArena.innerHTML += `
        <div style="position:absolute;inset:0;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,0.28) 0 4px,rgba(0,0,0,0.52) 4px 8px),repeating-linear-gradient(-45deg,rgba(255,255,255,0.22) 0 4px,transparent 4px 8px);"></div>
      `;
      return;
    }

    if (mode === 'spokes') {
      const centerPrompt = ufovState.mode === 'superhard'
        ? `TAP 2<br/>(${ufovState.userPeriphChoices.length}/2)`
        : 'TAP<br/>TARGET';
      ufovArena.innerHTML += `
        <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:0.75rem;font-weight:700;color:rgba(255,255,255,0.55);text-align:center;">${centerPrompt}</div>
      `;
      UFOV_SPOKE_ANGLES.forEach((deg, idx) => {
        const rad = (deg * Math.PI) / 180;
        const sx = 50 + 40 * Math.cos(rad);
        const sy = 50 + 40 * Math.sin(rad);
        const btn = document.createElement('button');
        btn.type = 'button';
        const isPicked = ufovState.userPeriphChoices.includes(idx);
        btn.className = `ufov-spoke-btn${isPicked ? ' selected-spoke' : ''}`;
        btn.style.left = `${sx.toFixed(1)}%`;
        btn.style.top = `${sy.toFixed(1)}%`;
        btn.textContent = String(idx + 1);
        btn.setAttribute('aria-label', `Spoke ${idx + 1}`);
        btn.addEventListener('pointerdown', (e) => {
          if (e.button !== undefined && e.button !== 0) return;
          e.preventDefault();
          handleUfovPeriphChoice(idx);
        });
        ufovArena.appendChild(btn);
      });
    }
  }

  function runNextUfovTrial() {
    clearUfovTimers();
    if (ufovState.trialIndex >= ufovState.totalTrials) {
      finishUfovRun();
      return;
    }

    ufovState.phase = 'fixation';
    const isSuperHard = ufovState.mode === 'superhard';
    const vehiclePool = isSuperHard ? ['car', 'truck', 'bus', 'moto'] : ['car', 'truck'];
    ufovState.centerType = vehiclePool[Math.floor(Math.random() * vehiclePool.length)];
    const spokeA = Math.floor(Math.random() * 8);
    let spokeB = Math.floor(Math.random() * 8);
    if (isSuperHard) {
      while (spokeB === spokeA) spokeB = Math.floor(Math.random() * 8);
      ufovState.periphTargets = [spokeA, spokeB];
    } else {
      ufovState.periphTargets = [spokeA];
    }
    ufovState.periphSpoke = spokeA;
    ufovState.userCenterChoice = null;
    ufovState.userPeriphChoices = [];

    if (ufovBusBtn) ufovBusBtn.classList.toggle('hidden', !isSuperHard);
    if (ufovMotoBtn) ufovMotoBtn.classList.toggle('hidden', !isSuperHard);
    if (ufovCenterChoiceRow) ufovCenterChoiceRow.style.maxWidth = isSuperHard ? '540px' : '340px';

    ufovTrialPill.textContent = `Trial ${ufovState.trialIndex + 1} / ${ufovState.totalTrials}`;
    ufovSoaPill.textContent = `${ufovState.soaMs} ms`;
    ufovResponsePanel.style.visibility = 'hidden';
    ufovCenterChoiceRow.style.visibility = 'hidden';
    renderUfovArenaContent('fixation');

    hideAllScreens();
    ufovScreenPlay.classList.remove('hidden');

    scheduleUfovTimer(() => {
      if (ufovState.phase !== 'fixation' || activeTask !== 'ufov') return;
      ufovState.phase = 'flash';
      renderUfovArenaContent('flash');

      scheduleUfovTimer(() => {
        if (ufovState.phase !== 'flash' || activeTask !== 'ufov') return;
        ufovState.phase = 'mask';
        renderUfovArenaContent('mask');

        scheduleUfovTimer(() => {
          if (ufovState.phase !== 'mask' || activeTask !== 'ufov') return;
          ufovState.phase = 'resp_center';
          renderUfovArenaContent('fixation');
          ufovPromptText.textContent = '1. WHICH VEHICLE WAS IN THE CENTER?';
          ufovResponsePanel.style.visibility = 'visible';
          ufovCenterChoiceRow.style.visibility = 'visible';
        }, 260);
      }, ufovState.soaMs);
    }, 550);
  }

  function handleUfovCenterChoice(choice) {
    if (activeTask !== 'ufov' || ufovState.phase !== 'resp_center') return;
    ufovState.userCenterChoice = choice;
    ufovState.phase = 'resp_periph';
    playChimpTone('pick', 5);

    ufovCenterChoiceRow.style.visibility = 'hidden';
    ufovPromptText.textContent = ufovState.mode === 'superhard'
      ? '2. WHERE DID THE 2 TARGETS ⊕ FLASH? (PICK 2 SPOKES OR KEYS 1–8)'
      : '2. WHERE DID THE TARGET ⊕ FLASH? (TAP SPOKE OR KEYS 1–8)';
    renderUfovArenaContent('spokes');
  }

  function handleUfovPeriphChoice(spokeIdx) {
    if (activeTask !== 'ufov' || ufovState.phase !== 'resp_periph') return;

    if (ufovState.mode === 'superhard') {
      const existing = ufovState.userPeriphChoices.indexOf(spokeIdx);
      if (existing !== -1) {
        ufovState.userPeriphChoices.splice(existing, 1);
        renderUfovArenaContent('spokes');
        return;
      }
      ufovState.userPeriphChoices.push(spokeIdx);
      playChimpTone('pick', 6);
      if (ufovState.userPeriphChoices.length < 2) {
        renderUfovArenaContent('spokes');
        return;
      }
    } else {
      ufovState.userPeriphChoices = [spokeIdx];
    }

    const centerOk = ufovState.userCenterChoice === ufovState.centerType;
    const periphOk = ufovState.periphTargets.every((t) => ufovState.userPeriphChoices.includes(t));
    const bothOk = centerOk && periphOk;
    const currentSoa = ufovState.soaMs;

    ufovState.records.push({
      soaMs: currentSoa,
      centerOk,
      periphOk,
      bothOk
    });

    // 2-down / 1-up adaptive staircase down to 16 ms (1 frame at 60Hz)
    if (bothOk) {
      playChimpTone('pick', 9);
      ufovState.consecutiveCorrect += 1;
      if (ufovState.consecutiveCorrect >= 2) {
        ufovState.consecutiveCorrect = 0;
        if (ufovState.lastDirection === 'up') {
          ufovState.reversalSoas.push(currentSoa);
        }
        ufovState.lastDirection = 'down';
        const step = currentSoa > 120 ? 25 : currentSoa > 50 ? 15 : 8;
        ufovState.soaMs = Math.max(16, currentSoa - step);
      }
    } else {
      playChimpTone('error');
      ufovState.consecutiveCorrect = 0;
      if (ufovState.lastDirection === 'down') {
        ufovState.reversalSoas.push(currentSoa);
      }
      ufovState.lastDirection = 'up';
      const step = currentSoa >= 120 ? 25 : 16;
      ufovState.soaMs = Math.min(400, currentSoa + step);
    }

    ufovState.trialIndex += 1;
    runNextUfovTrial();
  }

  function finishUfovRun() {
    clearUfovTimers();
    ufovState.phase = 'results';

    const total = ufovState.records.length;
    const centerAcc = total > 0 ? (ufovState.records.filter((r) => r.centerOk).length / total) * 100 : 0;
    const periphAcc = total > 0 ? (ufovState.records.filter((r) => r.periphOk).length / total) * 100 : 0;
    const dualAcc = total > 0 ? (ufovState.records.filter((r) => r.bothOk).length / total) * 100 : 0;

    const correctSoas = ufovState.records.filter((r) => r.bothOk).map((r) => r.soaMs);
    const minSoa = correctSoas.length > 0 ? Math.min(...correctSoas) : ufovState.soaMs;

    // Threshold from last 4 staircase reversals (or final SOA fallback)
    const tailReversals = ufovState.reversalSoas.slice(-4);
    const thresholdMs = tailReversals.length >= 2
      ? Math.round(tailReversals.reduce((a, b) => a + b, 0) / tailReversals.length)
      : ufovState.soaMs;

    const isClutter = ufovState.mode === 'clutter';
    const isSuperHard = ufovState.mode === 'superhard';
    const normCounts = isClutter
      ? buildGaussianCounts(15, 30, 25, 185, 65, 1240)
      : ufovThresholdCounts;
    const pct = isSuperHard
      ? 0
      : isClutter
        ? computeLowerIsBetterPercentile(normCounts, thresholdMs, 30, 25)
        : computeLowerIsBetterPercentile(ufovThresholdCounts, thresholdMs, 20, 20);

    ufovResThreshold.textContent = `${thresholdMs} ms`;
    const isUfovMax = isClutter ? thresholdMs < 55 : thresholdMs < 40;
    ufovResPercentile.innerHTML = isSuperHard
      ? 'N/A'
      : formatPercentileHtml(pct, isUfovMax);
    ufovResAccuracy.textContent = `${dualAcc.toFixed(1)}%`;
    ufovResCenterAcc.textContent = `${centerAcc.toFixed(1)}%`;
    ufovResMinSoa.textContent = `${minSoa} ms`;
    ufovResPeriphAcc.textContent = `${periphAcc.toFixed(1)}%`;
    if (ufovResNormLabel) {
      ufovResNormLabel.textContent = isSuperHard
        ? 'Unranked (Super Hard · 4 Vehicles + 2 Targets)'
        : isClutter ? 'M = 185 ms (Subtest 3)' : 'M = 110 ms (Subtest 2)';
    }

    if (!isSuperHard) {
      recordTaskScore('ufov', `${thresholdMs} ms (${isClutter ? 'Subtest 3' : 'Subtest 2'})`, pct, thresholdMs, true);
      renderUfovStatsChart(thresholdMs);
    } else {
      recordTaskScore('ufov', `${thresholdMs} ms (Chaos)`, null, null, true);
      renderUfovStatsChart(null);
    }

    hideAllScreens();
    ufovScreenResults.classList.remove('hidden');
    ufovRunAgainBtn.focus();
  }

  function startNewUfovRun() {
    clearUfovTimers();
    ufovState.trialIndex = 0;
    ufovState.soaMs = 160;
    ufovState.reversalSoas = [];
    ufovState.lastDirection = null;
    ufovState.consecutiveCorrect = 0;
    ufovState.records = [];
    runNextUfovTrial();
  }

  function resetUfovToStart() {
    clearUfovTimers();
    ufovState.phase = 'start';
    ufovState.records = [];
    document.querySelectorAll('#ufov-start-mode-group .choice-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.ufovMode === ufovState.mode);
    });
    hideAllScreens();
    ufovScreenStart.classList.remove('hidden');
  }

  /* =========================================================
     VISUAL TRACKING (MULTIPLE OBJECT TRACKING) IMPLEMENTATION
     ========================================================= */
  function spawnMotBalls(totalBalls, numTargets, speedPxPerSec) {
    const w = motArena.clientWidth || 440;
    const h = motArena.clientHeight || 290;
    const pad = Math.max(28, Math.round(Math.min(w, h) * 0.08));
    const minSep = Math.max(48, Math.round(Math.min(w, h) * 0.14));
    const balls = [];

    if (motState.mode === '3d') {
      const bound = 0.78;
      const normSpeed = (speedPxPerSec / 180) * 0.95;
      for (let i = 0; i < totalBalls; i++) {
        let nx = (Math.random() * 2 - 1) * bound;
        let ny = (Math.random() * 2 - 1) * bound;
        let nz = (Math.random() * 2 - 1) * bound;
        for (let tries = 0; tries < 80; tries++) {
          const cx = (Math.random() * 2 - 1) * bound;
          const cy = (Math.random() * 2 - 1) * bound;
          const cz = (Math.random() * 2 - 1) * bound;
          if (balls.every((b) => Math.hypot(cx - b.nx, cy - b.ny, cz - b.nz) >= 0.42)) {
            nx = cx; ny = cy; nz = cz;
            break;
          }
        }
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        balls.push({
          id: i,
          isTarget: i < numTargets,
          nx, ny, nz,
          vnx: Math.sin(phi) * Math.cos(theta) * normSpeed,
          vny: Math.sin(phi) * Math.sin(theta) * normSpeed,
          vnz: Math.cos(phi) * normSpeed,
          rotX: Math.random() * Math.PI * 2,
          rotY: Math.random() * Math.PI * 2,
          x: 0, y: 0, z: nz,
          el: null
        });
      }
      return balls;
    }

    for (let i = 0; i < totalBalls; i++) {
      let x = pad + Math.random() * (w - pad * 2);
      let y = pad + Math.random() * (h - pad * 2);
      for (let tries = 0; tries < 80; tries++) {
        const cx = pad + Math.random() * (w - pad * 2);
        const cy = pad + Math.random() * (h - pad * 2);
        if (balls.every((b) => Math.hypot(cx - b.x, cy - b.y) >= minSep)) {
          x = cx;
          y = cy;
          break;
        }
      }
      const angle = Math.random() * Math.PI * 2;
      balls.push({
        id: i,
        isTarget: i < numTargets,
        x,
        y,
        z: motState.mode === '2.5d' ? (Math.random() * 2 - 1) * 0.85 : 0,
        vx: Math.cos(angle) * speedPxPerSec,
        vy: Math.sin(angle) * speedPxPerSec,
        vz: motState.mode === '2.5d' ? (Math.random() * 2 - 1) * 1.15 : 0,
        el: null
      });
    }
    return balls;
  }

  function projectMot3D(nx, ny, nz, w, h, yaw = motState.camYaw, pitch = motState.camPitch) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = nx * cy + nz * sy;
    const z1 = -nx * sy + nz * cy;
    const y2 = ny * cp - z1 * sp;
    const z2 = ny * sp + z1 * cp;
    const focal = 2.6;
    const camDist = 3.25;
    const p = focal / Math.max(0.8, camDist - z2);
    return {
      sx: w / 2 + x1 * (w * 0.35) * p,
      sy: h / 2 + y2 * (h * 0.37) * p,
      scale: 0.56 + 0.62 * ((z2 + 1) / 2),
      depth: z2
    };
  }

  function updateMot3DWireframe(svgEl, w, h) {
    if (!svgEl) return;
    const corners = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
    ].map(([x, y, z]) => projectMot3D(x, y, z, w, h));
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7]
    ];
    svgEl.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const floorPts = [corners[3], corners[2], corners[6], corners[7]]
      .map((c) => `${c.sx.toFixed(1)},${c.sy.toFixed(1)}`)
      .join(' ');
    const floorPoly = `<polygon points="${floorPts}" fill="rgba(0,0,0,0.22)"/>`;
    svgEl.innerHTML = floorPoly + edges.map(([a, b]) => {
      const isBack = a < 4 && b < 4;
      const stroke = isBack ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.28)';
      const dash = isBack ? ' stroke-dasharray="3 3"' : '';
      return `<line x1="${corners[a].sx.toFixed(1)}" y1="${corners[a].sy.toFixed(1)}" x2="${corners[b].sx.toFixed(1)}" y2="${corners[b].sy.toFixed(1)}" stroke="${stroke}" stroke-width="1.2"${dash}/>`;
    }).join('');
  }

  function positionMotBallEl(b, w, h) {
    if (!b.el) return;
    if (motState.mode === '3d') {
      const proj = projectMot3D(b.nx, b.ny, b.nz, w, h);
      b.x = proj.sx;
      b.y = proj.sy;
      b.el.style.left = `${proj.sx.toFixed(1)}px`;
      b.el.style.top = `${proj.sy.toFixed(1)}px`;
      b.el.style.setProperty('--mot-scale', proj.scale.toFixed(3));
      b.el.style.zIndex = String(Math.round((proj.depth + 2) * 100) + 10);
      b.el.style.filter = `brightness(${(0.76 + 0.32 * Math.max(0, Math.min(1, (proj.depth + 1) / 2))).toFixed(2)})`;
      b.el.style.removeProperty('opacity');

      if (b.shadowEl) {
        const sProj = projectMot3D(b.nx, 0.98, b.nz, w, h);
        const heightNorm = Math.max(0, Math.min(1, (0.98 - b.ny) / 1.96)); // 0 on floor, 1 at ceiling
        const sScale = sProj.scale * (1.12 - 0.52 * heightNorm);
        b.shadowEl.style.left = `${sProj.sx.toFixed(1)}px`;
        b.shadowEl.style.top = `${sProj.sy.toFixed(1)}px`;
        b.shadowEl.style.setProperty('--mot-shadow-scale', sScale.toFixed(3));
        b.shadowEl.style.opacity = (0.78 - 0.48 * heightNorm).toFixed(2);
      }
    } else if (motState.mode === '2.5d') {
      const t = (b.z + 1) / 2;
      const scale = 0.65 + 0.52 * t;
      b.el.style.left = `${b.x.toFixed(1)}px`;
      b.el.style.top = `${b.y.toFixed(1)}px`;
      b.el.style.setProperty('--mot-scale', scale.toFixed(3));
      b.el.style.zIndex = String(Math.round((b.z + 2) * 100) + 10);
      b.el.style.filter = `brightness(${(0.78 + 0.30 * t).toFixed(2)})`;
      b.el.style.removeProperty('opacity');

      if (b.shadowEl) {
        const floorY = h - 10 - (1 - t) * 20;
        const heightNorm = Math.max(0, Math.min(1, (floorY - b.y) / Math.max(1, h)));
        const sScale = scale * (1.1 - 0.45 * heightNorm);
        b.shadowEl.style.left = `${b.x.toFixed(1)}px`;
        b.shadowEl.style.top = `${floorY.toFixed(1)}px`;
        b.shadowEl.style.setProperty('--mot-shadow-scale', sScale.toFixed(3));
        b.shadowEl.style.opacity = (0.74 - 0.42 * heightNorm).toFixed(2);
      }
    } else {
      b.el.style.left = `${b.x.toFixed(1)}px`;
      b.el.style.top = `${b.y.toFixed(1)}px`;
      b.el.style.removeProperty('--mot-scale');
      b.el.style.removeProperty('z-index');
      b.el.style.removeProperty('filter');
      b.el.style.removeProperty('opacity');
    }
  }

  /* =========================================================
     REAL WEBGL 3D MOT RENDERER
     ========================================================= */
  let motGlState = null;

  function mat4Perspective(fovyRad, aspect, near, far) {
    const f = 1 / Math.tan(fovyRad / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function mat4Multiply(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }

  function mat4LookAt(eye, center, up) {
    let zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len; zy /= len; zz /= len;
    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz) || 1;
    xx /= len; xy /= len; xz /= len;
    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;
    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1
    ]);
  }

  function buildMotSphereMesh(latBands = 18, lonBands = 24) {
    const verts = [];
    const normals = [];
    const uvs = [];
    const indices = [];
    for (let lat = 0; lat <= latBands; lat++) {
      const theta = (lat * Math.PI) / latBands;
      const sinT = Math.sin(theta), cosT = Math.cos(theta);
      for (let lon = 0; lon <= lonBands; lon++) {
        const phi = (lon * 2 * Math.PI) / lonBands;
        const sinP = Math.sin(phi), cosP = Math.cos(phi);
        const x = cosP * sinT;
        const y = cosT;
        const z = sinP * sinT;
        verts.push(x, y, z);
        normals.push(x, y, z);
        uvs.push(lon / lonBands, lat / latBands);
      }
    }
    for (let lat = 0; lat < latBands; lat++) {
      for (let lon = 0; lon < lonBands; lon++) {
        const first = lat * (lonBands + 1) + lon;
        const second = first + lonBands + 1;
        indices.push(first, second, first + 1, second, second + 1, first + 1);
      }
    }
    return {
      verts: new Float32Array(verts),
      normals: new Float32Array(normals),
      uvs: new Float32Array(uvs),
      indices: new Uint16Array(indices)
    };
  }

  function initMotWebGL(canvas) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true });
    if (!gl) return null;

    const vsSrc = `
      attribute vec3 aPos;
      attribute vec3 aNorm;
      attribute vec2 aUv;
      uniform mat4 uMVP;
      uniform mat4 uModel;
      varying vec3 vWorldPos;
      varying vec3 vNorm;
      varying vec2 vUv;
      varying vec3 vLocalPos;
      void main() {
        vec4 wp = uModel * vec4(aPos, 1.0);
        vWorldPos = wp.xyz;
        vNorm = normalize(mat3(uModel) * aNorm);
        vUv = aUv;
        vLocalPos = aPos;
        gl_Position = uMVP * wp;
      }
    `;
    const fsSrc = `
      precision mediump float;
      varying vec3 vWorldPos;
      varying vec3 vNorm;
      varying vec2 vUv;
      varying vec3 vLocalPos;
      uniform vec3 uBaseColor;
      uniform vec3 uAccentColor;
      uniform vec3 uCamPos;
      uniform int uMode; // 0 = sphere, 1 = shadow, 2 = floor, 3 = wireframe
      uniform float uAlpha;
      void main() {
        if (uMode == 3) {
          gl_FragColor = vec4(uBaseColor, uAlpha);
          return;
        }
        if (uMode == 1) {
          float d = length(vLocalPos.xz);
          float soft = smoothstep(1.0, 0.15, d);
          gl_FragColor = vec4(0.0, 0.0, 0.0, soft * uAlpha);
          return;
        }
        if (uMode == 2) {
          vec2 g = abs(fract(vWorldPos.xz * 2.5 - 0.5) - 0.5) / 0.04;
          float line = 1.0 - min(min(g.x, g.y), 1.0);
          float distFade = clamp(1.0 - length(vWorldPos.xz) * 0.42, 0.2, 1.0);
          vec3 col = mix(vec3(0.04, 0.07, 0.13), vec3(0.18, 0.28, 0.42), line * 0.45) * distFade;
          gl_FragColor = vec4(col, 0.72);
          return;
        }
        // Real 3D sphere shading with procedural 3D band/seam pattern so rotation is visible
        vec3 N = normalize(vNorm);
        vec3 L = normalize(vec3(0.25, 2.4, 0.8) - vWorldPos);
        vec3 V = normalize(uCamPos - vWorldPos);
        vec3 H = normalize(L + V);

        float band = smoothstep(0.07, 0.11, abs(vLocalPos.y));
        float stripe = smoothstep(0.06, 0.10, abs(vLocalPos.x));
        float pattern = mix(0.76, 1.0, band * (0.85 + 0.15 * stripe));
        vec3 albedo = mix(uAccentColor, uBaseColor, pattern);

        float diff = max(dot(N, L), 0.0);
        float sky = 0.5 + 0.5 * N.y;
        float spec = pow(max(dot(N, H), 0.0), 42.0);
        float rim = pow(1.0 - max(dot(N, V), 0.0), 2.5);

        vec3 ambient = albedo * mix(0.22, 0.46, sky);
        vec3 color = ambient + albedo * diff * 0.78 + vec3(1.0) * spec * 0.65 + uBaseColor * rim * 0.22;
        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const sphere = buildMotSphereMesh(18, 24);
    const makeBuf = (target, data) => {
      const b = gl.createBuffer();
      gl.bindBuffer(target, b);
      gl.bufferData(target, data, gl.STATIC_DRAW);
      return b;
    };
    const posBuf = makeBuf(gl.ARRAY_BUFFER, sphere.verts);
    const normBuf = makeBuf(gl.ARRAY_BUFFER, sphere.normals);
    const uvBuf = makeBuf(gl.ARRAY_BUFFER, sphere.uvs);
    const idxBuf = makeBuf(gl.ELEMENT_ARRAY_BUFFER, sphere.indices);

    // Flat quad for floor & shadows (in XZ plane)
    const quadVerts = new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]);
    const quadNorms = new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]);
    const quadIdx = new Uint16Array([0, 1, 2, 0, 2, 3]);
    const qPosBuf = makeBuf(gl.ARRAY_BUFFER, quadVerts);
    const qNormBuf = makeBuf(gl.ARRAY_BUFFER, quadNorms);
    const qIdxBuf = makeBuf(gl.ELEMENT_ARRAY_BUFFER, quadIdx);

    // Wireframe cube lines [-1, 1]^3
    const boxLines = new Float32Array([
      -1,-1,-1,  1,-1,-1,   1,-1,-1,  1, 1,-1,   1, 1,-1, -1, 1,-1,  -1, 1,-1, -1,-1,-1,
      -1,-1, 1,  1,-1, 1,   1,-1, 1,  1, 1, 1,   1, 1, 1, -1, 1, 1,  -1, 1, 1, -1,-1, 1,
      -1,-1,-1, -1,-1, 1,   1,-1,-1,  1,-1, 1,   1, 1,-1,  1, 1, 1,  -1, 1,-1, -1, 1, 1
    ]);
    const boxBuf = makeBuf(gl.ARRAY_BUFFER, boxLines);

    return {
      gl, prog, canvas,
      aPos: gl.getAttribLocation(prog, 'aPos'),
      aNorm: gl.getAttribLocation(prog, 'aNorm'),
      aUv: gl.getAttribLocation(prog, 'aUv'),
      uMVP: gl.getUniformLocation(prog, 'uMVP'),
      uModel: gl.getUniformLocation(prog, 'uModel'),
      uBaseColor: gl.getUniformLocation(prog, 'uBaseColor'),
      uAccentColor: gl.getUniformLocation(prog, 'uAccentColor'),
      uCamPos: gl.getUniformLocation(prog, 'uCamPos'),
      uMode: gl.getUniformLocation(prog, 'uMode'),
      uAlpha: gl.getUniformLocation(prog, 'uAlpha'),
      sphereCount: sphere.indices.length,
      posBuf, normBuf, uvBuf, idxBuf,
      qPosBuf, qNormBuf, qIdxBuf, boxBuf
    };
  }

  function getMot3DCamPos() {
    const dist = 3.10;
    const yaw = motState.camYaw || 0;
    const pitch = (motState.camPitch || 0) + 0.24;
    return [
      Math.sin(yaw) * Math.cos(pitch) * dist,
      Math.sin(pitch) * dist,
      Math.cos(yaw) * Math.cos(pitch) * dist
    ];
  }

  function renderMot3DFrame() {
    if (!motGlState || motState.mode !== '3d') return;
    const s = motGlState;
    const { gl, canvas } = s;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rectW = canvas.clientWidth || 440;
    const rectH = canvas.clientHeight || 290;
    if (canvas.width !== Math.round(rectW * dpr) || canvas.height !== Math.round(rectH * dpr)) {
      canvas.width = Math.round(rectW * dpr);
      canvas.height = Math.round(rectH * dpr);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(s.prog);

    const camPos = getMot3DCamPos();
    const view = mat4LookAt(camPos, [0, 0, 0], [0, 1, 0]);
    const proj = mat4Perspective((46 * Math.PI) / 180, rectW / Math.max(1, rectH), 0.1, 20);
    const vp = mat4Multiply(proj, view);
    s.lastVP = vp;
    s.lastCamPos = camPos;

    gl.uniformMatrix4fv(s.uMVP, false, vp);
    gl.uniform3fv(s.uCamPos, camPos);

    // 1. Draw floor plane at y = -1
    const floorModel = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,-1,0,1]);
    gl.uniformMatrix4fv(s.uModel, false, floorModel);
    gl.uniform1i(s.uMode, 2);
    gl.bindBuffer(gl.ARRAY_BUFFER, s.qPosBuf);
    gl.enableVertexAttribArray(s.aPos);
    gl.vertexAttribPointer(s.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, s.qNormBuf);
    gl.enableVertexAttribArray(s.aNorm);
    gl.vertexAttribPointer(s.aNorm, 3, gl.FLOAT, false, 0, 0);
    gl.disableVertexAttribArray(s.aUv);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.qIdxBuf);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);

    // 2. Draw wireframe cube
    const idMat = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
    gl.uniformMatrix4fv(s.uModel, false, idMat);
    gl.uniform1i(s.uMode, 3);
    gl.uniform3f(s.uBaseColor, 0.78, 0.86, 0.96);
    gl.uniform1f(s.uAlpha, 0.25);
    gl.bindBuffer(gl.ARRAY_BUFFER, s.boxBuf);
    gl.vertexAttribPointer(s.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.LINES, 0, 24);

    // 3. Draw projected floor shadows
    gl.depthMask(false);
    gl.uniform1i(s.uMode, 1);
    gl.bindBuffer(gl.ARRAY_BUFFER, s.qPosBuf);
    gl.vertexAttribPointer(s.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, s.qNormBuf);
    gl.vertexAttribPointer(s.aNorm, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.qIdxBuf);
    for (const b of motState.balls) {
      const hNorm = Math.max(0, Math.min(1, (b.ny + 1) / 2)); // 0 floor, 1 ceiling
      const sr = 0.17 * (1.25 - 0.55 * hNorm);
      const alpha = 0.68 - 0.42 * hNorm;
      const shModel = new Float32Array([sr,0,0,0, 0,1,0,0, 0,0,sr,0, b.nx,-0.994,b.nz,1]);
      gl.uniformMatrix4fv(s.uModel, false, shModel);
      gl.uniform1f(s.uAlpha, alpha);
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    }
    gl.depthMask(true);

    // 4. Draw real 3D spheres
    gl.uniform1i(s.uMode, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, s.posBuf);
    gl.vertexAttribPointer(s.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, s.normBuf);
    gl.vertexAttribPointer(s.aNorm, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, s.uvBuf);
    gl.enableVertexAttribArray(s.aUv);
    gl.vertexAttribPointer(s.aUv, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.idxBuf);

    const r = 0.165;
    for (const b of motState.balls) {
      let base = [0.76, 0.82, 0.90];
      let accent = [0.35, 0.44, 0.56];
      if (motState.phase === 'cue' && b.isTarget) {
        base = [1.0, 0.82, 0.30];
        accent = [0.85, 0.52, 0.08];
      } else if (motState.phase === 'select' && motState.selectedIds.has(b.id)) {
        base = [0.22, 0.74, 0.97];
        accent = [0.05, 0.40, 0.72];
      } else if (motState.phase === 'feedback') {
        if (b.isTarget && motState.selectedIds.has(b.id)) {
          base = [0.16, 0.82, 0.40];
          accent = [0.06, 0.50, 0.22];
        } else if (b.isTarget || motState.selectedIds.has(b.id)) {
          base = [0.95, 0.28, 0.28];
          accent = [0.62, 0.10, 0.10];
        }
      }

      const cx = Math.cos(b.rotX || 0), sx = Math.sin(b.rotX || 0);
      const cy = Math.cos(b.rotY || 0), sy = Math.sin(b.rotY || 0);
      const model = new Float32Array([
        r * cy,      r * sx * sy,  r * cx * sy, 0,
        0,           r * cx,      -r * sx,      0,
        -r * sy,     r * sx * cy,  r * cx * cy, 0,
        b.nx,        b.ny,         b.nz,        1
      ]);
      gl.uniformMatrix4fv(s.uModel, false, model);
      gl.uniform3fv(s.uBaseColor, base);
      gl.uniform3fv(s.uAccentColor, accent);
      gl.drawElements(gl.TRIANGLES, s.sphereCount, gl.UNSIGNED_SHORT, 0);
    }
  }

  function handleMot3DPointerDown(e, canvas) {
    if (activeTask !== 'visualtracking' || motState.phase !== 'select' || !motGlState?.lastVP) return;
    const rect = canvas.getBoundingClientRect();
    const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    const vp = motGlState.lastVP;
    let bestId = null;
    let bestDepth = Infinity;
    for (const b of motState.balls) {
      const cx = vp[0] * b.nx + vp[4] * b.ny + vp[8] * b.nz + vp[12];
      const cy = vp[1] * b.nx + vp[5] * b.ny + vp[9] * b.nz + vp[13];
      const cz = vp[2] * b.nx + vp[6] * b.ny + vp[10] * b.nz + vp[14];
      const cw = vp[3] * b.nx + vp[7] * b.ny + vp[11] * b.nz + vp[15];
      if (cw <= 0.01) continue;
      const sx = cx / cw;
      const sy = cy / cw;
      const radNdc = (0.22 * vp[5]) / cw;
      const d = Math.hypot((ndcX - sx) * (rect.width / rect.height), ndcY - sy);
      if (d <= radNdc && cz / cw < bestDepth) {
        bestDepth = cz / cw;
        bestId = b.id;
      }
    }
    if (bestId !== null) handleMotOrbTap(bestId);
  }

  function renderMotArenaDOM() {
    motArena.innerHTML = '';
    motArena.classList.toggle('mot-depth', motState.mode !== '2d');
    const w = motArena.clientWidth || 440;
    const h = motArena.clientHeight || 290;
    if (motState.mode === '3d') {
      motState.camYaw = 0;
      motState.camPitch = 0;
      const canvas = document.createElement('canvas');
      canvas.className = 'mot-3d-canvas';
      canvas.id = 'mot-3d-canvas';
      canvas.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        handleMot3DPointerDown(e, canvas);
      });
      motArena.appendChild(canvas);
      motGlState = initMotWebGL(canvas);
      renderMot3DFrame();
      return;
    }
    motGlState = null;
    motState.balls.forEach((b) => {
      if (motState.mode !== '2d') {
        const sh = document.createElement('div');
        sh.className = 'mot-floor-shadow';
        b.shadowEl = sh;
        motArena.appendChild(sh);
      } else {
        b.shadowEl = null;
      }

      const orb = document.createElement('div');
      orb.className = 'mot-orb';
      orb.setAttribute('role', 'button');
      orb.setAttribute('aria-label', `Sphere ${b.id + 1}`);

      orb.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        handleMotOrbTap(b.id);
      });

      b.el = orb;
      positionMotBallEl(b, w, h);
      motArena.appendChild(orb);
    });
    syncMotOrbStyles();
  }

  function syncMotOrbStyles() {
    if (motState.mode === '3d') {
      renderMot3DFrame();
      return;
    }
    motState.balls.forEach((b) => {
      if (!b.el) return;
      b.el.classList.remove('target-cue', 'picked', 'reveal-hit', 'reveal-miss', 'reveal-wrong');
      if (motState.phase === 'cue' && b.isTarget) {
        b.el.classList.add('target-cue');
      } else if (motState.phase === 'select' && motState.selectedIds.has(b.id)) {
        b.el.classList.add('picked');
      } else if (motState.phase === 'feedback') {
        if (b.isTarget && motState.selectedIds.has(b.id)) {
          b.el.classList.add('reveal-hit');
        } else if (b.isTarget) {
          b.el.classList.add('reveal-miss');
        } else if (motState.selectedIds.has(b.id)) {
          b.el.classList.add('reveal-wrong');
        }
      }
    });
  }

  function runNextMotTrial() {
    clearMotTimers();
    if (motState.trialIndex >= motState.totalTrials) {
      finishMotRun();
      return;
    }

    if (motState.targetSetting !== 'auto') {
      motState.numTargets = Number(motState.targetSetting) || 3;
    }
    const totalBalls = Math.max(8, motState.numTargets * 2 + 2);
    motState.totalBalls = totalBalls;
    motState.selectedIds.clear();
    motState.phase = 'cue';

    motTrialPill.textContent = `Trial ${motState.trialIndex + 1} / ${motState.totalTrials}`;
    motLoadPill.textContent = `Track ${motState.numTargets} / ${totalBalls}`;
    motPhasePill.textContent = 'Memorize Gold Targets';
    motSubmitBtn.classList.add('hidden');

    hideAllScreens();
    motScreenPlay.classList.remove('hidden');

    const speedMult = motState.speedSetting === 'slow' ? 0.7
      : motState.speedSetting === 'fast' ? 1.4
      : motState.speedSetting === 'insane' ? 1.9
      : 1.0;
    const speed = (155 + (motState.numTargets - 2) * 18) * speedMult;
    motState.balls = spawnMotBalls(totalBalls, motState.numTargets, speed);
    renderMotArenaDOM();

    scheduleMotTimer(() => {
      if (motState.phase !== 'cue' || activeTask !== 'visualtracking') return;
      motState.phase = 'move';
      motPhasePill.textContent = 'Track Moving Targets...';
      syncMotOrbStyles();

      const durationMs = 5800;
      motState.lastFrameTimestamp = performance.now();
      motState.moveEndTimestamp = motState.lastFrameTimestamp + durationMs;

      const stepMotion = (now) => {
        if (motState.phase !== 'move' || activeTask !== 'visualtracking') return;
        const dt = Math.min(0.05, (now - motState.lastFrameTimestamp) / 1000);
        motState.lastFrameTimestamp = now;

        const w = motArena.clientWidth || 440;
        const h = motArena.clientHeight || 290;
        const r = Math.max(20, Math.min(28, Math.round(Math.min(w, h) * 0.055)));

        if (motState.mode === '3d') {
          const bound = 0.82;
          const elapsedSec = Math.max(0, (now - (motState.moveEndTimestamp - durationMs)) / 1000);
          motState.camYaw = Math.sin(elapsedSec * 0.65) * 0.24;
          motState.camPitch = Math.cos(elapsedSec * 0.45) * 0.12;

          for (const b of motState.balls) {
            b.nx += b.vnx * dt;
            b.ny += b.vny * dt;
            b.nz += b.vnz * dt;
            b.rotY = (b.rotY || 0) + b.vnx * dt * 2.4;
            b.rotX = (b.rotX || 0) + b.vnz * dt * 2.4;
            if (b.nx < -bound) { b.nx = -bound; b.vnx = Math.abs(b.vnx); }
            if (b.nx > bound) { b.nx = bound; b.vnx = -Math.abs(b.vnx); }
            if (b.ny < -bound) { b.ny = -bound; b.vny = Math.abs(b.vny); }
            if (b.ny > bound) { b.ny = bound; b.vny = -Math.abs(b.vny); }
            if (b.nz < -bound) { b.nz = -bound; b.vnz = Math.abs(b.vnz); }
            if (b.nz > bound) { b.nz = bound; b.vnz = -Math.abs(b.vnz); }
          }

          const minDist3D = 0.34;
          for (let i = 0; i < motState.balls.length; i++) {
            for (let j = i + 1; j < motState.balls.length; j++) {
              const a = motState.balls[i];
              const b = motState.balls[j];
              const dx = b.nx - a.nx;
              const dy = b.ny - a.ny;
              const dz = b.nz - a.nz;
              const dist = Math.hypot(dx, dy, dz);
              if (dist > 0 && dist < minDist3D) {
                const nx = dx / dist, ny = dy / dist, nz = dz / dist;
                const overlap = (minDist3D - dist) * 0.5;
                a.nx -= nx * overlap; a.ny -= ny * overlap; a.nz -= nz * overlap;
                b.nx += nx * overlap; b.ny += ny * overlap; b.nz += nz * overlap;
                const dvx = b.vnx - a.vnx, dvy = b.vny - a.vny, dvz = b.vnz - a.vnz;
                const dot = dvx * nx + dvy * ny + dvz * nz;
                if (dot < 0) {
                  a.vnx += dot * nx; a.vny += dot * ny; a.vnz += dot * nz;
                  b.vnx -= dot * nx; b.vny -= dot * ny; b.vnz -= dot * nz;
                }
              }
            }
          }
          renderMot3DFrame();
        } else {
          // Update positions and wall bounces (2D & 2.5D)
          for (const b of motState.balls) {
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            if (b.x < r) { b.x = r; b.vx = Math.abs(b.vx); }
            if (b.x > w - r) { b.x = w - r; b.vx = -Math.abs(b.vx); }
            if (b.y < r) { b.y = r; b.vy = Math.abs(b.vy); }
            if (b.y > h - r) { b.y = h - r; b.vy = -Math.abs(b.vy); }
            if (motState.mode === '2.5d') {
              b.z += b.vz * dt;
              if (b.z < -0.92) { b.z = -0.92; b.vz = Math.abs(b.vz); }
              if (b.z > 0.92) { b.z = 0.92; b.vz = -Math.abs(b.vz); }
            }
          }

          // Elastic sphere-sphere collisions
          for (let i = 0; i < motState.balls.length; i++) {
            for (let j = i + 1; j < motState.balls.length; j++) {
              const a = motState.balls[i];
              const b = motState.balls[j];
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const dz = motState.mode === '2.5d' ? (b.z - a.z) * 55 : 0;
              const dist = Math.hypot(dx, dy, dz);
              const minDist = r * 2.05;
              if (dist > 0 && dist < minDist) {
                const nx = dx / dist;
                const ny = dy / dist;
                const nz = dz / dist;
                const overlap = (minDist - dist) * 0.5;
                a.x -= nx * overlap;
                a.y -= ny * overlap;
                b.x += nx * overlap;
                b.y += ny * overlap;
                if (motState.mode === '2.5d') {
                  a.z -= (nz * overlap) / 55;
                  b.z += (nz * overlap) / 55;
                }

                const dvx = b.vx - a.vx;
                const dvy = b.vy - a.vy;
                const dvz = motState.mode === '2.5d' ? (b.vz - a.vz) * 55 : 0;
                const dot = dvx * nx + dvy * ny + dvz * nz;
                if (dot < 0) {
                  a.vx += dot * nx;
                  a.vy += dot * ny;
                  b.vx -= dot * nx;
                  b.vy -= dot * ny;
                  if (motState.mode === '2.5d') {
                    a.vz += (dot * nz) / 55;
                    b.vz -= (dot * nz) / 55;
                  }
                }
              }
            }
          }

          for (const b of motState.balls) {
            positionMotBallEl(b, w, h);
          }
        }

        if (now >= motState.moveEndTimestamp) {
          motState.phase = 'select';
          motPhasePill.textContent = `Tap All ${motState.numTargets} Original Targets`;
          motSubmitBtn.textContent = `Confirm Selection (0 / ${motState.numTargets})`;
          motSubmitBtn.disabled = true;
          motSubmitBtn.classList.remove('hidden');
          return;
        }
        motState.rafId = requestAnimationFrame(stepMotion);
      };

      motState.rafId = requestAnimationFrame(stepMotion);
    }, 1800);
  }

  function handleMotOrbTap(ballId) {
    if (activeTask !== 'visualtracking' || motState.phase !== 'select') return;
    if (motState.selectedIds.has(ballId)) {
      motState.selectedIds.delete(ballId);
      playChimpTone('pick', 4);
    } else {
      if (motState.selectedIds.size >= motState.numTargets) return;
      motState.selectedIds.add(ballId);
      playChimpTone('pick', 7);
    }
    syncMotOrbStyles();
    motSubmitBtn.textContent = `Confirm Selection (${motState.selectedIds.size} / ${motState.numTargets})`;
    motSubmitBtn.disabled = motState.selectedIds.size < motState.numTargets;
  }

  function submitMotSelection() {
    if (activeTask !== 'visualtracking' || motState.phase !== 'select') return;
    if (motState.selectedIds.size < motState.numTargets) return;

    motState.phase = 'feedback';
    motSubmitBtn.classList.add('hidden');

    let hits = 0;
    motState.balls.forEach((b) => {
      if (b.isTarget && motState.selectedIds.has(b.id)) hits += 1;
    });

    const perfect = hits === motState.numTargets;
    playChimpTone(perfect ? 'win' : 'error');

    // Horiguchi / Pashler capacity estimate K = N * ((hits/N - falseAlarmRate) / (1 - falseAlarmRate))
    const distractors = motState.totalBalls - motState.numTargets;
    const falseAlarms = motState.numTargets - hits;
    const hr = hits / motState.numTargets;
    const far = distractors > 0 ? falseAlarms / distractors : 0;
    const estK = Math.max(0, motState.numTargets * ((hr - far) / Math.max(0.1, 1 - far)));

    motState.records.push({
      numTargets: motState.numTargets,
      hits,
      perfect,
      estK
    });

    syncMotOrbStyles();

    // Adapt load up on 100% hit, down if >=2 targets missed
    if (motState.targetSetting === 'auto') {
      if (perfect) {
        motState.numTargets = Math.min(6, motState.numTargets + 1);
      } else if (hits <= motState.numTargets - 2) {
        motState.numTargets = Math.max(2, motState.numTargets - 1);
      }
    }

    scheduleMotTimer(() => {
      if (activeTask !== 'visualtracking') return;
      motState.trialIndex += 1;
      runNextMotTrial();
    }, 1250);
  }

  function finishMotRun() {
    clearMotTimers();
    motState.phase = 'results';

    const totalTargets = motState.records.reduce((a, r) => a + r.numTargets, 0);
    const totalHits = motState.records.reduce((a, r) => a + r.hits, 0);
    const accPct = totalTargets > 0 ? (totalHits / totalTargets) * 100 : 0;
    const peakLoad = Math.max(...motState.records.map((r) => (r.perfect ? r.numTargets : r.hits)), 1);

    // Average capacity K across the upper half of trials
    const sortedK = motState.records.map((r) => r.estK).sort((a, b) => b - a);
    const topSlice = sortedK.slice(0, Math.max(1, Math.ceil(sortedK.length / 2)));
    const meanK = topSlice.reduce((a, b) => a + b, 0) / topSlice.length;

    const isRanked = motState.mode === '2d' && motState.targetSetting === 'auto' && motState.speedSetting === 'normal';
    const displayK = Math.round(meanK * 10) / 10;
    const pct = isRanked ? computeHigherIsBetterPercentile(motCapacityCounts, displayK, 1.5, 0.35) : null;

    motResCapacity.textContent = `${meanK.toFixed(1)} targets`;
    motResPercentile.textContent = isRanked ? `${pct.toFixed(1)}%` : 'N/A';
    motResAccuracy.textContent = `${accPct.toFixed(1)}%`;
    motResHits.textContent = `${totalHits} / ${totalTargets}`;
    motResPeak.textContent = `${peakLoad} targets`;

    const modeSuffix = isRanked ? '' : `, ${motState.mode.toUpperCase()}`;
    recordTaskScore('visualtracking', `${meanK.toFixed(1)} targets (${accPct.toFixed(0)}%${modeSuffix})`, pct, isRanked ? meanK : null, false);
    renderMotStatsChart(isRanked ? displayK : null);

    hideAllScreens();
    motScreenResults.classList.remove('hidden');
    motRunAgainBtn.focus();
  }

  function startNewMotRun() {
    clearMotTimers();
    motState.trialIndex = 0;
    motState.numTargets = 3;
    motState.records = [];
    runNextMotTrial();
  }

  function resetMotToStart() {
    clearMotTimers();
    motState.phase = 'start';
    motState.numTargets = 3;
    motState.records = [];
    hideAllScreens();
    motScreenStart.classList.remove('hidden');
  }

  /* =========================================================
     LEFT-HAND MELODY & RHYTHM IMPLEMENTATION
     ========================================================= */
  const MT_NOTE_FREQS = [261.63, 329.63, 392.00, 493.88]; // C4, E4, G4, B4
  const MT_NOTE_LABELS = ['A (C4)', 'S (E4)', 'D (G4)', 'F (B4)'];
  const MT_TRIAL_LENGTHS = [4, 4, 5, 5, 6, 7];
  const MT_IOI_POOL = [340, 440, 580, 700];

  function playMelodyPadNote(padIdx, durationSec = 0.24) {
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(MT_NOTE_FREQS[padIdx] || 329.63, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch (e) {}
  }

  function renderMtBeatDots(total, activeIdx, doneCount) {
    mtBeatDots.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('span');
      dot.className = `mt-beat-dot${i === activeIdx ? ' active' : i < doneCount ? ' done' : ''}`;
      mtBeatDots.appendChild(dot);
    }
  }

  function setMtPadsEnabled(enabled) {
    mtPadGrid.querySelectorAll('.mt-pad-btn').forEach((btn) => {
      btn.disabled = !enabled;
      if (!enabled) {
        btn.classList.remove('pressed');
        btn.classList.remove('lit');
      }
    });
  }

  function runNextMtTrial() {
    clearMtTimers();
    if (mtState.trialIndex >= mtState.totalTrials) {
      finishMtRun();
      return;
    }

    const len = MT_TRIAL_LENGTHS[mtState.trialIndex] || 5;
    const notes = [];
    for (let i = 0; i < len; i++) {
      let n = Math.floor(Math.random() * 4);
      if (i > 0 && n === notes[i - 1] && Math.random() < 0.72) {
        n = (n + 1 + Math.floor(Math.random() * 3)) % 4;
      }
      notes.push(n);
    }
    const iois = [];
    for (let i = 0; i < len - 1; i++) {
      iois.push(MT_IOI_POOL[Math.floor(Math.random() * MT_IOI_POOL.length)]);
    }

    mtState.phase = 'listen';
    mtState.targetNotes = notes;
    mtState.targetIois = iois;
    mtState.userNotes = [];
    mtState.userTimes = [];

    mtTrialPill.textContent = `Trial ${mtState.trialIndex + 1} / ${mtState.totalTrials}`;
    mtLengthPill.textContent = `${len} Notes`;
    mtPhasePill.textContent = 'Listen Carefully...';
    setMtPadsEnabled(false);
    renderMtBeatDots(len, -1, 0);

    hideAllScreens();
    mtScreenPlay.classList.remove('hidden');

    let cursorMs = 550;

    notes.forEach((padIdx, stepIdx) => {
      const startAt = cursorMs;
      scheduleMtTimer(() => {
        if (activeTask !== 'melodytap' || mtState.phase !== 'listen') return;
        playMelodyPadNote(padIdx, 0.24);
        renderMtBeatDots(len, stepIdx, 0);
      }, startAt);

      if (stepIdx < iois.length) {
        cursorMs += iois[stepIdx];
      }
    });

    scheduleMtTimer(() => {
      if (activeTask !== 'melodytap' || mtState.phase !== 'listen') return;
      mtState.phase = 'tap';
      const firstNoteIdx = notes[0];
      mtPhasePill.textContent = `Your Turn · 1st Note: ${MT_NOTE_LABELS[firstNoteIdx] || ''}`;
      setMtPadsEnabled(true);
      const padBtns = mtPadGrid.querySelectorAll('.mt-pad-btn');
      if (padBtns[firstNoteIdx]) {
        padBtns[firstNoteIdx].classList.add('lit');
      }
      renderMtBeatDots(len, -1, 0);
    }, cursorMs + 420);
  }

  function handleMtPadInput(padIdx) {
    if (activeTask !== 'melodytap' || mtState.phase !== 'tap') return;
    const len = mtState.targetNotes.length;
    if (mtState.userNotes.length >= len) return;

    mtState.userNotes.push(padIdx);
    mtState.userTimes.push(performance.now());
    playMelodyPadNote(padIdx, 0.2);

    const padBtns = mtPadGrid.querySelectorAll('.mt-pad-btn');
    if (mtState.userNotes.length === 1) {
      padBtns.forEach((btn) => btn.classList.remove('lit'));
    }
    if (padBtns[padIdx]) {
      padBtns[padIdx].classList.add('pressed');
      scheduleMtTimer(() => {
        if (padBtns[padIdx]) padBtns[padIdx].classList.remove('pressed');
      }, 130);
    }

    renderMtBeatDots(len, -1, mtState.userNotes.length);

    if (mtState.userNotes.length >= len) {
      mtState.phase = 'feedback';
      setMtPadsEnabled(false);

      let correctNotes = 0;
      for (let i = 0; i < len; i++) {
        if (mtState.userNotes[i] === mtState.targetNotes[i]) correctNotes += 1;
      }
      const pitchPct = (correctNotes / len) * 100;

      let ioiErrSum = 0;
      for (let i = 0; i < mtState.targetIois.length; i++) {
        const actualIoi = mtState.userTimes[i + 1] - mtState.userTimes[i];
        ioiErrSum += Math.abs(actualIoi - mtState.targetIois[i]);
      }
      const meanIoiErr = mtState.targetIois.length > 0 ? ioiErrSum / mtState.targetIois.length : 0;
      const rhythmPct = Math.max(0, Math.min(100, 100 - meanIoiErr / 2.2));
      const trialComposite = pitchPct * 0.6 + rhythmPct * 0.4;
      const perfect = correctNotes === len;

      mtState.records.push({
        totalNotes: len,
        correctNotes,
        pitchPct,
        meanIoiErr,
        rhythmPct,
        trialComposite,
        perfect
      });

      mtPhasePill.textContent = perfect
        ? `Exact Pitch! (±${Math.round(meanIoiErr)} ms)`
        : `${correctNotes}/${len} Notes (±${Math.round(meanIoiErr)} ms)`;

      scheduleMtTimer(() => {
        if (activeTask !== 'melodytap') return;
        mtState.trialIndex += 1;
        runNextMtTrial();
      }, 900);
    }
  }

  function finishMtRun() {
    clearMtTimers();
    mtState.phase = 'results';

    const totalNotes = mtState.records.reduce((a, r) => a + r.totalNotes, 0);
    const totalCorrect = mtState.records.reduce((a, r) => a + r.correctNotes, 0);
    const perfectCount = mtState.records.filter((r) => r.perfect).length;
    const pitchAccPct = totalNotes > 0 ? (totalCorrect / totalNotes) * 100 : 0;
    const meanIoiErr = mtState.records.length > 0
      ? mtState.records.reduce((a, r) => a + r.meanIoiErr, 0) / mtState.records.length
      : 0;
    const compositeScore = mtState.records.length > 0
      ? mtState.records.reduce((a, r) => a + r.trialComposite, 0) / mtState.records.length
      : 0;

    const pct = null;

    mtResScore.textContent = `${Math.round(compositeScore)} / 100`;
    mtResPercentile.textContent = 'N/A';
    mtResPitchAcc.textContent = `${pitchAccPct.toFixed(1)}%`;
    mtResPitchDetail.textContent = `${totalCorrect} / ${totalNotes}`;
    mtResPerfect.textContent = `${perfectCount} / ${mtState.records.length}`;
    mtResIoiErr.textContent = `±${Math.round(meanIoiErr)} ms`;

    recordTaskScore(
      'melodytap',
      `${Math.round(compositeScore)}/100 (${pitchAccPct.toFixed(0)}% pitch)`,
      pct,
      compositeScore,
      false
    );
    renderMtStatsChart(null);

    hideAllScreens();
    mtScreenResults.classList.remove('hidden');
    mtRunAgainBtn.focus();
  }

  function startNewMtRun() {
    clearMtTimers();
    mtState.trialIndex = 0;
    mtState.records = [];
    runNextMtTrial();
  }

  function resetMtToStart() {
    clearMtTimers();
    mtState.phase = 'start';
    mtState.trialIndex = 0;
    mtState.records = [];
    hideAllScreens();
    mtScreenStart.classList.remove('hidden');
  }

  /* =========================================================
     OBJECT-LOCATION MEMORY IMPLEMENTATION (R HIPPOCAMPUS)
     ========================================================= */
  const OL_SYMBOL_POOL = [
    // Household items
    '🪑', '☕', '✂️', '💡', '🔑', '☂️', '⏰',
    // Animals
    '🐱', '🐦', '🐟', '🐘',
    // Food / Nature
    '🍎', '🌳', '🌸', '🍃',
    // Tools / Vehicles
    '🔨', '🚗', '🚲', '✈️'
  ];
  const OL_TRIAL_LOADS = [4, 5, 5, 6, 7];

  function renderOlGrid(mode) {
    // mode: 'study' | 'recall' | 'feedback'
    olGrid.innerHTML = '';
    const targetByCell = new Map(olState.pairs.map((p) => [p.cellIdx, p.symbol]));

    for (let cellIdx = 0; cellIdx < 16; cellIdx++) {
      const cell = document.createElement('div');
      cell.className = 'ol-cell';

      if (mode === 'study') {
        cell.classList.add('disabled');
        if (targetByCell.has(cellIdx)) {
          cell.textContent = targetByCell.get(cellIdx);
          cell.classList.add('placed');
        }
      } else if (mode === 'recall') {
        if (olState.placements.has(cellIdx)) {
          cell.textContent = olState.placements.get(cellIdx);
          cell.classList.add('placed', 'disabled');
        } else {
          cell.addEventListener('pointerdown', (e) => {
            if (e.button !== undefined && e.button !== 0) return;
            e.preventDefault();
            handleOlCellSelect(cellIdx);
          });
        }
      } else if (mode === 'feedback') {
        cell.classList.add('disabled');
        const trueSym = targetByCell.get(cellIdx);
        const userSym = olState.placements.get(cellIdx);
        if (trueSym && userSym === trueSym) {
          cell.textContent = trueSym;
          cell.classList.add('correct-reveal');
        } else if (trueSym) {
          cell.textContent = trueSym;
          cell.classList.add('wrong-reveal');
        } else if (userSym) {
          cell.textContent = userSym;
          cell.classList.add('wrong-reveal');
        }
      }

      olGrid.appendChild(cell);
    }
  }

  function runNextOlTrial() {
    clearOlTimers();
    if (olState.trialIndex >= olState.totalTrials) {
      finishOlRun();
      return;
    }

    const load = OL_TRIAL_LOADS[olState.trialIndex] || 5;
    const cells = shufflePositions(16).slice(0, load);
    const symbols = shufflePositions(OL_SYMBOL_POOL.length)
      .slice(0, load)
      .map((idx) => OL_SYMBOL_POOL[idx]);

    olState.pairs = cells.map((cellIdx, i) => ({ cellIdx, symbol: symbols[i] }));
    olState.promptOrder = shufflePositions(load);
    olState.promptStep = 0;
    olState.placements = new Map();
    olState.phase = 'study';

    olTrialPill.textContent = `Trial ${olState.trialIndex + 1} / ${olState.totalTrials}`;
    olLoadPill.textContent = `${load} Objects`;
    olPhasePill.textContent = 'Memorize Object Locations';
    olCueWrap.classList.add('hidden');

    const olSkipBtn = document.getElementById('ol-skip-study-btn');
    const enterOlRecall = () => {
      if (activeTask !== 'objectlocation' || olState.phase !== 'study') return;
      clearOlTimers();
      olState.phase = 'recall';
      olPhasePill.textContent = 'Tap Each Object’s Cell';
      olCueWrap.classList.remove('hidden');
      if (olSkipBtn) olSkipBtn.classList.add('hidden');
      updateOlRecallPrompt();
      renderOlGrid('recall');
    };

    hideAllScreens();
    olScreenPlay.classList.remove('hidden');
    if (olSkipBtn) {
      olSkipBtn.classList.remove('hidden');
      olSkipBtn.onclick = enterOlRecall;
    }
    renderOlGrid('study');
    playVisualCue('reveal');

    const studyMs = 2000 + load * 2500;
    scheduleOlTimer(enterOlRecall, studyMs);
  }

  function updateOlRecallPrompt() {
    const load = olState.pairs.length;
    const pairIdx = olState.promptOrder[olState.promptStep];
    const pair = olState.pairs[pairIdx];
    if (!pair) return;
    olCueSymbol.textContent = pair.symbol;
    olCueProgress.textContent = `${olState.promptStep + 1} / ${load}`;
  }

  function handleOlCellSelect(cellIdx) {
    if (activeTask !== 'objectlocation' || olState.phase !== 'recall') return;
    if (olState.placements.has(cellIdx)) return;

    const pairIdx = olState.promptOrder[olState.promptStep];
    const pair = olState.pairs[pairIdx];
    if (!pair) return;

    olState.placements.set(cellIdx, pair.symbol);
    const isCorrect = cellIdx === pair.cellIdx;
    playChimpTone(isCorrect ? 'pick' : 'error', olState.promptStep + 5);

    olState.promptStep += 1;
    if (olState.promptStep < olState.pairs.length) {
      updateOlRecallPrompt();
      renderOlGrid('recall');
    } else {
      olState.phase = 'feedback';
      olCueWrap.classList.add('hidden');

      let correctCount = 0;
      olState.pairs.forEach((p) => {
        if (olState.placements.get(p.cellIdx) === p.symbol) correctCount += 1;
      });
      const perfect = correctCount === olState.pairs.length;
      olPhasePill.textContent = perfect
        ? `All ${olState.pairs.length} Locations Correct!`
        : `${correctCount} / ${olState.pairs.length} Locations Correct`;

      olState.records.push({
        load: olState.pairs.length,
        correctCount,
        perfect
      });

      renderOlGrid('feedback');
      scheduleOlTimer(() => {
        if (activeTask !== 'objectlocation') return;
        olState.trialIndex += 1;
        runNextOlTrial();
      }, 1250);
    }
  }

  function finishOlRun() {
    clearOlTimers();
    olState.phase = 'results';

    const totalObjects = olState.records.reduce((a, r) => a + r.load, 0);
    const totalCorrect = olState.records.reduce((a, r) => a + r.correctCount, 0);
    const accPct = totalObjects > 0 ? (totalCorrect / totalObjects) * 100 : 0;
    const perfectGrids = olState.records.filter((r) => r.perfect).length;
    const peakLoad = Math.max(...olState.records.map((r) => (r.perfect ? r.load : r.correctCount)), 0);

    const pct = computeHigherIsBetterPercentile(objectLocationAccCounts, accPct, 30, 5);

    olResScore.textContent = `${accPct.toFixed(1)}%`;
    olResPercentile.innerHTML = formatPercentileHtml(pct, accPct >= 99.9);
    olResPlaced.textContent = `${totalCorrect} / ${totalObjects}`;
    olResPerfect.textContent = `${perfectGrids} / ${olState.records.length}`;
    olResPeak.textContent = `${peakLoad} objects`;

    recordTaskScore(
      'objectlocation',
      `${accPct.toFixed(0)}% (${totalCorrect}/${totalObjects})`,
      pct,
      accPct,
      false
    );
    renderOlStatsChart(accPct);

    hideAllScreens();
    olScreenResults.classList.remove('hidden');
    olRunAgainBtn.focus();
  }

  function startNewOlRun() {
    clearOlTimers();
    olState.trialIndex = 0;
    olState.records = [];
    runNextOlTrial();
  }

  function resetOlToStart() {
    clearOlTimers();
    olState.phase = 'start';
    olState.trialIndex = 0;
    olState.records = [];
    hideAllScreens();
    olScreenStart.classList.remove('hidden');
  }

  /* =========================================================
     BIMANUAL DUAL-CURSOR TRACKING IMPLEMENTATION
     ========================================================= */
  function drawBmtFrame(countdownText = null) {
    if (!bmtCanvas) return;
    const ctx = bmtCanvas.getContext('2d');
    if (!ctx) return;

    const W = bmtCanvas.width;
    const H = bmtCanvas.height;
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255, 209, 84, 0.03)';
    ctx.fillRect(0, 0, W / 2, H);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.03)';
    ctx.fillRect(W / 2, 0, W / 2, H);

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(W / 2, 12);
    ctx.lineTo(W / 2, H - 12);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 8, H / 2);
    ctx.lineTo(W / 2 + 8, H / 2);
    ctx.moveTo(W / 2, H / 2 - 8);
    ctx.lineTo(W / 2, H / 2 + 8);
    ctx.stroke();

    const r = bmtState.targetRadius;
    const dL = Math.hypot(bmtState.leftCursor.x - bmtState.leftTarget.x, bmtState.leftCursor.y - bmtState.leftTarget.y);
    const dR = Math.hypot(bmtState.rightCursor.x - bmtState.rightTarget.x, bmtState.rightCursor.y - bmtState.rightTarget.y);
    const inL = dL <= r;
    const inR = dR <= r;

    const drawTarget = (pos, color, inside) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
      ctx.fillStyle = inside ? 'rgba(52, 211, 153, 0.18)' : 'rgba(255, 255, 255, 0.04)';
      ctx.fill();
      ctx.lineWidth = inside ? 3 : 2;
      ctx.strokeStyle = inside ? '#34d399' : color;
      ctx.stroke();
      ctx.restore();
    };

    drawTarget(bmtState.leftTarget, 'rgba(255, 209, 84, 0.85)', inL);
    drawTarget(bmtState.rightTarget, 'rgba(56, 189, 248, 0.85)', inR);

    const drawCursor = (pos, fill, label) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 9, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.font = '700 10px Inter, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.textAlign = 'center';
      ctx.fillText(label, pos.x, pos.y - 14);
      ctx.restore();
    };

    drawCursor(bmtState.leftCursor, '#ffd154', 'WASD');
    drawCursor(bmtState.rightCursor, '#38bdf8', 'MOUSE');

    if (countdownText !== null) {
      ctx.save();
      ctx.fillStyle = 'rgba(10, 16, 28, 0.56)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 34px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(countdownText, W / 2, H / 2 - 10);
      ctx.font = '600 13px Inter, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.fillText('Left Hand on W A S D · Right Hand on Mouse', W / 2, H / 2 + 26);
      ctx.restore();
    }
  }

  function updateBmtTargets(tSec, roundIdx) {
    const speedScale = 1 + roundIdx * 0.22;
    const pA = bmtState.seedPhaseA;
    const pB = bmtState.seedPhaseB;

    bmtState.leftTarget.x = 164 + 104 * Math.sin(tSec * 0.95 * speedScale + pA) * Math.cos(tSec * 0.37 + pB);
    bmtState.leftTarget.y = 170 + 108 * Math.sin(tSec * 1.28 * speedScale + pB + 0.9);

    bmtState.rightTarget.x = 476 + 104 * Math.cos(tSec * 1.18 * speedScale + pB * 1.3);
    bmtState.rightTarget.y = 170 + 108 * Math.sin(tSec * 0.82 * speedScale + pA * 1.7 + 1.4) * Math.cos(tSec * 0.45);
  }

  function startBmtRound() {
    clearBmtTimers();
    if (bmtState.roundIndex >= bmtState.totalRounds) {
      finishBmtRun();
      return;
    }

    bmtState.phase = 'countdown';
    bmtState.roundElapsedMs = 0;
    bmtState.seedPhaseA = Math.random() * Math.PI * 2;
    bmtState.seedPhaseB = Math.random() * Math.PI * 2;
    updateBmtTargets(0, bmtState.roundIndex);
    bmtState.leftCursor.x = bmtState.leftTarget.x;
    bmtState.leftCursor.y = bmtState.leftTarget.y;
    bmtState.rightCursor.x = bmtState.rightTarget.x;
    bmtState.rightCursor.y = bmtState.rightTarget.y;

    bmtState.roundStats = {
      frames: 0,
      bothIn: 0,
      leftIn: 0,
      rightIn: 0,
      leftErrSum: 0,
      rightErrSum: 0
    };

    bmtRoundPill.textContent = `Round ${bmtState.roundIndex + 1} / ${bmtState.totalRounds}`;
    bmtTimerPill.textContent = `${(bmtState.roundDurationMs / 1000).toFixed(1)}s`;
    bmtLockPill.textContent = '0%';
    hideAllScreens();
    bmtScreenPlay.classList.remove('hidden');

    drawBmtFrame(`Round ${bmtState.roundIndex + 1} · 2`);
    scheduleBmtTimer(() => {
      if (activeTask !== 'bimanual' || bmtState.phase !== 'countdown') return;
      drawBmtFrame(`Round ${bmtState.roundIndex + 1} · 1`);
    }, 850);

    scheduleBmtTimer(() => {
      if (activeTask !== 'bimanual' || bmtState.phase !== 'countdown') return;
      bmtState.phase = 'play';
      bmtState.lastFrameTs = performance.now();
      const tick = (now) => {
        if (activeTask !== 'bimanual' || bmtState.phase !== 'play') return;
        const dtMs = Math.min(50, Math.max(0, now - bmtState.lastFrameTs));
        bmtState.lastFrameTs = now;
        bmtState.roundElapsedMs += dtMs;

        const dtSec = dtMs / 1000;
        const moveSpeed = 245;
        let dx = (bmtState.keys.d ? 1 : 0) - (bmtState.keys.a ? 1 : 0);
        let dy = (bmtState.keys.s ? 1 : 0) - (bmtState.keys.w ? 1 : 0);
        if (dx !== 0 && dy !== 0) {
          const inv = 1 / Math.SQRT2;
          dx *= inv;
          dy *= inv;
        }
        bmtState.leftCursor.x = Math.max(14, Math.min(310, bmtState.leftCursor.x + dx * moveSpeed * dtSec));
        bmtState.leftCursor.y = Math.max(14, Math.min(326, bmtState.leftCursor.y + dy * moveSpeed * dtSec));

        updateBmtTargets(bmtState.roundElapsedMs / 1000, bmtState.roundIndex);

        const dL = Math.hypot(bmtState.leftCursor.x - bmtState.leftTarget.x, bmtState.leftCursor.y - bmtState.leftTarget.y);
        const dR = Math.hypot(bmtState.rightCursor.x - bmtState.rightTarget.x, bmtState.rightCursor.y - bmtState.rightTarget.y);
        const inL = dL <= bmtState.targetRadius;
        const inR = dR <= bmtState.targetRadius;

        const st = bmtState.roundStats;
        st.frames += 1;
        if (inL) st.leftIn += 1;
        if (inR) st.rightIn += 1;
        if (inL && inR) st.bothIn += 1;
        st.leftErrSum += dL;
        st.rightErrSum += dR;

        const remSec = Math.max(0, (bmtState.roundDurationMs - bmtState.roundElapsedMs) / 1000);
        bmtTimerPill.textContent = `${remSec.toFixed(1)}s`;
        bmtLockPill.textContent = `${Math.round((st.bothIn / Math.max(1, st.frames)) * 100)}%`;

        drawBmtFrame(null);

        if (bmtState.roundElapsedMs >= bmtState.roundDurationMs) {
          bmtState.records.push(st);
          bmtState.roundIndex += 1;
          playChimpTone('pick', 8);
          startBmtRound();
          return;
        }

        bmtState.rafId = requestAnimationFrame(tick);
      };
      bmtState.rafId = requestAnimationFrame(tick);
    }, 1700);
  }

  function finishBmtRun() {
    clearBmtTimers();
    bmtState.phase = 'results';

    const totFrames = Math.max(1, bmtState.records.reduce((a, r) => a + r.frames, 0));
    const totBoth = bmtState.records.reduce((a, r) => a + r.bothIn, 0);
    const totLeft = bmtState.records.reduce((a, r) => a + r.leftIn, 0);
    const totRight = bmtState.records.reduce((a, r) => a + r.rightIn, 0);
    const meanLeftErr = bmtState.records.reduce((a, r) => a + r.leftErrSum, 0) / totFrames;
    const meanRightErr = bmtState.records.reduce((a, r) => a + r.rightErrSum, 0) / totFrames;
    const meanDualErr = (meanLeftErr + meanRightErr) / 2;

    const dualLockPct = (totBoth / totFrames) * 100;
    const leftPct = (totLeft / totFrames) * 100;
    const rightPct = (totRight / totFrames) * 100;

    const pct = null;

    bmtResLock.textContent = `${dualLockPct.toFixed(1)}%`;
    bmtResPercentile.textContent = 'N/A';
    bmtResErr.textContent = `${Math.round(meanDualErr)} px`;
    bmtResLeftPct.textContent = `${leftPct.toFixed(1)}%`;
    bmtResLeftErr.textContent = `${Math.round(meanLeftErr)} px`;
    bmtResRightPct.textContent = `${rightPct.toFixed(1)}%`;
    bmtResRightErr.textContent = `${Math.round(meanRightErr)} px`;

    recordTaskScore('bimanual', `${dualLockPct.toFixed(1)}% Dual Lock`, pct, dualLockPct, false);
    renderBmtStatsChart(null);

    hideAllScreens();
    bmtScreenResults.classList.remove('hidden');
    bmtRunAgainBtn.focus();
  }

  function startNewBmtRun() {
    clearBmtTimers();
    bmtState.roundIndex = 0;
    bmtState.records = [];
    bmtState.keys = { w: false, a: false, s: false, d: false };
    startBmtRound();
  }

  function resetBmtToStart() {
    clearBmtTimers();
    bmtState.phase = 'start';
    bmtState.roundIndex = 0;
    bmtState.records = [];
    bmtState.keys = { w: false, a: false, s: false, d: false };
    hideAllScreens();
    bmtScreenStart.classList.remove('hidden');
  }

  /* =========================================================
     PROBABILISTIC REVERSAL LEARNING (PRL) IMPLEMENTATION
     ========================================================= */
  const PRL_STIMULI = [
    { glyph: '◆', name: 'Amber Prism', color: '#ffd154' },
    { glyph: '●', name: 'Cyan Orb', color: '#38bdf8' }
  ];

  function runNextPrlTrial() {
    clearPrlTimers();
    if (prlState.trialIndex >= prlState.totalTrials) {
      finishPrlRun();
      return;
    }

    if (prlState.reversalTrials.includes(prlState.trialIndex)) {
      prlState.highStim = 1 - prlState.highStim;
    }

    const swapSides = Math.random() < 0.5;
    prlState.leftStim = swapSides ? 1 : 0;
    prlState.rightStim = swapSides ? 0 : 1;
    prlState.phase = 'choice';

    const sL = PRL_STIMULI[prlState.leftStim];
    const sR = PRL_STIMULI[prlState.rightStim];

    prlLeftGlyph.textContent = sL.glyph;
    prlLeftGlyph.style.color = sL.color;
    prlLeftName.textContent = sL.name;
    prlRightGlyph.textContent = sR.glyph;
    prlRightGlyph.style.color = sR.color;
    prlRightName.textContent = sR.name;

    prlLeftBtn.disabled = false;
    prlRightBtn.disabled = false;
    prlLeftBtn.classList.remove('win-flash', 'loss-flash');
    prlRightBtn.classList.remove('win-flash', 'loss-flash');

    prlTrialPill.textContent = `Trial ${prlState.trialIndex + 1} / ${prlState.totalTrials}`;
    prlPointsPill.textContent = prlState.points >= 0 ? `+${prlState.points}` : String(prlState.points);
    prlFeedbackBanner.textContent = 'Choose the higher-value symbol';
    prlFeedbackBanner.className = 'prl-feedback-banner';

    hideAllScreens();
    prlScreenPlay.classList.remove('hidden');
  }

  function handlePrlChoice(side) {
    if (activeTask !== 'prl' || prlState.phase !== 'choice') return;
    prlState.phase = 'feedback';
    prlLeftBtn.disabled = true;
    prlRightBtn.disabled = true;

    const chosenStim = side === 'left' ? prlState.leftStim : prlState.rightStim;
    const isOptimal = chosenStim === prlState.highStim;
    const winProb = isOptimal ? 0.8 : 0.2;
    const isWin = Math.random() < winProb;

    prlState.points += isWin ? 10 : -10;
    prlPointsPill.textContent = prlState.points >= 0 ? `+${prlState.points}` : String(prlState.points);

    const chosenBtn = side === 'left' ? prlLeftBtn : prlRightBtn;
    chosenBtn.classList.add(isWin ? 'win-flash' : 'loss-flash');

    prlFeedbackBanner.textContent = isWin ? '+10 pts · Reward!' : '−10 pts · Loss';
    prlFeedbackBanner.className = `prl-feedback-banner ${isWin ? 'win' : 'loss'}`;
    playChimpTone(isWin ? 'pick' : 'error', isWin ? 8 : 3);

    prlState.records.push({
      trialIndex: prlState.trialIndex,
      highStim: prlState.highStim,
      chosenStim,
      isOptimal,
      isWin
    });

    schedulePrlTimer(() => {
      if (activeTask !== 'prl') return;
      prlState.trialIndex += 1;
      runNextPrlTrial();
    }, 560);
  }

  function finishPrlRun() {
    clearPrlTimers();
    prlState.phase = 'results';

    const total = Math.max(1, prlState.records.length);
    const optCount = prlState.records.filter((r) => r.isOptimal).length;
    const optPct = (optCount / total) * 100;

    // Perseverative errors: consecutive non-optimal choices immediately following each reversal
    let persevErrors = 0;
    let reversalsCleared = 0;
    prlState.reversalTrials.forEach((revIdx) => {
      let postStreak = 0;
      let switchedAfterRev = false;
      for (let i = revIdx; i < prlState.records.length && i < revIdx + 12; i++) {
        const rec = prlState.records[i];
        if (!rec.isOptimal && !switchedAfterRev) {
          postStreak += 1;
        } else if (rec.isOptimal) {
          switchedAfterRev = true;
        }
      }
      persevErrors += Math.max(0, postStreak - 1);
      if (switchedAfterRev) reversalsCleared += 1;
    });

    let winOpportunities = 0;
    let winStays = 0;
    let lossOpportunities = 0;
    let loseShifts = 0;
    for (let i = 1; i < prlState.records.length; i++) {
      const prev = prlState.records[i - 1];
      const curr = prlState.records[i];
      if (prev.isWin) {
        winOpportunities += 1;
        if (curr.chosenStim === prev.chosenStim) winStays += 1;
      } else {
        lossOpportunities += 1;
        if (curr.chosenStim !== prev.chosenStim) loseShifts += 1;
      }
    }

    const winStayPct = winOpportunities > 0 ? (winStays / winOpportunities) * 100 : 0;
    const loseShiftPct = lossOpportunities > 0 ? (loseShifts / lossOpportunities) * 100 : 0;

    const revCount = Math.max(1, prlState.reversalTrials.length);
    const avgPersevPerRev = persevErrors / revCount;

    // 2-state Bayesian ideal-observer benchmark on the exact same trial schedule (80/20 contingency)
    const hazard = prlState.reversalTrials.length / total;
    const pWinOpt = 0.8;
    const pWinSub = 0.2;
    let belief0 = 0.5; // P(stim 0 is currently optimal)
    let bayesOptCount = 0;
    for (let i = 0; i < prlState.records.length; i++) {
      const rec = prlState.records[i];
      // Reconstruct which stimulus was truly optimal on this trial
      const trueOptStim = rec.isOptimal ? rec.chosenStim : (1 - rec.chosenStim);
      // Ideal observer chooses the higher-belief stimulus
      const agentChoice = belief0 >= 0.5 ? 0 : 1;
      if (agentChoice === trueOptStim) bayesOptCount += 1;

      // Simulate reward draw expectation using the player's actual outcome if agent matched,
      // else expected value under the true contingency (deterministic Bayes-optimal average)
      const pOutcomeGiven0 = trueOptStim === 0 ? pWinOpt : pWinSub;
      const obsIsWin = agentChoice === rec.chosenStim ? rec.isWin : (Math.random() < (agentChoice === trueOptStim ? pWinOpt : pWinSub));
      const lik0 = agentChoice === 0
        ? (obsIsWin ? pWinOpt : 1 - pWinOpt)
        : (obsIsWin ? pWinSub : 1 - pWinSub);
      const lik1 = agentChoice === 1
        ? (obsIsWin ? pWinOpt : 1 - pWinOpt)
        : (obsIsWin ? pWinSub : 1 - pWinSub);
      const post0 = belief0 * lik0;
      const post1 = (1 - belief0) * lik1;
      const denom = post0 + post1 || 1;
      const updated0 = post0 / denom;
      // Transition step with reversal hazard rate
      belief0 = updated0 * (1 - hazard) + (1 - updated0) * hazard;
      void pOutcomeGiven0;
    }
    const bayesCeilingPct = Math.max(optPct, (bayesOptCount / total) * 100);
    const gapToIdeal = optPct - bayesCeilingPct;

    prlResOpt.textContent = `${optPct.toFixed(1)}%`;
    prlResPercentile.textContent = `${bayesCeilingPct.toFixed(1)}%`;
    prlResPoints.textContent = `${reversalsCleared} / ${prlState.reversalTrials.length}`;
    prlResPersev.textContent = `${persevErrors} (avg ${avgPersevPerRev.toFixed(1)} / flip)`;
    prlResReversals.textContent = `${reversalsCleared} / ${prlState.reversalTrials.length}`;
    prlResWinStay.textContent = `${winStayPct.toFixed(1)}%`;
    prlResLoseShift.textContent = `${loseShiftPct.toFixed(1)}%`;

    const profileCard = document.getElementById('prl-profile-card');
    if (profileCard) {
      const persevClass = avgPersevPerRev <= 2.5 ? 'good' : avgPersevPerRev <= 4.0 ? 'warn' : 'bad';
      const persevTag = avgPersevPerRev <= 2.5 ? 'Optimal / Flexible' : avgPersevPerRev <= 4.0 ? 'Mild Perseveration' : 'High Perseveration';
      const stratClass = loseShiftPct <= 40 ? 'good' : loseShiftPct <= 60 ? 'warn' : 'bad';
      const stratTag = loseShiftPct <= 40 ? 'Steady (Noise-Tolerant)' : loseShiftPct <= 60 ? 'Moderate Lose-Shift' : 'Noise-Sensitive (High Lose-Shift)';
      const idealTag = gapToIdeal >= -5 ? 'Near-Optimal' : `${gapToIdeal.toFixed(1)}% vs Ideal`;
      profileCard.innerHTML = `
        <div class="brag-rating-left">
          <span class="brag-rating-kicker">vs Bayesian Ideal</span>
          <span class="brag-rating-score">${optPct.toFixed(0)}% <small>/ ${bayesCeilingPct.toFixed(0)}%</small></span>
        </div>
        <div class="brag-rating-badges">
          <span class="brag-badge ${persevClass}">${persevTag} (${avgPersevPerRev.toFixed(1)}/flip)</span>
          <span class="brag-badge ${stratClass}">${stratTag}</span>
          <span class="brag-badge ${gapToIdeal >= -5 ? 'good' : 'warn'}">${idealTag}</span>
        </div>
      `;
      profileCard.classList.remove('hidden');
    }

    recordTaskScore('prl', `${optPct.toFixed(1)}% (${reversalsCleared}/${prlState.reversalTrials.length} rev)`, null, optPct, false);
    renderPrlStatsChart(Math.round(optPct));

    hideAllScreens();
    prlScreenResults.classList.remove('hidden');
    prlRunAgainBtn.focus();
  }

  function startNewPrlRun() {
    clearPrlTimers();
    prlState.trialIndex = 0;
    prlState.highStim = Math.random() < 0.5 ? 0 : 1;
    prlState.points = 0;
    prlState.records = [];
    runNextPrlTrial();
  }

  function resetPrlToStart() {
    clearPrlTimers();
    prlState.phase = 'start';
    prlState.trialIndex = 0;
    prlState.points = 0;
    prlState.records = [];
    hideAllScreens();
    prlScreenStart.classList.remove('hidden');
  }

  /* =========================================================
     INSPECTION TIME (IT) IMPLEMENTATION
     ========================================================= */
  function renderItPiStimulus(longerSide) {
    if (!itStimulusSvg) return;
    const leftY2 = longerSide === 'left' ? 150 : 90;
    const rightY2 = longerSide === 'right' ? 150 : 90;
    itStimulusSvg.innerHTML = `
      <line x1="42" y1="24" x2="138" y2="24" stroke="#ffd154" stroke-width="8" stroke-linecap="round"/>
      <line x1="50" y1="24" x2="50" y2="${leftY2}" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
      <line x1="130" y1="24" x2="130" y2="${rightY2}" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
    `;
  }

  function detectItDisplayHz() {
    const hzPill = document.getElementById('it-hz-pill');
    if (hzPill) hzPill.textContent = 'Display: Measuring Hz...';
    const deltas = [];
    let lastTs = 0;
    const sample = (now) => {
      if (lastTs > 0) {
        const dt = now - lastTs;
        if (dt > 2 && dt < 50) deltas.push(dt);
      }
      lastTs = now;
      if (deltas.length < 18) {
        requestAnimationFrame(sample);
        return;
      }
      deltas.sort((a, b) => a - b);
      const med = deltas[Math.floor(deltas.length / 2)] || 16.67;
      itState.frameMs = med;
      const rawHz = 1000 / med;
      const common = [60, 75, 90, 120, 144, 165, 240];
      const snapped = common.reduce((best, c) => (Math.abs(c - rawHz) < Math.abs(best - rawHz) ? c : best), common[0]);
      const displayHz = Math.abs(snapped - rawHz) <= 6 ? snapped : Math.round(rawHz);
      if (hzPill) {
        hzPill.innerHTML = `Display: <strong style="color:${displayHz >= 100 ? '#34d399' : 'var(--accent-highlight)'};">${displayHz} Hz</strong> (~${med.toFixed(1)} ms/frame)`;
      }
    };
    requestAnimationFrame(sample);
  }

  function runNextItTrial() {
    clearItTimers();
    if (itState.trialIndex >= itState.totalTrials) {
      finishItRun();
      return;
    }

    itState.phase = 'fixation';
    itState.longerSide = Math.random() < 0.5 ? 'left' : 'right';
    renderItPiStimulus(itState.longerSide);

    itTrialPill.textContent = `Trial ${itState.trialIndex + 1} / ${itState.totalTrials}`;
    itSoaPill.textContent = `${itState.soaMs} ms`;
    itFixation.classList.remove('hidden');
    itStimulusSvg.classList.add('hidden');
    itMaskSvg.classList.add('hidden');
    itPromptKicker.style.visibility = 'hidden';
    itChoiceRow.style.visibility = 'hidden';

    hideAllScreens();
    itScreenPlay.classList.remove('hidden');

    scheduleItTimer(() => {
      if (activeTask !== 'inspectiontime' || itState.phase !== 'fixation') return;
      itState.rafId = requestAnimationFrame((flashStartTs) => {
        if (activeTask !== 'inspectiontime' || itState.phase !== 'fixation') return;
        itState.phase = 'flash';
        itFixation.classList.add('hidden');
        itStimulusSvg.classList.remove('hidden');

        const waitMaskFrame = (now) => {
          if (activeTask !== 'inspectiontime' || itState.phase !== 'flash') return;
          const elapsed = now - flashStartTs;
          if (elapsed + itState.frameMs * 0.4 < itState.soaMs) {
            itState.rafId = requestAnimationFrame(waitMaskFrame);
            return;
          }
          itState.rafId = null;
          itState.phase = 'mask';
          itStimulusSvg.classList.add('hidden');
          itMaskSvg.classList.remove('hidden');
          itState.lastActualSoaMs = Math.max(1, Math.round(elapsed));
          itSoaPill.textContent = `${itState.lastActualSoaMs} ms (target ${itState.soaMs})`;

          scheduleItTimer(() => {
            if (activeTask !== 'inspectiontime' || itState.phase !== 'mask') return;
            itState.phase = 'respond';
            itMaskSvg.classList.add('hidden');
            itPromptKicker.style.visibility = 'visible';
            itChoiceRow.style.visibility = 'visible';
          }, 350);
        };
        itState.rafId = requestAnimationFrame(waitMaskFrame);
      });
    }, 500);
  }

  function handleItChoice(side) {
    if (activeTask !== 'inspectiontime' || itState.phase !== 'respond') return;
    itState.phase = 'transition';
    itPromptKicker.style.visibility = 'hidden';
    itChoiceRow.style.visibility = 'hidden';

    const correct = side === itState.longerSide;
    const usedSoa = itState.soaMs;
    const actualSoa = itState.lastActualSoaMs || usedSoa;
    playChimpTone(correct ? 'pick' : 'error', correct ? 7 : 3);

    itState.records.push({
      soaMs: actualSoa,
      correct
    });

    const step = itState.reversals.length < 2 ? 20 : itState.reversals.length < 5 ? 10 : 5;
    if (correct) {
      itState.streakCorrect += 1;
      if (itState.streakCorrect >= 2) {
        itState.streakCorrect = 0;
        if (itState.lastDir === 'up') {
          itState.reversals.push(actualSoa);
        }
        itState.lastDir = 'down';
        itState.soaMs = Math.max(4, usedSoa - step);
      }
    } else {
      itState.streakCorrect = 0;
      if (itState.lastDir === 'down') {
        itState.reversals.push(actualSoa);
      }
      itState.lastDir = 'up';
      itState.soaMs = Math.min(240, usedSoa + step);
    }

    itState.trialIndex += 1;
    scheduleItTimer(() => {
      if (activeTask !== 'inspectiontime') return;
      runNextItTrial();
    }, 180);
  }

  function finishItRun() {
    clearItTimers();
    itState.phase = 'results';

    const total = Math.max(1, itState.records.length);
    const correctRecs = itState.records.filter((r) => r.correct);
    const accPct = (correctRecs.length / total) * 100;
    const minSoa = correctRecs.length > 0 ? Math.min(...correctRecs.map((r) => r.soaMs)) : itState.soaMs;

    let thresholdMs;
    if (itState.reversals.length >= 2) {
      const tail = itState.reversals.slice(-6);
      thresholdMs = Math.round(tail.reduce((a, b) => a + b, 0) / tail.length);
    } else {
      const tail = itState.records.slice(-8);
      thresholdMs = Math.round(tail.reduce((a, r) => a + r.soaMs, 0) / Math.max(1, tail.length));
    }

    const pct = computeLowerIsBetterPercentile(inspectionTimeCounts, thresholdMs, 15, 8);

    itResThreshold.textContent = `${thresholdMs} ms`;
    itResPercentile.innerHTML = formatPercentileHtml(pct, thresholdMs < 23);
    itResAccuracy.textContent = `${accPct.toFixed(1)}%`;
    itResMinSoa.textContent = `${minSoa} ms`;
    itResReversals.textContent = String(itState.reversals.length);

    recordTaskScore('inspectiontime', `${thresholdMs} ms IT`, pct, thresholdMs, true);
    renderItStatsChart(thresholdMs);

    hideAllScreens();
    itScreenResults.classList.remove('hidden');
    itRunAgainBtn.focus();
  }

  function startNewItRun() {
    clearItTimers();
    itState.trialIndex = 0;
    itState.soaMs = 120;
    itState.streakCorrect = 0;
    itState.lastDir = null;
    itState.reversals = [];
    itState.records = [];
    runNextItTrial();
  }

  function resetItToStart() {
    clearItTimers();
    itState.phase = 'start';
    itState.trialIndex = 0;
    itState.soaMs = 120;
    itState.records = [];
    hideAllScreens();
    itScreenStart.classList.remove('hidden');
    detectItDisplayHz();
  }

  /* =========================================================
     SUBITIZING & ENUMERATION IMPLEMENTATION
     ========================================================= */
  const SE_MODES = {
    standard: { label: 'Standard Flash (250 ms)', pill: '250 ms', exposureMs: 250, untimed: false },
    speed: { label: 'Speed Flash (150 ms)', pill: '150 ms', exposureMs: 150, untimed: false },
    untimed: { label: 'Untimed Count', pill: 'Untimed', exposureMs: 0, untimed: true }
  };
  const SE_MAX_TRIALS = 18;
  const SE_MAX_MISSES = 3;
  const SE_FIXATION_MS = 500;
  const SE_MASK_MS = 100;
  const SE_MAX_N = 30;

  const seState = {
    phase: 'start',
    mode: 'standard',
    currentN: 3,
    trialQueue: [],
    streakCorrect: 0,
    misses: 0,
    trialIndex: 0,
    paintOnsetMs: 0,
    records: [],
    rafId: null,
    timerId: null
  };

  function getSeDotRange() {
    let minD = parseInt(seMinDotsInput ? seMinDotsInput.value : '2', 10);
    let maxD = parseInt(seMaxDotsInput ? seMaxDotsInput.value : '14', 10);
    if (!Number.isFinite(minD)) minD = 2;
    if (!Number.isFinite(maxD)) maxD = 14;
    minD = Math.max(1, Math.min(150, minD));
    maxD = Math.max(1, Math.min(150, maxD));
    if (minD > maxD) {
      const tmp = minD;
      minD = maxD;
      maxD = tmp;
    }
    return { min: minD, max: maxD };
  }

  function saveSeDotRange() {
    const r = getSeDotRange();
    if (seMinDotsInput) seMinDotsInput.value = String(r.min);
    if (seMaxDotsInput) seMaxDotsInput.value = String(r.max);
    try {
      localStorage.setItem('cognitive_tasks_se_range_v1', JSON.stringify(r));
    } catch (e) {}
  }

  try {
    const savedSeRange = JSON.parse(localStorage.getItem('cognitive_tasks_se_range_v1') || 'null');
    if (savedSeRange && Number.isFinite(savedSeRange.min) && Number.isFinite(savedSeRange.max)) {
      if (seMinDotsInput) seMinDotsInput.value = String(Math.max(1, Math.min(150, savedSeRange.min)));
      if (seMaxDotsInput) seMaxDotsInput.value = String(Math.max(1, Math.min(150, savedSeRange.max)));
    }
  } catch (e) {}

  function buildSeTrialQueue() {
    const { min, max } = getSeDotRange();
    const isDefault = min === 2 && max === 14;
    let pool;
    if (isDefault) {
      pool = [2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 10, 11, 12, 14];
    } else {
      pool = [];
      for (let i = 0; i < SE_MAX_TRIALS; i++) {
        const val = min === max
          ? min
          : Math.round(min + ((max - min) * i) / (SE_MAX_TRIALS - 1));
        pool.push(val);
      }
    }
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, SE_MAX_TRIALS);
  }

  function clearSeTimers() {
    if (seState.rafId !== null) {
      cancelAnimationFrame(seState.rafId);
      seState.rafId = null;
    }
    if (seState.timerId !== null) {
      clearTimeout(seState.timerId);
      seState.timerId = null;
    }
  }

  function updateSeHud() {
    const modeCfg = SE_MODES[seState.mode];
    if (seTrialPill) {
      seTrialPill.textContent = `Trial ${Math.min(seState.trialIndex + 1, SE_MAX_TRIALS)} / ${SE_MAX_TRIALS}`;
    }
    if (seModePill) seModePill.textContent = modeCfg.pill;
    if (seCorrectPill) {
      const exactCount = seState.records.filter((r) => r.correct).length;
      seCorrectPill.textContent = String(exactCount);
    }
  }

  function drawSeDots(count) {
    if (!seDotLayer) return;
    const stageW = seDotLayer.clientWidth || seDotLayer.parentElement?.clientWidth || 320;
    const stageH = seDotLayer.clientHeight || seDotLayer.parentElement?.clientHeight || 280;
    seDotLayer.innerHTML = '';

    // Keep full stage space for higher counts so balls never get crammed; vary gently for smaller counts
    const minScale = count <= 14 ? 0.68 : count <= 30 ? 0.85 : 0.94;
    const areaScale = minScale + Math.random() * (0.98 - minScale);
    const boxW = Math.round(stageW * areaScale);
    const boxH = Math.round(stageH * areaScale);
    const offsetX = Math.round((stageW - boxW) * (0.2 + Math.random() * 0.6));
    const offsetY = Math.round((stageH - boxH) * (0.2 + Math.random() * 0.6));

    // Subtle bounding box frame
    const boundsEl = document.createElement('div');
    boundsEl.className = 'se-dot-bounds';
    boundsEl.style.left = `${offsetX}px`;
    boundsEl.style.top = `${offsetY}px`;
    boundsEl.style.width = `${boxW}px`;
    boundsEl.style.height = `${boxH}px`;
    seDotLayer.appendChild(boundsEl);

    // Scale base radius and gap when N is high so placement fits cleanly on mobile and desktop
    const baseR = count <= 10 ? 9 : count <= 18 ? 7.5 : count <= 35 ? 6 : count <= 65 ? 4.8 : 3.8;
    const minGap = count <= 12 ? 7 : count <= 35 ? 4 : 2.5;
    const dots = [];

    for (let i = 0; i < count; i++) {
      // Anti-cheat: randomize individual dot radius slightly
      const r = baseR * (0.76 + Math.random() * 0.48);
      let placed = false;
      for (let attempt = 0; attempt < 240; attempt++) {
        const x = offsetX + r + 4 + Math.random() * Math.max(10, boxW - 2 * r - 8);
        const y = offsetY + r + 4 + Math.random() * Math.max(10, boxH - 2 * r - 8);
        let overlaps = false;
        for (let j = 0; j < dots.length; j++) {
          const d = dots[j];
          const dx = x - d.x;
          const dy = y - d.y;
          const minDist = r + d.r + minGap;
          if (dx * dx + dy * dy < minDist * minDist) {
            overlaps = true;
            break;
          }
        }
        if (!overlaps) {
          dots.push({ x, y, r });
          placed = true;
          break;
        }
      }
      if (!placed) {
        dots.push({
          x: offsetX + r + 4 + Math.random() * Math.max(10, boxW - 2 * r - 8),
          y: offsetY + r + 4 + Math.random() * Math.max(10, boxH - 2 * r - 8),
          r
        });
      }
    }

    const frag = document.createDocumentFragment();
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      const dotEl = document.createElement('div');
      dotEl.className = 'se-dot';
      dotEl.style.left = `${d.x}px`;
      dotEl.style.top = `${d.y}px`;
      dotEl.style.width = `${d.r * 2}px`;
      dotEl.style.height = `${d.r * 2}px`;
      frag.appendChild(dotEl);
    }
    seDotLayer.appendChild(frag);
  }

  function showSePrompt() {
    seState.phase = 'respond';
    if (seMaskLayer) seMaskLayer.classList.remove('is-visible');
    if (seInputWrap) seInputWrap.style.visibility = 'visible';
    if (seAnswerInput) {
      seAnswerInput.value = '';
      seAnswerInput.disabled = false;
      seAnswerInput.focus({ preventScroll: true });
    }
    if (seFeedbackLine) {
      seFeedbackLine.textContent = '';
      seFeedbackLine.className = 'se-feedback-line';
    }
  }

  function runSeTrial() {
    clearSeTimers();
    if (activeTask !== 'subitizing') return;
    updateSeHud();

    const modeCfg = SE_MODES[seState.mode];
    seState.phase = 'fixation';
    if (seFixation) seFixation.style.visibility = 'visible';
    if (seDotLayer) seDotLayer.classList.remove('is-visible');
    if (seMaskLayer) seMaskLayer.classList.remove('is-visible');
    if (seInputWrap) seInputWrap.style.visibility = 'hidden';
    if (seFeedbackLine) {
      seFeedbackLine.textContent = '';
      seFeedbackLine.className = 'se-feedback-line';
    }

    // Pre-build raw dot elements before flash onset so display is instantaneous
    seState.currentN = seState.trialQueue[seState.trialIndex] ?? (2 + Math.floor(Math.random() * 11));
    drawSeDots(seState.currentN);

    seState.timerId = setTimeout(() => {
      if (activeTask !== 'subitizing' || seState.phase !== 'fixation') return;
      seState.phase = 'flash';
      if (seFixation) seFixation.style.visibility = 'hidden';
      if (seDotLayer) seDotLayer.classList.add('is-visible');

      seState.rafId = requestAnimationFrame((onsetTs) => {
        seState.paintOnsetMs = performance.now();

        if (modeCfg.untimed) {
          seState.rafId = null;
          showSePrompt();
          return;
        }

        const tickFlash = (nowTs) => {
          if (activeTask !== 'subitizing' || seState.phase !== 'flash') return;
          if (nowTs - onsetTs >= modeCfg.exposureMs) {
            seState.phase = 'mask';
            if (seDotLayer) seDotLayer.classList.remove('is-visible');
            if (seMaskLayer) seMaskLayer.classList.add('is-visible');

            const maskStart = nowTs;
            const tickMask = (mTs) => {
              if (activeTask !== 'subitizing' || seState.phase !== 'mask') return;
              if (mTs - maskStart >= SE_MASK_MS) {
                seState.rafId = null;
                showSePrompt();
              } else {
                seState.rafId = requestAnimationFrame(tickMask);
              }
            };
            seState.rafId = requestAnimationFrame(tickMask);
          } else {
            seState.rafId = requestAnimationFrame(tickFlash);
          }
        };
        seState.rafId = requestAnimationFrame(tickFlash);
      });
    }, SE_FIXATION_MS);
  }

  function finishSeSession() {
    clearSeTimers();
    seState.phase = 'results';
    hideAllScreens();
    if (seScreenResults) seScreenResults.classList.remove('hidden');

    const recs = seState.records;
    const total = recs.length;
    const exactCount = recs.filter((r) => r.correct).length;
    const accPct = total > 0 ? (exactCount / total) * 100 : 0;

    // Max Exact Span: highest N answered accurately at least twice (fallback: once exact, else 0)
    const correctByN = {};
    recs.forEach((r) => {
      if (r.correct) correctByN[r.actual] = (correctByN[r.actual] || 0) + 1;
    });
    const twiceCorrectNs = Object.keys(correctByN)
      .map(Number)
      .filter((n) => correctByN[n] >= 2);
    const onceCorrectNs = Object.keys(correctByN).map(Number);
    const maxExactSpan = twiceCorrectNs.length > 0
      ? Math.max(...twiceCorrectNs)
      : onceCorrectNs.length > 0
        ? Math.max(...onceCorrectNs)
        : 0;

    // Weber-style Mean Error % for N >= 5
    const largeRecs = recs.filter((r) => r.actual >= 5);
    const meanWeber = largeRecs.length > 0
      ? largeRecs.reduce((sum, r) => sum + (Math.abs(r.guess - r.actual) / r.actual) * 100, 0) / largeRecs.length
      : null;

    // Subitizing vs Enumeration RT (ms/item) and overall Mean RT
    const modeCfg = SE_MODES[seState.mode];
    const validRtRecs = recs.filter((r) => Number.isFinite(r.rtMs));
    const subRecs = validRtRecs.filter((r) => r.actual <= 4);
    const enumRecs = validRtRecs.filter((r) => r.actual >= 5);

    const meanRtMs = validRtRecs.length > 0
      ? validRtRecs.reduce((s, r) => s + r.rtMs, 0) / validRtRecs.length
      : null;
    const meanMsPerItem = validRtRecs.length > 0
      ? validRtRecs.reduce((s, r) => s + r.rtMs / r.actual, 0) / validRtRecs.length
      : null;
    const subMsPerItem = subRecs.length > 0
      ? subRecs.reduce((s, r) => s + r.rtMs / r.actual, 0) / subRecs.length
      : null;
    const enumMsPerItem = enumRecs.length > 0
      ? enumRecs.reduce((s, r) => s + r.rtMs / r.actual, 0) / enumRecs.length
      : null;

    if (modeCfg.untimed) {
      if (seResPrimaryLabel) seResPrimaryLabel.textContent = 'Mean RT / Item';
      if (seResSpan) seResSpan.textContent = meanMsPerItem !== null ? `${Math.round(meanMsPerItem)} ms` : 'N/A';
    } else {
      if (seResPrimaryLabel) seResPrimaryLabel.textContent = 'Max Exact Span';
      if (seResSpan) seResSpan.textContent = String(maxExactSpan);
    }

    if (seResAccuracy) seResAccuracy.textContent = `${accPct.toFixed(1)}%`;
    if (seResPercentile) seResPercentile.textContent = 'N/A';
    if (seResMode) seResMode.textContent = modeCfg.label;
    if (seResRange) {
      const rng = getSeDotRange();
      seResRange.textContent = `${rng.min}–${rng.max} dots`;
    }
    if (seResWeber) seResWeber.textContent = meanWeber !== null ? `${meanWeber.toFixed(1)}%` : 'N/A';
    if (seResTrials) seResTrials.textContent = String(total);
    if (seResRtSub) seResRtSub.textContent = subMsPerItem !== null ? `${Math.round(subMsPerItem)} ms/item` : 'N/A';
    if (seResRtEnum) seResRtEnum.textContent = enumMsPerItem !== null ? `${Math.round(enumMsPerItem)} ms/item` : 'N/A';
    if (seResRtMean) seResRtMean.textContent = meanRtMs !== null ? `${Math.round(meanRtMs)} ms` : 'N/A';

    renderSeRtChart(recs);

    if (modeCfg.untimed && meanMsPerItem !== null) {
      const rounded = Math.round(meanMsPerItem);
      recordTaskScore('subitizing', `${rounded} ms/item (Untimed)`, null, null, true);
    } else {
      const modeTag = seState.mode === 'speed' ? '150 ms' : '250 ms';
      recordTaskScore('subitizing', `Span ${maxExactSpan} (${modeTag})`, null, maxExactSpan, false);
    }
  }

  function renderSeRtChart(recs) {
    if (!seRtChart) return;
    const byN = {};
    recs.forEach((r) => {
      if (!Number.isFinite(r.rtMs)) return;
      if (!byN[r.actual]) byN[r.actual] = [];
      byN[r.actual].push(r.rtMs);
    });
    const keys = Object.keys(byN).map(Number).sort((a, b) => a - b);
    if (keys.length === 0) {
      seRtChart.innerHTML = '<span style="color:var(--text-secondary);font-size:0.85rem;">No timing data</span>';
      return;
    }
    const avgs = keys.map((n) => byN[n].reduce((a, b) => a + b, 0) / byN[n].length);
    const maxMs = Math.max(...avgs, 400);
    const minMs = 0;
    const range = Math.max(1, maxMs - minMs);

    const w = 540;
    const h = 155;
    const padL = 32;
    const padR = 32;
    const padT = 32;
    const padB = 30;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const pts = keys.map((n, i) => {
      const x = keys.length === 1
        ? padL + plotW / 2
        : padL + (i / (keys.length - 1)) * plotW;
      const y = padT + plotH - ((avgs[i] - minMs) / range) * plotH;
      return { n, val: avgs[i], x, y };
    });

    const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const nodes = pts.map((p) => {
      const color = p.n <= 4 ? '#38bdf8' : '#ff7b72';
      return `
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="${color}" stroke="#0f172a" stroke-width="1.5"/>
        <text x="${p.x.toFixed(1)}" y="${(p.y - 10).toFixed(1)}" fill="#f8fafc" font-size="10" font-weight="700" text-anchor="middle">${Math.round(p.val)} ms</text>
        <text x="${p.x.toFixed(1)}" y="${h - 8}" fill="#94a3b8" font-size="10.5" text-anchor="middle">${p.n}</text>
      `;
    }).join('');

    seRtChart.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Average time in ms by dot count">
        <line x1="${padL}" y1="${padT}" x2="${w - padR}" y2="${padT}" stroke="rgba(255,255,255,0.12)" stroke-dasharray="4 4" stroke-width="1"/>
        <text x="${w - padR}" y="${padT - 6}" fill="#94a3b8" font-size="9" text-anchor="end">Max (${Math.round(maxMs)} ms)</text>
        <path d="${linePath}" fill="none" stroke="#ff7b72" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
        ${nodes}
      </svg>
    `;
  }

  function handleSeSubmit(e) {
    if (e) e.preventDefault();
    if (activeTask !== 'subitizing' || seState.phase !== 'respond') return;
    const raw = seAnswerInput ? seAnswerInput.value.trim() : '';
    const guess = parseInt(raw, 10);
    if (!Number.isFinite(guess) || guess < 1) return;

    const rtMs = Math.max(0, performance.now() - seState.paintOnsetMs);
    const actual = seState.currentN;
    const correct = guess === actual;

    seState.records.push({ actual, guess, correct, rtMs });
    seState.trialIndex += 1;
    seState.phase = 'feedback';

    if (seAnswerInput) seAnswerInput.disabled = true;
    if (seDotLayer) seDotLayer.classList.remove('is-visible');

    if (correct) {
      playChimpTone('correct');
      seState.streakCorrect += 1;
      if (seFeedbackLine) {
        seFeedbackLine.textContent = `Exact! (${actual})`;
        seFeedbackLine.className = 'se-feedback-line is-correct';
      }
    } else {
      playChimpTone('wrong');
      seState.misses += 1;
      seState.streakCorrect = 0;
      if (seFeedbackLine) {
        seFeedbackLine.textContent = `Actual: ${actual} (you typed ${guess})`;
        seFeedbackLine.className = 'se-feedback-line is-wrong';
      }
    }

    updateSeHud();

    const shouldStop = seState.trialIndex >= SE_MAX_TRIALS;
    seState.timerId = setTimeout(() => {
      if (shouldStop) {
        finishSeSession();
      } else {
        runSeTrial();
      }
    }, 650);
  }

  function startSeTest() {
    clearSeTimers();
    seState.phase = 'fixation';
    seState.trialQueue = buildSeTrialQueue();
    seState.currentN = seState.trialQueue[0];
    seState.streakCorrect = 0;
    seState.misses = 0;
    seState.trialIndex = 0;
    seState.records = [];
    hideAllScreens();
    if (seScreenPlay) seScreenPlay.classList.remove('hidden');
    runSeTrial();
  }

  function resetSeToStart() {
    clearSeTimers();
    seState.phase = 'start';
    seState.currentN = 3;
    seState.streakCorrect = 0;
    seState.misses = 0;
    seState.trialIndex = 0;
    seState.records = [];
    hideAllScreens();
    if (seScreenStart) seScreenStart.classList.remove('hidden');
  }

  if (seModeSelector) {
    seModeSelector.querySelectorAll('.se-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-mode');
        if (!mode || !SE_MODES[mode]) return;
        seState.mode = mode;
        seModeSelector.querySelectorAll('.se-mode-btn').forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-checked', String(isActive));
        });
      });
    });
  }
  if (seMinDotsInput) seMinDotsInput.addEventListener('change', saveSeDotRange);
  if (seMaxDotsInput) seMaxDotsInput.addEventListener('change', saveSeDotRange);
  if (seStartBtn) seStartBtn.addEventListener('click', startSeTest);
  if (seRunAgainBtn) seRunAgainBtn.addEventListener('click', startSeTest);
  if (seInputForm) seInputForm.addEventListener('submit', handleSeSubmit);

  /* =========================================================
     ATTENTIONAL BLINK (RSVP) IMPLEMENTATION
     ========================================================= */
  const AB_DISTRACTORS = ['B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'V', 'X', 'Z'];
  const AB_T1_POOL = ['2', '3', '4', '5', '6', '7', '8', '9'];
  const AB_T2_POOL = ['2', '3', '4', '5', '6', '7', '8', '9'];

  function buildAbTrials() {
    const lags = [2, 2, 2, 2, 3, 3, 3, 3, 5, 5, 5, 5, 7, 7, 7, 7];
    for (let i = lags.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lags[i], lags[j]] = [lags[j], lags[i]];
    }
    return lags.map((lag) => {
      const streamLen = 15;
      const t1Pos = 3 + Math.floor(Math.random() * 3); // 3..5
      const t2Pos = t1Pos + lag;
      const t1Char = AB_T1_POOL[Math.floor(Math.random() * AB_T1_POOL.length)];
      const t2Char = AB_T2_POOL[Math.floor(Math.random() * AB_T2_POOL.length)];
      const items = [];
      for (let i = 0; i < streamLen; i++) {
        if (i === t1Pos) {
          items.push({ ch: t1Char, color: '#ffd154' });
        } else if (i === t2Pos) {
          items.push({ ch: t2Char, color: '#38bdf8' });
        } else {
          let d = AB_DISTRACTORS[Math.floor(Math.random() * AB_DISTRACTORS.length)];
          if (items.length > 0 && d === items[items.length - 1].ch) {
            d = AB_DISTRACTORS[(AB_DISTRACTORS.indexOf(d) + 1) % AB_DISTRACTORS.length];
          }
          items.push({ ch: d, color: '#ffffff' });
        }
      }
      return { lag, t1Char, t2Char, items };
    });
  }

  function renderAbChoiceButtons(pool, onPick) {
    abChoiceGrid.innerHTML = '';
    pool.forEach((val) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ab-choice-btn';
      btn.textContent = val;
      btn.addEventListener('click', () => onPick(val));
      abChoiceGrid.appendChild(btn);
    });
  }

  function runNextAbTrial() {
    clearAbTimers();
    if (abState.trialIndex >= abState.totalTrials) {
      finishAbRun();
      return;
    }

    const trial = abState.trials[abState.trialIndex];
    abState.phase = 'stream';
    abState.t1Choice = null;
    abState.t2Choice = null;

    abTrialPill.textContent = `Trial ${abState.trialIndex + 1} / ${abState.totalTrials}`;
    abPhasePill.textContent = '102 ms/item';
    abResponsePanel.style.visibility = 'hidden';
    abRsvpChar.textContent = '+';
    abRsvpChar.style.color = 'rgba(255,255,255,0.65)';

    hideAllScreens();
    abScreenPlay.classList.remove('hidden');

    let cursorMs = 550;
    trial.items.forEach((item) => {
      scheduleAbTimer(() => {
        if (activeTask !== 'attentionalblink' || abState.phase !== 'stream') return;
        abRsvpChar.textContent = item.ch;
        abRsvpChar.style.color = item.color;
      }, cursorMs);

      scheduleAbTimer(() => {
        if (activeTask !== 'attentionalblink' || abState.phase !== 'stream') return;
        abRsvpChar.textContent = '';
      }, cursorMs + 85);

      cursorMs += 102;
    });

    scheduleAbTimer(() => {
      if (activeTask !== 'attentionalblink' || abState.phase !== 'stream') return;
      abState.phase = 'ask_t1';
      abRsvpChar.textContent = '?';
      abRsvpChar.style.color = '#ffd154';
      abPhasePill.textContent = `Lag ${trial.lag} (${trial.lag * 102} ms)`;
      abPromptKicker.textContent = '1. WHAT WAS THE GOLD LETTER (T1)?';
      abResponsePanel.style.visibility = 'visible';
      renderAbChoiceButtons(AB_T1_POOL, (val) => {
        if (activeTask !== 'attentionalblink' || abState.phase !== 'ask_t1') return;
        abState.t1Choice = val;
        abState.phase = 'ask_t2';
        playChimpTone('pick', 6);
        abRsvpChar.style.color = '#38bdf8';
        abPromptKicker.textContent = '2. WHAT WAS THE CYAN DIGIT (T2)?';
        renderAbChoiceButtons(AB_T2_POOL, (t2Val) => {
          if (activeTask !== 'attentionalblink' || abState.phase !== 'ask_t2') return;
          abState.t2Choice = t2Val;
          const t1Ok = abState.t1Choice === trial.t1Char;
          const t2Ok = abState.t2Choice === trial.t2Char;
          playChimpTone(t2Ok ? 'pick' : 'error', t2Ok ? 8 : 3);
          abState.records.push({
            lag: trial.lag,
            t1Ok,
            t2Ok
          });
          abState.trialIndex += 1;
          runNextAbTrial();
        });
      });
    }, cursorMs + 160);
  }

  function finishAbRun() {
    clearAbTimers();
    abState.phase = 'results';

    const total = Math.max(1, abState.records.length);
    const t1Recs = abState.records.filter((r) => r.t1Ok);
    const t1Pct = (t1Recs.length / total) * 100;

    const condBase = t1Recs.length > 0 ? t1Recs : abState.records;
    const t2GivenT1Pct = (condBase.filter((r) => r.t2Ok).length / Math.max(1, condBase.length)) * 100;

    const blinkRecs = condBase.filter((r) => r.lag <= 3);
    const recovRecs = condBase.filter((r) => r.lag >= 5);
    const blinkPct = blinkRecs.length > 0 ? (blinkRecs.filter((r) => r.t2Ok).length / blinkRecs.length) * 100 : t2GivenT1Pct;
    const recovPct = recovRecs.length > 0 ? (recovRecs.filter((r) => r.t2Ok).length / recovRecs.length) * 100 : t2GivenT1Pct;
    const blinkMag = Math.max(0, recovPct - blinkPct);

    const pct = computeHigherIsBetterPercentile(abConsolidationCounts, t2GivenT1Pct, 30, 5);

    abResT2.textContent = `${t2GivenT1Pct.toFixed(1)}%`;
    abResPercentile.textContent = `${pct.toFixed(1)}%`;
    abResT1.textContent = `${t1Pct.toFixed(1)}%`;
    abResBlink.textContent = `${blinkPct.toFixed(1)}%`;
    abResMag.textContent = `${blinkMag.toFixed(1)}%`;
    abResRecovery.textContent = `${recovPct.toFixed(1)}%`;

    recordTaskScore('attentionalblink', `${t2GivenT1Pct.toFixed(1)}% T2|T1`, pct, t2GivenT1Pct, false);
    renderAbStatsChart(t2GivenT1Pct);

    hideAllScreens();
    abScreenResults.classList.remove('hidden');
    abRunAgainBtn.focus();
  }

  function startNewAbRun() {
    clearAbTimers();
    abState.trialIndex = 0;
    abState.trials = buildAbTrials();
    abState.records = [];
    runNextAbTrial();
  }

  function resetAbToStart() {
    clearAbTimers();
    abState.phase = 'start';
    abState.trialIndex = 0;
    abState.records = [];
    hideAllScreens();
    abScreenStart.classList.remove('hidden');
  }

  /* =========================================================
     HICK-HYMAN CHOICE RT IMPLEMENTATION
     ========================================================= */
  const HK_SETS = {
    2: ['F', 'J'],
    4: ['D', 'F', 'J', 'K'],
    8: ['A', 'S', 'D', 'F', 'J', 'K', 'L', ';']
  };

  function buildHkTrials() {
    const blocks = [2, 4, 8];
    const list = [];
    blocks.forEach((n) => {
      const keys = HK_SETS[n];
      for (let i = 0; i < 8; i++) {
        list.push({
          nChoices: n,
          bits: Math.log2(n),
          keys,
          targetKey: keys[Math.floor(Math.random() * keys.length)],
          isBlockStart: i === 0
        });
      }
    });
    return list;
  }

  function renderHkPads(keys, litKey = null) {
    hkPadsRow.innerHTML = '';
    const half = keys.length / 2;
    keys.forEach((k, idx) => {
      if (idx === half) {
        const divider = document.createElement('span');
        divider.className = 'hk-hand-gap';
        divider.setAttribute('aria-hidden', 'true');
        hkPadsRow.appendChild(divider);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `hk-pad-btn${litKey === k ? ' lit' : ''}`;
      btn.dataset.hkKey = k;
      btn.innerHTML = `<span class="hk-pad-dot"></span><span>${k}</span>`;
      btn.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        handleHkInput(k);
      });
      hkPadsRow.appendChild(btn);
    });
  }

  function runNextHkTrial() {
    clearHkTimers();
    if (hkState.trialIndex >= hkState.totalTrials) {
      finishHkRun();
      return;
    }

    const trial = hkState.trials[hkState.trialIndex];
    hkState.activeKeySet = trial.keys;
    hkState.targetKey = trial.targetKey;
    hkState.trialHadError = false;
    hkTrialPill.textContent = `Trial ${hkState.trialIndex + 1} / ${hkState.totalTrials}`;
    hkBitsPill.textContent = `${trial.nChoices} Choices (${trial.bits} bit${trial.bits > 1 ? 's' : ''})`;

    hideAllScreens();
    hkScreenPlay.classList.remove('hidden');

    const startFixation = () => {
      hkState.phase = 'fixation';
      hkBannerKicker.textContent = 'WAIT FOR GOLD PAD...';
      renderHkPads(trial.keys, null);

      const jitter = 420 + Math.floor(Math.random() * 380);
      scheduleHkTimer(() => {
        if (activeTask !== 'hick' || hkState.phase !== 'fixation') return;
        hkState.phase = 'stimulus';
        hkState.stimulusTs = performance.now();
        hkBannerKicker.textContent = `PRESS ${trial.targetKey} OR TAP LIT PAD`;
        renderHkPads(trial.keys, trial.targetKey);
      }, jitter);
    };

    if (trial.isBlockStart) {
      hkState.phase = 'prep';
      hkBannerKicker.textContent = `BLOCK: ${trial.nChoices} CHOICES (${trial.keys.join(' · ')})`;
      renderHkPads(trial.keys, null);
      scheduleHkTimer(() => {
        if (activeTask !== 'hick' || hkState.phase !== 'prep') return;
        startFixation();
      }, 2200);
    } else {
      startFixation();
    }
  }

  function handleHkInput(keyUpper) {
    if (activeTask !== 'hick' || hkState.phase !== 'stimulus') return;
    if (!HK_SETS[8].includes(keyUpper)) return;

    const trial = hkState.trials[hkState.trialIndex];
    if (keyUpper !== trial.targetKey) {
      hkState.trialHadError = true;
      playChimpTone('error', 3);
      const wrongBtn = hkPadsRow.querySelector(`[data-hk-key="${keyUpper}"]`);
      if (wrongBtn) {
        wrongBtn.classList.add('wrong');
        scheduleHkTimer(() => wrongBtn.classList.remove('wrong'), 220);
      }
      hkBannerKicker.textContent = `WRONG KEY (${keyUpper}) · PRESS ${trial.targetKey}`;
      return;
    }

    const rtMs = Math.max(0, performance.now() - hkState.stimulusTs);
    hkState.phase = 'transition';
    playChimpTone('pick', 7);

    hkState.records.push({
      bits: trial.bits,
      rtMs,
      correct: !hkState.trialHadError
    });

    hkState.trialIndex += 1;
    scheduleHkTimer(() => {
      if (activeTask !== 'hick') return;
      runNextHkTrial();
    }, 140);
  }

  function finishHkRun() {
    clearHkTimers();
    hkState.phase = 'results';

    const meanForBits = (b) => {
      const ok = hkState.records.filter((r) => r.bits === b && r.rtMs >= 120);
      return ok.length > 0 ? ok.reduce((a, r) => a + r.rtMs, 0) / ok.length : null;
    };

    const rt1 = meanForBits(1);
    const rt2 = meanForBits(2);
    const rt3 = meanForBits(3);
    const accPct = (hkState.records.filter((r) => r.correct).length / Math.max(1, hkState.records.length)) * 100;

    hkResRt1.textContent = rt1 !== null ? `${Math.round(rt1)} ms` : 'N/A';
    hkResRt2.textContent = rt2 !== null ? `${Math.round(rt2)} ms` : 'N/A';
    hkResRt3.textContent = rt3 !== null ? `${Math.round(rt3)} ms` : 'N/A';

    const pts = [
      { x: 1, y: rt1 },
      { x: 2, y: rt2 },
      { x: 3, y: rt3 }
    ].filter((p) => p.y !== null);

    if (pts.length >= 2) {
      const meanX = pts.reduce((a, p) => a + p.x, 0) / pts.length;
      const meanY = pts.reduce((a, p) => a + p.y, 0) / pts.length;
      let num = 0;
      let den = 0;
      pts.forEach((p) => {
        num += (p.x - meanX) * (p.y - meanY);
        den += (p.x - meanX) ** 2;
      });
      const slope = den > 0 ? num / den : 0;
      const clampedSlopeForRate = Math.max(25, slope);
      const rateBitsPerSec = 1000 / clampedSlopeForRate;
      const pct = computeLowerIsBetterPercentile(hkSlopeCounts, slope, 20, 15);

      hkResSlope.textContent = `${Math.round(slope)} ms/bit`;
      hkResPercentile.textContent = `${pct.toFixed(1)}%`;
      hkResRate.textContent = `${rateBitsPerSec.toFixed(1)} bits/s`;

      recordTaskScore('hick', `${Math.round(slope)} ms/bit`, pct, slope, true);
      renderHkStatsChart(slope);
      const hkRating = renderBragRatingCard('hk-brag-card', {
        pct,
        accPct,
        baselineVal: rt1 !== null ? rt1 : meanY,
        fastVal: 290,
        slowVal: 560,
        speedLabel: rt1 !== null ? `1-Bit (${Math.round(rt1)} ms)` : 'Baseline'
      });
      saveTaskRunRating('hick', hkRating);
      renderConditionSlopeChart('hk-cond-chart', 'hk-cond-chart-card', {
        points: pts.map((p) => ({ label: `${p.x} bit${p.x > 1 ? 's' : ''} (${2 ** p.x})`, value: p.y })),
        unit: 'ms',
        normBaseline: 340,
        slowThreshold: 560
      });
    } else {
      hkResSlope.textContent = 'Not enough data';
      hkResPercentile.textContent = '—';
      hkResRate.textContent = '—';
      renderHkStatsChart(null);
      renderBragRatingCard('hk-brag-card', null);
      renderConditionSlopeChart('hk-cond-chart', 'hk-cond-chart-card', null);
    }

    hideAllScreens();
    hkScreenResults.classList.remove('hidden');
    hkRunAgainBtn.focus();
  }

  function startNewHkRun() {
    clearHkTimers();
    hkState.trialIndex = 0;
    hkState.trials = buildHkTrials();
    hkState.records = [];
    runNextHkTrial();
  }

  function resetHkToStart() {
    clearHkTimers();
    hkState.phase = 'start';
    hkState.trialIndex = 0;
    hkState.records = [];
    hideAllScreens();
    hkScreenStart.classList.remove('hidden');
  }

  /* =========================================================
     BALLOON ANALOGUE RISK TASK (BART) IMPLEMENTATION
     ========================================================= */
  function updateBartBalloonVisual() {
    const p = bartState.pumps;
    const scale = 1 + (p / bartState.maxCapacity) * 1.15;
    bartBalloon.style.transform = `scale(${scale.toFixed(3)})`;
    bartPumpsLabel.textContent = String(p);

    if (p < 10) {
      bartBalloon.style.background = 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.45), #38bdf8 68%, #0284c7 100%)';
      bartBalloon.style.boxShadow = '0 8px 24px rgba(56, 189, 248, 0.35)';
    } else if (p < 18) {
      bartBalloon.style.background = 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.45), #ffd154 68%, #d97706 100%)';
      bartBalloon.style.boxShadow = '0 8px 26px rgba(255, 209, 84, 0.42)';
    } else {
      bartBalloon.style.background = 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.45), #fb7185 68%, #dc2626 100%)';
      bartBalloon.style.boxShadow = '0 8px 28px rgba(248, 113, 113, 0.5)';
    }
  }

  function startNextBartBalloon() {
    clearBartTimers();
    if (bartState.balloonIndex >= bartState.totalBalloons) {
      finishBartRun();
      return;
    }

    bartState.phase = 'pump';
    bartState.pumps = 0;
    bartState.tempPts = 0;
    bartState.popAt = 1 + Math.floor(Math.random() * bartState.maxCapacity); // 1..32

    bartBalloon.classList.remove('popped');
    updateBartBalloonVisual();

    bartTrialPill.textContent = `Balloon ${bartState.balloonIndex + 1} / ${bartState.totalBalloons}`;
    bartTempPill.textContent = '0 pts';
    bartBankPill.textContent = `${bartState.bankedPts} pts`;
    bartStatusText.textContent = 'Pump or Cash Out';
    bartStatusText.className = 'bart-status-text';
    bartPumpBtn.disabled = false;
    bartCashBtn.disabled = true;

    hideAllScreens();
    bartScreenPlay.classList.remove('hidden');
  }

  function handleBartPump() {
    if (activeTask !== 'bart' || bartState.phase !== 'pump') return;
    bartState.pumps += 1;

    if (bartState.pumps >= bartState.popAt || bartState.pumps > bartState.maxCapacity) {
      bartState.phase = 'transition';
      bartPumpBtn.disabled = true;
      bartCashBtn.disabled = true;
      bartBalloon.classList.add('popped');
      bartTempPill.textContent = '0 pts';
      bartStatusText.textContent = 'POPPED! Lost temp bank';
      bartStatusText.className = 'bart-status-text pop';
      playChimpTone('error');

      bartState.records.push({
        pumps: bartState.pumps,
        popped: true,
        pts: 0
      });

      scheduleBartTimer(() => {
        if (activeTask !== 'bart') return;
        bartState.balloonIndex += 1;
        startNextBartBalloon();
      }, 720);
      return;
    }

    bartState.tempPts += 5;
    bartTempPill.textContent = `${bartState.tempPts} pts`;
    bartCashBtn.disabled = false;
    updateBartBalloonVisual();
    playChimpTone('pick', Math.min(20, 4 + Math.floor(bartState.pumps / 2)));
  }

  function handleBartCashOut() {
    if (activeTask !== 'bart' || bartState.phase !== 'pump' || bartState.pumps <= 0) return;
    bartState.phase = 'transition';
    bartPumpBtn.disabled = true;
    bartCashBtn.disabled = true;

    bartState.bankedPts += bartState.tempPts;
    bartBankPill.textContent = `${bartState.bankedPts} pts`;
    bartStatusText.textContent = `Cashed +${bartState.tempPts} pts!`;
    bartStatusText.className = 'bart-status-text cash';
    playChimpTone('win');

    bartState.records.push({
      pumps: bartState.pumps,
      popped: false,
      pts: bartState.tempPts
    });

    scheduleBartTimer(() => {
      if (activeTask !== 'bart') return;
      bartState.balloonIndex += 1;
      startNextBartBalloon();
    }, 520);
  }

  function finishBartRun() {
    clearBartTimers();
    bartState.phase = 'results';

    const cashedRecs = bartState.records.filter((r) => !r.popped);
    const poppedCount = bartState.records.length - cashedRecs.length;
    const adjPumps = cashedRecs.length > 0
      ? cashedRecs.reduce((a, r) => a + r.pumps, 0) / cashedRecs.length
      : 0;

    const pct = computeHigherIsBetterPercentile(bartBankedCounts, bartState.bankedPts, 180, 60);

    bartResBanked.textContent = `${bartState.bankedPts} pts`;
    bartResPercentile.innerHTML = formatPercentileHtml(pct, bartState.bankedPts >= 1020);
    bartResAdj.textContent = adjPumps.toFixed(1);
    bartResCashed.textContent = `${cashedRecs.length} / ${bartState.records.length}`;
    bartResPopped.textContent = `${poppedCount} / ${bartState.records.length}`;

    const profileCard = document.getElementById('bart-profile-card');
    if (profileCard) {
      const styleClass = adjPumps < 10 ? 'warn' : adjPumps <= 19 ? 'good' : 'bad';
      const styleTag = adjPumps < 10 ? 'Conservative (Risk-Averse)' : adjPumps <= 19 ? 'Calibrated (Near Optimal EV)' : 'High Risk-Taking';
      profileCard.innerHTML = `
        <div class="brag-rating-left">
          <span class="brag-rating-kicker">Risk Style</span>
          <span class="brag-rating-score">${adjPumps.toFixed(1)} <small>Adj Pumps</small></span>
        </div>
        <div class="brag-rating-badges">
          <span class="brag-badge ${styleClass}">${styleTag}</span>
        </div>
      `;
      profileCard.classList.remove('hidden');
    }

    recordTaskScore('bart', `${bartState.bankedPts} pts (${adjPumps.toFixed(1)} adj)`, pct, bartState.bankedPts, false);
    renderBartStatsChart(bartState.bankedPts);

    hideAllScreens();
    bartScreenResults.classList.remove('hidden');
    bartRunAgainBtn.focus();
  }

  function startNewBartRun() {
    clearBartTimers();
    bartState.balloonIndex = 0;
    bartState.bankedPts = 0;
    bartState.records = [];
    startNextBartBalloon();
  }

  function resetBartToStart() {
    clearBartTimers();
    bartState.phase = 'start';
    bartState.balloonIndex = 0;
    bartState.bankedPts = 0;
    bartState.records = [];
    hideAllScreens();
    bartScreenStart.classList.remove('hidden');
  }

  /* =========================================================
     SHEPARD-METZLER 3D MENTAL ROTATION IMPLEMENTATION
     ========================================================= */
  const SM3_TEMPLATES = [
    [[0,0,0],[1,0,0],[2,0,0],[2,1,0],[2,2,0],[2,2,1],[2,2,2],[3,2,2],[3,3,2],[3,3,1]],
    [[0,0,0],[0,1,0],[0,2,0],[1,2,0],[2,2,0],[2,2,1],[2,2,2],[2,1,2],[3,1,2],[3,0,2]],
    [[0,0,0],[0,0,1],[0,0,2],[1,0,2],[2,0,2],[2,1,2],[2,2,2],[2,2,1],[3,2,1],[3,3,1]],
    [[0,0,0],[1,0,0],[1,1,0],[1,2,0],[1,2,1],[1,2,2],[2,2,2],[3,2,2],[3,1,2],[3,1,3]],
    [[0,0,0],[0,1,0],[1,1,0],[1,1,1],[1,1,2],[2,1,2],[3,1,2],[3,2,2],[3,2,1],[4,2,1]],
    [[0,0,0],[0,0,1],[1,0,1],[2,0,1],[2,1,1],[2,2,1],[2,2,0],[3,2,0],[3,3,0],[3,3,-1]],
    // Negative-axis bends & hooks
    [[0,0,0],[-1,0,0],[-2,0,0],[-2,1,0],[-2,1,1],[-2,1,2],[-1,1,2],[-1,2,2],[-1,2,3]],
    [[0,0,0],[0,-1,0],[0,-2,0],[1,-2,0],[2,-2,0],[2,-2,1],[2,-1,1],[2,-1,2],[3,-1,2]],
    [[0,0,0],[0,0,-1],[0,0,-2],[0,1,-2],[0,2,-2],[1,2,-2],[2,2,-2],[2,2,-1],[2,3,-1]],
    // Corkscrew / spiral arms
    [[0,0,0],[1,0,0],[1,1,0],[1,1,1],[0,1,1],[0,2,1],[0,2,2],[1,2,2],[1,3,2]],
    [[0,0,0],[0,1,0],[0,1,-1],[-1,1,-1],[-1,2,-1],[-1,2,0],[-2,2,0],[-2,2,1],[-2,3,1]],
    [[0,0,0],[1,0,0],[1,0,-1],[1,-1,-1],[2,-1,-1],[2,-1,0],[2,0,0],[2,0,1],[3,0,1]],
    // U-turns & staircases
    [[0,0,0],[0,1,0],[0,2,0],[0,3,0],[1,3,0],[2,3,0],[2,2,0],[2,2,1],[2,2,2]],
    [[0,0,0],[1,0,0],[2,0,0],[2,0,-1],[2,0,-2],[2,1,-2],[2,2,-2],[1,2,-2],[1,2,-1]],
    [[0,0,0],[0,0,1],[0,1,1],[0,1,2],[1,1,2],[1,0,2],[1,0,3],[2,0,3],[2,-1,3]],
    // Wide asymmetric cranks
    [[0,0,0],[1,0,0],[1,-1,0],[1,-2,0],[2,-2,0],[3,-2,0],[3,-2,1],[3,-1,1],[3,-1,2]],
    [[0,0,0],[-1,0,0],[-1,-1,0],[-1,-1,1],[-1,-1,2],[-2,-1,2],[-2,0,2],[-2,1,2],[-3,1,2]],
    [[0,0,0],[0,1,0],[1,1,0],[2,1,0],[2,1,-1],[2,2,-1],[2,3,-1],[3,3,-1],[3,3,0]],
    [[0,0,0],[0,0,1],[-1,0,1],[-2,0,1],[-2,1,1],[-2,2,1],[-2,2,2],[-1,2,2],[-1,2,3]],
    [[0,0,0],[1,0,0],[1,0,1],[1,0,2],[1,-1,2],[1,-2,2],[0,-2,2],[-1,-2,2],[-1,-2,1]]
  ];

  function centerVoxels(voxels) {
    let sx = 0, sy = 0, sz = 0;
    voxels.forEach(([x, y, z]) => { sx += x; sy += y; sz += z; });
    const n = voxels.length;
    return voxels.map(([x, y, z]) => [x - sx / n, y - sy / n, z - sz / n]);
  }

  function rotateVec3(v, rx, ry, rz) {
    let [x, y, z] = v;
    let cy = Math.cos(rx), sy = Math.sin(rx);
    let y1 = y * cy - z * sy;
    let z1 = y * sy + z * cy;
    y = y1; z = z1;
    let cx = Math.cos(ry), sx = Math.sin(ry);
    let x2 = x * cx + z * sx;
    let z2 = -x * sx + z * cx;
    x = x2; z = z2;
    let cz = Math.cos(rz), sz = Math.sin(rz);
    let x3 = x * cz - y * sz;
    let y3 = x * sz + y * cz;
    return [x3, y3, z];
  }

  function drawPolycubeOnCanvas(ctx, voxels, cx, cy, scale, rx, ry, rz) {
    const half = 0.5;
    const cubeVerts = [
      [-half, -half,  half], [ half, -half,  half], [ half,  half,  half], [-half,  half,  half],
      [-half, -half, -half], [ half, -half, -half], [ half,  half, -half], [-half,  half, -half]
    ];
    const facesIdx = [
      [0, 1, 2, 3],
      [5, 4, 7, 6],
      [1, 5, 6, 2],
      [4, 0, 3, 7],
      [3, 2, 6, 7],
      [4, 5, 1, 0]
    ];

    // Normalized top-left-front directional light for consistent 3D depth at any angle
    const lx = -0.42, ly = 0.74, lz = 0.52;
    const lLen = Math.hypot(lx, ly, lz);
    const L = [lx / lLen, ly / lLen, lz / lLen];

    const centered = centerVoxels(voxels);
    const totalVoxels = centered.length;
    const allFaces = [];

    centered.forEach(([vx, vy, vz], voxelIdx) => {
      const worldVerts = cubeVerts.map(([cx0, cy0, cz0]) =>
        rotateVec3([vx + cx0, vy + cy0, vz + cz0], rx, ry, rz)
      );
      const isStart = voxelIdx === 0;
      const isEnd = voxelIdx === totalVoxels - 1;
      facesIdx.forEach((idx) => {
        const pts = idx.map((i) => worldVerts[i]);
        const ux = pts[1][0] - pts[0][0], uy = pts[1][1] - pts[0][1], uz = pts[1][2] - pts[0][2];
        const wx = pts[2][0] - pts[0][0], wy = pts[2][1] - pts[0][1], wz = pts[2][2] - pts[0][2];
        const nx = uy * wz - uz * wy;
        const ny = uz * wx - ux * wz;
        const nz = ux * wy - uy * wx;
        if (nz <= 0) return; // back-face cull

        const nLen = Math.hypot(nx, ny, nz) || 1;
        const dot = (nx * L[0] + ny * L[1] + nz * L[2]) / nLen;
        const t = Math.max(0, Math.min(1, (dot + 0.55) / 1.55));
        let rCol, gCol, bCol;
        if (isStart) {
          // Cyan start end-cap so orientation is immediately obvious
          rCol = Math.round(18 + t * 58);
          gCol = Math.round(118 + t * 112);
          bCol = Math.round(168 + t * 82);
        } else if (isEnd) {
          // Amber tail end-cap so orientation is immediately obvious
          rCol = Math.round(178 + t * 72);
          gCol = Math.round(98 + t * 92);
          bCol = Math.round(18 + t * 48);
        } else {
          rCol = Math.round(78 + t * 170);
          gCol = Math.round(90 + t * 160);
          bCol = Math.round(112 + t * 140);
        }
        const shade = `rgb(${rCol}, ${gCol}, ${bCol})`;

        const avgZ = (pts[0][2] + pts[1][2] + pts[2][2] + pts[3][2]) / 4;
        allFaces.push({ pts, avgZ, shade });
      });
    });

    allFaces.sort((a, b) => a.avgZ - b.avgZ);

    allFaces.forEach(({ pts, shade }) => {
      ctx.beginPath();
      pts.forEach(([px, py, pz], i) => {
        const persp = 15 / Math.max(4, 15 - pz);
        const sx = cx + px * scale * persp;
        const sy = cy - py * scale * persp;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.closePath();
      ctx.fillStyle = shade;
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.75;
      ctx.lineJoin = 'round';
      ctx.stroke();
    });
  }

  function buildSm3Trials() {
    const angles = [0, 40, 80, 120, 160];
    const list = [];
    angles.forEach((deg) => {
      for (let i = 0; i < 4; i++) {
        list.push({
          angleDeg: deg,
          isMirror: i >= 2,
          templateIdx: Math.floor(Math.random() * SM3_TEMPLATES.length),
          baseRx: 0.38 + Math.random() * 0.12,
          baseRy: -0.58 + Math.random() * 0.25
        });
      }
    });
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function ensureObliqueSm3View(rx, ry, rz) {
    // Rotate the 3 unit cube axes by (rx, ry, rz); their Z components tell us
    // how face-on each axis-aligned face pair is to the camera (+Z).
    const minVisibleZ = Math.sin((18 * Math.PI) / 180); // >= 18° oblique on all 3 axes
    const isOblique = (ax, ay, az) => {
      const xz = Math.abs(rotateVec3([1, 0, 0], ax, ay, az)[2]);
      const yz = Math.abs(rotateVec3([0, 1, 0], ax, ay, az)[2]);
      const zz = Math.abs(rotateVec3([0, 0, 1], ax, ay, az)[2]);
      return Math.min(xz, yz, zz) >= minVisibleZ;
    };

    if (isOblique(rx, ry, rz)) return [rx, ry, rz];

    const pitchOffset = (22 * Math.PI) / 180;
    const yawOffset = (22 * Math.PI) / 180;
    const candidates = [
      [rx, ry + yawOffset, rz],
      [rx, ry - yawOffset, rz],
      [rx + pitchOffset, ry, rz],
      [rx - pitchOffset, ry, rz],
      [rx + pitchOffset, ry + yawOffset, rz],
      [rx + pitchOffset, ry - yawOffset, rz],
      [rx - pitchOffset, ry + yawOffset, rz],
      [rx - pitchOffset, ry - yawOffset, rz]
    ];
    for (const cand of candidates) {
      if (isOblique(cand[0], cand[1], cand[2])) return cand;
    }
    return [0.46, -0.62, rz];
  }

  function runNextSm3Trial() {
    clearSm3Timers();
    clearPtTimers();
    clearPfTimers();
    clearTrTimers();
    if (sm3State.trialIndex >= sm3State.totalTrials) {
      finishSm3Run();
      return;
    }

    const trial = sm3State.trials[sm3State.trialIndex];
    sm3State.phase = 'play';
    sm3TrialPill.textContent = `Trial ${sm3State.trialIndex + 1} / ${sm3State.totalTrials}`;
    sm3AnglePill.textContent = `${trial.angleDeg}°`;

    hideAllScreens();
    sm3ScreenPlay.classList.remove('hidden');

    if (sm3Canvas) {
      const ctx = sm3Canvas.getContext('2d');
      ctx.clearRect(0, 0, sm3Canvas.width, sm3Canvas.height);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(sm3Canvas.width / 2, 18);
      ctx.lineTo(sm3Canvas.width / 2, sm3Canvas.height - 18);
      ctx.stroke();
      ctx.setLineDash([]);

      const baseVoxels = SM3_TEMPLATES[trial.templateIdx];
      const rightVoxels = trial.isMirror
        ? baseVoxels.map(([x, y, z]) => [-x, y, z])
        : baseVoxels;

      const rad = (trial.angleDeg * Math.PI) / 180;
      const [leftRx, leftRy, leftRz] = ensureObliqueSm3View(trial.baseRx, trial.baseRy, 0);
      const [rightRx, rightRy, rightRz] = ensureObliqueSm3View(
        trial.baseRx + Math.sin(rad) * 0.14,
        trial.baseRy + rad,
        0
      );
      drawPolycubeOnCanvas(ctx, baseVoxels, 145, 135, 29, leftRx, leftRy, leftRz);
      drawPolycubeOnCanvas(ctx, rightVoxels, 435, 135, 29, rightRx, rightRy, rightRz);
    }

    sm3State.stimulusTs = performance.now();
  }

  function handleSm3Choice(choseMirror) {
    if (activeTask !== 'shepardmetzler' || sm3State.phase !== 'play') return;
    sm3State.phase = 'transition';

    const rtMs = Math.max(0, performance.now() - sm3State.stimulusTs);
    const trial = sm3State.trials[sm3State.trialIndex];
    const correct = choseMirror === trial.isMirror;
    playChimpTone(correct ? 'pick' : 'error', correct ? 7 : 3);

    sm3State.records.push({
      angleDeg: trial.angleDeg,
      rtMs,
      correct
    });

    sm3State.trialIndex += 1;
    scheduleSm3Timer(() => {
      if (activeTask !== 'shepardmetzler') return;
      runNextSm3Trial();
    }, 180);
  }

  function finishSm3Run() {
    clearSm3Timers();
    clearPtTimers();
    clearPfTimers();
    clearTrTimers();
    sm3State.phase = 'results';

    const total = Math.max(1, sm3State.records.length);
    const correctRecs = sm3State.records.filter((r) => r.correct && r.rtMs >= 200);
    const accPct = (sm3State.records.filter((r) => r.correct).length / total) * 100;
    const meanRt = correctRecs.length > 0
      ? correctRecs.reduce((a, r) => a + r.rtMs, 0) / correctRecs.length
      : null;

    const angles = [0, 40, 80, 120, 160];
    const anglePts = angles.map((deg) => {
      const sub = correctRecs.filter((r) => r.angleDeg === deg);
      return {
        angle: deg,
        meanRt: sub.length > 0 ? sub.reduce((a, r) => a + r.rtMs, 0) / sub.length : null
      };
    }).filter((p) => p.meanRt !== null);

    const rt0 = anglePts.find((p) => p.angle === 0)?.meanRt ?? meanRt;

    sm3ResAcc.textContent = `${accPct.toFixed(1)}%`;
    sm3ResRt.textContent = meanRt !== null ? `${Math.round(meanRt).toLocaleString()} ms` : 'N/A';
    sm3ResRt0.textContent = rt0 !== null ? `${Math.round(rt0).toLocaleString()} ms` : 'N/A';

    if (anglePts.length >= 2) {
      const mx = anglePts.reduce((a, p) => a + p.angle, 0) / anglePts.length;
      const my = anglePts.reduce((a, p) => a + p.meanRt, 0) / anglePts.length;
      let num = 0, den = 0;
      anglePts.forEach((p) => {
        num += (p.angle - mx) * (p.meanRt - my);
        den += (p.angle - mx) ** 2;
      });
      const slope = den > 0 ? num / den : 0;
      const pct = computeLowerIsBetterPercentile(sm3SlopeCounts, slope, 0, 1.0);

      sm3ResSlope.textContent = `${slope.toFixed(2)} ms/deg`;
      sm3ResPercentile.innerHTML = formatPercentileHtml(pct, slope < 1.0);

      recordTaskScore('shepardmetzler', `${slope.toFixed(2)} ms/deg (${accPct.toFixed(0)}%)`, pct, slope, true);
      renderSm3StatsChart(slope);
      const sm3Rating = renderBragRatingCard('sm3-brag-card', {
        pct,
        accPct,
        baselineVal: rt0,
        fastVal: 1000,
        slowVal: 5000,
        speedLabel: rt0 !== null ? `0° Base (${Math.round(rt0)} ms)` : 'Baseline'
      });
      saveTaskRunRating('shepardmetzler', sm3Rating);
      renderConditionSlopeChart('sm3-cond-chart', 'sm3-cond-chart-card', {
        points: anglePts.map((p) => ({ label: `${p.angle}°`, value: p.meanRt })),
        unit: 'ms',
        normBaseline: 1250,
        slowThreshold: 2200
      });
    } else {
      sm3ResSlope.textContent = 'Not enough data';
      sm3ResPercentile.textContent = '—';
      renderSm3StatsChart(null);
      renderBragRatingCard('sm3-brag-card', null);
      renderConditionSlopeChart('sm3-cond-chart', 'sm3-cond-chart-card', null);
    }

    hideAllScreens();
    sm3ScreenResults.classList.remove('hidden');
    sm3RunAgainBtn.focus();
  }

  function startNewSm3Run() {
    clearSm3Timers();
    clearPtTimers();
    clearPfTimers();
    clearTrTimers();
    sm3State.trialIndex = 0;
    sm3State.trials = buildSm3Trials();
    sm3State.records = [];
    runNextSm3Trial();
  }

  function resetSm3ToStart() {
    clearSm3Timers();
    sm3State.phase = 'start';
    sm3State.trialIndex = 0;
    sm3State.records = [];
    hideAllScreens();
    sm3ScreenStart.classList.remove('hidden');
  }

  /* =========================================================
     PERSPECTIVE TAKING (3D) IMPLEMENTATION
     ========================================================= */
  const PT_PALETTE = ['#ffd154', '#38bdf8', '#fb7185', '#34d399', '#a78bfa'];

  function generatePtVoxelGrid() {
    for (let attempt = 0; attempt < 30; attempt++) {
      const voxels = Array.from({ length: 3 }, () =>
        Array.from({ length: 3 }, () => [null, null, null])
      );
      const heights = Array.from({ length: 3 }, () => [0, 0, 0]);
      const targetCubes = 5 + Math.floor(Math.random() * 3); // 5..7 cubes
      let placed = 0;
      let guard = 0;
      while (placed < targetCubes && guard < 60) {
        guard += 1;
        const x = Math.floor(Math.random() * 3);
        const z = Math.floor(Math.random() * 3);
        const y = heights[x][z];
        const maxH = (x === 2 && z === 2) ? 2 : 3;
        if (y >= maxH) continue;
        voxels[x][z][y] = PT_PALETTE[Math.floor(Math.random() * PT_PALETTE.length)];
        heights[x][z] += 1;
        placed += 1;
      }
      // Ensure asymmetric silhouette so views differ
      const v0 = JSON.stringify(projectPtView(voxels, 0));
      const v1 = JSON.stringify(projectPtView(voxels, 1));
      const v2 = JSON.stringify(projectPtView(voxels, 2));
      const v3 = JSON.stringify(projectPtView(voxels, 3));
      if (new Set([v0, v1, v2, v3]).size >= 3) {
        return voxels;
      }
    }
    const fallback = Array.from({ length: 3 }, () =>
      Array.from({ length: 3 }, () => [null, null, null])
    );
    fallback[0][0][0] = PT_PALETTE[0];
    fallback[0][0][1] = PT_PALETTE[1];
    fallback[1][0][0] = PT_PALETTE[2];
    fallback[2][1][0] = PT_PALETTE[3];
    fallback[2][1][1] = PT_PALETTE[4];
    fallback[2][2][0] = PT_PALETTE[0];
    return fallback;
  }

  function projectPtView(voxels, dir) {
    // Returns 3x3 array [rowTopToBottom][colLeftToRight] of color | null
    const proj = [
      [null, null, null],
      [null, null, null],
      [null, null, null]
    ];
    for (let y = 0; y < 3; y++) {
      const row = 2 - y;
      for (let col = 0; col < 3; col++) {
        let color = null;
        if (dir === 0) {
          for (let z = 2; z >= 0; z--) {
            if (voxels[col][z][y]) { color = voxels[col][z][y]; break; }
          }
        } else if (dir === 1) {
          const z = 2 - col;
          for (let x = 2; x >= 0; x--) {
            if (voxels[x][z][y]) { color = voxels[x][z][y]; break; }
          }
        } else if (dir === 2) {
          const x = 2 - col;
          for (let z = 0; z < 3; z++) {
            if (voxels[x][z][y]) { color = voxels[x][z][y]; break; }
          }
        } else {
          for (let x = 0; x < 3; x++) {
            if (voxels[x][col][y]) { color = voxels[x][col][y]; break; }
          }
        }
        proj[row][col] = color;
      }
    }
    return proj;
  }

  function mirrorPtView(proj) {
    return proj.map((row) => [row[2], row[1], row[0]]);
  }

  function buildPtTrials() {
    const dirs = [1, 2, 3, 1, 2, 3, 0, 1, 2, 3, 2, 1].sort(() => Math.random() - 0.5);
    const trials = [];
    for (let i = 0; i < ptState.totalTrials; i++) {
      const voxels = generatePtVoxelGrid();
      const arrowDir = dirs[i % dirs.length];
      const correctProj = projectPtView(voxels, arrowDir);
      const correctKey = JSON.stringify(correctProj);

      const candidateDistractors = [
        projectPtView(voxels, (arrowDir + 1) % 4),
        projectPtView(voxels, (arrowDir + 2) % 4),
        projectPtView(voxels, (arrowDir + 3) % 4),
        mirrorPtView(correctProj),
        mirrorPtView(projectPtView(voxels, (arrowDir + 1) % 4)),
        correctProj.map((r) => [r[1], r[0], r[2]]),
        correctProj.map((r) => [r[0], r[2], r[1]])
      ];

      const uniqueDistractors = [];
      const seen = new Set([correctKey]);
      for (const cand of candidateDistractors) {
        const key = JSON.stringify(cand);
        if (!seen.has(key)) {
          seen.add(key);
          uniqueDistractors.push(cand);
          if (uniqueDistractors.length === 3) break;
        }
      }
      while (uniqueDistractors.length < 3) {
        const mutated = correctProj.map((r) => r.slice());
        const rx = Math.floor(Math.random() * 3);
        const ry = Math.floor(Math.random() * 3);
        mutated[ry][rx] = mutated[ry][rx] ? null : PT_PALETTE[0];
        const key = JSON.stringify(mutated);
        if (!seen.has(key)) {
          seen.add(key);
          uniqueDistractors.push(mutated);
        }
      }

      const options = [
        { proj: correctProj, isCorrect: true },
        ...uniqueDistractors.map((proj) => ({ proj, isCorrect: false }))
      ].sort(() => Math.random() - 0.5);

      trials.push({ voxels, arrowDir, options });
    }
    return trials;
  }

  function shadeHexColor(hex, factor) {
    const clean = hex.replace('#', '');
    const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
    const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
    return `rgb(${r}, ${g}, ${b})`;
  }

  function renderPtIsometricCanvas(voxels, arrowDir) {
    if (!ptCanvas) return;
    const ctx = ptCanvas.getContext('2d');
    const W = ptCanvas.width;
    const H = ptCanvas.height;
    ctx.clearRect(0, 0, W, H);

    const cx = W * 0.5;
    const cy = H * 0.63;
    const s = 26;
    const iso = (x, z, y) => ({
      px: cx + (x - z) * (s * 0.88),
      py: cy + (x + z) * (s * 0.44) - y * (s * 0.78)
    });

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1.2;
    for (let x = 0; x < 3; x++) {
      for (let z = 0; z < 3; z++) {
        const p0 = iso(x - 1.5, z - 1.5, 0);
        const p1 = iso(x - 0.5, z - 1.5, 0);
        const p2 = iso(x - 0.5, z - 0.5, 0);
        const p3 = iso(x - 1.5, z - 0.5, 0);
        ctx.beginPath();
        ctx.moveTo(p0.px, p0.py);
        ctx.lineTo(p1.px, p1.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.lineTo(p3.px, p3.py);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.fill();
        ctx.stroke();
      }
    }

    const cubes = [];
    for (let x = 0; x < 3; x++) {
      for (let z = 0; z < 3; z++) {
        for (let y = 0; y < 3; y++) {
          if (voxels[x][z][y]) {
            cubes.push({ x, z, y, color: voxels[x][z][y], depth: (x + z) * 10 + y });
          }
        }
      }
    }
    cubes.sort((a, b) => a.depth - b.depth);

    const drawCube = (x, z, y, color) => {
      const gx = x - 1.5;
      const gz = z - 1.5;
      const p001 = iso(gx, gz, y + 1);
      const p101 = iso(gx + 1, gz, y + 1);
      const p111 = iso(gx + 1, gz + 1, y + 1);
      const p011 = iso(gx, gz + 1, y + 1);
      const p100 = iso(gx + 1, gz, y);
      const p110 = iso(gx + 1, gz + 1, y);
      const p010 = iso(gx, gz + 1, y);

      const drawPoly = (pts, fill) => {
        ctx.beginPath();
        pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.px, p.py) : ctx.lineTo(p.px, p.py)));
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = 'rgba(10, 16, 26, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      };

      drawPoly([p001, p101, p111, p011], shadeHexColor(color, 1.04));
      drawPoly([p011, p111, p110, p010], shadeHexColor(color, 0.82));
      drawPoly([p101, p111, p110, p100], shadeHexColor(color, 0.64));
    };

    const drawArrow = () => {
      let start, tip;
      if (arrowDir === 0) {
        start = iso(0, 2.55, 0.15);
        tip = iso(0, 1.72, 0.15);
      } else if (arrowDir === 1) {
        start = iso(2.55, 0, 0.15);
        tip = iso(1.72, 0, 0.15);
      } else if (arrowDir === 2) {
        start = iso(0, -2.55, 0.15);
        tip = iso(0, -1.72, 0.15);
      } else {
        start = iso(-2.55, 0, 0.15);
        tip = iso(-1.72, 0, 0.15);
      }
      const dx = tip.px - start.px;
      const dy = tip.py - start.py;
      const ang = Math.atan2(dy, dx);

      ctx.save();
      ctx.strokeStyle = '#ffd154';
      ctx.fillStyle = '#ffd154';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(start.px, start.py);
      ctx.lineTo(tip.px, tip.py);
      ctx.stroke();

      const headLen = 11;
      ctx.beginPath();
      ctx.moveTo(tip.px, tip.py);
      ctx.lineTo(tip.px - headLen * Math.cos(ang - 0.45), tip.py - headLen * Math.sin(ang - 0.45));
      ctx.lineTo(tip.px - headLen * Math.cos(ang + 0.45), tip.py - headLen * Math.sin(ang + 0.45));
      ctx.closePath();
      ctx.fill();

      ctx.font = '700 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VIEW', start.px, start.py + (start.py > cy ? 14 : -8));
      ctx.restore();
    };

    if (arrowDir === 2 || arrowDir === 3) drawArrow();
    cubes.forEach((c) => drawCube(c.x, c.z, c.y, c.color));
    if (arrowDir === 0 || arrowDir === 1) drawArrow();
  }

  function renderPtOptionSvg(proj) {
    let cells = '';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const x = 14 + c * 24;
        const y = 14 + r * 24;
        const col = proj[r][c];
        if (col) {
          cells += `<rect x="${x}" y="${y}" width="22" height="22" rx="3" fill="${col}" stroke="rgba(10,16,26,0.65)" stroke-width="1.5"/>`;
        } else {
          cells += `<rect x="${x}" y="${y}" width="22" height="22" rx="3" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>`;
        }
      }
    }
    return `<svg width="88" height="88" viewBox="0 0 98 98" aria-hidden="true">${cells}<line x1="12" y1="88" x2="86" y2="88" stroke="rgba(255,255,255,0.35)" stroke-width="2" stroke-linecap="round"/></svg>`;
  }

  function runNextPtTrial() {
    clearPtTimers();
    if (ptState.trialIndex >= ptState.trials.length) {
      finishPtRun();
      return;
    }

    ptState.phase = 'play';
    const trial = ptState.trials[ptState.trialIndex];
    const hitsSoFar = ptState.records.filter((r) => r.correct).length;
    ptTrialPill.textContent = `Trial ${ptState.trialIndex + 1} / ${ptState.trials.length}`;
    ptCorrectPill.textContent = String(hitsSoFar);

    hideAllScreens();
    ptScreenPlay.classList.remove('hidden');
    renderPtIsometricCanvas(trial.voxels, trial.arrowDir);

    ptChoicesGrid.innerHTML = '';
    trial.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'spatial-choice-btn';
      btn.innerHTML = `<span class="spatial-choice-num">${idx + 1}</span>${renderPtOptionSvg(opt.proj)}`;
      btn.setAttribute('aria-label', `Option ${idx + 1}`);
      btn.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        handlePtChoice(idx);
      });
      ptChoicesGrid.appendChild(btn);
    });

    ptState.stimulusTs = performance.now();
  }

  function handlePtChoice(idx) {
    if (activeTask !== 'perspectivetaking' || ptState.phase !== 'play') return;
    const trial = ptState.trials[ptState.trialIndex];
    const opt = trial && trial.options[idx];
    if (!opt) return;

    const rtMs = Math.max(120, Math.round(performance.now() - ptState.stimulusTs));
    ptState.records.push({ correct: opt.isCorrect, rtMs });
    playChimpTone(opt.isCorrect ? 'pick' : 'error', opt.isCorrect ? 8 : 1);

    ptState.trialIndex += 1;
    runNextPtTrial();
  }

  function finishPtRun() {
    clearPtTimers();
    ptState.phase = 'results';
    const total = ptState.records.length;
    const hits = ptState.records.filter((r) => r.correct).length;
    const accPct = total > 0 ? (hits / total) * 100 : 0;
    const meanRt = total > 0
      ? Math.round(ptState.records.reduce((a, r) => a + r.rtMs, 0) / total)
      : 0;
    const pct = computeHigherIsBetterPercentile(perspectiveTakingAccCounts, accPct, 25, 5);

    ptResAcc.textContent = `${accPct.toFixed(1)}%`;
    ptResPercentile.innerHTML = formatPercentileHtml(pct, accPct >= 99.9);
    ptResRt.textContent = `${meanRt.toLocaleString()} ms`;
    ptResHits.textContent = `${hits} / ${total}`;
    ptResScore.textContent = `${Math.round(accPct)} / 100`;

    const ptRating = renderBragRatingCard('pt-brag-card', {
      pct,
      accPct,
      baselineVal: meanRt,
      fastVal: 1800,
      slowVal: 6000,
      speedLabel: `Mean RT (${meanRt} ms)`
    });
    saveTaskRunRating('perspectivetaking', ptRating);

    recordTaskScore('perspectivetaking', `${accPct.toFixed(0)}% (${hits}/${total})`, pct, accPct, false);
    renderPtStatsChart(accPct);

    hideAllScreens();
    ptScreenResults.classList.remove('hidden');
    ptRunAgainBtn.focus();
  }

  function startNewPtRun() {
    clearPtTimers();
    ptState.trialIndex = 0;
    ptState.trials = buildPtTrials();
    ptState.records = [];
    runNextPtTrial();
  }

  function resetPtToStart() {
    clearPtTimers();
    ptState.phase = 'start';
    ptState.trialIndex = 0;
    ptState.records = [];
    hideAllScreens();
    ptScreenStart.classList.remove('hidden');
  }

  /* =========================================================
     PAPER FOLDING (ORIGAMI) IMPLEMENTATION
     ========================================================= */
  const PF_FOLD_LIBRARY = [
    {
      folds: [
        { a: 1, b: 0, c: -3, keepSign: 1, x1: 3, y1: 0, x2: 3, y2: 6, ax: 1.4, ay: 3, bx: 4.6, by: 3 },
        { a: 0, b: 1, c: -3, keepSign: 1, x1: 0, y1: 3, x2: 6, y2: 3, ax: 4.5, ay: 1.4, bx: 4.5, by: 4.6 }
      ],
      punches: [[4.5, 4.5]]
    },
    {
      folds: [
        { a: 0, b: 1, c: -3, keepSign: -1, x1: 0, y1: 3, x2: 6, y2: 3, ax: 3, ay: 4.6, bx: 3, by: 1.4 },
        { a: 1, b: 0, c: -3, keepSign: -1, x1: 3, y1: 0, x2: 3, y2: 6, ax: 4.6, ay: 1.5, bx: 1.4, by: 1.5 }
      ],
      punches: [[1.2, 1.2]]
    },
    {
      folds: [
        { a: 1, b: -1, c: 0, keepSign: 1, x1: 0, y1: 0, x2: 6, y2: 6, ax: 1.6, ay: 4.2, bx: 4.2, by: 1.6 },
        { a: 1, b: 1, c: -6, keepSign: -1, x1: 0, y1: 6, x2: 6, y2: 0, ax: 4.4, ay: 4.4, bx: 2.2, by: 2.2 }
      ],
      punches: [[3.5, 1.0]]
    },
    {
      folds: [
        { a: 1, b: 1, c: -6, keepSign: 1, x1: 0, y1: 6, x2: 6, y2: 0, ax: 1.6, ay: 1.6, bx: 4.0, by: 4.0 },
        { a: 1, b: -1, c: 0, keepSign: -1, x1: 0, y1: 0, x2: 6, y2: 6, ax: 4.6, ay: 2.2, bx: 2.2, by: 4.6 }
      ],
      punches: [[2.2, 4.6]]
    },
    {
      folds: [
        { a: 1, b: 0, c: -3, keepSign: 1, x1: 3, y1: 0, x2: 3, y2: 6, ax: 1.4, ay: 3, bx: 4.6, by: 3 },
        { a: 0, b: 1, c: -3, keepSign: 1, x1: 0, y1: 3, x2: 6, y2: 3, ax: 4.5, ay: 1.4, bx: 4.5, by: 4.6 },
        { a: 1, b: 0, c: -4.5, keepSign: 1, x1: 4.5, y1: 3, x2: 4.5, y2: 6, ax: 3.6, ay: 4.5, bx: 5.4, by: 4.5 }
      ],
      punches: [[5.25, 4.5]]
    },
    {
      folds: [
        { a: 0, b: 1, c: -3, keepSign: 1, x1: 0, y1: 3, x2: 6, y2: 3, ax: 3, ay: 1.4, bx: 3, by: 4.6 },
        { a: 1, b: 0, c: -3, keepSign: -1, x1: 3, y1: 0, x2: 3, y2: 6, ax: 4.6, ay: 4.5, bx: 1.4, by: 4.5 },
        { a: 0, b: 1, c: -4.5, keepSign: -1, x1: 0, y1: 4.5, x2: 3, y2: 4.5, ax: 1.5, ay: 5.3, bx: 1.5, by: 3.7 }
      ],
      punches: [[1.5, 3.75]]
    },
    {
      folds: [
        { a: 1, b: 0, c: -3, keepSign: -1, x1: 3, y1: 0, x2: 3, y2: 6, ax: 4.6, ay: 3, bx: 1.4, by: 3 },
        { a: 0, b: 1, c: -3, keepSign: 1, x1: 0, y1: 3, x2: 6, y2: 3, ax: 1.5, ay: 1.4, bx: 1.5, by: 4.6 }
      ],
      punches: [[1.1, 4.9], [2.1, 3.9]]
    },
    {
      folds: [
        { a: 1, b: -1, c: 0, keepSign: -1, x1: 0, y1: 0, x2: 6, y2: 6, ax: 4.4, ay: 1.6, bx: 1.6, by: 4.4 },
        { a: 0, b: 1, c: -3, keepSign: 1, x1: 0, y1: 3, x2: 6, y2: 3, ax: 1.5, ay: 1.4, bx: 1.5, by: 4.6 }
      ],
      punches: [[0.9, 4.1]]
    },
    {
      folds: [
        { a: 1, b: 0, c: -3, keepSign: 1, x1: 3, y1: 0, x2: 3, y2: 6, ax: 1.4, ay: 3, bx: 4.6, by: 3 },
        { a: 1, b: 1, c: -6, keepSign: 1, x1: 3, y1: 3, x2: 6, y2: 0, ax: 3.8, ay: 1.4, bx: 5.0, by: 2.6 }
      ],
      punches: [[5.1, 4.5]]
    },
    {
      folds: [
        { a: 0, b: 1, c: -3, keepSign: -1, x1: 0, y1: 3, x2: 6, y2: 3, ax: 3, ay: 4.6, bx: 3, by: 1.4 },
        { a: 1, b: 0, c: -3, keepSign: 1, x1: 3, y1: 0, x2: 3, y2: 6, ax: 1.4, ay: 1.5, bx: 4.6, by: 1.5 },
        { a: 1, b: -1, c: -3, keepSign: -1, x1: 3, y1: 0, x2: 6, y2: 3, ax: 5.0, ay: 0.9, bx: 4.0, by: 2.0 }
      ],
      punches: [[3.9, 2.1]]
    }
  ];

  function reflectPtAcrossLine(pt, fold) {
    const [x, y] = pt;
    const denom = fold.a * fold.a + fold.b * fold.b;
    const d = (fold.a * x + fold.b * y + fold.c) / denom;
    return [x - 2 * fold.a * d, y - 2 * fold.b * d];
  }

  function clipPolygonHalfPlane(poly, fold) {
    if (poly.length === 0) return [];
    const evalSide = ([x, y]) => (fold.a * x + fold.b * y + fold.c) * fold.keepSign;
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const curr = poly[i];
      const prev = poly[(i + poly.length - 1) % poly.length];
      const dc = evalSide(curr);
      const dp = evalSide(prev);
      const inCurr = dc >= -1e-6;
      const inPrev = dp >= -1e-6;
      if (inCurr !== inPrev) {
        const t = dp / (dp - dc);
        out.push([prev[0] + t * (curr[0] - prev[0]), prev[1] + t * (curr[1] - prev[1])]);
      }
      if (inCurr) out.push(curr);
    }
    return out;
  }

  function dedupePfHoles(holes) {
    const out = [];
    for (const h of holes) {
      if (h[0] <= 0.05 || h[0] >= 5.95 || h[1] <= 0.05 || h[1] >= 5.95) continue;
      if (!out.some((e) => Math.hypot(e[0] - h[0], e[1] - h[1]) < 0.45)) {
        out.push([Number(h[0].toFixed(2)), Number(h[1].toFixed(2))]);
      }
    }
    return out.sort((a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));
  }

  function pointInPfPolygon(pt, poly) {
    if (!poly || poly.length < 3) return false;
    const [x, y] = pt;
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function unfoldPfHoles(punches, folds) {
    // Track the active paper polygon before each fold so we only reflect
    // a hole if the folded-away flap actually existed at the reflected spot.
    let poly = [[0, 0], [6, 0], [6, 6], [0, 6]];
    const flapPolys = [];
    for (let i = 0; i < folds.length; i++) {
      const f = folds[i];
      const flap = clipPolygonHalfPlane(poly, { ...f, keepSign: -f.keepSign });
      flapPolys.push(flap);
      poly = clipPolygonHalfPlane(poly, f);
    }

    let holes = punches.map((p) => p.slice());
    for (let i = folds.length - 1; i >= 0; i--) {
      const f = folds[i];
      const flap = flapPolys[i];
      const next = [];
      for (const h of holes) {
        next.push(h);
        const r = reflectPtAcrossLine(h, f);
        if (pointInPfPolygon(r, flap)) {
          next.push(r);
        }
      }
      holes = next;
    }
    return dedupePfHoles(holes);
  }

  function buildPfTrials() {
    const shuffled = PF_FOLD_LIBRARY.slice().sort(() => Math.random() - 0.5);
    return shuffled.slice(0, pfState.totalTrials).map((item) => {
      const folds = item.folds;
      const punches = item.punches;
      const correctHoles = unfoldPfHoles(punches, folds);
      const correctKey = JSON.stringify(correctHoles);

      const candidateDistractors = [
        unfoldPfHoles(punches, folds.slice(1)),
        unfoldPfHoles(punches, folds.slice(0, -1)),
        dedupePfHoles(correctHoles.map(([x, y]) => [6 - y, x])),
        dedupePfHoles(correctHoles.map(([x, y]) => [x, 6 - y])),
        dedupePfHoles(correctHoles.map(([x, y]) => [6 - x, y])),
        dedupePfHoles([...correctHoles.slice(0, -1), [3, 3]]),
        unfoldPfHoles(punches.map(([x, y]) => [Math.min(5.6, Math.max(0.4, x + 0.7)), y]), folds)
      ];

      const uniqueDistractors = [];
      const seen = new Set([correctKey]);
      for (const cand of candidateDistractors) {
        if (cand.length === 0) continue;
        const key = JSON.stringify(cand);
        if (!seen.has(key)) {
          seen.add(key);
          uniqueDistractors.push(cand);
          if (uniqueDistractors.length === 3) break;
        }
      }
      while (uniqueDistractors.length < 3) {
        const extra = dedupePfHoles([
          ...correctHoles,
          [1 + Math.floor(Math.random() * 4) + 0.5, 1 + Math.floor(Math.random() * 4) + 0.5]
        ]);
        const key = JSON.stringify(extra);
        if (!seen.has(key)) {
          seen.add(key);
          uniqueDistractors.push(extra);
        }
      }

      const options = [
        { holes: correctHoles, isCorrect: true },
        ...uniqueDistractors.map((holes) => ({ holes, isCorrect: false }))
      ].sort(() => Math.random() - 0.5);

      return { folds, punches, options };
    });
  }

  function pfPolygonArea(poly) {
    if (poly.length < 3) return 0;
    let sum = 0;
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i];
      const [x2, y2] = poly[(i + 1) % poly.length];
      sum += x1 * y2 - x2 * y1;
    }
    return Math.abs(sum) * 0.5;
  }

  function renderPfSequence(folds, punches) {
    if (!pfSequenceWrap) return;
    const scale = (v) => 10 + (v / 6) * 70;
    let layers = [[[0, 0], [6, 0], [6, 6], [0, 6]]];
    const stepsHtml = [];

    const renderLayersSvg = (polyLayers) => polyLayers
      .map((p) => {
        const ptsStr = p.map(([x, y]) => `${scale(x).toFixed(1)},${scale(y).toFixed(1)}`).join(' ');
        return `<polygon points="${ptsStr}" fill="rgba(56,189,248,0.16)" stroke="#e2e8f0" stroke-width="1.6" stroke-linejoin="round"/>`;
      })
      .join('');

    folds.forEach((f, idx) => {
      const x1 = scale(f.x1), y1 = scale(f.y1), x2 = scale(f.x2), y2 = scale(f.y2);
      const ax = scale(f.ax), ay = scale(f.ay), bx = scale(f.bx), by = scale(f.by);
      const ang = Math.atan2(by - ay, bx - ax);
      const hx1 = bx - 6 * Math.cos(ang - 0.5);
      const hy1 = by - 6 * Math.sin(ang - 0.5);
      const hx2 = bx - 6 * Math.cos(ang + 0.5);
      const hy2 = by - 6 * Math.sin(ang + 0.5);

      stepsHtml.push(`
        <div class="pf-step-card">
          <div class="pf-step-label">Fold ${idx + 1}</div>
          <svg width="88" height="88" viewBox="0 0 90 90" aria-hidden="true">
            <rect x="10" y="10" width="70" height="70" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.2" stroke-dasharray="3 3"/>
            ${renderLayersSvg(layers)}
            <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ffd154" stroke-width="1.8" stroke-dasharray="4 3"/>
            <line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#ffd154" stroke-width="1.8" stroke-linecap="round"/>
            <polygon points="${bx},${by} ${hx1.toFixed(1)},${hy1.toFixed(1)} ${hx2.toFixed(1)},${hy2.toFixed(1)}" fill="#ffd154"/>
          </svg>
        </div>
        <div class="pf-step-arrow" aria-hidden="true">→</div>
      `);

      const nextLayers = [];
      const oppFold = { a: f.a, b: f.b, c: f.c, keepSign: -f.keepSign };
      for (const layer of layers) {
        const kept = clipPolygonHalfPlane(layer, f);
        if (pfPolygonArea(kept) > 0.01) nextLayers.push(kept);
        const discarded = clipPolygonHalfPlane(layer, oppFold);
        if (pfPolygonArea(discarded) > 0.01) {
          nextLayers.push(discarded.map((pt) => reflectPtAcrossLine(pt, f)));
        }
      }
      layers = nextLayers;
    });

    const punchSvg = punches.map(([px, py]) =>
      `<circle cx="${scale(px).toFixed(1)}" cy="${scale(py).toFixed(1)}" r="4.5" fill="#0b1120" stroke="#ffd154" stroke-width="1.8"/>`
    ).join('');

    stepsHtml.push(`
      <div class="pf-step-card">
        <div class="pf-step-label">Punch</div>
        <svg width="88" height="88" viewBox="0 0 90 90" aria-hidden="true">
          <rect x="10" y="10" width="70" height="70" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.2" stroke-dasharray="3 3"/>
          ${renderLayersSvg(layers)}
          ${punchSvg}
        </svg>
      </div>
    `);

    pfSequenceWrap.innerHTML = stepsHtml.join('');
  }

  function renderPfOptionSvg(holes) {
    const scale = (v) => 12 + (v / 6) * 74;
    const circles = holes.map(([x, y]) =>
      `<circle cx="${scale(x).toFixed(1)}" cy="${scale(y).toFixed(1)}" r="4.4" fill="#0b1120" stroke="#ffffff" stroke-width="1.4"/>`
    ).join('');
    return `
      <svg width="88" height="88" viewBox="0 0 98 98" aria-hidden="true">
        <rect x="12" y="12" width="74" height="74" rx="2" fill="rgba(226,232,240,0.92)" stroke="#ffffff" stroke-width="1.5"/>
        <line x1="49" y1="12" x2="49" y2="86" stroke="rgba(15,23,42,0.14)" stroke-width="1" stroke-dasharray="2 2"/>
        <line x1="12" y1="49" x2="86" y2="49" stroke="rgba(15,23,42,0.14)" stroke-width="1" stroke-dasharray="2 2"/>
        ${circles}
      </svg>
    `;
  }

  function runNextPfTrial() {
    clearPfTimers();
    if (pfState.trialIndex >= pfState.trials.length) {
      finishPfRun();
      return;
    }

    pfState.phase = 'play';
    const trial = pfState.trials[pfState.trialIndex];
    const hitsSoFar = pfState.records.filter((r) => r.correct).length;
    pfTrialPill.textContent = `Trial ${pfState.trialIndex + 1} / ${pfState.trials.length}`;
    pfCorrectPill.textContent = String(hitsSoFar);

    hideAllScreens();
    pfScreenPlay.classList.remove('hidden');
    renderPfSequence(trial.folds, trial.punches);

    pfChoicesGrid.innerHTML = '';
    trial.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'spatial-choice-btn';
      btn.innerHTML = `<span class="spatial-choice-num">${idx + 1}</span>${renderPfOptionSvg(opt.holes)}`;
      btn.setAttribute('aria-label', `Option ${idx + 1}`);
      btn.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        handlePfChoice(idx);
      });
      pfChoicesGrid.appendChild(btn);
    });

    pfState.stimulusTs = performance.now();
  }

  function handlePfChoice(idx) {
    if (activeTask !== 'paperfolding' || pfState.phase !== 'play') return;
    const trial = pfState.trials[pfState.trialIndex];
    const opt = trial && trial.options[idx];
    if (!opt) return;

    const rtMs = Math.max(120, Math.round(performance.now() - pfState.stimulusTs));
    pfState.records.push({ correct: opt.isCorrect, rtMs });
    playChimpTone(opt.isCorrect ? 'pick' : 'error', opt.isCorrect ? 8 : 1);

    pfState.trialIndex += 1;
    runNextPfTrial();
  }

  function finishPfRun() {
    clearPfTimers();
    pfState.phase = 'results';
    const total = pfState.records.length;
    const hits = pfState.records.filter((r) => r.correct).length;
    const accPct = total > 0 ? (hits / total) * 100 : 0;
    const meanRt = total > 0
      ? Math.round(pfState.records.reduce((a, r) => a + r.rtMs, 0) / total)
      : 0;
    const pct = computeHigherIsBetterPercentile(paperFoldingAccCounts, accPct, 25, 5);

    pfResAcc.textContent = `${accPct.toFixed(1)}%`;
    pfResPercentile.innerHTML = formatPercentileHtml(pct, accPct >= 99.9);
    pfResRt.textContent = `${meanRt.toLocaleString()} ms`;
    pfResHits.textContent = `${hits} / ${total}`;
    pfResScore.textContent = `${Math.round(accPct)} / 100`;

    const pfRating = renderBragRatingCard('pf-brag-card', {
      pct,
      accPct,
      baselineVal: meanRt,
      fastVal: 2200,
      slowVal: 7000,
      speedLabel: `Mean RT (${meanRt} ms)`
    });
    saveTaskRunRating('paperfolding', pfRating);

    recordTaskScore('paperfolding', `${accPct.toFixed(0)}% (${hits}/${total})`, pct, accPct, false);
    renderPfStatsChart(accPct);

    hideAllScreens();
    pfScreenResults.classList.remove('hidden');
    pfRunAgainBtn.focus();
  }

  function startNewPfRun() {
    clearPfTimers();
    pfState.trialIndex = 0;
    pfState.trials = buildPfTrials();
    pfState.records = [];
    runNextPfTrial();
  }

  function resetPfToStart() {
    clearPfTimers();
    pfState.phase = 'start';
    pfState.trialIndex = 0;
    pfState.records = [];
    hideAllScreens();
    pfScreenStart.classList.remove('hidden');
  }

  /* =========================================================
     TEMPORAL REPRODUCTION (INTERVAL TIMING) IMPLEMENTATION
     ========================================================= */
  const TR_INTERVAL_POOL = [600, 700, 800, 880, 950, 980, 1300, 1700, 2100, 2500, 3000, 3400];

  function startTrDistractors() {
    if (trState.distractorInterval !== null) clearTimeout(trState.distractorInterval);
    let lastVal = '';
    const scheduleNext = () => {
      if (trDistractorDigit) {
        let next = String(Math.floor(Math.random() * 100));
        while (next === lastVal) {
          next = String(Math.floor(Math.random() * 100));
        }
        lastVal = next;
        trDistractorDigit.textContent = next;
      }
      const r = Math.random();
      const jitterMs = r < 0.45
        ? 70 + Math.floor(Math.random() * 140)
        : r < 0.8
          ? 220 + Math.floor(Math.random() * 430)
          : 700 + Math.floor(Math.random() * 550);
      trState.distractorInterval = setTimeout(scheduleNext, jitterMs);
    };
    scheduleNext();
  }

  function stopTrDistractors() {
    if (trState.distractorInterval !== null) {
      clearTimeout(trState.distractorInterval);
      trState.distractorInterval = null;
    }
    if (trDistractorDigit) trDistractorDigit.textContent = '';
  }

  function renderTrLogList() {
    const targets = [trLogList, trResLogList].filter(Boolean);
    if (targets.length === 0) return;
    const html = trState.records.length === 0
      ? '<div class="tr-log-empty">No trials recorded yet.</div>'
      : trState.records
        .map((r, idx) => {
          const errColor = r.absErrPct <= 12 ? '#4ade80' : r.absErrPct <= 25 ? '#fbbf24' : '#ff8082';
          const sign = r.signedBiasMs >= 0 ? '+' : '';
          return `
            <div class="tr-log-row">
              <span style="opacity:0.6;font-weight:700;">#${idx + 1}</span>
              <span style="color:rgba(255,255,255,0.82);">${r.targetMs} → <strong>${r.heldMs} ms</strong></span>
              <span style="color:${errColor};font-weight:700;">${sign}${r.signedBiasMs} ms</span>
            </div>
          `;
        })
        .reverse()
        .join('');
    targets.forEach((el) => {
      el.innerHTML = html;
    });
  }

  function runNextTrTrial() {
    clearTrTimers();
    if (trState.trialIndex >= trState.intervals.length) {
      finishTrRun();
      return;
    }

    const targetMs = trState.intervals[trState.trialIndex];
    trState.phase = 'encode';
    trState.isHolding = false;
    trState.holdStartTs = 0;

    trTrialPill.textContent = `Trial ${trState.trialIndex + 1} / ${trState.intervals.length}`;
    trCueOrb.classList.remove('holding');
    trCueOrb.classList.add('encoding');
    trCueOrb.disabled = true;

    hideAllScreens();
    trScreenPlay.classList.remove('hidden');
    startTrDistractors();
    playChimpTone('pick', 6);

    scheduleTrTimer(() => {
      if (activeTask !== 'temporalreproduction' || trState.phase !== 'encode') return;
      trState.phase = 'delay';
      trCueOrb.classList.remove('encoding');

      scheduleTrTimer(() => {
        if (activeTask !== 'temporalreproduction' || trState.phase !== 'delay') return;
        trState.phase = 'repro';
        trCueOrb.disabled = false;
      }, 650);
    }, targetMs);
  }

  function beginTrHold() {
    if (activeTask !== 'temporalreproduction' || trState.phase !== 'repro' || trState.isHolding) return;
    trState.isHolding = true;
    trState.holdStartTs = performance.now();
    trCueOrb.classList.add('holding');
    playChimpTone('pick', 6);
  }

  function endTrHold() {
    if (activeTask !== 'temporalreproduction' || trState.phase !== 'repro' || !trState.isHolding) return;
    const heldMs = Math.max(1, Math.round(performance.now() - trState.holdStartTs));
    trState.isHolding = false;
    trCueOrb.classList.remove('holding');

    if (heldMs < 120) {
      return;
    }

    stopTrDistractors();
    trCueOrb.disabled = true;
    const targetMs = trState.intervals[trState.trialIndex];
    const absErrPct = (Math.abs(heldMs - targetMs) / targetMs) * 100;
    const signedBiasMs = heldMs - targetMs;
    const ratio = heldMs / targetMs;

    trState.records.push({ targetMs, heldMs, absErrPct, signedBiasMs, ratio });
    renderTrLogList();
    playChimpTone('pick', 6);

    trState.trialIndex += 1;
    trState.phase = 'delay';
    scheduleTrTimer(runNextTrTrial, 380);
  }

  function finishTrRun() {
    clearTrTimers();
    trState.phase = 'results';

    const recs = trState.records;
    const n = recs.length;
    const meanErrPct = n > 0 ? recs.reduce((a, r) => a + r.absErrPct, 0) / n : 0;
    const ratios = recs.map((r) => r.ratio);
    const meanRatio = n > 0 ? ratios.reduce((a, v) => a + v, 0) / n : 1;
    const ratioSd = n > 1
      ? Math.sqrt(ratios.reduce((a, v) => a + (v - meanRatio) ** 2, 0) / (n - 1))
      : 0;
    const cv = meanRatio > 0 ? ratioSd / meanRatio : 0;

    const subRecs = recs.filter((r) => r.targetMs < 1000);
    const supraRecs = recs.filter((r) => r.targetMs >= 1000);
    const subErr = subRecs.length > 0 ? subRecs.reduce((a, r) => a + r.absErrPct, 0) / subRecs.length : 0;
    const supraErr = supraRecs.length > 0 ? supraRecs.reduce((a, r) => a + r.absErrPct, 0) / supraRecs.length : 0;
    const meanBiasMs = n > 0 ? Math.round(recs.reduce((a, r) => a + r.signedBiasMs, 0) / n) : 0;

    const pct = computeLowerIsBetterPercentile(temporalReproErrorCounts, meanErrPct, 0, 3.5);

    trResErr.textContent = `${meanErrPct.toFixed(1)}%`;
    trResPercentile.innerHTML = formatPercentileHtml(pct, meanErrPct < 4.5);
    trResCv.textContent = cv.toFixed(2);
    trResSub.textContent = `${subErr.toFixed(1)}%`;
    trResSupra.textContent = `${supraErr.toFixed(1)}%`;
    trResBias.textContent = `${meanBiasMs >= 0 ? '+' : ''}${meanBiasMs} ms`;

    recordTaskScore('temporalreproduction', `${meanErrPct.toFixed(1)}% err (CV ${cv.toFixed(2)})`, pct, meanErrPct, true);
    renderTrStatsChart(meanErrPct);

    hideAllScreens();
    trScreenResults.classList.remove('hidden');
    trRunAgainBtn.focus();
  }

  function startNewTrRun() {
    clearTrTimers();
    trState.trialIndex = 0;
    trState.intervals = TR_INTERVAL_POOL.slice().sort(() => Math.random() - 0.5);
    trState.records = [];
    renderTrLogList();
    runNextTrTrial();
  }

  function resetTrToStart() {
    clearTrTimers();
    trState.phase = 'start';
    trState.trialIndex = 0;
    trState.isHolding = false;
    trState.records = [];
    renderTrLogList();
    hideAllScreens();
    trScreenStart.classList.remove('hidden');
  }

  /* =========================================================
     KEYBOARD NAVIGATION (CHIMP TEST)
     ========================================================= */
  function moveKeyboardFocus(dRow, dCol) {
    const cols = prefs.cols;
    const rows = prefs.rows;
    const curRow = Math.floor(chimpState.focusedIndex / cols);
    const curCol = chimpState.focusedIndex % cols;

    let nextRow = (curRow + dRow + rows) % rows;
    let nextCol = (curCol + dCol + cols) % cols;
    let candidate = nextRow * cols + nextCol;

    for (let step = 0; step < cols * rows; step++) {
      const c = chimpState.cells[candidate];
      if (c && c.number !== null && !c.removed) {
        chimpState.focusedIndex = candidate;
        renderChimpBoard();
        return;
      }
      nextCol = (nextCol + (dCol !== 0 ? dCol : 1) + cols) % cols;
      if (dRow !== 0) {
        nextRow = (nextRow + dRow + rows) % rows;
      } else if (nextCol === 0) {
        nextRow = (nextRow + 1) % rows;
      }
      candidate = nextRow * cols + nextCol;
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && customizeDrawer.classList.contains('hidden')) {
      e.preventDefault();
      if (taskDropdownMenu.classList.contains('hidden')) {
        openTaskDropdown();
      } else if (document.activeElement === taskSearchInput) {
        closeTaskDropdown();
      } else {
        taskSearchInput.focus();
        taskSearchInput.select();
      }
      return;
    }

    if (!taskDropdownMenu.classList.contains('hidden')) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeTaskDropdown();
      }
      return;
    }

    if (!customizeDrawer.classList.contains('hidden')) {
      if (e.key === 'Escape') {
        closeDrawer();
      }
      return;
    }

    if (e.key === 'Escape' && (!scoreHistoryModal || scoreHistoryModal.classList.contains('hidden'))) {
      e.preventDefault();
      resetActiveTaskToStart();
      return;
    }

    // Do not fire background game shortcuts while viewing Scores / Brain Map
    if (!scoresScreen.classList.contains('hidden')) {
      return;
    }

    // Do not intercept typing inside form inputs (except dedicated recall inputs handled by their forms)
    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    if ((activeTag === 'INPUT' || activeTag === 'TEXTAREA') && document.activeElement !== nmAnswerInput) {
      return;
    }

    if (activeTask === 'visual') {
      if (e.key === 'Enter' || e.key === ' ') {
        if (vmState.phase === 'start') {
          e.preventDefault();
          startNewVisualRun();
        } else if (vmState.phase === 'gameover') {
          e.preventDefault();
          startNewVisualRun();
        }
      }
      return;
    }

    if (activeTask === 'number') {
      if (e.key === 'Enter' || e.key === ' ') {
        if (nmState.phase === 'reveal') {
          e.preventDefault();
          enterNumberRecall();
        } else if (e.key === 'Enter' && nmState.phase === 'start' && document.activeElement !== nmStartLevelInput) {
          e.preventDefault();
          startNewNumberRun();
        } else if (e.key === 'Enter' && nmState.phase === 'feedback' && nmState.wasCorrect) {
          e.preventDefault();
          advanceNumberRound();
        } else if (e.key === 'Enter' && nmState.phase === 'gameover' && nmState.buttonsReady) {
          e.preventDefault();
          startNewNumberRun();
        }
      }
      return;
    }

    if (activeTask === 'sequence') {
      if (e.key === 'Enter' || e.key === ' ') {
        if (smState.phase === 'start' && document.activeElement !== smStartLevelInput) {
          e.preventDefault();
          startNewSequenceRun();
        } else if (smState.phase === 'gameover') {
          e.preventDefault();
          startNewSequenceRun();
        }
      }
      return;
    }

    if (activeTask === 'verbal') {
      if (vbmState.phase === 'play') {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handleVerbalChoice(true);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleVerbalChoice(false);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (vbmState.phase === 'start' || vbmState.phase === 'gameover') {
          e.preventDefault();
          startNewVerbalRun();
        }
      }
      return;
    }

    if (activeTask === 'reaction') {
      if (e.key === ' ' || e.key === 'Enter') {
        if (rtState.phase === 'gameover') {
          e.preventDefault();
          rtState.times = [];
          startReactionAttempt();
        } else {
          e.preventDefault();
          handleReactionPress();
        }
      }
      return;
    }

    if (activeTask === 'flanker') {
      if (e.repeat) return;
      if (fkState.phase === 'stimulus') {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handleFlankerResponse('left');
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleFlankerResponse('right');
        }
      } else if (fkState.phase === 'start' || fkState.phase === 'results') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startNewFlankerRun();
        }
      }
      return;
    }

    if (activeTask === 'posner') {
      if (e.repeat) return;
      const keyLower = e.key.toLowerCase();
      if (keyLower === 'f' || e.key === 'ArrowLeft') {
        if (pcState.phase === 'fixation' || pcState.phase === 'cue' || pcState.phase === 'target') {
          e.preventDefault();
          handlePosnerResponse('left');
        }
      } else if (keyLower === 'j' || e.key === 'ArrowRight') {
        if (pcState.phase === 'fixation' || pcState.phase === 'cue' || pcState.phase === 'target') {
          e.preventDefault();
          handlePosnerResponse('right');
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (pcState.phase === 'start' || pcState.phase === 'results')) {
        e.preventDefault();
        startNewPosnerRun();
      }
      return;
    }

    if (activeTask === 'stopsignal') {
      if (e.repeat) return;
      if (sstState.phase === 'stimulus') {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handleStopSignalResponse('left');
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleStopSignalResponse('right');
        }
      } else if (sstState.phase === 'break') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          runNextStopSignalTrial();
        }
      } else if (sstState.phase === 'start' || sstState.phase === 'results') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startNewStopSignalRun();
        }
      }
      return;
    }

    if (activeTask === 'gonogo') {
      if (e.repeat) return;
      if (e.key === ' ') {
        if (gngState.phase === 'circle') {
          e.preventDefault();
          handleGoNoGoPress();
        } else if (gngState.phase === 'start' || gngState.phase === 'results') {
          e.preventDefault();
          startNewGoNoGoRun();
        }
      } else if (e.key === 'Enter' && (gngState.phase === 'start' || gngState.phase === 'results')) {
        e.preventDefault();
        startNewGoNoGoRun();
      }
      return;
    }

    if (activeTask === 'visualsearch') {
      if (e.repeat) return;
      const keyLower = e.key.toLowerCase();
      if (vsState.phase === 'search') {
        if (keyLower === 'f') {
          e.preventDefault();
          handleVisualSearchResponse(true);
        } else if (keyLower === 'j') {
          e.preventDefault();
          handleVisualSearchResponse(false);
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (vsState.phase === 'start' || vsState.phase === 'results')) {
        e.preventDefault();
        startNewVisualSearchRun();
      }
      return;
    }

    if (activeTask === 'mentalrotation') {
      if (e.repeat) return;
      const keyLower = e.key.toLowerCase();
      if (mrState.phase === 'stimulus') {
        if (keyLower === 'f') {
          e.preventDefault();
          handleMentalRotationResponse(false);
        } else if (keyLower === 'j') {
          e.preventDefault();
          handleMentalRotationResponse(true);
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (mrState.phase === 'start' || mrState.phase === 'results')) {
        e.preventDefault();
        startNewMentalRotationRun();
      }
      return;
    }

    if (activeTask === 'nback') {
      if (e.repeat) return;
      const keyLower = e.key.toLowerCase();
      if (nbState.phase === 'stream') {
        if (nbState.modality === 'single') {
          if (e.key === ' ' || keyLower === 'm' || keyLower === 'l') {
            e.preventDefault();
            handleNBackChannelPress('letter');
          }
        } else if (nbState.modality === 'dual') {
          if (keyLower === 'a' || e.key === 'ArrowLeft') {
            e.preventDefault();
            handleNBackChannelPress('pos');
          } else if (keyLower === 'l' || e.key === 'ArrowRight') {
            e.preventDefault();
            handleNBackChannelPress('letter');
          }
        } else if (nbState.modality === 'quad') {
          if (e.key === '1' || keyLower === 'a') {
            e.preventDefault();
            handleNBackChannelPress('pos');
          } else if (e.key === '2' || keyLower === 's') {
            e.preventDefault();
            handleNBackChannelPress('color');
          } else if (e.key === '3' || keyLower === 'k') {
            e.preventDefault();
            handleNBackChannelPress('shape');
          } else if (e.key === '4' || keyLower === 'l') {
            e.preventDefault();
            handleNBackChannelPress('letter');
          }
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (nbState.phase === 'start' || nbState.phase === 'results') && document.activeElement !== nbStartNInput) {
        e.preventDefault();
        startNewNBackRun();
      }
      return;
    }

    if (activeTask === 'taskswitching') {
      if (e.repeat) return;
      const keyLower = e.key.toLowerCase();
      if (tsState.phase === 'stimulus') {
        if (keyLower === 'f' || e.key === 'ArrowLeft') {
          e.preventDefault();
          handleTaskSwitchingResponse('left');
        } else if (keyLower === 'j' || e.key === 'ArrowRight') {
          e.preventDefault();
          handleTaskSwitchingResponse('right');
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (tsState.phase === 'start' || tsState.phase === 'results')) {
        e.preventDefault();
        startNewTaskSwitchingRun();
      }
      return;
    }

    if (activeTask === 'stroop') {
      if (e.repeat) return;
      const keyLower = e.key.toLowerCase();
      if (stState.phase === 'stimulus') {
        if (keyLower === 'r' || e.key === '1') {
          e.preventDefault();
          handleStroopResponse('red');
        } else if (keyLower === 'g' || e.key === '2') {
          e.preventDefault();
          handleStroopResponse('green');
        } else if (keyLower === 'b' || e.key === '3') {
          e.preventDefault();
          handleStroopResponse('blue');
        } else if (keyLower === 'y' || e.key === '4') {
          e.preventDefault();
          handleStroopResponse('yellow');
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (stState.phase === 'start' || stState.phase === 'results')) {
        e.preventDefault();
        startNewStroopRun();
      }
      return;
    }

    if (activeTask === 'toweroflondon') {
      if (e.repeat) return;
      if (tolState.phase === 'play') {
        const pegNum = Number(e.key);
        if (pegNum >= 1 && pegNum <= (tolState.capacities || TOL_CAPACITIES).length) {
          e.preventDefault();
          handleTolPegTap(pegNum - 1);
        } else if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          resetCurrentTolBoard();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          tolState.selectedPeg = null;
          updateTolBoardUI();
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (tolState.phase === 'start' || tolState.phase === 'results')) {
        e.preventDefault();
        startNewTowerOfLondonRun();
      }
      return;
    }

    if (activeTask === 'trailmaking') {
      if (e.repeat) return;
      if ((e.key === 'Enter' || e.key === ' ') && (tmtState.phase === 'practiceA' || tmtState.phase === 'practiceB')) {
        e.preventDefault();
        startTrailActivePart(tmtState.phase === 'practiceA' ? 'A' : 'B');
      } else if ((e.key === 'Enter' || e.key === ' ') && tmtState.phase === 'results') {
        e.preventDefault();
        resetTrailMakingToStart();
      }
      return;
    }

    if (activeTask === 'ospan') {
      if (e.repeat) return;
      const keyUpper = e.key.toUpperCase();
      if (ospanState.phase === 'math_eq' || ospanState.phase === 'calib_eq') {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          advanceOspanMathToTf(false);
        }
      } else if (ospanState.phase === 'math_tf' || ospanState.phase === 'calib_tf') {
        if (keyUpper === 'T' || e.key === 'ArrowLeft') {
          e.preventDefault();
          handleOspanTrueFalse(true);
        } else if (keyUpper === 'F' || e.key === 'ArrowRight') {
          e.preventDefault();
          handleOspanTrueFalse(false);
        }
      } else if (ospanState.phase === 'recall') {
        if (OSPAN_LETTERS.includes(keyUpper)) {
          e.preventDefault();
          appendOspanRecallToken(keyUpper);
        } else if (e.key === '-' || e.key === ' ') {
          e.preventDefault();
          appendOspanRecallToken('_');
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
          e.preventDefault();
          backspaceOspanRecall();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          submitOspanRecall();
        }
      } else if (ospanState.phase === 'results' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        resetOspanToStart();
      }
      return;
    }

    if (activeTask === 'ufov') {
      if (e.repeat) return;
      const keyLower = e.key.toLowerCase();
      if (ufovState.phase === 'resp_center') {
        if (keyLower === 'c' || e.key === '1') {
          e.preventDefault();
          handleUfovCenterChoice('car');
        } else if (keyLower === 't' || e.key === '2') {
          e.preventDefault();
          handleUfovCenterChoice('truck');
        } else if (ufovState.mode === 'superhard' && (keyLower === 'b' || e.key === '3')) {
          e.preventDefault();
          handleUfovCenterChoice('bus');
        } else if (ufovState.mode === 'superhard' && (keyLower === 'm' || e.key === '4')) {
          e.preventDefault();
          handleUfovCenterChoice('moto');
        }
      } else if (ufovState.phase === 'resp_periph') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= 8) {
          e.preventDefault();
          handleUfovPeriphChoice(digit - 1);
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (ufovState.phase === 'start' || ufovState.phase === 'results')) {
        e.preventDefault();
        startNewUfovRun();
      }
      return;
    }

    if (activeTask === 'visualtracking') {
      if (e.repeat) return;
      if (motState.phase === 'select' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        submitMotSelection();
      } else if ((e.key === 'Enter' || e.key === ' ') && (motState.phase === 'start' || motState.phase === 'results')) {
        e.preventDefault();
        startNewMotRun();
      }
      return;
    }

    if (activeTask === 'melodytap') {
      if (e.repeat) return;
      const keyLower = e.key.toLowerCase();
      if (mtState.phase === 'tap') {
        if (keyLower === 'a') {
          e.preventDefault();
          handleMtPadInput(0);
        } else if (keyLower === 's') {
          e.preventDefault();
          handleMtPadInput(1);
        } else if (keyLower === 'd') {
          e.preventDefault();
          handleMtPadInput(2);
        } else if (keyLower === 'f') {
          e.preventDefault();
          handleMtPadInput(3);
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (mtState.phase === 'start' || mtState.phase === 'results')) {
        e.preventDefault();
        startNewMtRun();
      }
      return;
    }

    if (activeTask === 'objectlocation') {
      if (e.repeat) return;
      if ((e.key === 'Enter' || e.key === ' ') && (olState.phase === 'start' || olState.phase === 'results')) {
        e.preventDefault();
        startNewOlRun();
      }
      return;
    }

    if (activeTask === 'bimanual') {
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'a' || k === 's' || k === 'd') {
        bmtState.keys[k] = true;
        if (bmtState.phase === 'play' || bmtState.phase === 'countdown') e.preventDefault();
      } else if ((e.key === 'Enter' || e.key === ' ') && (bmtState.phase === 'start' || bmtState.phase === 'results')) {
        e.preventDefault();
        startNewBmtRun();
      }
      return;
    }

    if (activeTask === 'prl') {
      if (e.repeat) return;
      if (prlState.phase === 'choice') {
        if (e.key === 'ArrowLeft' || e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          handlePrlChoice('left');
        } else if (e.key === 'ArrowRight' || e.key === 'j' || e.key === 'J') {
          e.preventDefault();
          handlePrlChoice('right');
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (prlState.phase === 'start' || prlState.phase === 'results')) {
        e.preventDefault();
        startNewPrlRun();
      }
      return;
    }

    if (activeTask === 'inspectiontime') {
      if (e.repeat) return;
      if (itState.phase === 'respond') {
        if (e.key === 'ArrowLeft' || e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          handleItChoice('left');
        } else if (e.key === 'ArrowRight' || e.key === 'j' || e.key === 'J') {
          e.preventDefault();
          handleItChoice('right');
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (itState.phase === 'start' || itState.phase === 'results')) {
        e.preventDefault();
        startNewItRun();
      }
      return;
    }

    if (activeTask === 'subitizing') {
      if (e.repeat) return;
      if ((e.key === 'Enter' || e.key === ' ') && (seState.phase === 'start' || seState.phase === 'results')) {
        e.preventDefault();
        startSeTest();
      }
      return;
    }

    if (activeTask === 'attentionalblink') {
      if (e.repeat) return;
      if ((e.key === 'Enter' || e.key === ' ') && (abState.phase === 'start' || abState.phase === 'results')) {
        e.preventDefault();
        startNewAbRun();
      }
      return;
    }

    if (activeTask === 'hick') {
      if (e.repeat) return;
      const kUp = e.key.toUpperCase();
      if (hkState.phase === 'stimulus' && HK_SETS[8].includes(kUp)) {
        e.preventDefault();
        handleHkInput(kUp);
      } else if ((e.key === 'Enter' || e.key === ' ') && (hkState.phase === 'start' || hkState.phase === 'results')) {
        e.preventDefault();
        startNewHkRun();
      }
      return;
    }

    if (activeTask === 'bart') {
      if (e.repeat) return;
      if (bartState.phase === 'pump') {
        if (e.key === ' ') {
          e.preventDefault();
          handleBartPump();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          handleBartCashOut();
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (bartState.phase === 'start' || bartState.phase === 'results')) {
        e.preventDefault();
        startNewBartRun();
      }
      return;
    }

    if (activeTask === 'shepardmetzler') {
      if (e.repeat) return;
      if (sm3State.phase === 'play') {
        if (e.key === 'ArrowLeft' || e.key === 's' || e.key === 'S') {
          e.preventDefault();
          handleSm3Choice(false);
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          handleSm3Choice(true);
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (sm3State.phase === 'start' || sm3State.phase === 'results')) {
        e.preventDefault();
        startNewSm3Run();
      }
      return;
    }

    if (activeTask === 'perspectivetaking') {
      if (e.repeat) return;
      if (ptState.phase === 'play') {
        const d = Number(e.key);
        if (d >= 1 && d <= 4) {
          e.preventDefault();
          handlePtChoice(d - 1);
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (ptState.phase === 'start' || ptState.phase === 'results')) {
        e.preventDefault();
        startNewPtRun();
      }
      return;
    }

    if (activeTask === 'paperfolding') {
      if (e.repeat) return;
      if (pfState.phase === 'play') {
        const d = Number(e.key);
        if (d >= 1 && d <= 4) {
          e.preventDefault();
          handlePfChoice(d - 1);
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (pfState.phase === 'start' || pfState.phase === 'results')) {
        e.preventDefault();
        startNewPfRun();
      }
      return;
    }

    if (activeTask === 'temporalreproduction') {
      if (e.repeat) return;
      if (trState.phase === 'repro' && e.key === ' ') {
        e.preventDefault();
        beginTrHold();
      } else if ((e.key === 'Enter' || e.key === ' ') && (trState.phase === 'start' || trState.phase === 'results')) {
        e.preventDefault();
        startNewTrRun();
      }
      return;
    }

    if (activeTask === 'aim') {
      if (e.repeat) return;
      if ((e.key === 'Enter' || e.key === ' ') && (aimState.phase === 'start' || aimState.phase === 'results')) {
        e.preventDefault();
        startAimRun();
      }
      return;
    }

    if (chimpState.phase === 'intermission') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        startChimpRound(false);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        retryCurrentChimpLevel();
      }
      return;
    }

    if (chimpState.phase === 'gameover') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        startNewChimpRun();
      }
      return;
    }

    if (chimpState.phase === 'study' || chimpState.phase === 'recall') {
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        retryCurrentChimpLevel();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        moveKeyboardFocus(-1, 0);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        moveKeyboardFocus(1, 0);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveKeyboardFocus(0, -1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveKeyboardFocus(0, 1);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleChimpTileSelect(chimpState.focusedIndex);
      }
    }
  });

  // Searchable task dropdown wiring
  taskDropdownTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (taskDropdownMenu.classList.contains('hidden')) {
      openTaskDropdown();
    } else {
      closeTaskDropdown();
    }
  });

  taskSearchInput.addEventListener('input', () => {
    renderTaskDropdownLists(taskSearchInput.value);
  });

  taskSearchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const firstMatch = taskAllList.querySelector('.task-option');
      if (firstMatch && firstMatch.dataset.taskId) {
        const targetId = firstMatch.dataset.taskId;
        closeTaskDropdown();
        switchTask(targetId);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeTaskDropdown();
      taskDropdownTrigger.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (!taskDropdown.contains(e.target)) {
      closeTaskDropdown();
    }
    const bmDropdown = document.getElementById('bm-game-dropdown');
    const bmMenu = document.getElementById('bm-game-dropdown-menu');
    const bmTrigger = document.getElementById('bm-game-dropdown-trigger');
    if (bmDropdown && bmMenu && !bmDropdown.contains(e.target) && !bmMenu.classList.contains('hidden')) {
      bmDropdown.classList.remove('open');
      bmMenu.classList.add('hidden');
      if (bmTrigger) bmTrigger.setAttribute('aria-expanded', 'false');
    }
  });

  window.addEventListener('resize', () => {
  updateChimpBoardDimensions();
    updateVisualBoardDimensions();
    updateSequenceBoardDimensions();
  });

  // Prevent wheel/touch scroll inside the dropdown menu from bubbling into page scroll at top/bottom bounds
  taskDropdownMenu.addEventListener('wheel', (e) => {
    const atTop = taskDropdownMenu.scrollTop <= 0 && e.deltaY < 0;
    const atBottom = taskDropdownMenu.scrollTop + taskDropdownMenu.clientHeight >= taskDropdownMenu.scrollHeight - 1 && e.deltaY > 0;
    if (atTop || atBottom) {
      e.preventDefault();
    }
  }, { passive: false });

  let dropdownTouchStartY = 0;
  taskDropdownMenu.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches.length > 0) {
      dropdownTouchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  taskDropdownMenu.addEventListener('touchmove', (e) => {
    const currentY = e.touches[0].clientY;
    const deltaY = dropdownTouchStartY - currentY;
    const atTop = taskDropdownMenu.scrollTop <= 0 && deltaY < 0;
    const atBottom = taskDropdownMenu.scrollTop + taskDropdownMenu.clientHeight >= taskDropdownMenu.scrollHeight - 1 && deltaY > 0;
    if (atTop || atBottom) {
      e.preventDefault();
    }
  }, { passive: false });

  if (bmDetailPanel) {
    bmDetailPanel.addEventListener('wheel', (e) => {
      if (e.target && e.target.closest('#bm-game-dropdown-menu')) return;
      const atTop = bmDetailPanel.scrollTop <= 0 && e.deltaY < 0;
      const atBottom = bmDetailPanel.scrollTop + bmDetailPanel.clientHeight >= bmDetailPanel.scrollHeight - 1 && e.deltaY > 0;
      if (atTop || atBottom) {
        e.preventDefault();
      }
    }, { passive: false });

    let bmTouchStartY = 0;
    bmDetailPanel.addEventListener('touchstart', (e) => {
      if (e.target && e.target.closest('#bm-game-dropdown-menu')) return;
      if (e.touches && e.touches.length > 0) {
        bmTouchStartY = e.touches[0].clientY;
      }
    }, { passive: true });

    bmDetailPanel.addEventListener('touchmove', (e) => {
      if (e.target && e.target.closest('#bm-game-dropdown-menu')) return;
      const currentY = e.touches[0].clientY;
      const deltaY = bmTouchStartY - currentY;
      const atTop = bmDetailPanel.scrollTop <= 0 && deltaY < 0;
      const atBottom = bmDetailPanel.scrollTop + bmDetailPanel.clientHeight >= bmDetailPanel.scrollHeight - 1 && deltaY > 0;
      if (atTop || atBottom) {
        e.preventDefault();
      }
    }, { passive: false });
  }

  let draftPrefs = { ...prefs };

  function syncStartLevelUI(val) {
    const maxCells = prefs.cols * prefs.rows;
    const clamped = Math.max(1, Math.min(maxCells, Number(val) || 1));
    if (startLevelInput) {
      startLevelInput.max = String(maxCells);
      startLevelInput.value = String(clamped);
    }
    cfgStartLevel.max = String(maxCells);
    cfgStartLevel.value = String(clamped);
    cfgStartLevelVal.textContent = String(clamped);
  }

  function syncVmStartLevelUI(val) {
    const clamped = Math.max(1, Math.min(50, val));
    if (vmStartLevelInput) vmStartLevelInput.value = String(clamped);
    cfgVmStartLevel.value = String(Math.min(30, clamped));
    cfgVmStartLevelVal.textContent = String(clamped);
  }

  function syncNmStartLevelUI(val) {
    const clamped = Math.max(1, Math.min(40, val));
    if (nmStartLevelInput) nmStartLevelInput.value = String(clamped);
    cfgNmStartLevel.value = String(Math.min(25, clamped));
    cfgNmStartLevelVal.textContent = String(clamped);
  }

  function syncSmStartLevelUI(val) {
    const clamped = Math.max(1, Math.min(50, val));
    if (smStartLevelInput) smStartLevelInput.value = String(clamped);
    cfgSmStartLevel.value = String(Math.min(30, clamped));
    cfgSmStartLevelVal.textContent = String(clamped);
  }

  function syncFkModeUI(mode) {
    document.querySelectorAll('#fk-start-mode-group .choice-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.fkMode === mode);
    });
    document.querySelectorAll('#cfg-fk-mode-group .choice-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.fkMode === mode);
    });
  }

  function syncPcModeUI(mode) {
    document.querySelectorAll('#pc-start-mode-group .choice-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.pcMode === mode);
    });
    document.querySelectorAll('#cfg-pc-mode-group .choice-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.pcMode === mode);
    });
  }

  function syncSstModeUI(mode) {
    document.querySelectorAll('#sst-start-mode-group .choice-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.sstMode === mode);
    });
    document.querySelectorAll('#cfg-sst-mode-group .choice-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.sstMode === mode);
    });
  }

  function syncNbLevelUI(n, modality = prefs.nbModality) {
    const clamped = Math.max(1, Math.min(9, Number(n) || 1));
    if (nbStartNInput) nbStartNInput.value = String(clamped);
    if (cfgNbLevel) cfgNbLevel.value = String(clamped);
    if (cfgNbLevelVal) cfgNbLevelVal.textContent = `${clamped}-Back`;
    document.querySelectorAll('#nb-start-modality-group .choice-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nbModality === modality);
    });
    document.querySelectorAll('#cfg-nb-modality-group .choice-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nbModality === modality);
    });
  }

  function openDrawer() {
    draftPrefs = { ...prefs };
    const maxCells = draftPrefs.cols * draftPrefs.rows;
    cfgStartLevel.max = String(maxCells);
    cfgStartLevel.value = String(Math.min(draftPrefs.startLevel, maxCells));
    cfgStartLevelVal.textContent = cfgStartLevel.value;

    cfgVmStartLevel.value = String(Math.min(30, draftPrefs.vmStartLevel));
    cfgVmStartLevelVal.textContent = String(draftPrefs.vmStartLevel);

    cfgNmStartLevel.value = String(Math.min(25, draftPrefs.nmStartLevel));
    cfgNmStartLevelVal.textContent = String(draftPrefs.nmStartLevel);
    if (cfgNmTimeScale && cfgNmTimeScaleVal) {
      const sliderVal = draftPrefs.nmTimeScale === 0 ? 3.25 : draftPrefs.nmTimeScale;
      cfgNmTimeScale.value = String(sliderVal);
      cfgNmTimeScaleVal.textContent = formatNmTimeScaleLabel(draftPrefs.nmTimeScale);
    }

    cfgSmStartLevel.value = String(Math.min(30, draftPrefs.smStartLevel));
    cfgSmStartLevelVal.textContent = String(draftPrefs.smStartLevel);

    cfgFkPause.value = String(draftPrefs.fkPauseMs);
    cfgFkPauseVal.textContent = `${draftPrefs.fkPauseMs} ms`;
    function renderDraftRtInputs() {
      const listEl = document.getElementById('cfg-rt-inputs-list');
      const countEl = document.getElementById('cfg-rt-inputs-count');
      const addBtn = document.getElementById('cfg-rt-add-input-btn');
      if (!listEl) return;
      if (!Array.isArray(draftPrefs.rtInputs) || draftPrefs.rtInputs.length === 0) {
        draftPrefs.rtInputs = [{ id: 'default', name: 'Default', delayMs: Math.max(0, Number(draftPrefs.rtDelayMs) || 18) }];
      }
      if (!draftPrefs.rtInputs.some((i) => i.id === draftPrefs.rtActiveInputId)) {
        draftPrefs.rtActiveInputId = draftPrefs.rtInputs[0].id;
      }
      const activeInp = draftPrefs.rtInputs.find((i) => i.id === draftPrefs.rtActiveInputId) || draftPrefs.rtInputs[0];
      draftPrefs.rtDelayMs = Math.max(0, Math.min(150, Number(activeInp.delayMs) || 0));

      if (countEl) countEl.textContent = `${draftPrefs.rtInputs.length} / 5`;
      if (addBtn) addBtn.disabled = draftPrefs.rtInputs.length >= 5;

      listEl.innerHTML = '';
      draftPrefs.rtInputs.forEach((inp, idx) => {
        const isActive = inp.id === draftPrefs.rtActiveInputId;
        const row = document.createElement('div');
        row.className = `rt-input-row${isActive ? ' is-active' : ''}`;
        row.innerHTML = `
          <input type="radio" name="rt-active-input" class="rt-input-radio" ${isActive ? 'checked' : ''} title="Set active input source" />
          <input type="text" class="rt-input-name" value="${String(inp.name || '').replace(/"/g, '&quot;')}" maxlength="24" placeholder="Input name" />
          <input type="number" class="rt-input-delay" min="0" max="150" step="1" value="${Math.max(0, Math.min(150, Math.round(Number(inp.delayMs) || 0)))}" />
          <button type="button" class="rt-input-del-btn" ${draftPrefs.rtInputs.length <= 1 ? 'disabled' : ''} title="Remove input source" aria-label="Remove input source">×</button>
        `;
        row.querySelector('.rt-input-radio').addEventListener('change', () => {
          draftPrefs.rtActiveInputId = inp.id;
          draftPrefs.rtDelayMs = Math.max(0, Math.min(150, Number(inp.delayMs) || 0));
          renderDraftRtInputs();
        });
        row.querySelector('.rt-input-name').addEventListener('input', (e) => {
          inp.name = e.target.value.slice(0, 24);
        });
        row.querySelector('.rt-input-delay').addEventListener('input', (e) => {
          const v = Math.max(0, Math.min(150, Math.round(Number(e.target.value) || 0)));
          inp.delayMs = v;
          if (draftPrefs.rtActiveInputId === inp.id) draftPrefs.rtDelayMs = v;
        });
        row.querySelector('.rt-input-del-btn').addEventListener('click', () => {
          if (draftPrefs.rtInputs.length <= 1) return;
          draftPrefs.rtInputs.splice(idx, 1);
          if (draftPrefs.rtActiveInputId === inp.id) {
            draftPrefs.rtActiveInputId = draftPrefs.rtInputs[0].id;
          }
          renderDraftRtInputs();
        });
        listEl.appendChild(row);
      });
    }
    renderDraftRtInputs();
    const cfgRtAddInputBtn = document.getElementById('cfg-rt-add-input-btn');
    if (cfgRtAddInputBtn && !cfgRtAddInputBtn.dataset.bound) {
      cfgRtAddInputBtn.dataset.bound = '1';
      cfgRtAddInputBtn.addEventListener('click', () => {
        if (!Array.isArray(draftPrefs.rtInputs)) draftPrefs.rtInputs = [];
        if (draftPrefs.rtInputs.length >= 5) return;
        const newId = `input_${Date.now().toString(36)}_${draftPrefs.rtInputs.length + 1}`;
        draftPrefs.rtInputs.push({ id: newId, name: `Input ${draftPrefs.rtInputs.length + 1}`, delayMs: 18 });
        draftPrefs.rtActiveInputId = newId;
        draftPrefs.rtDelayMs = 18;
        renderDraftRtInputs();
      });
    }
    document.querySelectorAll('#cfg-rt-stopwatch-group .choice-pill').forEach((btn) => {
      btn.classList.toggle('active', (btn.dataset.rtStopwatch === 'on') === Boolean(draftPrefs.rtShowStopwatch));
      if (!btn.dataset.bound) {
        btn.dataset.bound = '1';
        btn.addEventListener('click', () => {
          draftPrefs.rtShowStopwatch = btn.dataset.rtStopwatch === 'on';
          document.querySelectorAll('#cfg-rt-stopwatch-group .choice-pill').forEach((b) => {
            b.classList.toggle('active', b === btn);
          });
        });
      }
    });
    syncFkModeUI(draftPrefs.fkMode);
    syncPcModeUI(draftPrefs.pcMode);
    syncSstModeUI(draftPrefs.sstMode);
    syncNbLevelUI(draftPrefs.nbLevel, draftPrefs.nbModality);

    document.getElementById('cfg-chimp-group-level').classList.toggle('hidden', activeTask !== 'chimp');
    document.getElementById('cfg-chimp-group-strikes').classList.toggle('hidden', activeTask !== 'chimp');
    document.getElementById('cfg-chimp-group-timer').classList.toggle('hidden', activeTask !== 'chimp');
    document.getElementById('cfg-chimp-group-grid').classList.toggle('hidden', activeTask !== 'chimp');
    document.getElementById('cfg-vm-group-level').classList.toggle('hidden', activeTask !== 'visual');
    const cfgVmPracticeGroup = document.getElementById('cfg-vm-group-practice');
    if (cfgVmPracticeGroup) cfgVmPracticeGroup.classList.toggle('hidden', activeTask !== 'visual');
    const cfgVmTimeGroup = document.getElementById('cfg-vm-group-time');
    if (cfgVmTimeGroup) cfgVmTimeGroup.classList.toggle('hidden', activeTask !== 'visual' || !draftPrefs.vmPractice);
    document.querySelectorAll('#cfg-vm-practice-group .choice-pill').forEach((btn) => {
      btn.classList.toggle('active', (btn.dataset.vmPractice === 'on') === Boolean(draftPrefs.vmPractice));
    });
    const cfgVmTimeScale = document.getElementById('cfg-vm-time-scale');
    const cfgVmTimeScaleVal = document.getElementById('cfg-vm-time-scale-val');
    if (cfgVmTimeScale && cfgVmTimeScaleVal) {
      const sv = draftPrefs.vmTimeScale === 0 ? 3.25 : draftPrefs.vmTimeScale;
      cfgVmTimeScale.value = String(sv);
      cfgVmTimeScaleVal.textContent = formatNmTimeScaleLabel(draftPrefs.vmTimeScale);
    }
    document.getElementById('cfg-nm-group-level').classList.toggle('hidden', activeTask !== 'number');
    document.getElementById('cfg-nm-group-time').classList.toggle('hidden', activeTask !== 'number');
    document.getElementById('cfg-nm-group-practice').classList.toggle('hidden', activeTask !== 'number');
    document.getElementById('cfg-sm-group-level').classList.toggle('hidden', activeTask !== 'sequence');
    const cfgRtGroup = document.getElementById('cfg-rt-group-delay');
    if (cfgRtGroup) cfgRtGroup.classList.toggle('hidden', activeTask !== 'reaction');
    document.getElementById('cfg-fk-group-mode').classList.toggle('hidden', activeTask !== 'flanker');
    document.getElementById('cfg-fk-group-pause').classList.toggle('hidden', activeTask !== 'flanker');
    document.getElementById('cfg-pc-group-mode').classList.toggle('hidden', activeTask !== 'posner');
    document.getElementById('cfg-sst-group-mode').classList.toggle('hidden', activeTask !== 'stopsignal');
    document.getElementById('cfg-nb-group-level').classList.toggle('hidden', activeTask !== 'nback');
    const cfgTmtGroup = document.getElementById('cfg-tmt-group-mode');
    if (cfgTmtGroup) cfgTmtGroup.classList.toggle('hidden', activeTask !== 'trailmaking');
    const cfgTolGroup = document.getElementById('cfg-tol-group-mode');
    if (cfgTolGroup) cfgTolGroup.classList.toggle('hidden', activeTask !== 'toweroflondon');
    const cfgOspanGroup = document.getElementById('cfg-ospan-group-mode');
    if (cfgOspanGroup) cfgOspanGroup.classList.toggle('hidden', activeTask !== 'ospan');
    const cfgSeGroup = document.getElementById('cfg-se-group-mode');
    if (cfgSeGroup) cfgSeGroup.classList.toggle('hidden', activeTask !== 'subitizing');
    const cfgUfovGroup = document.getElementById('cfg-ufov-group-mode');
    if (cfgUfovGroup) cfgUfovGroup.classList.toggle('hidden', activeTask !== 'ufov');
    const cfgMotGroup = document.getElementById('cfg-mot-group-mode');
    if (cfgMotGroup) cfgMotGroup.classList.toggle('hidden', activeTask !== 'visualtracking');
    const cfgMotTargetsGroup = document.getElementById('cfg-mot-group-targets');
    if (cfgMotTargetsGroup) cfgMotTargetsGroup.classList.toggle('hidden', activeTask !== 'visualtracking');
    const cfgMotSpeedGroup = document.getElementById('cfg-mot-group-speed');
    if (cfgMotSpeedGroup) cfgMotSpeedGroup.classList.toggle('hidden', activeTask !== 'visualtracking');
    const cfgMotTargetsSlider = document.getElementById('cfg-mot-targets-slider');
    const cfgMotTargetsVal = document.getElementById('cfg-mot-targets-val');
    if (cfgMotTargetsSlider && cfgMotTargetsVal) {
      const tv = motState.targetSetting === 'auto' ? 1 : Math.max(2, Math.min(6, Number(motState.targetSetting) || 2));
      cfgMotTargetsSlider.value = String(tv);
      cfgMotTargetsVal.textContent = tv === 1 ? 'Auto' : String(tv);
    }
    const cfgMotSpeedSlider = document.getElementById('cfg-mot-speed-slider');
    const cfgMotSpeedVal = document.getElementById('cfg-mot-speed-val');
    if (cfgMotSpeedSlider && cfgMotSpeedVal) {
      const motSpeedKeys = ['slow', 'normal', 'fast', 'insane'];
      const motSpeedLabels = ['Slow', 'Normal', 'Fast', 'Insane'];
      const si = Math.max(0, motSpeedKeys.indexOf(motState.speedSetting || 'normal'));
      cfgMotSpeedSlider.value = String(si);
      cfgMotSpeedVal.textContent = motSpeedLabels[si];
    }

    document.querySelectorAll('#cfg-nm-practice-group .choice-pill').forEach((btn) => {
      const isOn = btn.dataset.nmPractice === 'on';
      btn.classList.toggle('active', isOn === Boolean(draftPrefs.nmMajorPractice));
    });
    document.querySelectorAll('#cfg-strikes-group .choice-pill').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.strikes) === draftPrefs.maxStrikes);
    });
    document.querySelectorAll('#cfg-timer-group .choice-pill').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.timer) === draftPrefs.studyTimeMs);
    });
    document.querySelectorAll('#cfg-grid-group .choice-pill').forEach((btn) => {
      btn.classList.toggle(
        'active',
        Number(btn.dataset.cols) === draftPrefs.cols && Number(btn.dataset.rows) === draftPrefs.rows
      );
    });
    syncColorDrawerUI(draftPrefs);

    customizeDrawer.classList.remove('hidden');
  }

  const THEME_PRESETS = {
    blue: { label: 'Classic Blue', canvas: '#2b70b0', accent: '#ffd154' },
    navy: { label: 'Deep Navy', canvas: '#142B49', accent: '#35D6C1' },
    dark: { label: 'Slate Dark', canvas: '#111827', accent: '#38bdf8' },
    emerald: { label: 'Emerald', canvas: '#134e4a', accent: '#34d399' }
  };

  function applyTheme(themeKey, customCanvas = '#2b70b0', customAccent = '#ffd154') {
    const root = document.documentElement;
    if (themeKey === 'custom') {
      document.body.removeAttribute('data-theme');
      root.style.setProperty('--bg-canvas', customCanvas);
      root.style.setProperty('--tile-bg', customCanvas);
      root.style.setProperty('--btn-gold', customAccent);
      root.style.setProperty('--btn-gold-hover', customAccent);
      root.style.setProperty('--accent-highlight', customAccent);
      root.style.setProperty('--chart-line', customAccent);
    } else {
      root.style.removeProperty('--bg-canvas');
      root.style.removeProperty('--tile-bg');
      root.style.removeProperty('--btn-gold');
      root.style.removeProperty('--btn-gold-hover');
      root.style.removeProperty('--accent-highlight');
      root.style.removeProperty('--chart-line');
      if (!themeKey || themeKey === 'blue') {
        document.body.removeAttribute('data-theme');
      } else {
        document.body.setAttribute('data-theme', themeKey);
      }
    }
  }

  function syncColorDrawerUI(targetPrefs) {
    const themeKey = targetPrefs.theme || 'blue';
    document.querySelectorAll('#cfg-theme-group .split-swatch-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.theme === themeKey);
    });

    if (themeKey === 'custom') {
      if (cfgColorNameTag) cfgColorNameTag.textContent = 'Custom';
      if (cfgCanvasWheel) cfgCanvasWheel.value = targetPrefs.customCanvasColor || '#2b70b0';
      if (cfgAccentWheel) cfgAccentWheel.value = targetPrefs.customAccentColor || '#ffd154';
    } else {
      const preset = THEME_PRESETS[themeKey] || THEME_PRESETS.blue;
      if (cfgColorNameTag) cfgColorNameTag.textContent = preset.label;
      if (cfgCanvasWheel) cfgCanvasWheel.value = preset.canvas;
      if (cfgAccentWheel) cfgAccentWheel.value = preset.accent;
    }
  }
  document.querySelectorAll('#cfg-theme-group .split-swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      draftPrefs.theme = btn.dataset.theme;
      const preset = THEME_PRESETS[draftPrefs.theme];
      if (preset) {
        draftPrefs.customCanvasColor = preset.canvas;
        draftPrefs.customAccentColor = preset.accent;
      }
      syncColorDrawerUI(draftPrefs);
    });
  });

  if (cfgCanvasWheel) {
    cfgCanvasWheel.addEventListener('input', () => {
      draftPrefs.theme = 'custom';
      draftPrefs.customCanvasColor = cfgCanvasWheel.value;
      if (!draftPrefs.customAccentColor) {
        draftPrefs.customAccentColor = cfgAccentWheel ? cfgAccentWheel.value : '#ffd154';
      }
      syncColorDrawerUI(draftPrefs);
    });
  }

  if (cfgAccentWheel) {
    cfgAccentWheel.addEventListener('input', () => {
      draftPrefs.theme = 'custom';
      draftPrefs.customAccentColor = cfgAccentWheel.value;
      if (!draftPrefs.customCanvasColor) {
        draftPrefs.customCanvasColor = cfgCanvasWheel ? cfgCanvasWheel.value : '#2b70b0';
      }
      syncColorDrawerUI(draftPrefs);
    });
  }

  function closeDrawer() {
    customizeDrawer.classList.add('hidden');
  }

  function resetActiveTaskToStart() {
    if (activeTask === 'chimp') resetChimpToStart();
    else if (activeTask === 'visual') resetVisualToStart();
    else if (activeTask === 'number') resetNumberToStart();
    else if (activeTask === 'sequence') resetSequenceToStart();
    else if (activeTask === 'verbal') resetVerbalToStart();
    else if (activeTask === 'reaction') resetReactionToStart();
    else if (activeTask === 'flanker') resetFlankerToStart();
    else if (activeTask === 'posner') resetPosnerToStart();
    else if (activeTask === 'stopsignal') resetStopSignalToStart();
    else if (activeTask === 'gonogo') resetGoNoGoToStart();
    else if (activeTask === 'visualsearch') resetVisualSearchToStart();
    else if (activeTask === 'mentalrotation') resetMentalRotationToStart();
    else if (activeTask === 'nback') resetNBackToStart();
    else if (activeTask === 'taskswitching') resetTaskSwitchingToStart();
    else if (activeTask === 'stroop') resetStroopToStart();
    else if (activeTask === 'toweroflondon') resetTowerOfLondonToStart();
    else if (activeTask === 'trailmaking') resetTrailMakingToStart();
    else if (activeTask === 'ospan') resetOspanToStart();
    else if (activeTask === 'ufov') resetUfovToStart();
    else if (activeTask === 'visualtracking') resetMotToStart();
    else if (activeTask === 'melodytap') resetMtToStart();
    else if (activeTask === 'objectlocation') resetOlToStart();
    else if (activeTask === 'bimanual') resetBmtToStart();
    else if (activeTask === 'prl') resetPrlToStart();
    else if (activeTask === 'inspectiontime') resetItToStart();
    else if (activeTask === 'subitizing') resetSeToStart();
    else if (activeTask === 'attentionalblink') resetAbToStart();
    else if (activeTask === 'hick') resetHkToStart();
    else if (activeTask === 'bart') resetBartToStart();
    else if (activeTask === 'shepardmetzler') resetSm3ToStart();
    else if (activeTask === 'perspectivetaking') resetPtToStart();
    else if (activeTask === 'paperfolding') resetPfToStart();
    else if (activeTask === 'temporalreproduction') resetTrToStart();
    else if (activeTask === 'aim') resetAimToStart();
    else resetBmtToStart();
  }

  function updateSoundUI() {
    soundIconOn.classList.toggle('hidden', !soundEnabled);
    soundIconOff.classList.toggle('hidden', soundEnabled);
    soundToggleBtn.setAttribute('aria-pressed', String(soundEnabled));
  }

  soundToggleBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    saveSoundPref(soundEnabled);
    updateSoundUI();
    if (soundEnabled) playChimpTone('pick', 6);
  });

  document.getElementById('brand-home').addEventListener('click', () => {
    resetActiveTaskToStart();
  });

  hudRetryBtn.addEventListener('click', () => {
    retryCurrentChimpLevel();
  });

  hudScoresBtn.addEventListener('click', () => {
    if (!scoresScreen.classList.contains('hidden')) {
      resetActiveTaskToStart();
    } else {
      openScoresTableView();
    }
  });

  tabScoreTableBtn.addEventListener('click', () => switchScoresSubTab('table'));
  tabBrainMapBtn.addEventListener('click', () => switchScoresSubTab('brain'));

  const bmFlipHemiBtn = document.getElementById('bm-flip-hemi-btn');
  if (bmFlipHemiBtn) {
    bmFlipHemiBtn.addEventListener('click', () => {
      brainMapState.hemisphere = brainMapState.hemisphere === 'left' ? 'right' : 'left';
      renderBrainMapWorkspace();
    });
  }

  const bmToggleViewBtn = document.getElementById('bm-toggle-view-btn');
  if (bmToggleViewBtn) {
    bmToggleViewBtn.addEventListener('click', () => {
      brainMapState.view = brainMapState.view === 'outside' ? 'inside' : 'outside';
      renderBrainMapWorkspace();
    });
  }

  if (scoresBackBtn) {
    scoresBackBtn.addEventListener('click', () => {
      resetActiveTaskToStart();
    });
  }

  if (scoresSortTaskBtn) {
    scoresSortTaskBtn.addEventListener('click', () => {
      scoresSortMode = scoresSortMode === 'recent' ? 'default' : 'recent';
      renderScoresTableRows();
    });
  }
  if (scoresSortScoresBtn) {
    scoresSortScoresBtn.addEventListener('click', () => {
      scoresSortMode = scoresSortMode === 'percentile' ? 'default' : 'percentile';
      renderScoresTableRows();
    });
  }
  if (scoresExportCsvBtn) {
    scoresExportCsvBtn.addEventListener('click', exportScoresToCsv);
  }
  if (scoresImportCsvBtn && scoresImportCsvInput) {
    scoresImportCsvBtn.addEventListener('click', () => {
      scoresImportCsvInput.value = '';
      scoresImportCsvInput.click();
    });
    scoresImportCsvInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        importScoresFromCsvText(String(reader.result || ''));
      };
      reader.onerror = () => {
        setScoresCsvStatus('Failed to read the selected CSV file.', 'error');
      };
      reader.readAsText(file);
    });
  }

  openCustomizeBtn.addEventListener('click', openDrawer);
  resultsCustomizeBtn.addEventListener('click', openDrawer);
  vmResultsCustomizeBtn.addEventListener('click', openDrawer);
  nmCustomizeBtn.addEventListener('click', openDrawer);
  smResultsCustomizeBtn.addEventListener('click', openDrawer);
  fkResultsCustomizeBtn.addEventListener('click', openDrawer);
  pcResultsCustomizeBtn.addEventListener('click', openDrawer);
  sstResultsCustomizeBtn.addEventListener('click', openDrawer);
  nbResultsCustomizeBtn.addEventListener('click', openDrawer);
  closeCustomizeBtn.addEventListener('click', closeDrawer);

  customizeDrawer.addEventListener('click', (e) => {
    if (e.target === customizeDrawer) closeDrawer();
  });

  // Chimp Stepper & Start Listeners
  if (decStartLevelBtn && startLevelInput) {
    decStartLevelBtn.addEventListener('click', () => {
      const cur = Number(startLevelInput.value) || prefs.startLevel;
      syncStartLevelUI(cur - 1);
    });
    incStartLevelBtn.addEventListener('click', () => {
      const cur = Number(startLevelInput.value) || prefs.startLevel;
      syncStartLevelUI(cur + 1);
    });
    startLevelInput.addEventListener('change', () => {
      syncStartLevelUI(Number(startLevelInput.value) || 1);
    });
  }
  startTestBtn.addEventListener('click', startNewChimpRun);
  continueBtn.addEventListener('click', () => startChimpRound(false));
  replayLayoutBtn.addEventListener('click', () => startChimpRound(true));
  playAgainBtn.addEventListener('click', startNewChimpRun);

  // Visual Memory Stepper & Start Listeners
  if (vmDecStartLevelBtn && vmStartLevelInput) {
    vmDecStartLevelBtn.addEventListener('click', () => {
      const cur = Number(vmStartLevelInput.value) || prefs.vmStartLevel;
      syncVmStartLevelUI(cur - 1);
    });
    vmIncStartLevelBtn.addEventListener('click', () => {
      const cur = Number(vmStartLevelInput.value) || prefs.vmStartLevel;
      syncVmStartLevelUI(cur + 1);
    });
    vmStartLevelInput.addEventListener('change', () => {
      syncVmStartLevelUI(Number(vmStartLevelInput.value) || 1);
    });
  }
  vmStartBtn.addEventListener('click', startNewVisualRun);
  vmPlayAgainBtn.addEventListener('click', startNewVisualRun);

  // Number Memory Listeners
  if (nmDecStartLevelBtn && nmStartLevelInput) {
    nmDecStartLevelBtn.addEventListener('click', () => {
      const cur = Number(nmStartLevelInput.value) || prefs.nmStartLevel;
      syncNmStartLevelUI(cur - 1);
    });
    nmIncStartLevelBtn.addEventListener('click', () => {
      const cur = Number(nmStartLevelInput.value) || prefs.nmStartLevel;
      syncNmStartLevelUI(cur + 1);
    });
    nmStartLevelInput.addEventListener('change', () => {
      syncNmStartLevelUI(Number(nmStartLevelInput.value) || 1);
    });
  }
  nmStartBtn.addEventListener('click', startNewNumberRun);
  nmSkipRevealBtn.addEventListener('click', enterNumberRecall);
  nmRecallForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleNumberSubmit();
  });
  nmNextBtn.addEventListener('click', advanceNumberRound);
  nmPlayAgainBtn.addEventListener('click', startNewNumberRun);

  // Sequence Memory Listeners
  if (smDecStartLevelBtn && smStartLevelInput) {
    smDecStartLevelBtn.addEventListener('click', () => {
      const cur = Number(smStartLevelInput.value) || prefs.smStartLevel;
      syncSmStartLevelUI(cur - 1);
    });
    smIncStartLevelBtn.addEventListener('click', () => {
      const cur = Number(smStartLevelInput.value) || prefs.smStartLevel;
      syncSmStartLevelUI(cur + 1);
    });
    smStartLevelInput.addEventListener('change', () => {
      syncSmStartLevelUI(Number(smStartLevelInput.value) || 1);
    });
  }
  smStartBtn.addEventListener('click', startNewSequenceRun);
  smLast4Btn.addEventListener('click', playLastFourSequence);
  smPlayAgainBtn.addEventListener('click', startNewSequenceRun);

  // Verbal Memory Listeners
  vbmStartBtn.addEventListener('click', startNewVerbalRun);
  vbmPlayAgainBtn.addEventListener('click', startNewVerbalRun);
  vbmSeenBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleVerbalChoice(true);
  });
  vbmNewBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleVerbalChoice(false);
  });

  // Reaction Time Listeners
  stageEl.addEventListener('pointerdown', (e) => {
    if (activeTask !== 'reaction') return;
    if (scoresScreen && !scoresScreen.classList.contains('hidden')) return;
    if (rtScreenStart.classList.contains('hidden') && rtScreenPlay.classList.contains('hidden')) return;
    if (rtState.phase === 'gameover') return;
    if (e.target.closest('button')) return;
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleReactionPress();
  });
  rtPlayAgainBtn.addEventListener('click', () => {
    rtState.times = [];
    startReactionAttempt();
  });

  // Flanker Task Listeners
  document.querySelectorAll('#fk-start-mode-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      prefs.fkMode = btn.dataset.fkMode;
      savePrefs(prefs);
      syncFkModeUI(prefs.fkMode);
      updateFlankerHud();
    });
  });
  fkStartBtn.addEventListener('click', startNewFlankerRun);
  fkRunAgainBtn.addEventListener('click', startNewFlankerRun);
  fkLeftBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleFlankerResponse('left');
  });
  fkRightBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleFlankerResponse('right');
  });

  // Posner Cueing Listeners
  document.querySelectorAll('#pc-start-mode-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      prefs.pcMode = btn.dataset.pcMode;
      savePrefs(prefs);
      syncPcModeUI(prefs.pcMode);
      updatePosnerHud();
    });
  });
  pcStartBtn.addEventListener('click', startNewPosnerRun);
  pcRunAgainBtn.addEventListener('click', startNewPosnerRun);
  pcLeftBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handlePosnerResponse('left');
  });
  pcRightBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handlePosnerResponse('right');
  });

  // Stop-Signal Task Listeners
  document.querySelectorAll('#sst-start-mode-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      prefs.sstMode = btn.dataset.sstMode;
      savePrefs(prefs);
      syncSstModeUI(prefs.sstMode);
      updateStopSignalHud();
    });
  });
  sstStartBtn.addEventListener('click', startNewStopSignalRun);
  sstRunAgainBtn.addEventListener('click', startNewStopSignalRun);
  sstContinueBlockBtn.addEventListener('click', runNextStopSignalTrial);
  sstLeftBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleStopSignalResponse('left');
  });
  sstRightBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleStopSignalResponse('right');
  });

  // Go/No-Go Listeners
  gngStartBtn.addEventListener('click', startNewGoNoGoRun);
  gngRunAgainBtn.addEventListener('click', startNewGoNoGoRun);
  gngRespondBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleGoNoGoPress();
  });

  // Visual Search Listeners
  vsStartBtn.addEventListener('click', startNewVisualSearchRun);
  vsRunAgainBtn.addEventListener('click', startNewVisualSearchRun);
  vsPresentBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleVisualSearchResponse(true);
  });
  vsAbsentBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleVisualSearchResponse(false);
  });

  // Mental Rotation Listeners
  mrStartBtn.addEventListener('click', startNewMentalRotationRun);
  mrRunAgainBtn.addEventListener('click', startNewMentalRotationRun);
  mrNormalBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleMentalRotationResponse(false);
  });
  mrMirroredBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleMentalRotationResponse(true);
  });

  // Continuous N-Back Listeners
  document.querySelectorAll('#nb-start-modality-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      prefs.nbModality = btn.dataset.nbModality;
      savePrefs(prefs);
      syncNbLevelUI(prefs.nbLevel, prefs.nbModality);
      updateNBackHud();
    });
  });
  if (nbDecNBtn && nbStartNInput) {
    nbDecNBtn.addEventListener('click', () => {
      const cur = Number(nbStartNInput.value) || prefs.nbLevel;
      prefs.nbLevel = Math.max(1, cur - 1);
      savePrefs(prefs);
      syncNbLevelUI(prefs.nbLevel, prefs.nbModality);
      updateNBackHud();
    });
    nbIncNBtn.addEventListener('click', () => {
      const cur = Number(nbStartNInput.value) || prefs.nbLevel;
      prefs.nbLevel = Math.min(9, cur + 1);
      savePrefs(prefs);
      syncNbLevelUI(prefs.nbLevel, prefs.nbModality);
      updateNBackHud();
    });
    nbStartNInput.addEventListener('change', () => {
      prefs.nbLevel = Math.max(1, Math.min(9, Number(nbStartNInput.value) || 1));
      savePrefs(prefs);
      syncNbLevelUI(prefs.nbLevel, prefs.nbModality);
      updateNBackHud();
    });
  }
  nbStartBtn.addEventListener('click', startNewNBackRun);
  nbRunAgainBtn.addEventListener('click', startNewNBackRun);
  nbMatchBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleNBackChannelPress('letter');
  });
  document.querySelectorAll('.nb-mod-btn').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      handleNBackChannelPress(btn.dataset.nbChannel);
    });
  });

  // Task-Switching Listeners
  tsStartBtn.addEventListener('click', startNewTaskSwitchingRun);
  tsRunAgainBtn.addEventListener('click', startNewTaskSwitchingRun);
  tsLeftBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleTaskSwitchingResponse('left');
  });
  tsRightBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleTaskSwitchingResponse('right');
  });

  // Stroop Test Listeners
  stStartBtn.addEventListener('click', startNewStroopRun);
  stRunAgainBtn.addEventListener('click', startNewStroopRun);
  document.querySelectorAll('.st-color-btn').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      handleStroopResponse(btn.dataset.ink);
    });
  });

  // Tower of London Listeners
  tolStartBtn.addEventListener('click', startNewTowerOfLondonRun);
  tolResetTrialBtn.addEventListener('click', resetCurrentTolBoard);
  tolRunAgainBtn.addEventListener('click', startNewTowerOfLondonRun);

  // Trail Making A & B Listeners
  tmtStartPartBtn.addEventListener('click', () => {
    if (tmtState.phase === 'practiceA') {
      startTrailActivePart('A');
    } else if (tmtState.phase === 'practiceB') {
      startTrailActivePart('B');
    }
  });
  if (tmtModeGroup) {
    tmtModeGroup.querySelectorAll('.choice-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        prefs.tmtMode = btn.dataset.tmtMode || 'classic';
        savePrefs(prefs);
        syncTmtModeUI(prefs.tmtMode);
      });
    });
  }
  tmtPlayAgainBtn.addEventListener('click', resetTrailMakingToStart);

  // Operation Span Listeners
  document.querySelectorAll('#ospan-start-mode-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      ospanState.mode = btn.dataset.ospanMode;
      document.querySelectorAll('#ospan-start-mode-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });
  document.querySelectorAll('#ospan-difficulty-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      ospanState.difficulty = btn.dataset.ospanDiff === 'hard' ? 'hard' : 'standard';
      document.querySelectorAll('#ospan-difficulty-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });
  ospanCalibrateStartBtn.addEventListener('click', beginOspanCalibration);
  ospanSkipCalibBtn.addEventListener('click', () => startOspanMainSets(4000));
  ospanSolvedBtn.addEventListener('click', () => advanceOspanMathToTf(false));
  ospanTrueBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleOspanTrueFalse(true);
  });
  ospanFalseBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleOspanTrueFalse(false);
  });
  ospanBlankBtn.addEventListener('click', () => appendOspanRecallToken('_'));
  ospanBackspaceBtn.addEventListener('click', backspaceOspanRecall);
  ospanClearBtn.addEventListener('click', clearOspanRecall);
  ospanSubmitRecallBtn.addEventListener('click', submitOspanRecall);
  ospanRunAgainBtn.addEventListener('click', resetOspanToStart);

  document.querySelectorAll('#cfg-tol-mode-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      tolState.mode = btn.dataset.tolMode;
      document.querySelectorAll('#cfg-tol-mode-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });

  // UFOV Listeners
  document.querySelectorAll('#ufov-start-mode-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      ufovState.mode = btn.dataset.ufovMode;
      document.querySelectorAll('#ufov-start-mode-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });
  ufovStartBtn.addEventListener('click', startNewUfovRun);
  ufovCarBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleUfovCenterChoice('car');
  });
  ufovTruckBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    handleUfovCenterChoice('truck');
  });
  if (ufovBusBtn) {
    ufovBusBtn.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      handleUfovCenterChoice('bus');
    });
  }
  if (ufovMotoBtn) {
    ufovMotoBtn.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      handleUfovCenterChoice('moto');
    });
  }
  ufovRunAgainBtn.addEventListener('click', startNewUfovRun);

  // Visual Tracking (MOT) Listeners
  document.querySelectorAll('#cfg-mot-mode-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      motState.mode = btn.dataset.motMode || '2d';
      document.querySelectorAll('#cfg-mot-mode-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });
  const cfgMotTargetsSliderEl = document.getElementById('cfg-mot-targets-slider');
  const cfgMotTargetsValEl = document.getElementById('cfg-mot-targets-val');
  if (cfgMotTargetsSliderEl && cfgMotTargetsValEl) {
    cfgMotTargetsSliderEl.addEventListener('input', () => {
      const v = Number(cfgMotTargetsSliderEl.value);
      motState.targetSetting = v <= 1 ? 'auto' : String(v);
      cfgMotTargetsValEl.textContent = v <= 1 ? 'Auto' : String(v);
    });
  }
  const cfgMotSpeedSliderEl = document.getElementById('cfg-mot-speed-slider');
  const cfgMotSpeedValEl = document.getElementById('cfg-mot-speed-val');
  if (cfgMotSpeedSliderEl && cfgMotSpeedValEl) {
    const motSpeedKeys = ['slow', 'normal', 'fast', 'insane'];
    const motSpeedLabels = ['Slow', 'Normal', 'Fast', 'Insane'];
    cfgMotSpeedSliderEl.addEventListener('input', () => {
      const idx = Math.max(0, Math.min(3, Number(cfgMotSpeedSliderEl.value) || 0));
      motState.speedSetting = motSpeedKeys[idx];
      cfgMotSpeedValEl.textContent = motSpeedLabels[idx];
    });
  }
  motStartBtn.addEventListener('click', startNewMotRun);
  motSubmitBtn.addEventListener('click', submitMotSelection);
  motRunAgainBtn.addEventListener('click', startNewMotRun);

  // Left-Hand Melody & Rhythm Listeners
  mtStartBtn.addEventListener('click', startNewMtRun);
  mtRunAgainBtn.addEventListener('click', startNewMtRun);
  mtPadGrid.querySelectorAll('.mt-pad-btn').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      handleMtPadInput(Number(btn.dataset.mtPad));
    });
  });

  // Object-Location Memory Listeners
  olStartBtn.addEventListener('click', startNewOlRun);
  olRunAgainBtn.addEventListener('click', startNewOlRun);

  bmtStartBtn.addEventListener('click', startNewBmtRun);
  bmtRunAgainBtn.addEventListener('click', startNewBmtRun);

  prlStartBtn.addEventListener('click', startNewPrlRun);
  prlRunAgainBtn.addEventListener('click', startNewPrlRun);
  prlLeftBtn.addEventListener('click', () => handlePrlChoice('left'));
  prlRightBtn.addEventListener('click', () => handlePrlChoice('right'));

  itStartBtn.addEventListener('click', startNewItRun);
  itRunAgainBtn.addEventListener('click', startNewItRun);
  itLeftBtn.addEventListener('click', () => handleItChoice('left'));
  itRightBtn.addEventListener('click', () => handleItChoice('right'));

  abStartBtn.addEventListener('click', startNewAbRun);
  abRunAgainBtn.addEventListener('click', startNewAbRun);

  hkStartBtn.addEventListener('click', startNewHkRun);
  hkRunAgainBtn.addEventListener('click', startNewHkRun);

  bartStartBtn.addEventListener('click', startNewBartRun);
  bartRunAgainBtn.addEventListener('click', startNewBartRun);
  bartPumpBtn.addEventListener('click', handleBartPump);
  bartCashBtn.addEventListener('click', handleBartCashOut);

  sm3StartBtn.addEventListener('click', startNewSm3Run);
  sm3RunAgainBtn.addEventListener('click', startNewSm3Run);
  sm3SameBtn.addEventListener('click', () => handleSm3Choice(false));
  sm3MirrorBtn.addEventListener('click', () => handleSm3Choice(true));

  if (ptStartBtn) ptStartBtn.addEventListener('click', startNewPtRun);
  if (ptRunAgainBtn) ptRunAgainBtn.addEventListener('click', startNewPtRun);
  if (pfStartBtn) pfStartBtn.addEventListener('click', startNewPfRun);
  if (pfRunAgainBtn) pfRunAgainBtn.addEventListener('click', startNewPfRun);
  if (trStartBtn) trStartBtn.addEventListener('click', startNewTrRun);
  if (trRunAgainBtn) trRunAgainBtn.addEventListener('click', startNewTrRun);
  if (trCueOrb) {
    trCueOrb.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      if (trCueOrb.disabled) return;
      e.preventDefault();
      try { trCueOrb.setPointerCapture(e.pointerId); } catch (_) {}
      beginTrHold();
    });
    trCueOrb.addEventListener('pointerup', (e) => {
      e.preventDefault();
      endTrHold();
    });
    trCueOrb.addEventListener('pointercancel', endTrHold);
  }
  if (bmtCanvas) {
    let leftTouchId = null;
    let rightTouchId = null;

    const toCanvasCoords = (clientX, clientY) => {
      const rect = bmtCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      return {
        x: ((clientX - rect.left) / rect.width) * bmtCanvas.width,
        y: ((clientY - rect.top) / rect.height) * bmtCanvas.height
      };
    };

    const updateBmtRightPointer = (clientX, clientY) => {
      if (activeTask !== 'bimanual' || (bmtState.phase !== 'play' && bmtState.phase !== 'countdown')) return;
      const pt = toCanvasCoords(clientX, clientY);
      if (!pt) return;
      bmtState.rightCursor.x = Math.max(330, Math.min(626, pt.x));
      bmtState.rightCursor.y = Math.max(14, Math.min(326, pt.y));
    };

    bmtCanvas.addEventListener('mousemove', (e) => updateBmtRightPointer(e.clientX, e.clientY));
    bmtCanvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      updateBmtRightPointer(e.clientX, e.clientY);
    });

    const handleBmtTouches = (e) => {
      if (activeTask !== 'bimanual' || (bmtState.phase !== 'play' && bmtState.phase !== 'countdown')) return;
      e.preventDefault();

      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        const pt = toCanvasCoords(t.clientX, t.clientY);
        if (!pt) continue;

        if (e.type === 'touchstart') {
          if (pt.x < bmtCanvas.width / 2 && leftTouchId === null) {
            leftTouchId = t.identifier;
          } else if (pt.x >= bmtCanvas.width / 2 && rightTouchId === null) {
            rightTouchId = t.identifier;
          }
        }
      }

      for (let i = 0; i < e.touches.length; i++) {
        const t = e.touches[i];
        const pt = toCanvasCoords(t.clientX, t.clientY);
        if (!pt) continue;
        if (t.identifier === leftTouchId) {
          bmtState.leftCursor.x = Math.max(14, Math.min(310, pt.x));
          bmtState.leftCursor.y = Math.max(14, Math.min(326, pt.y));
        } else if (t.identifier === rightTouchId) {
          bmtState.rightCursor.x = Math.max(330, Math.min(626, pt.x));
          bmtState.rightCursor.y = Math.max(14, Math.min(326, pt.y));
        }
      }

      if (e.type === 'touchend' || e.type === 'touchcancel') {
        for (let i = 0; i < e.changedTouches.length; i++) {
          const id = e.changedTouches[i].identifier;
          if (id === leftTouchId) leftTouchId = null;
          if (id === rightTouchId) rightTouchId = null;
        }
      }
    };

    bmtCanvas.addEventListener('touchstart', handleBmtTouches, { passive: false });
    bmtCanvas.addEventListener('touchmove', handleBmtTouches, { passive: false });
    bmtCanvas.addEventListener('touchend', handleBmtTouches, { passive: false });
    bmtCanvas.addEventListener('touchcancel', handleBmtTouches, { passive: false });
  }
  window.addEventListener('keyup', (e) => {
    if (activeTask === 'temporalreproduction' && e.key === ' ') {
      e.preventDefault();
      endTrHold();
    }
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'a' || k === 's' || k === 'd') {
      bmtState.keys[k] = false;
    }
  });

  // Customize Drawer Sliders & Pills
  cfgStartLevel.addEventListener('input', () => {
    draftPrefs.startLevel = Number(cfgStartLevel.value);
    cfgStartLevelVal.textContent = String(draftPrefs.startLevel);
  });
  cfgVmStartLevel.addEventListener('input', () => {
    draftPrefs.vmStartLevel = Number(cfgVmStartLevel.value);
    cfgVmStartLevelVal.textContent = String(draftPrefs.vmStartLevel);
  });
  function formatNmTimeScaleLabel(scale) {
    if (scale === 0 || scale > 3) return 'Unlimited';
    if (scale === 1) return 'Default (1×)';
    return `${scale}×`;
  }

  cfgNmStartLevel.addEventListener('input', () => {
    draftPrefs.nmStartLevel = Number(cfgNmStartLevel.value);
    cfgNmStartLevelVal.textContent = String(draftPrefs.nmStartLevel);
  });

  if (cfgNmTimeScale && cfgNmTimeScaleVal) {
    cfgNmTimeScale.addEventListener('input', () => {
      const raw = Number(cfgNmTimeScale.value);
      draftPrefs.nmTimeScale = raw > 3 ? 0 : raw;
      cfgNmTimeScaleVal.textContent = formatNmTimeScaleLabel(draftPrefs.nmTimeScale);
    });
  }
  cfgSmStartLevel.addEventListener('input', () => {
    draftPrefs.smStartLevel = Number(cfgSmStartLevel.value);
    cfgSmStartLevelVal.textContent = String(draftPrefs.smStartLevel);
  });
  cfgFkPause.addEventListener('input', () => {
    draftPrefs.fkPauseMs = Number(cfgFkPause.value);
    cfgFkPauseVal.textContent = `${draftPrefs.fkPauseMs} ms`;
  });

  if (cfgRtDelay && cfgRtDelayVal) {
    cfgRtDelay.addEventListener('input', () => {
      draftPrefs.rtDelayMs = Number(cfgRtDelay.value);
      cfgRtDelayVal.textContent = `${draftPrefs.rtDelayMs} ms`;
    });
  }
  cfgNbLevel.addEventListener('input', () => {
    draftPrefs.nbLevel = Number(cfgNbLevel.value);
    cfgNbLevelVal.textContent = `${draftPrefs.nbLevel}-Back`;
  });

  document.querySelectorAll('#cfg-nb-modality-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      draftPrefs.nbModality = btn.dataset.nbModality;
      document.querySelectorAll('#cfg-nb-modality-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });

  document.querySelectorAll('#cfg-fk-mode-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      draftPrefs.fkMode = btn.dataset.fkMode;
      document.querySelectorAll('#cfg-fk-mode-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });

  document.querySelectorAll('#cfg-pc-mode-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      draftPrefs.pcMode = btn.dataset.pcMode;
      document.querySelectorAll('#cfg-pc-mode-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });

  document.querySelectorAll('#cfg-sst-mode-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      draftPrefs.sstMode = btn.dataset.sstMode;
      document.querySelectorAll('#cfg-sst-mode-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });

  document.querySelectorAll('#cfg-nm-practice-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      draftPrefs.nmMajorPractice = btn.dataset.nmPractice === 'on';
      document.querySelectorAll('#cfg-nm-practice-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });

  document.querySelectorAll('#cfg-vm-practice-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      draftPrefs.vmPractice = btn.dataset.vmPractice === 'on';
      document.querySelectorAll('#cfg-vm-practice-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      const cfgVmTimeGroup = document.getElementById('cfg-vm-group-time');
      if (cfgVmTimeGroup) cfgVmTimeGroup.classList.toggle('hidden', !draftPrefs.vmPractice);
    });
  });

  const cfgVmTimeScaleEl = document.getElementById('cfg-vm-time-scale');
  const cfgVmTimeScaleValEl = document.getElementById('cfg-vm-time-scale-val');
  if (cfgVmTimeScaleEl && cfgVmTimeScaleValEl) {
    cfgVmTimeScaleEl.addEventListener('input', () => {
      const raw = Number(cfgVmTimeScaleEl.value);
      draftPrefs.vmTimeScale = raw > 3 ? 0 : raw;
      cfgVmTimeScaleValEl.textContent = formatNmTimeScaleLabel(draftPrefs.vmTimeScale);
    });
  }

  document.querySelectorAll('#cfg-strikes-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      draftPrefs.maxStrikes = Number(btn.dataset.strikes);
      document.querySelectorAll('#cfg-strikes-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });

  document.querySelectorAll('#cfg-timer-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      draftPrefs.studyTimeMs = Number(btn.dataset.timer);
      document.querySelectorAll('#cfg-timer-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });

  document.querySelectorAll('#cfg-grid-group .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      draftPrefs.cols = Number(btn.dataset.cols);
      draftPrefs.rows = Number(btn.dataset.rows);
      const maxCells = draftPrefs.cols * draftPrefs.rows;
      cfgStartLevel.max = String(maxCells);
      if (draftPrefs.startLevel > maxCells) {
        draftPrefs.startLevel = maxCells;
        cfgStartLevel.value = String(maxCells);
        cfgStartLevelVal.textContent = String(maxCells);
      }
      document.querySelectorAll('#cfg-grid-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });

  resetBestBtn.addEventListener('click', () => {
    // Reset active task settings back to defaults (never deletes scores/best)
    if (activeTask === 'chimp') {
      draftPrefs.startLevel = DEFAULT_PREFS.startLevel;
      draftPrefs.cols = DEFAULT_PREFS.cols;
      draftPrefs.rows = DEFAULT_PREFS.rows;
    } else if (activeTask === 'visual') {
      draftPrefs.vmStartLevel = DEFAULT_PREFS.vmStartLevel;
      draftPrefs.vmPractice = DEFAULT_PREFS.vmPractice;
      draftPrefs.vmTimeScale = DEFAULT_PREFS.vmTimeScale;
    } else if (activeTask === 'number') {
      draftPrefs.nmStartLevel = DEFAULT_PREFS.nmStartLevel;
    } else if (activeTask === 'sequence') {
      draftPrefs.smStartLevel = DEFAULT_PREFS.smStartLevel;
    } else if (activeTask === 'flanker') {
      draftPrefs.fkMode = DEFAULT_PREFS.fkMode;
    } else if (activeTask === 'posner') {
      draftPrefs.pcMode = DEFAULT_PREFS.pcMode;
    } else if (activeTask === 'stopsignal') {
      draftPrefs.sstMode = DEFAULT_PREFS.sstMode;
    } else if (activeTask === 'nback') {
      draftPrefs.nbLevel = DEFAULT_PREFS.nbLevel;
      draftPrefs.nbModality = DEFAULT_PREFS.nbModality;
    } else if (activeTask === 'ospan') {
      ospanState.mode = 'ultra';
      ospanState.difficulty = 'standard';
      document.querySelectorAll('#ospan-start-mode-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b.dataset.ospanMode === 'ultra');
      });
      document.querySelectorAll('#ospan-difficulty-group .choice-pill').forEach((b) => {
        b.classList.toggle('active', b.dataset.ospanDiff === 'standard');
      });
    } else if (activeTask === 'subitizing') {
      seState.mode = 'standard';
      if (seModeSelector) {
        seModeSelector.querySelectorAll('.se-mode-btn').forEach((b) => {
          const isDef = b.getAttribute('data-mode') === 'standard';
          b.classList.toggle('active', isDef);
          b.setAttribute('aria-checked', String(isDef));
        });
      }
      if (seMinDotsInput) seMinDotsInput.value = '2';
      if (seMaxDotsInput) seMaxDotsInput.value = '14';
      saveSeDotRange();
    } else if (activeTask === 'reaction') {
      draftPrefs.rtDelayMs = DEFAULT_PREFS.rtDelayMs;
    }

    if (typeof syncDrawerControlsFromDraft === 'function') {
      syncDrawerControlsFromDraft();
    }
    const prevText = resetBestBtn.textContent;
    resetBestBtn.textContent = 'Reset!';
    setTimeout(() => {
      resetBestBtn.textContent = prevText;
    }, 900);
  });

  applySettingsBtn.addEventListener('click', () => {
    const gridChanged = prefs.cols !== draftPrefs.cols || prefs.rows !== draftPrefs.rows;
    const prevRtDelay = Math.max(0, Number(prefs.rtDelayMs) || 0);
    Object.assign(prefs, draftPrefs);
    savePrefs(prefs);
    const nextRtDelay = Math.max(0, Number(prefs.rtDelayMs) || 0);
    if (nextRtDelay !== prevRtDelay) {
      recomputeReactionScoresForDelay(nextRtDelay, prevRtDelay);
    }
    applyTheme(prefs.theme, prefs.customCanvasColor, prefs.customAccentColor);
    syncStartLevelUI(prefs.startLevel);
    syncVmStartLevelUI(prefs.vmStartLevel);
    syncNmStartLevelUI(prefs.nmStartLevel);
    syncSmStartLevelUI(prefs.smStartLevel);
    syncFkModeUI(prefs.fkMode);
    syncPcModeUI(prefs.pcMode);
    syncSstModeUI(prefs.sstMode);
    syncNbLevelUI(prefs.nbLevel, prefs.nbModality);
  updateChimpBoardDimensions();
    updateChimpHud();
    updateFlankerHud();
    updatePosnerHud();
    updateStopSignalHud();
    updateNBackHud();
    closeDrawer();

    const isViewingScores = !scoresScreen.classList.contains('hidden');
    if (isViewingScores) {
      if (brainMapState.activeTab === 'brain') {
        renderBrainMapWorkspace();
      } else {
        renderScoresTableRows();
      }
      return;
    }

    // Only reset if currently on a start screen (or if Chimp grid dimensions changed)
    if (activeTask === 'chimp' && (chimpState.phase === 'start' || gridChanged)) {
      resetChimpToStart();
    } else if (activeTask === 'visual' && vmState.phase === 'start') {
      resetVisualToStart();
    } else if (activeTask === 'number' && nmState.phase === 'start') {
      resetNumberToStart();
    } else if (activeTask === 'sequence' && smState.phase === 'start') {
      resetSequenceToStart();
    } else if (activeTask === 'flanker' && fkState.phase === 'start') {
      resetFlankerToStart();
    } else if (activeTask === 'posner' && pcState.phase === 'start') {
      resetPosnerToStart();
    } else if (activeTask === 'stopsignal' && sstState.phase === 'start') {
      resetStopSignalToStart();
    } else if (activeTask === 'nback' && nbState.phase === 'start') {
      resetNBackToStart();
    }
  });

  /* =========================================================
     INITIALIZE APP
     ========================================================= */
  loadFullVerbalDictionary();
  switchTask(loadSavedActiveTask());
  renderTaskDropdownLists('');
  applyTheme(prefs.theme, prefs.customCanvasColor, prefs.customAccentColor);
  updateSoundUI();
  syncStartLevelUI(prefs.startLevel);
  syncVmStartLevelUI(prefs.vmStartLevel);
  syncNmStartLevelUI(prefs.nmStartLevel);
  syncSmStartLevelUI(prefs.smStartLevel);
  renderChimpStatsChart();
  renderVisualStatsChart();
  renderNumberStatsChart();
  renderSequenceStatsChart();
  renderVerbalStatsChart();
  renderReactionStatsChart();
  renderFlankerStatsChart();
  renderPosnerStatsChart();
  renderStopSignalStatsChart();
  renderGoNoGoStatsChart();
  renderVisualSearchStatsChart();
  renderMentalRotationStatsChart();
  renderNBackStatsChart();
  renderTaskSwitchingStatsChart();
  renderStroopStatsChart();
  renderTowerOfLondonStatsChart();
  renderTrailMakingStatsChart();
  renderOspanStatsChart();
  renderUfovStatsChart();
  renderMotStatsChart();
  renderMtStatsChart();
  renderOlStatsChart();
  renderBmtStatsChart();
  renderPrlStatsChart();
  renderItStatsChart();
  renderAbStatsChart();
  renderHkStatsChart();
  renderBartStatsChart();
  renderSm3StatsChart();
  renderPtStatsChart();
  renderPfStatsChart();
  renderTrStatsChart();
  function recalculateSavedPercentiles() {
    const calcByTask = {
      reaction: (v) => computeReactionTimePercentile(Math.round(v)),
      flanker: (v) => computeLowerIsBetterPercentile(flankerEffectCounts, v, 0, 10),
      posner: (v) => computeLowerIsBetterPercentile(posnerEffectCounts, v, -20, 15),
      stopsignal: (v) => computeLowerIsBetterPercentile(stopSignalSsrtCounts, v, 100, 20),
      gonogo: (v) => computeLowerIsBetterPercentile(goNoGoRtCounts, v, 200, 25),
      visualsearch: (v) => computeLowerIsBetterPercentile(visualSearchSlopeCounts, v, 0, 4),
      mentalrotation: (v) => computeLowerIsBetterPercentile(mentalRotationSlopeCounts, v, 0, 0.4),
      nback: (v) => computeHigherIsBetterPercentile(nBackDPrimeCounts, v, 0, 0.3),
      taskswitching: (v) => computeLowerIsBetterPercentile(taskSwitchCostCounts, v, 0, 50),
      stroop: (v) => computeLowerIsBetterPercentile(stroopInterferenceCounts, v, 0, 25),
      toweroflondon: (v) => computeLowerIsBetterPercentile(towerOfLondonExcessCounts, v, 0, 3),
      trailmaking: (v) => computeLowerIsBetterPercentile(trailMakingDiffCounts, v, 5, 5),
      ospan: (v) => computeHigherIsBetterPercentile(ospanPartialPctCounts, v, 30, 5),
      visualtracking: (v) => computeHigherIsBetterPercentile(motCapacityCounts, Math.round(v * 10) / 10, 1.5, 0.35),
      objectlocation: (v) => computeHigherIsBetterPercentile(objectLocationAccCounts, v, 30, 5),
      prl: (v) => computeHigherIsBetterPercentile(prlOptCounts, v, 25, 5),
      inspectiontime: (v) => computeLowerIsBetterPercentile(inspectionTimeCounts, v, 15, 8),
      attentionalblink: (v) => computeHigherIsBetterPercentile(abConsolidationCounts, v, 30, 5),
      hickslaw: (v) => computeLowerIsBetterPercentile(hkSlopeCounts, v, 20, 15),
      bart: (v) => computeHigherIsBetterPercentile(bartBankedCounts, v, 180, 60),
      shepard3d: (v) => computeLowerIsBetterPercentile(sm3SlopeCounts, v, 0, 1.0),
      perspectivetaking: (v) => computeHigherIsBetterPercentile(perspectiveTakingAccCounts, v, 25, 5),
      paperfolding: (v) => computeHigherIsBetterPercentile(paperFoldingAccCounts, v, 25, 5),
      temporalrepro: (v) => computeLowerIsBetterPercentile(temporalReproErrorCounts, v, 0, 3.5),
      aim: (v) => computeLowerIsBetterPercentile(aimTrainerCounts, v, 220, 35),
      verbal: (v) => computeVerbalMemoryPercentile(v)
    };
    let changed = false;
    for (const [taskId, fn] of Object.entries(calcByTask)) {
      const saved = sessionScores[taskId];
      if (!saved) continue;
      if (Array.isArray(saved.history)) {
        for (const entry of saved.history) {
          if (entry && entry.percentile !== null && Number.isFinite(entry.numericValue)) {
            const nextPct = Number(fn(entry.numericValue).toFixed(1));
            if (entry.percentile !== nextPct) {
              entry.percentile = nextPct;
              changed = true;
            }
          }
        }
      }
      if (saved.percentile && saved.percentile !== 'N/A' && Number.isFinite(saved.bestNumeric)) {
        const nextBestPct = `${fn(saved.bestNumeric).toFixed(1)}%`;
        if (saved.percentile !== nextBestPct) {
          saved.percentile = nextBestPct;
          changed = true;
        }
      }
    }
    if (changed) {
      try {
        localStorage.setItem(STORAGE_KEYS.sessionScores, JSON.stringify(sessionScores));
      } catch (e) {}
    }
  }
  /* =========================================================
     AIM TRAINER IMPLEMENTATION
     ========================================================= */
  function moveAimTarget() {
    if (!aimField || !aimTarget) return;
    const maxX = Math.max(0, aimField.clientWidth - aimTarget.offsetWidth);
    const maxY = Math.max(0, aimField.clientHeight - aimTarget.offsetHeight);
    aimTarget.style.left = `${Math.random() * maxX}px`;
    aimTarget.style.top = `${Math.random() * maxY}px`;
  }

  function startAimRun() {
    aimState.phase = 'play';
    aimState.hits = 0;
    aimState.misses = 0;
    if (aimRemainingNum) aimRemainingNum.textContent = String(aimState.totalHits);
    hideAllScreens();
    if (aimScreenPlay) aimScreenPlay.classList.remove('hidden');
    if (aimTarget) aimTarget.classList.remove('hidden');
    moveAimTarget();
    aimState.startedAt = 0;
  }

  function finishAimRun() {
    const msPerTarget = (performance.now() - aimState.startedAt) / Math.max(1, aimState.totalHits - 1);
    const roundedMs = Math.round(msPerTarget);
    aimState.phase = 'results';
    if (aimTarget) aimTarget.classList.add('hidden');

    const pct = computeLowerIsBetterPercentile(aimTrainerCounts, msPerTarget, 220, 35);
    const isNewBest = aimState.bestMs === 0 || msPerTarget < aimState.bestMs;
    if (isNewBest) {
      aimState.bestMs = msPerTarget;
      saveBest(STORAGE_KEYS.aimBest, msPerTarget);
    }

    if (aimResultsScore) aimResultsScore.textContent = `${msPerTarget.toFixed(1)} ms`;
    if (aimResultsPercentile) aimResultsPercentile.textContent = `${pct.toFixed(1)}%`;
    if (aimResultsMisses) aimResultsMisses.textContent = String(aimState.misses);
    if (aimResultsBest) aimResultsBest.textContent = `${Math.round(aimState.bestMs)} ms`;

    recordTaskScore('aim', `${msPerTarget.toFixed(1)} ms (${aimState.misses} miss)`, pct, msPerTarget, true);
    renderAimStatsChart(msPerTarget);
    hideAllScreens();
    if (aimScreenResults) aimScreenResults.classList.remove('hidden');
    if (aimPlayAgainBtn) aimPlayAgainBtn.focus();
  }

  function resetAimToStart() {
    aimState.phase = 'start';
    if (aimTarget) aimTarget.classList.add('hidden');
    hideAllScreens();
    if (aimScreenStart) aimScreenStart.classList.remove('hidden');
  }

  if (aimStartBtn) aimStartBtn.addEventListener('click', startAimRun);
  if (aimPlayAgainBtn) aimPlayAgainBtn.addEventListener('click', startAimRun);
  if (aimField) {
    aimField.addEventListener('pointerdown', (e) => {
      if (activeTask !== 'aim' || aimState.phase !== 'play') return;
      if (!e.isPrimary || e.button !== 0) return;
      if (!aimTarget || !aimTarget.contains(e.target)) {
        aimState.misses += 1;
        playChimpTone('error');
        return;
      }
      playChimpTone('pick', 7);
      aimState.hits += 1;
      if (aimState.hits === 1) {
        aimState.startedAt = performance.now();
      }
      if (aimState.hits < aimState.totalHits) {
        if (aimRemainingNum) aimRemainingNum.textContent = String(aimState.totalHits - aimState.hits);
        moveAimTarget();
        return;
      }
      playChimpTone('win');
      finishAimRun();
    });
  }

  renderAimStatsChart();
  recalculateSavedPercentiles();

  updateChimpBoardDimensions();
  updateVisualBoardDimensions();
  updateSequenceBoardDimensions();
  updateChimpHud();
  updateVisualHud();
  updateNumberHud();
  updateSequenceHud();
  updateVerbalHud();
  updateReactionHud();
  updateFlankerHud();
  updatePosnerHud();
  updateStopSignalHud();
  updateGoNoGoHud();
  updateVisualSearchHud();
  updateMentalRotationHud();
  updateNBackHud();
  updateTaskSwitchingHud();
  updateStroopHud();
})();

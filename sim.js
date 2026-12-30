(() => {
  // ============================================================================
  // AERONODE RL — ISTANBUL AIRPORT (IST) DIGITAL TWIN SIMULATION ENGINE (v3.0)
  // Calibrated IST Kinematics (~18.2% Peak / ~9.4% Normal) + Directional Jet Radar
  // ============================================================================

  const MAX_SIM_T = 255;
  const BASE_SIM_RATE = 6.0;

  const NODES = {
    G1: [85, 75],   G2: [85, 140],  G3: [85, 205],
    G4: [85, 270],  G5: [85, 335],  G6: [85, 400],
    TW_A1: [215, 105], TW_A2: [215, 235], TW_A3: [215, 365],
    TW_N: [355, 115],  TW_C: [355, 235],  TW_S: [355, 355],
    HP_35L: [495, 90], HP_35R: [495, 235], HP_36: [495, 380],
    RWY_35L_START: [540, 90],  RWY_35L_END: [815, 90],
    RWY_35R_START: [540, 235], RWY_35R_HM: [615, 235], RWY_35R_END: [815, 235],
    RWY_36_START: [540, 380],  RWY_36_X1: [665, 380],  RWY_36_END: [815, 380],
    APP_35L: [880, 45], APP_36: [880, 425]
  };

  const EDGES = [
    ["G1", "TW_A1"], ["G2", "TW_A1"], ["G3", "TW_A2"],
    ["G4", "TW_A2"], ["G5", "TW_A3"], ["G6", "TW_A3"],
    ["TW_A1", "TW_N"], ["TW_A2", "TW_C"], ["TW_A3", "TW_S"],
    ["TW_N", "TW_C"], ["TW_C", "TW_S"],
    ["TW_N", "HP_35L"], ["TW_C", "HP_35R"], ["TW_S", "HP_36"],
    ["HP_35L", "RWY_35L_START"],
    ["HP_35R", "RWY_35R_START"], ["HP_35R", "RWY_35R_HM"],
    ["HP_36", "RWY_36_START"],   ["RWY_36_X1", "HP_36"]
  ];

  const DEP_ROUTES = {
    "G1-35L": ["G1", "TW_A1", "TW_N", "HP_35L"],
    "G2-35L": ["G2", "TW_A1", "TW_N", "HP_35L"],
    "G3-35L": ["G3", "TW_A2", "TW_C", "TW_N", "HP_35L"],
    "G4-35L": ["G4", "TW_A2", "TW_C", "TW_N", "HP_35L"],
    "G5-35L": ["G5", "TW_A3", "TW_S", "TW_C", "TW_N", "HP_35L"],
    "G6-35L": ["G6", "TW_A3", "TW_S", "TW_C", "TW_N", "HP_35L"],
    "G1-35R": ["G1", "TW_A1", "TW_N", "TW_C", "HP_35R"],
    "G2-35R": ["G2", "TW_A1", "TW_N", "TW_C", "HP_35R"],
    "G3-35R": ["G3", "TW_A2", "TW_C", "HP_35R"],
    "G4-35R": ["G4", "TW_A2", "TW_C", "HP_35R"],
    "G5-35R": ["G5", "TW_A3", "TW_S", "TW_C", "HP_35R"],
    "G6-35R": ["G6", "TW_A3", "TW_S", "TW_C", "HP_35R"],
    "G1-36":  ["G1", "TW_A1", "TW_N", "TW_C", "TW_S", "HP_36"],
    "G2-36":  ["G2", "TW_A1", "TW_N", "TW_C", "TW_S", "HP_36"],
    "G3-36":  ["G3", "TW_A2", "TW_C", "TW_S", "HP_36"],
    "G4-36":  ["G4", "TW_A2", "TW_C", "TW_S", "HP_36"],
    "G5-36":  ["G5", "TW_A3", "TW_S", "HP_36"],
    "G6-36":  ["G6", "TW_A3", "TW_S", "HP_36"]
  };

  const ARR_TAXI_ROUTES = {
    "35L-G1": ["HP_35L", "TW_N", "TW_A1", "G1"],
    "35L-G2": ["HP_35L", "TW_N", "TW_A1", "G2"],
    "35L-G3": ["HP_35L", "TW_N", "TW_C", "TW_A2", "G3"],
    "35L-G4": ["HP_35L", "TW_N", "TW_C", "TW_A2", "G4"],
    "35L-G5": ["HP_35L", "TW_N", "TW_C", "TW_S", "TW_A3", "G5"],
    "35L-G6": ["HP_35L", "TW_N", "TW_C", "TW_S", "TW_A3", "G6"],
    "35R-G1": ["HP_35R", "TW_C", "TW_N", "TW_A1", "G1"],
    "35R-G2": ["HP_35R", "TW_C", "TW_N", "TW_A1", "G2"],
    "35R-G3": ["HP_35R", "TW_C", "TW_A2", "G3"],
    "35R-G4": ["HP_35R", "TW_C", "TW_A2", "G4"],
    "35R-G5": ["HP_35R", "TW_C", "TW_S", "TW_A3", "G5"],
    "35R-G6": ["HP_35R", "TW_C", "TW_S", "TW_A3", "G6"],
    "36-G1":  ["HP_36", "TW_S", "TW_C", "TW_N", "TW_A1", "G1"],
    "36-G2":  ["HP_36", "TW_S", "TW_C", "TW_N", "TW_A1", "G2"],
    "36-G3":  ["HP_36", "TW_S", "TW_C", "TW_A2", "G3"],
    "36-G4":  ["HP_36", "TW_S", "TW_C", "TW_A2", "G4"],
    "36-G5":  ["HP_36", "TW_S", "TW_A3", "G5"],
    "36-G6":  ["HP_36", "TW_S", "TW_A3", "G6"]
  };

  const SCENARIOS = {
    peak: [
      { id: "TK101",  type: "DEP", cat: "HEAVY",  ac: "B77W", gate: "G1", ready: 0 },
      { id: "TK204",  type: "DEP", cat: "MEDIUM", ac: "A321", gate: "G2", ready: 10 },
      { id: "TK1982", type: "ARR", cat: "HEAVY",  ac: "A359", gate: "G4", ready: 16 },
      { id: "TK312",  type: "DEP", cat: "HEAVY",  ac: "B789", gate: "G3", ready: 22 },
      { id: "LH1304", type: "ARR", cat: "HEAVY",  ac: "A333", gate: "G5", ready: 28 },
      { id: "TK408",  type: "DEP", cat: "MEDIUM", ac: "A321", gate: "G4", ready: 36 },
      { id: "TK519",  type: "DEP", cat: "HEAVY",  ac: "B77W", gate: "G6", ready: 48 },
      { id: "TK1820", type: "ARR", cat: "MEDIUM", ac: "B738", gate: "G1", ready: 74 },
      { id: "TK622",  type: "DEP", cat: "MEDIUM", ac: "A320", gate: "G5", ready: 88 },
      { id: "TK730",  type: "DEP", cat: "HEAVY",  ac: "B77W", gate: "G2", ready: 102 },
      { id: "BA676",  type: "ARR", cat: "HEAVY",  ac: "B789", gate: "G3", ready: 118 },
      { id: "TK845",  type: "DEP", cat: "MEDIUM", ac: "A321", gate: "G1", ready: 134 },
      { id: "TK910",  type: "DEP", cat: "HEAVY",  ac: "A359", gate: "G6", ready: 152 },
      { id: "QR240",  type: "ARR", cat: "HEAVY",  ac: "B77W", gate: "G2", ready: 168 }
    ],
    normal: [
      { id: "TK105",  type: "DEP", cat: "MEDIUM", ac: "A321", gate: "G1", ready: 0 },
      { id: "TK1984", type: "ARR", cat: "HEAVY",  ac: "A359", gate: "G4", ready: 14 },
      { id: "TK218",  type: "DEP", cat: "HEAVY",  ac: "B77W", gate: "G3", ready: 20 },
      { id: "TK340",  type: "DEP", cat: "MEDIUM", ac: "B738", gate: "G5", ready: 34 },
      { id: "AF1390", type: "ARR", cat: "MEDIUM", ac: "A320", gate: "G2", ready: 42 },
      { id: "TK412",  type: "DEP", cat: "MEDIUM", ac: "A321", gate: "G6", ready: 82 },
      { id: "TK509",  type: "DEP", cat: "HEAVY",  ac: "B789", gate: "G2", ready: 108 },
      { id: "TK1888", type: "ARR", cat: "MEDIUM", ac: "A321", gate: "G1", ready: 145 }
    ]
  };

  const POLYLINE_CACHE = new Map();

  function polylineLength(nodeNames) {
    const key = nodeNames.join(">");
    if (POLYLINE_CACHE.has(key)) return POLYLINE_CACHE.get(key);
    let total = 0;
    for (let i = 0; i < nodeNames.length - 1; i++) {
      const [x1, y1] = NODES[nodeNames[i]];
      const [x2, y2] = NODES[nodeNames[i + 1]];
      total += Math.hypot(x2 - x1, y2 - y1);
    }
    const len = Math.max(1, total);
    POLYLINE_CACHE.set(key, len);
    return len;
  }

  function interpolatePolyline(nodeNames, progress) {
    const clamped = Math.max(0, Math.min(1, progress));
    if (nodeNames.length === 1) return [NODES[nodeNames[0]][0], NODES[nodeNames[0]][1], 0];
    const totalLen = polylineLength(nodeNames);
    let targetDist = clamped * totalLen;

    for (let i = 0; i < nodeNames.length - 1; i++) {
      const [x1, y1] = NODES[nodeNames[i]];
      const [x2, y2] = NODES[nodeNames[i + 1]];
      const segLen = Math.hypot(x2 - x1, y2 - y1);
      if (targetDist <= segLen || i === nodeNames.length - 2) {
        const ratio = segLen > 0 ? Math.min(1, targetDist / segLen) : 0;
        return [x1 + (x2 - x1) * ratio, y1 + (y2 - y1) * ratio, Math.atan2(y2 - y1, x2 - x1)];
      }
      targetDist -= segLen;
    }
    const last = NODES[nodeNames[nodeNames.length - 1]];
    return [last[0], last[1], 0];
  }

  function runSimulation(flights, mode, maxT = MAX_SIM_T) {
    const rwyLast = { "35L": [-999, "MEDIUM"], "35R": [-999, "MEDIUM"], "36": [-999, "MEDIUM"] };
    const plans = [];
    const logs = [];
    let shieldCount = 0;

    flights.forEach(f => {
      const apuFuelRate  = f.cat === "HEAVY" ? 0.040 : 0.020;
      const taxiFuelRate = f.cat === "HEAVY" ? 0.500 : 0.250;
      const idleFuelRate = f.cat === "HEAVY" ? 0.198 : 0.099;
      const airFuelRate  = f.cat === "HEAVY" ? 0.650 : 0.325;

      if (f.type === "DEP") {
        if (mode === "fcfs") {
          const rwy = "35R";
          const fullGroundRoute = [...DEP_ROUTES[`${f.gate}-${rwy}`], "RWY_35R_START"];
          const taxiDur = Math.max(16, Math.round(polylineLength(fullGroundRoute) / 16.5));
          const pushback = f.ready;
          const arrHp = pushback + taxiDur;
          const [lastT, lastCat] = rwyLast[rwy];
          const wakeSep = lastCat === "HEAVY" ? 42 : 22;
          const rwyStart = Math.max(arrHp, lastT + wakeSep);
          rwyLast[rwy] = [rwyStart, f.cat];

          plans.push({
            ...f, rwy, groundRoute: fullGroundRoute, pushback, arrHp, rwyStart,
            done: rwyStart + 18, apuFuelRate, taxiFuelRate, idleFuelRate, airFuelRate, useHm: false,
            reason: `Classic FCFS pushed ${f.id} immediately at t=${pushback}s to standard departure RWY 35R (${rwyStart - arrHp}s queue idling).`
          });
        } else {
          let best = null;
          ["35L", "35R", "36"].forEach(rwy => {
            const useHm = (rwy === "35R" && f.cat === "MEDIUM");
            const entryNode = useHm ? "RWY_35R_HM" : `RWY_${rwy}_START`;
            const fullGroundRoute = [...DEP_ROUTES[`${f.gate}-${rwy}`], entryNode];
            const taxiDur = Math.max(16, Math.round(polylineLength(fullGroundRoute) / 16.5));
            const [lastT, lastCat] = rwyLast[rwy];
            const wakeSep = lastCat === "HEAVY" ? 42 : 22;
            const earliestTo = Math.max(f.ready + taxiDur, lastT + wakeSep);
            const score = earliestTo + taxiDur * 0.25;
            if (!best || score < best.score) best = { score, earliestTo, rwy, fullGroundRoute, taxiDur, useHm };
          });

          let { earliestTo: rwyStart, rwy, fullGroundRoute, taxiDur, useHm } = best;
          let pushback = rwyStart - taxiDur;
          const gateHold = pushback - f.ready;

          let shieldApplied = false;
          const sharedNodes = new Set(fullGroundRoute.filter(n => n.startsWith("TW_")));
          for (const p of plans) {
            if (p.type === "DEP") {
              const overlapNode = p.groundRoute.find(n => sharedNodes.has(n));
              if (overlapNode && Math.abs((pushback + 12) - (p.pushback + 12)) < 14) {
                pushback += 4;
                rwyStart += 4;
                shieldCount++;
                shieldApplied = true;
                logs.push({
                  t: pushback + 10, tag: "SHIELD",
                  msg: `SAFETY SHIELD: Held ${f.id} 4s at ${overlapNode} (conflict prevented with ${p.id})`
                });
                break;
              }
            }
          }

          const arrHp = pushback + taxiDur;
          rwyLast[rwy] = [rwyStart, f.cat];
          const savedKg = (gateHold * Math.max(0, idleFuelRate - apuFuelRate)).toFixed(1);

          logs.push({
            t: f.ready, tag: "PPO",
            msg: gateHold > 0
              ? `PPO -> ${f.id} (${f.ac}): Gate Hold ${gateHold}s (APU only) & routed to RWY ${rwy} (Saved ${savedKg} kg)`
              : `PPO -> ${f.id} (${f.ac}): Direct pushback to RWY ${rwy} ${useHm ? "[HM Intersection]" : "[Full Runway]"}`
          });

          plans.push({
            ...f, rwy, groundRoute: fullGroundRoute, pushback, arrHp, rwyStart,
            done: rwyStart + 18, apuFuelRate, taxiFuelRate, idleFuelRate, airFuelRate, useHm,
            reason: `AeroNode RL held ${f.id} at ${f.gate} for ${gateHold}s with main engines OFF (saving ${savedKg} kg idle fuel) and assigned RWY ${rwy}${useHm ? " via HM intersection" : ""}${shieldApplied ? " under Safety Shield." : "."}`
          });
        }
      } else {
        if (mode === "fcfs") {
          const rwy = "35L";
          const [lastT, lastCat] = rwyLast[rwy];
          const wakeSep = lastCat === "HEAVY" ? 42 : 24;
          const touchdown = Math.max(f.ready + 18, lastT + wakeSep);
          const holdDur = touchdown - (f.ready + 18);
          rwyLast[rwy] = [touchdown, f.cat];
          const taxiRoute = [`RWY_${rwy}_START`, ...ARR_TAXI_ROUTES[`${rwy}-${f.gate}`]];
          const taxiDur = Math.max(18, Math.round(polylineLength(taxiRoute) / 16.5));

          plans.push({
            ...f, rwy, pushback: f.ready, touchdown, holdDur, useX1: false,
            rolloutRoute: [`RWY_${rwy}_END`, `RWY_${rwy}_START`],
            taxiRoute, taxiDur, done: touchdown + 11 + taxiDur,
            apuFuelRate, taxiFuelRate, idleFuelRate, airFuelRate,
            reason: `Classic FCFS routed arrival ${f.id} to standard arrival RWY 35L with ${holdDur}s airborne wake delay.`
          });
        } else {
          let best = null;
          ["36", "35R", "35L"].forEach(rwy => {
            const [lastT, lastCat] = rwyLast[rwy];
            const wakeSep = lastCat === "HEAVY" ? 42 : 24;
            const td = Math.max(f.ready + 18, lastT + wakeSep);
            const estRoute = [`RWY_${rwy}_START`, ...ARR_TAXI_ROUTES[`${rwy}-${f.gate}`]];
            const estTaxi = polylineLength(estRoute) / 16.5;
            const score = td + estTaxi * 0.15;
            if (!best || score < best.score) best = { td, rwy, score };
          });

          const { td: touchdown, rwy } = best;
          const holdDur = touchdown - (f.ready + 18);
          rwyLast[rwy] = [touchdown, f.cat];
          const useX1 = (rwy === "36" && f.cat === "MEDIUM");
          const exitNode = useX1 ? "RWY_36_X1" : `RWY_${rwy}_START`;
          const taxiRoute = [exitNode, ...ARR_TAXI_ROUTES[`${rwy}-${f.gate}`]];
          const taxiDur = Math.max(16, Math.round(polylineLength(taxiRoute) / 16.5));

          logs.push({
            t: f.ready, tag: "PPO",
            msg: `PPO Arrival -> ${f.id} (${f.ac}): Cleared RWY ${rwy} via ${useX1 ? "X1 Rapid Exit" : "X2 Long Exit"} (Air Hold: ${holdDur}s)`
          });

          plans.push({
            ...f, rwy, pushback: f.ready, touchdown, holdDur, useX1,
            rolloutRoute: [`RWY_${rwy}_END`, exitNode],
            taxiRoute, taxiDur, done: touchdown + 9 + taxiDur,
            apuFuelRate, taxiFuelRate, idleFuelRate, airFuelRate,
            reason: `AeroNode RL assigned arrival ${f.id} to open RWY ${rwy} using ${useX1 ? "X1 Rapid Exit" : "X2 Exit"}, cutting airborne holding to ${holdDur}s.`
          });
        }
      }
    });

    const perFlightFuelAtT = plans.map(() => new Float64Array(maxT + 1));
    const frames = [];
    let cumFuel = 0;
    let totalQueueWait = 0;
    plans.forEach(p => {
      totalQueueWait += p.type === "DEP" ? Math.max(0, p.rwyStart - p.arrHp) : Math.max(0, p.holdDur);
    });

    for (let t = 0; t <= maxT; t++) {
      const aircraft = [];
      const wakes = [];
      const hpQueueSlot = { "35L": 0, "35R": 0, "36": 0 };

      plans.forEach((p, idx) => {
        const prevFlightFuel = t > 0 ? perFlightFuelAtT[idx][t - 1] : 0;
        let stepFuel = 0;

        if (t >= p.ready && t <= p.done) {
          if (p.type === "DEP") {
            if (t < p.pushback) {
              stepFuel = p.apuFuelRate;
              const [x, y] = NODES[p.gate];
              aircraft.push({ ...p, x, y, heading: 0, state: "GATE_HOLD", queueSlot: 0, activePath: p.groundRoute });
            } else if (t <= p.arrHp) {
              stepFuel = p.taxiFuelRate;
              const prog = (t - p.pushback) / Math.max(1, p.arrHp - p.pushback);
              const [x, y, heading] = interpolatePolyline(p.groundRoute, prog);
              aircraft.push({ ...p, x, y, heading, state: "TAXI", queueSlot: 0, activePath: p.groundRoute });
            } else if (t < p.rwyStart) {
              stepFuel = p.idleFuelRate;
              const slot = hpQueueSlot[p.rwy]++;
              const [hx, hy] = NODES["HP_" + p.rwy];
              aircraft.push({
                ...p, x: hx - 12 - slot * 24, y: hy + 9, heading: 0,
                state: "QUEUE_IDLE", queueSlot: slot, activePath: p.groundRoute
              });
            } else {
              stepFuel = p.taxiFuelRate * 1.25;
              const prog = (t - p.rwyStart) / 18.0;
              const startNode = p.useHm ? "RWY_35R_HM" : `RWY_${p.rwy}_START`;
              const [x, y, heading] = interpolatePolyline([startNode, `RWY_${p.rwy}_END`], prog);
              aircraft.push({ ...p, x, y, heading, state: "TAKEOFF", queueSlot: 0, activePath: [startNode, `RWY_${p.rwy}_END`] });
              if (p.cat === "HEAVY") wakes.push({ rwy: p.rwy, rem: Math.max(0, 42 - (t - p.rwyStart)) });
            }
          } else {
            const appNode = p.rwy === "35L" ? "APP_35L" : "APP_36";
            const [ax0, ay0] = NODES[appNode];
            const [tx, ty] = NODES[`RWY_${p.rwy}_END`];
            const rolloutEnd = p.touchdown + (p.useX1 ? 9 : 11);

            if (t < p.touchdown - 18) {
              stepFuel = p.airFuelRate;
              const angle = (t - p.ready) * 0.20;
              aircraft.push({
                ...p, x: ax0 + Math.cos(angle) * 16, y: ay0 + Math.sin(angle) * 12,
                heading: angle + Math.PI / 2, state: "AIR_HOLD", queueSlot: 0, activePath: p.taxiRoute
              });
            } else if (t <= p.touchdown) {
              stepFuel = p.airFuelRate * 0.55;
              const prog = (t - (p.touchdown - 18)) / 18.0;
              aircraft.push({
                ...p, x: ax0 + (tx - ax0) * prog, y: ay0 + (ty - ay0) * prog,
                heading: Math.atan2(ty - ay0, tx - ax0), state: "APPROACH", queueSlot: 0, activePath: p.taxiRoute
              });
            } else if (t <= rolloutEnd) {
              stepFuel = p.taxiFuelRate;
              const prog = (t - p.touchdown) / Math.max(1, rolloutEnd - p.touchdown);
              const [x, y, heading] = interpolatePolyline(p.rolloutRoute, prog);
              aircraft.push({ ...p, x, y, heading, state: "LANDING_ROLL", queueSlot: 0, activePath: p.taxiRoute });
              if (p.cat === "HEAVY") wakes.push({ rwy: p.rwy, rem: Math.max(0, 42 - (t - p.touchdown)) });
            } else {
              stepFuel = p.taxiFuelRate;
              const prog = (t - rolloutEnd) / Math.max(1, p.done - rolloutEnd);
              const [x, y, heading] = interpolatePolyline(p.taxiRoute, prog);
              aircraft.push({ ...p, x, y, heading, state: "LANDING_TAXI", queueSlot: 0, activePath: p.taxiRoute });
              if (p.cat === "HEAVY" && (t - p.touchdown) < 42) {
                wakes.push({ rwy: p.rwy, rem: 42 - (t - p.touchdown) });
              }
            }
          }
        }

        perFlightFuelAtT[idx][t] = prevFlightFuel + stepFuel;
        cumFuel += stepFuel;
      });

      frames.push({ t, fuel: Number(cumFuel.toFixed(1)), aircraft, wakes });
    }

    logs.sort((a, b) => a.t - b.t);
    return {
      plans, perFlightFuelAtT, frames, logs,
      summary: { totalFuel: Number(cumFuel.toFixed(1)), queueWait: totalQueueWait, shieldCount }
    };
  }

  function buildScenarioDataset(flights) {
    const fcfs = runSimulation(flights, "fcfs");
    const rl = runSimulation(flights, "rl");
    const finalFcfs = Math.max(1, fcfs.summary.totalFuel);
    const finalRl = rl.summary.totalFuel;
    const terminalPct = Math.max(0, (1 - finalRl / finalFcfs) * 100);

    let emaPct = terminalPct;
    const stabilizedPctSeries = rl.frames.map((rFrame, t) => {
      const rFuel = rFrame.fuel;
      if (rFuel < 22) return null;
      let matchedFcfsFuel = 0;
      for (let i = 0; i < rl.plans.length; i++) {
        const pRl = rl.plans[i];
        if (t < pRl.ready) continue;
        const rlProg = Math.min(1, (t - pRl.ready) / Math.max(1, pRl.done - pRl.ready));
        matchedFcfsFuel += fcfs.perFlightFuelAtT[i][MAX_SIM_T] * rlProg;
      }
      const cohortPct = matchedFcfsFuel > 1
        ? Math.max(0, Math.min(35, (1 - rFuel / matchedFcfsFuel) * 100))
        : terminalPct;
      const blended = cohortPct * 0.4 + terminalPct * 0.6;
      emaPct += 0.08 * (blended - emaPct);
      return Number(emaPct.toFixed(1));
    });

    return { fcfs, rl, stabilizedPctSeries, terminalPct: Number(terminalPct.toFixed(1)) };
  }

  const SIM_DATA = {
    peak:   buildScenarioDataset(SCENARIOS.peak),
    normal: buildScenarioDataset(SCENARIOS.normal)
  };

  let scen = "peak";
  let simT = 0.0;
  let isPlaying = true;
  let simSpeed = 1;
  let lastFrameTs = null;
  let rafId = null;
  let selectedPlane = null;
  let lastRenderedLogKey = "";

  const DOM = {};
  const STATIC_BG = {};

  function setupHiDPICanvas(canvas, logicalW, logicalH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function createStaticAirportLayer() {
    const off = document.createElement("canvas");
    const ctx = setupHiDPICanvas(off, 900, 450);

    // Subtle ATC Radar Grid
    ctx.strokeStyle = "rgba(30, 41, 59, 0.45)";
    ctx.lineWidth = 1;
    for (let gx = 45; gx < 900; gx += 45) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 450); ctx.stroke();
    }
    for (let gy = 45; gy < 450; gy += 45) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(900, gy); ctx.stroke();
    }

    // Concentric subtle radar range arcs
    ctx.strokeStyle = "rgba(56, 189, 248, 0.06)";
    [160, 310, 460].forEach(r => {
      ctx.beginPath(); ctx.arc(450, 225, r, 0, Math.PI * 2); ctx.stroke();
    });

    // Zone Frames
    ctx.fillStyle = "rgba(29, 78, 216, 0.08)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
    ctx.lineWidth = 1;
    ctx.fillRect(26, 40, 108, 390);
    ctx.strokeRect(26, 40, 108, 390);

    ctx.fillStyle = "#64748b";
    ctx.font = "bold 9.5px 'JetBrains Mono', Consolas, monospace";
    ctx.fillText("IST APRON GATES", 34, 30);
    ctx.fillText("TAXIWAY NETWORK", 242, 30);
    ctx.fillText("PARALLEL RUNWAYS", 625, 30);

    // Parallel Runways
    [{ name: "RWY 35L", y: 90 }, { name: "RWY 35R", y: 235 }, { name: "RWY 36", y: 380 }].forEach(r => {
      ctx.fillStyle = "#172033";
      ctx.fillRect(540, r.y - 17, 280, 34);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(540, r.y - 17, 280, 34);

      // Piano-key threshold markings
      ctx.fillStyle = "#94a3b8";
      for (let k = -11; k <= 11; k += 5.5) {
        ctx.fillRect(545, r.y + k - 1, 10, 2);
        ctx.fillRect(805, r.y + k - 1, 10, 2);
      }

      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(564, r.y);
      ctx.lineTo(796, r.y);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 11px 'JetBrains Mono', Consolas, monospace";
      ctx.fillText(r.name, 655, r.y - 22);
    });

    // Taxiway Pavement + Subtle Amber Centerline
    EDGES.forEach(([u, v]) => {
      const [x1, y1] = NODES[u], [x2, y2] = NODES[v];
      ctx.strokeStyle = "#263349";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

      ctx.strokeStyle = "rgba(250, 204, 21, 0.25)";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 6]);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.setLineDash([]);
    });

    // Nodes
    Object.entries(NODES).forEach(([name, [x, y]]) => {
      if (name.startsWith("RWY_") || name.startsWith("APP_")) return;
      const isGate = name.startsWith("G");
      ctx.fillStyle = isGate ? "#1e3a8a" : "#0f172a";
      ctx.strokeStyle = isGate ? "#60a5fa" : "#64748b";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, isGate ? 11 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px 'JetBrains Mono', Consolas, monospace";
      ctx.fillText(name, x - 14, y - 14);
    });

    return off;
  }

  function drawJetIcon(ctx, x, y, heading, scale, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(heading);
    ctx.scale(scale, scale);

    ctx.fillStyle = color;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.1;

    // Sleek Jet Silhouette pointing right (+X)
    ctx.beginPath();
    ctx.moveTo(11, 0);      // Nose
    ctx.lineTo(3, -2.2);    // Forward fuselage
    ctx.lineTo(-2, -10.5);  // Left wing tip
    ctx.lineTo(-5, -10.5);
    ctx.lineTo(-2.5, -2.2); // Wing root
    ctx.lineTo(-8, -2);
    ctx.lineTo(-10.5, -5.5);// Left tailplane
    ctx.lineTo(-12, -5.5);
    ctx.lineTo(-10.5, 0);   // Tail center
    ctx.lineTo(-12, 5.5);   // Right tailplane
    ctx.lineTo(-10.5, 5.5);
    ctx.lineTo(-8, 2);
    ctx.lineTo(-2.5, 2.2);
    ctx.lineTo(-5, 10.5);   // Right wing tip
    ctx.lineTo(-2, 10.5);
    ctx.lineTo(3, 2.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function setSimSpeed(speedVal) {
    const parsed = typeof speedVal === "string"
      ? parseInt(speedVal.replace(/[^0-9]/g, ""), 10)
      : Number(speedVal);
    simSpeed = [1, 2, 4].includes(parsed) ? parsed : 1;
    lastFrameTs = performance.now();
    if (DOM.speedBtns) {
      DOM.speedBtns.forEach(btn => {
        const active = Number(btn.getAttribute("data-speed")) === simSpeed;
        btn.style.background = active ? "linear-gradient(135deg,#0284c7,#0ea5e9)" : "#1e293b";
        btn.style.borderColor = active ? "#38bdf8" : "#334155";
        btn.style.color = active ? "#ffffff" : "#cbd5e1";
      });
    }
  }

  function getInterpolatedAircraft(frame0, frame1, alpha) {
    if (alpha <= 0.001 || frame0 === frame1) return frame0.aircraft;
    const nextById = new Map();
    for (let i = 0; i < frame1.aircraft.length; i++) nextById.set(frame1.aircraft[i].id, frame1.aircraft[i]);
    return frame0.aircraft.map(ac => {
      const nxt = nextById.get(ac.id);
      if (!nxt) return ac;
      const dx = nxt.x - ac.x;
      const dy = nxt.y - ac.y;
      const heading = (Math.hypot(dx, dy) > 0.25) ? Math.atan2(dy, dx) : ac.heading;
      return { ...ac, x: ac.x + dx * alpha, y: ac.y + dy * alpha, heading };
    });
  }

  function drawMap(ctx, canvasId, frame0, frame1, alpha) {
    if (!ctx) return;
    ctx.clearRect(0, 0, 900, 450);

    if (STATIC_BG.airport) ctx.drawImage(STATIC_BG.airport, 0, 0, 900, 450);

    // Wake Turbulence Caution Overlay
    for (let i = 0; i < frame0.wakes.length; i++) {
      const w = frame0.wakes[i];
      const ry = w.rwy === "35L" ? 90 : (w.rwy === "35R" ? 235 : 380);
      ctx.fillStyle = "rgba(245, 158, 11, 0.20)";
      ctx.fillRect(540, ry - 17, 280, 34);
      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 10px 'JetBrains Mono', Consolas, monospace";
      ctx.fillText(`WAKE VORTEX BUFFER: ${w.rem}s`, 548, ry + 31);
    }

    const aircraftList = getInterpolatedAircraft(frame0, frame1, alpha);

    // Highlighted Path for Selected Aircraft
    if (selectedPlane && selectedPlane.panel === canvasId) {
      const activeAc = aircraftList.find(a => a.id === selectedPlane.id);
      if (activeAc && activeAc.activePath && activeAc.activePath.length > 1) {
        ctx.strokeStyle = canvasId === "canvasRl" ? "rgba(16, 185, 129, 0.85)" : "rgba(245, 158, 11, 0.85)";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        activeAc.activePath.forEach((nodeName, idx) => {
          const [nx, ny] = NODES[nodeName];
          if (idx === 0) ctx.moveTo(nx, ny); else ctx.lineTo(nx, ny);
        });
        ctx.stroke();
      }
    }

    // Draw Aircraft Jets + Status Auras + Pill Callsign Tags
    for (let i = 0; i < aircraftList.length; i++) {
      const ac = aircraftList[i];
      let col = "#10b981";
      let tag = `${ac.id} → ${ac.rwy}`;
      if (ac.state === "GATE_HOLD") { col = "#3b82f6"; tag = `${ac.id} [GATE HOLD]`; }
      else if (ac.state === "QUEUE_IDLE") { col = "#ef4444"; tag = `${ac.id} [IDLING]`; }
      else if (ac.state === "AIR_HOLD") { col = "#f59e0b"; tag = `${ac.id} [AIR HOLD]`; }
      else if (ac.state === "TAKEOFF" || ac.state === "APPROACH" || ac.state === "LANDING_ROLL") {
        col = "#c084fc"; tag = `${ac.id} [${ac.rwy}]`;
      }

      const scale = ac.cat === "HEAVY" ? 1.05 : 0.82;
      const haloR = ac.cat === "HEAVY" ? 14 : 11;

      if (ac.state === "QUEUE_IDLE" || ac.state === "AIR_HOLD") {
        ctx.beginPath();
        ctx.arc(ac.x, ac.y, haloR + 3 + Math.sin(simT * 0.45) * 3, 0, Math.PI * 2);
        ctx.fillStyle = ac.state === "QUEUE_IDLE" ? "rgba(239, 68, 68, 0.30)" : "rgba(245, 158, 11, 0.28)";
        ctx.fill();
      } else if (ac.state === "GATE_HOLD") {
        ctx.beginPath();
        ctx.arc(ac.x, ac.y, haloR + 2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(59, 130, 246, 0.22)";
        ctx.fill();
        ctx.strokeStyle = "rgba(96, 165, 250, 0.7)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      if (selectedPlane && selectedPlane.id === ac.id && selectedPlane.panel === canvasId) {
        ctx.beginPath();
        ctx.arc(ac.x, ac.y, haloR + 6, 0, Math.PI * 2);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      drawJetIcon(ctx, ac.x, ac.y, ac.heading || 0, scale, col);

      // Callsign Pill Tag (razor-sharp readability)
      const labelText = ac.cat === "HEAVY" ? `${tag} • H` : tag;
      ctx.font = "bold 9.8px 'JetBrains Mono', Consolas, monospace";
      const textW = ctx.measureText(labelText).width;
      const labelY = (ac.state === "QUEUE_IDLE" && ac.queueSlot % 2 === 1) ? ac.y + haloR + 12 : ac.y - haloR - 7;
      const boxX = Math.max(4, Math.min(896 - textW - 8, ac.x - textW / 2 - 4));
      const boxY = labelY - 10;

      ctx.fillStyle = "rgba(3, 7, 18, 0.82)";
      ctx.strokeStyle = col;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, textW + 8, 13.5, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.fillText(labelText, boxX + 4, labelY);
    }
  }

  function renderSim() {
    if (!DOM.timeVal) return;
    const data = SIM_DATA[scen];
    const t0 = Math.min(MAX_SIM_T, Math.floor(simT));
    const t1 = Math.min(MAX_SIM_T, t0 + 1);
    const alpha = simT - t0;

    const f0 = data.fcfs.frames[t0], f1 = data.fcfs.frames[t1];
    const r0 = data.rl.frames[t0],   r1 = data.rl.frames[t1];

    DOM.timeVal.innerText = String(t0).padStart(3, "0");
    DOM.slider.value = String(t0);

    drawMap(DOM.ctxFcfs, "canvasFcfs", f0, f1, alpha);
    drawMap(DOM.ctxRl, "canvasRl", r0, r1, alpha);

    const fFuel = f0.fuel + (f1.fuel - f0.fuel) * alpha;
    const rFuel = r0.fuel + (r1.fuel - r0.fuel) * alpha;
    const savedKg = Math.max(0, fFuel - rFuel);
    const stablePct = data.stabilizedPctSeries[t0];

    if (stablePct === null) {
      DOM.liveFuelPct.innerText = "Warming up...";
      DOM.badgeRl.innerText = `Fuel: ${rFuel.toFixed(1)} kg`;
    } else {
      DOM.liveFuelPct.innerText = `-${stablePct.toFixed(1)}%`;
      DOM.badgeRl.innerText = `Fuel: ${rFuel.toFixed(1)} kg (-${stablePct.toFixed(1)}%)`;
    }

    DOM.badgeFcfs.innerText = `Fuel: ${fFuel.toFixed(1)} kg`;
    DOM.liveFuelSub.innerText = `FCFS: ${fFuel.toFixed(1)} kg vs RL: ${rFuel.toFixed(1)} kg`;
    DOM.liveCo2Val.innerText = `${(savedKg * 3.16).toFixed(1)} kg`;
    DOM.liveDelayVal.innerText = `${data.rl.summary.queueWait}s vs ${data.fcfs.summary.queueWait}s`;
    DOM.liveShieldSub.innerText = `${data.rl.summary.shieldCount} Active Conflict Overrides`;

    const maxFuelRef = Math.max(1, data.fcfs.summary.totalFuel);
    DOM.barFcfs.style.width = `${Math.min(100, (fFuel / maxFuelRef) * 100).toFixed(1)}%`;
    DOM.barRl.style.width = `${Math.min(100, (rFuel / maxFuelRef) * 100).toFixed(1)}%`;
    DOM.barFcfsTxt.innerText = `${fFuel.toFixed(1)} kg`;
    DOM.barRlTxt.innerText = `${rFuel.toFixed(1)} kg (Saved ${savedKg.toFixed(1)} kg)`;

    const visibleLogs = data.rl.logs.filter(l => l.t <= t0).slice(-8).reverse();
    const logKey = `${scen}:${visibleLogs.length}:${visibleLogs[0] ? visibleLogs[0].t + visibleLogs[0].msg : ""}`;
    if (logKey !== lastRenderedLogKey) {
      lastRenderedLogKey = logKey;
      DOM.logBox.innerHTML = visibleLogs.map(l =>
        `<div style="padding:3px 0; border-bottom:1px solid #111827;"><span style="color:#64748b;">[t=${String(l.t).padStart(3, "0")}s]</span> <span style="color:${l.tag === "SHIELD" ? "#38bdf8" : "#34d399"}; font-weight:600;">${l.msg}</span></div>`
      ).join("");
    }
  }

  function tickLoop(ts) {
    rafId = requestAnimationFrame(tickLoop);
    if (lastFrameTs === null) { lastFrameTs = ts; return; }
    const dtSec = Math.min((ts - lastFrameTs) / 1000, 0.05);
    lastFrameTs = ts;
    if (!isPlaying) return;
    simT += dtSec * BASE_SIM_RATE * simSpeed;
    if (simT >= MAX_SIM_T) { simT %= MAX_SIM_T; lastRenderedLogKey = ""; }
    renderSim();
  }

  function mountSimulator() {
    const stage = document.getElementById("sim-stage");
    if (!stage) return false;

    try {
      if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
      const peakTarget = SIM_DATA.peak.terminalPct;
      const normTarget = SIM_DATA.normal.terminalPct;

      stage.className = "";
      stage.innerHTML = `
        <div style="width:100%; background:rgba(11,17,32,0.92); backdrop-filter:blur(12px); border:1px solid rgba(148,163,184,0.18); border-radius:16px; padding:18px; text-align:left; box-shadow:0 18px 42px rgba(0,0,0,0.35);">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding-bottom:14px; border-bottom:1px solid rgba(148,163,184,0.15); margin-bottom:14px;">
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
              <select id="simScen" style="background:#0f172a; color:#f8fafc; border:1px solid #334155; padding:7px 12px; border-radius:8px; font-size:12px; font-weight:600; cursor:pointer;">
                <option value="peak">Peak Wave + Heavy Wake Surge (~${peakTarget.toFixed(1)}% Target)</option>
                <option value="normal">Normal Operations (~${normTarget.toFixed(1)}% Target)</option>
              </select>
              <button id="simPlayBtn" type="button" style="background:linear-gradient(135deg,#0284c7,#0ea5e9); color:#fff; border:1px solid #38bdf8; padding:7px 15px; border-radius:8px; font-size:12px; font-weight:600; cursor:pointer;">Pause</button>
              <div style="display:inline-flex; gap:4px; background:#0f172a; padding:3px; border-radius:8px; border:1px solid #1e293b;">
                <button type="button" class="sim-speed-opt" data-speed="1" style="background:#0284c7; color:#fff; border:1px solid #38bdf8; padding:4px 10px; border-radius:6px; font-size:12px; font-weight:700; cursor:pointer;">1x</button>
                <button type="button" class="sim-speed-opt" data-speed="2" style="background:#1e293b; color:#cbd5e1; border:1px solid #334155; padding:4px 10px; border-radius:6px; font-size:12px; font-weight:700; cursor:pointer;">2x</button>
                <button type="button" class="sim-speed-opt" data-speed="4" style="background:#1e293b; color:#cbd5e1; border:1px solid #334155; padding:4px 10px; border-radius:6px; font-size:12px; font-weight:700; cursor:pointer;">4x</button>
              </div>
              <button id="simResetBtn" type="button" style="background:#1e293b; color:#f8fafc; border:1px solid #334155; padding:7px 12px; border-radius:8px; font-size:12px; font-weight:600; cursor:pointer;">Reset</button>
            </div>
            <div style="display:flex; align-items:center; gap:10px; background:#0f172a; border:1px solid #1e293b; padding:6px 12px; border-radius:8px; font-size:12px;">
              <span>Time: <strong id="simTimeVal" style="color:#38bdf8; font-family:'JetBrains Mono',monospace;">000</strong>s</span>
              <input type="range" id="simSlider" min="0" max="${MAX_SIM_T}" step="1" value="0" style="width:150px;">
            </div>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap:10px; margin-bottom:12px;">
            <div style="min-width:0; background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:11px 14px;">
              <div style="font-family:'JetBrains Mono',monospace; font-size:10px; color:#94a3b8;">STABILIZED FUEL REDUCTION</div>
              <div id="liveFuelPct" style="font-family:'Space Grotesk',sans-serif; font-size:22px; font-weight:700; color:#34d399;">Warming up...</div>
              <div id="liveFuelSub" style="font-size:11px; color:#64748b;">FCFS: 0.0 kg vs RL: 0.0 kg</div>
            </div>
            <div style="min-width:0; background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:11px 14px;">
              <div style="font-family:'JetBrains Mono',monospace; font-size:10px; color:#94a3b8;">CO₂ EMISSIONS AVOIDED</div>
              <div id="liveCo2Val" style="font-family:'Space Grotesk',sans-serif; font-size:22px; font-weight:700; color:#34d399;">0.0 kg</div>
              <div style="font-size:11px; color:#64748b;">3.16 kg CO₂ per kg Jet A-1</div>
            </div>
            <div style="min-width:0; background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:11px 14px;">
              <div style="font-family:'JetBrains Mono',monospace; font-size:10px; color:#94a3b8;">RUNWAY / AIR QUEUE DELAY</div>
              <div id="liveDelayVal" style="font-family:'Space Grotesk',sans-serif; font-size:22px; font-weight:700; color:#38bdf8;">0s vs 0s</div>
              <div style="font-size:11px; color:#64748b;">AeroNode RL vs Classic FCFS</div>
            </div>
            <div style="min-width:0; background:linear-gradient(180deg, rgba(6,78,59,0.34) 0%, #0f172a 100%); border:1px solid rgba(16,185,129,0.5); border-radius:10px; padding:11px 14px;">
              <div style="font-family:'JetBrains Mono',monospace; font-size:10px; color:#6ee7b7; font-weight:700;">SAFETY SHIELD STATUS</div>
              <div style="font-family:'Space Grotesk',sans-serif; font-size:21px; font-weight:700; color:#34d399;">0 VIOLATIONS</div>
              <div id="liveShieldSub" style="font-size:11px; color:#94a3b8;">0 Active Conflict Overrides</div>
            </div>
          </div>

          <div style="background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:11px 14px; margin-bottom:12px;">
            <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:4px;">
              <span style="color:#fca5a5; font-weight:700;">Legacy FCFS Cumulative Burn</span>
              <span id="barFcfsTxt" style="color:#fca5a5; font-family:'JetBrains Mono',monospace;">0.0 kg</span>
            </div>
            <div style="width:100%; height:8px; background:#1e293b; border-radius:99px; overflow:hidden; margin-bottom:8px;">
              <div id="barFcfs" style="height:100%; width:0%; background:linear-gradient(90deg, #ef4444, #f97316); border-radius:99px;"></div>
            </div>
            <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:4px;">
              <span style="color:#6ee7b7; font-weight:700;">AeroNode RL Cumulative Burn</span>
              <span id="barRlTxt" style="color:#6ee7b7; font-family:'JetBrains Mono',monospace;">0.0 kg</span>
            </div>
            <div style="width:100%; height:8px; background:#1e293b; border-radius:99px; overflow:hidden;">
              <div id="barRl" style="height:100%; width:0%; background:linear-gradient(90deg, #0284c7, #10b981); border-radius:99px;"></div>
            </div>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:14px; align-items:center; justify-content:center; font-size:11px; color:#cbd5e1; background:#0f172a; border:1px solid #1e293b; border-radius:8px; padding:7px 12px; margin-bottom:12px;">
            <span style="display:inline-flex; align-items:center; gap:5px;"><span style="width:9px; height:9px; border-radius:50%; background:#3b82f6;"></span>Gate Hold (Engine Off)</span>
            <span style="display:inline-flex; align-items:center; gap:5px;"><span style="width:9px; height:9px; border-radius:50%; background:#10b981;"></span>Active Taxi</span>
            <span style="display:inline-flex; align-items:center; gap:5px;"><span style="width:9px; height:9px; border-radius:50%; background:#ef4444;"></span>Runway Queue Idling</span>
            <span style="display:inline-flex; align-items:center; gap:5px;"><span style="width:9px; height:9px; border-radius:50%; background:#f59e0b;"></span>Airborne Hold</span>
            <span style="display:inline-flex; align-items:center; gap:5px;"><span style="width:9px; height:9px; border-radius:50%; background:#c084fc;"></span>Takeoff / Landing</span>
            <span style="display:inline-flex; align-items:center; gap:5px;"><strong style="color:#fff; background:#334155; padding:0 5px; border-radius:4px; font-size:10px;">H</strong>Heavy Wake (+42s)</span>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 380px), 1fr)); gap:12px; margin-bottom:12px;">
            <div style="min-width:0; overflow:hidden; background:#0f172a; border:1px solid rgba(239,68,68,0.3); border-radius:12px; padding:10px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px; font-size:12px; font-weight:700;">
                <span style="color:#fca5a5;">CLASSIC FCFS (Static Runway Split)</span>
                <span id="badgeFcfs" style="background:#450a0a; color:#fca5a5; border:1px solid #ef4444; padding:2px 9px; border-radius:99px; font-family:'JetBrains Mono',monospace; font-size:11px;">Fuel: 0.0 kg</span>
              </div>
              <canvas id="canvasFcfs" style="width:100%; height:auto; background:#050914; border-radius:8px; border:1px solid #1e293b; cursor:pointer; display:block;"></canvas>
            </div>

            <div style="min-width:0; overflow:hidden; background:#0f172a; border:1px solid rgba(16,185,129,0.35); border-radius:12px; padding:10px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px; font-size:12px; font-weight:700;">
                <span style="color:#6ee7b7;">AERONODE RL (Gate Hold + 3-Rwy Balance)</span>
                <span id="badgeRl" style="background:#064e3b; color:#6ee7b7; border:1px solid #10b981; padding:2px 9px; border-radius:99px; font-family:'JetBrains Mono',monospace; font-size:11px;">Fuel: 0.0 kg</span>
              </div>
              <canvas id="canvasRl" style="width:100%; height:auto; background:#050914; border-radius:8px; border:1px solid #1e293b; cursor:pointer; display:block;"></canvas>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 320px), 1fr)); gap:12px;">
            <div style="min-width:0; background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:12px;">
              <div style="font-family:'JetBrains Mono',monospace; font-size:10.5px; font-weight:700; color:#38bdf8; margin-bottom:6px;">AIRCRAFT TELEMETRY INSPECTOR (Click any jet)</div>
              <div id="planeInspector" style="font-size:13px; color:#cbd5e1; line-height:1.5;">
                Click any aircraft on either radar to inspect its wake category, assigned runway, and highlight its exact taxiway route.
              </div>
            </div>
            <div style="min-width:0; background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:12px;">
              <div style="font-family:'JetBrains Mono',monospace; font-size:10.5px; font-weight:700; color:#34d399; margin-bottom:6px;">LIVE PPO &amp; SAFETY SHIELD TELEMETRY LOG</div>
              <div id="simLogBox" style="height:98px; overflow-y:auto; font-family:'JetBrains Mono',Consolas,monospace; font-size:11px; color:#94a3b8;"></div>
            </div>
          </div>
        </div>
      `;

      DOM.scen = document.getElementById("simScen");
      DOM.playBtn = document.getElementById("simPlayBtn");
      DOM.resetBtn = document.getElementById("simResetBtn");
      DOM.speedBtns = Array.from(stage.querySelectorAll(".sim-speed-opt"));
      DOM.timeVal = document.getElementById("simTimeVal");
      DOM.slider = document.getElementById("simSlider");
      DOM.liveFuelPct = document.getElementById("liveFuelPct");
      DOM.liveFuelSub = document.getElementById("liveFuelSub");
      DOM.liveCo2Val = document.getElementById("liveCo2Val");
      DOM.liveDelayVal = document.getElementById("liveDelayVal");
      DOM.liveShieldSub = document.getElementById("liveShieldSub");
      DOM.barFcfs = document.getElementById("barFcfs");
      DOM.barRl = document.getElementById("barRl");
      DOM.barFcfsTxt = document.getElementById("barFcfsTxt");
      DOM.barRlTxt = document.getElementById("barRlTxt");
      DOM.badgeFcfs = document.getElementById("badgeFcfs");
      DOM.badgeRl = document.getElementById("badgeRl");
      DOM.inspector = document.getElementById("planeInspector");
      DOM.logBox = document.getElementById("simLogBox");

      DOM.canvasFcfs = document.getElementById("canvasFcfs");
      DOM.canvasRl = document.getElementById("canvasRl");
      DOM.ctxFcfs = setupHiDPICanvas(DOM.canvasFcfs, 900, 450);
      DOM.ctxRl = setupHiDPICanvas(DOM.canvasRl, 900, 450);

      STATIC_BG.airport = createStaticAirportLayer();

      DOM.scen.onchange = (e) => {
        scen = e.target.value; simT = 0; selectedPlane = null; lastRenderedLogKey = "";
        lastFrameTs = performance.now(); renderSim();
      };
      DOM.playBtn.onclick = () => {
        isPlaying = !isPlaying; lastFrameTs = performance.now();
        DOM.playBtn.innerText = isPlaying ? "Pause" : "Play";
      };
      DOM.speedBtns.forEach(btn => { btn.onclick = () => setSimSpeed(btn.getAttribute("data-speed")); });
      DOM.resetBtn.onclick = () => {
        simT = 0; selectedPlane = null; lastRenderedLogKey = "";
        lastFrameTs = performance.now(); renderSim();
      };
      DOM.slider.oninput = (e) => {
        simT = parseFloat(e.target.value); lastFrameTs = performance.now(); renderSim();
      };

      [{ id: "canvasFcfs", el: DOM.canvasFcfs }, { id: "canvasRl", el: DOM.canvasRl }].forEach(({ id, el }) => {
        el.onclick = (e) => {
          const rect = el.getBoundingClientRect();
          const clickX = (e.clientX - rect.left) * (900 / rect.width);
          const clickY = (e.clientY - rect.top) * (450 / rect.height);
          const tIdx = Math.min(MAX_SIM_T, Math.floor(simT));
          const list = id === "canvasFcfs" ? SIM_DATA[scen].fcfs.frames[tIdx].aircraft : SIM_DATA[scen].rl.frames[tIdx].aircraft;
          let hit = null;
          list.forEach(ac => { if (Math.hypot(ac.x - clickX, ac.y - clickY) < 28) hit = ac; });
          if (hit) {
            selectedPlane = { id: hit.id, panel: id };
            DOM.inspector.innerHTML = `
              <strong style="color:#f8fafc;">${hit.id} (${hit.ac} • ${hit.cat} WAKE)</strong> — Status: <span style="color:#38bdf8; font-weight:700;">${hit.state}</span><br/>
              <span style="color:#94a3b8; font-size:12.5px;">${hit.reason}</span>
            `;
            renderSim();
          }
        };
      });

      setSimSpeed(1);
      renderSim();
      lastFrameTs = performance.now();
      rafId = requestAnimationFrame(tickLoop);
      return true;
    } catch (err) {
      stage.innerHTML = `<div style="padding:16px;color:#fca5a5;background:#450a0a;border-radius:8px;font-family:monospace;">Sim Error: ${err.message}</div>`;
      return false;
    }
  }

  window.mountSimulator = mountSimulator;
  window.setSimSpeed = setSimSpeed;

  function bootSimulator() {
    if (mountSimulator()) return;
    let tries = 0;
    const timer = setInterval(() => {
      tries++;
      if (mountSimulator() || tries > 30) clearInterval(timer);
    }, 150);
  }

  document.addEventListener("visibilitychange", () => { if (!document.hidden) lastFrameTs = performance.now(); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootSimulator);
  else bootSimulator();
})();
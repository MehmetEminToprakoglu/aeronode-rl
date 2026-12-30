(() => {
  // ============================================================================
  // AERONODE RL — INTERACTIVE AIRPORT FUEL & CARBON IMPACT CALCULATOR (v3.0)
  // Calibrated to IST Benchmarks (18.2% Peak Wave / 9.4% Normal Operations)
  // Aligned with EUROCONTROL (2025, 2026) & ICAO Doc 9889 (3.16 kg CO2/kg)
  // ============================================================================

  const PEAK_SAVING_RATE = 0.182;
  const NORMAL_SAVING_RATE = 0.094;
  const CO2_PER_KG_FUEL = 3.16;
  const TIER1_LICENSE_USD = 750000;

  function findCalculatorContainer() {
    const byId = document.getElementById("calc-stage")
      || document.getElementById("impact-calculator")
      || document.getElementById("step-3-stage");
    if (byId) return byId;
    const candidates = Array.from(document.querySelectorAll("div, section, p, span"));
    return candidates.find(el => el.children.length === 0 && /Impact Calculator|Step 3 Ready/i.test(el.textContent || "")) || null;
  }

  function formatNum(val, decimals = 0) {
    return Number(val).toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function mountImpactCalculator() {
    const host = findCalculatorContainer();
    if (!host) return false;

    host.className = "";
    host.style.width = "100%";

    host.innerHTML = `
      <div style="width:100%; background:rgba(11,17,32,0.92); backdrop-filter:blur(12px); border:1px solid rgba(148,163,184,0.18); border-radius:16px; padding:20px; text-align:left; color:#f8fafc; box-shadow:0 18px 42px rgba(0,0,0,0.35);">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; padding-bottom:14px; border-bottom:1px solid rgba(148,163,184,0.15); margin-bottom:18px;">
          <div>
            <div style="font-family:'Space Grotesk',sans-serif; font-size:17px; font-weight:700; color:#f8fafc;">Interactive Airport Fuel &amp; Carbon Impact Calculator</div>
            <div style="font-size:12.5px; color:#94a3b8;">Scaled from calibrated IST PPO benchmarks (<strong style="color:#34d399;">18.2% Peak Wave</strong> / <strong style="color:#38bdf8;">9.4% Normal Ops</strong>)</div>
          </div>
          <div style="display:flex; gap:7px; flex-wrap:wrap;">
            <button type="button" class="calc-preset-btn" data-flights="1505" data-peak="30" data-fuel="200" data-price="820" style="background:linear-gradient(135deg,#0284c7,#0ea5e9); color:#fff; border:1px solid #38bdf8; padding:6px 12px; border-radius:8px; font-size:11.5px; font-weight:700; cursor:pointer;">IST Hub (1,505/day)</button>
            <button type="button" class="calc-preset-btn" data-flights="750" data-peak="25" data-fuel="180" data-price="820" style="background:#1e293b; color:#cbd5e1; border:1px solid #334155; padding:6px 12px; border-radius:8px; font-size:11.5px; font-weight:600; cursor:pointer;">Tier-2 Hub (750/day)</button>
            <button type="button" class="calc-preset-btn" data-flights="1950" data-peak="50" data-fuel="230" data-price="850" style="background:#1e293b; color:#cbd5e1; border:1px solid #334155; padding:6px 12px; border-radius:8px; font-size:11.5px; font-weight:600; cursor:pointer;">Mega-Hub Surge (1,950/day)</button>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 235px), 1fr)); gap:14px; margin-bottom:18px;">
          <div style="background:#0f172a; border:1px solid #1e293b; border-radius:12px; padding:13px 15px;">
            <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:8px;">
              <span style="color:#cbd5e1; font-weight:600;">Daily Flight Movements</span>
              <strong id="calcFlightsVal" style="color:#38bdf8; font-family:'JetBrains Mono',monospace;">1,505/day</strong>
            </div>
            <input type="range" id="calcFlightsSlider" min="100" max="2200" step="5" value="1505" style="width:100%;">
            <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#64748b; margin-top:6px;">
              <span>100</span><span>IST 2025: 1,505</span><span>2,200</span>
            </div>
          </div>

          <div style="background:#0f172a; border:1px solid #1e293b; border-radius:12px; padding:13px 15px;">
            <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:8px;">
              <span style="color:#cbd5e1; font-weight:600;">Peak Wave Share</span>
              <strong id="calcPeakVal" style="color:#34d399; font-family:'JetBrains Mono',monospace;">30% Peak</strong>
            </div>
            <input type="range" id="calcPeakSlider" min="0" max="100" step="5" value="30" style="width:100%;">
            <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#64748b; margin-top:6px;">
              <span>9.4% Base</span><span>Blended: <span id="calcWeightedPct" style="color:#34d399; font-weight:700;">12.0%</span></span><span>18.2% Peak</span>
            </div>
          </div>

          <div style="background:#0f172a; border:1px solid #1e293b; border-radius:12px; padding:13px 15px;">
            <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:8px;">
              <span style="color:#cbd5e1; font-weight:600;">Avg Taxi Fuel / Flight</span>
              <strong id="calcFuelPerFlightVal" style="color:#fbbf24; font-family:'JetBrains Mono',monospace;">200 kg</strong>
            </div>
            <input type="range" id="calcFuelSlider" min="100" max="360" step="10" value="200" style="width:100%;">
            <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#64748b; margin-top:6px;">
              <span>100 kg</span><span>IST Mix: 200 kg</span><span>360 kg</span>
            </div>
          </div>

          <div style="background:#0f172a; border:1px solid #1e293b; border-radius:12px; padding:13px 15px;">
            <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:8px;">
              <span style="color:#cbd5e1; font-weight:600;">Jet A-1 Fuel Price</span>
              <strong id="calcPriceVal" style="color:#c084fc; font-family:'JetBrains Mono',monospace;">$820/t</strong>
            </div>
            <input type="range" id="calcPriceSlider" min="500" max="1300" step="10" value="820" style="width:100%;">
            <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#64748b; margin-top:6px;">
              <span>$500/t</span><span>Global Avg: $820/t</span><span>$1,300/t</span>
            </div>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 205px), 1fr)); gap:12px; margin-bottom:14px;">
          <div style="background:linear-gradient(180deg, rgba(6,78,59,0.34), rgba(15,23,42,0.9)); border:1px solid rgba(16,185,129,0.45); border-radius:12px; padding:14px 16px;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:10.5px; font-weight:700; color:#6ee7b7;">ANNUAL JET A-1 SAVED</div>
            <div id="outAnnualFuelTons" style="font-family:'Space Grotesk',sans-serif; font-size:24px; font-weight:700; color:#34d399; margin:4px 0 2px;">0 tons/yr</div>
            <div id="outDailyFuelKg" style="font-size:11.5px; color:#94a3b8;">0 kg saved per day</div>
          </div>

          <div style="background:linear-gradient(180deg, rgba(6,78,59,0.34), rgba(15,23,42,0.9)); border:1px solid rgba(16,185,129,0.45); border-radius:12px; padding:14px 16px;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:10.5px; font-weight:700; color:#6ee7b7;">ANNUAL CO₂ AVOIDED</div>
            <div id="outAnnualCo2Tons" style="font-family:'Space Grotesk',sans-serif; font-size:24px; font-weight:700; color:#34d399; margin:4px 0 2px;">0 tons/yr</div>
            <div id="outCarsEq" style="font-size:11.5px; color:#94a3b8;">≈ 0 cars removed / yr</div>
          </div>

          <div style="background:linear-gradient(180deg, rgba(2,132,199,0.22), rgba(15,23,42,0.9)); border:1px solid rgba(56,189,248,0.45); border-radius:12px; padding:14px 16px;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:10.5px; font-weight:700; color:#7dd3fc;">AIRLINE FUEL SAVINGS</div>
            <div id="outAnnualCost" style="font-family:'Space Grotesk',sans-serif; font-size:24px; font-weight:700; color:#38bdf8; margin:4px 0 2px;">$0 / yr</div>
            <div id="outHubRoi" style="font-size:11.5px; color:#94a3b8;">Ecosystem ROI: 0.0x</div>
          </div>

          <div style="background:#0f172a; border:1px solid #1e293b; border-radius:12px; padding:14px 16px;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:10.5px; font-weight:700; color:#cbd5e1;">ANNUALIZED OPERATIONS</div>
            <div id="outAnnualFlights" style="font-family:'Space Grotesk',sans-serif; font-size:24px; font-weight:700; color:#f8fafc; margin:4px 0 2px;">549,325</div>
            <div id="outBaselineTons" style="font-size:11.5px; color:#94a3b8;">Baseline Taxi Burn: 0 t/yr</div>
          </div>
        </div>

        <!-- Visual Baseline vs Reduced Burn Bar -->
        <div style="background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:12px 15px; margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; font-size:11.5px; margin-bottom:6px;">
            <span style="color:#cbd5e1; font-weight:600;">Annual Surface Fuel Burn Reduction Visualizer</span>
            <span id="outSavedChip" style="color:#34d399; font-family:'JetBrains Mono',monospace; font-weight:700;">-12.0% Fleet Taxi Burn</span>
          </div>
          <div style="width:100%; height:11px; background:#1e293b; border-radius:99px; overflow:hidden; display:flex;">
            <div id="calcBarRemaining" style="height:100%; width:88%; background:linear-gradient(90deg,#0284c7,#38bdf8); transition:width 0.2s;"></div>
            <div id="calcBarSaved" style="height:100%; width:12%; background:linear-gradient(90deg,#10b981,#34d399); transition:width 0.2s;"></div>
          </div>
          <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#94a3b8; margin-top:5px;">
            <span id="calcBarLabelLeft">AeroNode RL Fuel Burn: 0 t/yr</span>
            <span id="calcBarLabelRight" style="color:#34d399;">Eliminated Waste: 0 t/yr</span>
          </div>
        </div>

        <div style="background:#0f172a; border:1px solid #1e293b; border-left:3px solid #38bdf8; border-radius:8px; padding:10px 14px; font-size:11.5px; color:#94a3b8; line-height:1.5;">
          <strong style="color:#e2e8f0;">Methodology &amp; Calibration Assumptions:</strong>
          Default IST preset reflects EUROCONTROL (2025) hub volume (<strong>549,319 annual movements</strong> &approx; 1,505/day) and ICAO Doc 9889 combustion factor (<strong>3.16 kg CO₂ per kg Jet A-1</strong>).
          Conservative 9.4% normal-ops to 12.0% blended reductions project <strong>6,000–14,000 t Jet A-1</strong>, <strong>19,000–44,000 t CO₂</strong>, and <strong>$6M–$13M/yr</strong> airline savings per Tier-1 mega-hub.
        </div>
      </div>
    `;

    const flightsSlider = document.getElementById("calcFlightsSlider");
    const peakSlider = document.getElementById("calcPeakSlider");
    const fuelSlider = document.getElementById("calcFuelSlider");
    const priceSlider = document.getElementById("calcPriceSlider");
    const presetBtns = Array.from(host.querySelectorAll(".calc-preset-btn"));

    function updateCalculator() {
      const dailyFlights = Number(flightsSlider.value);
      const peakShare = Number(peakSlider.value) / 100;
      const fuelPerFlightKg = Number(fuelSlider.value);
      const pricePerTon = Number(priceSlider.value);

      const weightedReduction = peakShare * PEAK_SAVING_RATE + (1 - peakShare) * NORMAL_SAVING_RATE;
      const dailyBaselineKg = dailyFlights * fuelPerFlightKg;
      const dailySavedKg = dailyBaselineKg * weightedReduction;

      const annualFlights = dailyFlights * 365;
      const annualBaselineTons = (dailyBaselineKg * 365) / 1000;
      const annualSavedTons = (dailySavedKg * 365) / 1000;
      const annualRemainingTons = Math.max(0, annualBaselineTons - annualSavedTons);
      const annualCo2Tons = annualSavedTons * CO2_PER_KG_FUEL;
      const annualSavingsUsd = annualSavedTons * pricePerTon;
      const carsEquivalent = Math.round(annualCo2Tons / 4.6);

      const licenseTierUsd = annualFlights >= 300000 ? TIER1_LICENSE_USD : (annualFlights >= 150000 ? 400000 : 180000);
      const roiMultiple = annualSavingsUsd / licenseTierUsd;
      const pctNum = weightedReduction * 100;

      document.getElementById("calcFlightsVal").innerText = `${formatNum(dailyFlights)}/day`;
      document.getElementById("calcPeakVal").innerText = `${Math.round(peakShare * 100)}% Peak`;
      document.getElementById("calcWeightedPct").innerText = `${pctNum.toFixed(1)}%`;
      document.getElementById("calcFuelPerFlightVal").innerText = `${formatNum(fuelPerFlightKg)} kg`;
      document.getElementById("calcPriceVal").innerText = `$${formatNum(pricePerTon)}/t`;

      document.getElementById("outAnnualFuelTons").innerText = `${formatNum(annualSavedTons, 0)} tons/yr`;
      document.getElementById("outDailyFuelKg").innerText = `${formatNum(dailySavedKg, 0)} kg saved per day`;
      document.getElementById("outAnnualCo2Tons").innerText = `${formatNum(annualCo2Tons, 0)} tons/yr`;
      document.getElementById("outCarsEq").innerText = `≈ ${formatNum(carsEquivalent)} cars removed / yr`;
      document.getElementById("outAnnualCost").innerText = `$${formatNum(annualSavingsUsd, 0)} / yr`;
      document.getElementById("outHubRoi").innerText = `Ecosystem ROI: ${roiMultiple.toFixed(1)}x vs $${Math.round(licenseTierUsd / 1000)}K SaaS`;
      document.getElementById("outAnnualFlights").innerText = formatNum(annualFlights);
      document.getElementById("outBaselineTons").innerText = `Baseline Taxi Burn: ${formatNum(annualBaselineTons, 0)} t/yr`;

      document.getElementById("outSavedChip").innerText = `-${pctNum.toFixed(1)}% Fleet Taxi Burn`;
      document.getElementById("calcBarRemaining").style.width = `${(100 - pctNum).toFixed(1)}%`;
      document.getElementById("calcBarSaved").style.width = `${pctNum.toFixed(1)}%`;
      document.getElementById("calcBarLabelLeft").innerText = `AeroNode RL Taxi Burn: ${formatNum(annualRemainingTons, 0)} t/yr`;
      document.getElementById("calcBarLabelRight").innerText = `Eliminated Waste: ${formatNum(annualSavedTons, 0)} t/yr`;
    }

    [flightsSlider, peakSlider, fuelSlider, priceSlider].forEach(sl => {
      sl.oninput = () => {
        presetBtns.forEach(b => {
          b.style.background = "#1e293b";
          b.style.borderColor = "#334155";
          b.style.color = "#cbd5e1";
        });
        updateCalculator();
      };
    });

    presetBtns.forEach(btn => {
      btn.onclick = () => {
        flightsSlider.value = btn.getAttribute("data-flights");
        peakSlider.value = btn.getAttribute("data-peak");
        fuelSlider.value = btn.getAttribute("data-fuel");
        priceSlider.value = btn.getAttribute("data-price");
        presetBtns.forEach(b => {
          const active = b === btn;
          b.style.background = active ? "linear-gradient(135deg,#0284c7,#0ea5e9)" : "#1e293b";
          b.style.borderColor = active ? "#38bdf8" : "#334155";
          b.style.color = active ? "#ffffff" : "#cbd5e1";
        });
        updateCalculator();
      };
    });

    updateCalculator();
    return true;
  }

  window.mountImpactCalculator = mountImpactCalculator;

  function bootCalculator() {
    if (mountImpactCalculator()) return;
    let tries = 0;
    const timer = setInterval(() => {
      tries++;
      if (mountImpactCalculator() || tries > 30) clearInterval(timer);
    }, 150);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootCalculator);
  } else {
    bootCalculator();
  }
})();
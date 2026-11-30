(() => {
  // ============================================================================
  // AERONODE RL — STEP 3: INTERACTIVE AIRPORT FUEL & CARBON IMPACT CALCULATOR
  // Calibrated to IST Benchmarks (~18.2% Peak Wave / ~9.4% Normal Operations)
  // ============================================================================

  const PEAK_SAVING_RATE = 0.182;   // 18.2% calibrated peak wave reduction
  const NORMAL_SAVING_RATE = 0.094; // 9.4% calibrated normal ops reduction
  const CO2_PER_KG_FUEL = 3.16;     // ICAO standard Jet-A1 emission factor

  function findCalculatorContainer() {
    const byId = document.getElementById("calc-stage")
      || document.getElementById("impact-calculator")
      || document.getElementById("step-3-stage");
    if (byId) return byId;

    const candidates = Array.from(document.querySelectorAll("div, section, p, span"));
    const placeholder = candidates.find(
      el => el.children.length === 0 && /Step 3 Ready:\s*Interactive Airport Savings Sliders/i.test(el.textContent || "")
    );
    if (!placeholder) return null;

    const parent = placeholder.parentElement;
    if (parent && parent.children.length <= 2 && /Step 3 Ready/i.test(parent.textContent || "")) {
      return parent;
    }
    return placeholder;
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
    host.style.maxWidth = "100%";

    host.innerHTML = `
      <div style="width:100%; max-width:100%; background:#0b1120; border:1px solid #1e293b; border-radius:14px; padding:18px; text-align:left; color:#f8fafc; box-sizing:border-box;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding-bottom:12px; border-bottom:1px solid #1e293b; margin-bottom:16px;">
          <div>
            <div style="font-size:15px; font-weight:800; color:#f8fafc;">Interactive Airport Fuel & Carbon Impact Calculator</div>
            <div style="font-size:12px; color:#94a3b8;">Scaled from calibrated IST PPO benchmarks (<strong style="color:#34d399;">18.2% Peak Wave</strong> / <strong style="color:#38bdf8;">9.4% Normal Ops</strong>)</div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="calc-preset-btn" data-flights="1400" data-peak="45" data-fuel="240" data-price="820" style="background:#0284c7; color:#fff; border:1px solid #38bdf8; padding:5px 10px; border-radius:7px; font-size:11.5px; font-weight:700; cursor:pointer;">IST Hub (1,400/day)</button>
            <button type="button" class="calc-preset-btn" data-flights="750" data-peak="35" data-fuel="210" data-price="820" style="background:#1e293b; color:#cbd5e1; border:1px solid #334155; padding:5px 10px; border-radius:7px; font-size:11.5px; font-weight:600; cursor:pointer;">Regional Hub (750/day)</button>
            <button type="button" class="calc-preset-btn" data-flights="1950" data-peak="60" data-fuel="265" data-price="820" style="background:#1e293b; color:#cbd5e1; border:1px solid #334155; padding:5px 10px; border-radius:7px; font-size:11.5px; font-weight:600; cursor:pointer;">Mega Hub Surge (1,950/day)</button>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap:14px; margin-bottom:16px;">
          <div style="background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:12px 14px;">
            <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:6px;">
              <span style="color:#cbd5e1; font-weight:600;">Daily Flight Movements</span>
              <strong id="calcFlightsVal" style="color:#38bdf8;">1,400 flights/day</strong>
            </div>
            <input type="range" id="calcFlightsSlider" min="100" max="2200" step="25" value="1400" style="width:100%; accent-color:#38bdf8; cursor:pointer;">
            <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#64748b; margin-top:4px;">
              <span>100</span>
              <span>IST Avg: ~1,400</span>
              <span>2,200</span>
            </div>
          </div>

          <div style="background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:12px 14px;">
            <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:6px;">
              <span style="color:#cbd5e1; font-weight:600;">Peak Wave Traffic Share</span>
              <strong id="calcPeakVal" style="color:#34d399;">45% Peak / 55% Normal</strong>
            </div>
            <input type="range" id="calcPeakSlider" min="0" max="100" step="5" value="45" style="width:100%; accent-color:#10b981; cursor:pointer;">
            <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#64748b; margin-top:4px;">
              <span>0% (All Normal)</span>
              <span>Weighted: <span id="calcWeightedPct" style="color:#34d399; font-weight:700;">13.4%</span></span>
              <span>100% (All Peak)</span>
            </div>
          </div>

          <div style="background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:12px 14px;">
            <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:6px;">
              <span style="color:#cbd5e1; font-weight:600;">Avg Baseline Taxi Fuel / Flight</span>
              <strong id="calcFuelPerFlightVal" style="color:#fbbf24;">240 kg</strong>
            </div>
            <input type="range" id="calcFuelSlider" min="120" max="420" step="10" value="240" style="width:100%; accent-color:#f59e0b; cursor:pointer;">
            <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#64748b; margin-top:4px;">
              <span>120 kg (Narrowbody)</span>
              <span>Widebody Mix: 240 kg</span>
              <span>420 kg</span>
            </div>
          </div>

          <div style="background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:12px 14px;">
            <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:6px;">
              <span style="color:#cbd5e1; font-weight:600;">Jet-A1 Fuel Price</span>
              <strong id="calcPriceVal" style="color:#a855f7;">$820 / metric ton</strong>
            </div>
            <input type="range" id="calcPriceSlider" min="500" max="1300" step="10" value="820" style="width:100%; accent-color:#a855f7; cursor:pointer;">
            <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#64748b; margin-top:4px;">
              <span>$500/t</span>
              <span>Global Avg: ~$820/t</span>
              <span>$1,300/t</span>
            </div>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap:10px;">
          <div style="background:#064e3b33; border:1px solid #10b98166; border-radius:10px; padding:12px 14px;">
            <div style="font-size:11px; font-weight:700; color:#6ee7b7;">ANNUAL JET-A1 SAVED</div>
            <div id="outAnnualFuelTons" style="font-size:22px; font-weight:800; color:#10b981; margin:2px 0;">0 tons/yr</div>
            <div id="outDailyFuelKg" style="font-size:11px; color:#94a3b8;">0 kg saved per day</div>
          </div>

          <div style="background:#064e3b33; border:1px solid #10b98166; border-radius:10px; padding:12px 14px;">
            <div style="font-size:11px; font-weight:700; color:#6ee7b7;">ANNUAL CO2 AVOIDED</div>
            <div id="outAnnualCo2Tons" style="font-size:22px; font-weight:800; color:#10b981; margin:2px 0;">0 tons/yr</div>
            <div id="outTreesEq" style="font-size:11px; color:#94a3b8;">≈ 0 mature trees/yr offset</div>
          </div>

          <div style="background:#0f172a; border:1px solid #38bdf855; border-radius:10px; padding:12px 14px;">
            <div style="font-size:11px; font-weight:700; color:#7dd3fc;">ESTIMATED COST SAVINGS</div>
            <div id="outAnnualCost" style="font-size:22px; font-weight:800; color:#38bdf8; margin:2px 0;">$0 / yr</div>
            <div id="outEffectiveReduction" style="font-size:11px; color:#94a3b8;">Effective Fleet Reduction: 13.4%</div>
          </div>

          <div style="background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:12px 14px;">
            <div style="font-size:11px; font-weight:700; color:#cbd5e1;">ANNUALIZED OPERATIONS</div>
            <div id="outAnnualFlights" style="font-size:22px; font-weight:800; color:#f8fafc; margin:2px 0;">511,000</div>
            <div id="outBaselineTons" style="font-size:11px; color:#94a3b8;">Baseline Taxi Burn: 0 tons/yr</div>
          </div>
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
      const annualCo2Tons = annualSavedTons * CO2_PER_KG_FUEL;
      const annualSavingsUsd = annualSavedTons * pricePerTon;
      const treesEquivalent = Math.round((annualCo2Tons * 1000) / 21.77);

      document.getElementById("calcFlightsVal").innerText = `${formatNum(dailyFlights)} flights/day`;
      document.getElementById("calcPeakVal").innerText = `${Math.round(peakShare * 100)}% Peak / ${Math.round((1 - peakShare) * 100)}% Normal`;
      document.getElementById("calcWeightedPct").innerText = `${(weightedReduction * 100).toFixed(1)}%`;
      document.getElementById("calcFuelPerFlightVal").innerText = `${formatNum(fuelPerFlightKg)} kg`;
      document.getElementById("calcPriceVal").innerText = `$${formatNum(pricePerTon)} / metric ton`;

      document.getElementById("outAnnualFuelTons").innerText = `${formatNum(annualSavedTons, 0)} tons/yr`;
      document.getElementById("outDailyFuelKg").innerText = `${formatNum(dailySavedKg, 0)} kg saved per day`;
      document.getElementById("outAnnualCo2Tons").innerText = `${formatNum(annualCo2Tons, 0)} tons/yr`;
      document.getElementById("outTreesEq").innerText = `≈ ${formatNum(treesEquivalent)} mature trees/yr offset`;
      document.getElementById("outAnnualCost").innerText = `$${formatNum(annualSavingsUsd, 0)} / yr`;
      document.getElementById("outEffectiveReduction").innerText = `Effective Fleet Reduction: ${(weightedReduction * 100).toFixed(1)}%`;
      document.getElementById("outAnnualFlights").innerText = formatNum(annualFlights);
      document.getElementById("outBaselineTons").innerText = `Baseline Taxi Burn: ${formatNum(annualBaselineTons, 0)} tons/yr`;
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
          b.style.background = active ? "#0284c7" : "#1e293b";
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
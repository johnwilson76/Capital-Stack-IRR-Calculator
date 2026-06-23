function currency(value) {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });
}

function percent(value) {
  if (!isFinite(value)) return "N/A";
  return (value * 100).toFixed(2) + "%";
}

function getRiskStatus(ltc, ltv, equityMultiple, irr, residualToCommon) {
  if (residualToCommon <= 0 || equityMultiple < 1.25 || irr < 0.08 || ltv > 0.80) {
    return {
      status: "Weak",
      explanation: "Capital structure appears tight. Common equity return, leverage, or exit assumptions need review."
    };
  }

  if (equityMultiple < 1.60 || irr < 0.15 || ltc > 0.80 || ltv > 0.70) {
    return {
      status: "Watch",
      explanation: "Deal may work, but leverage or residual equity return needs closer review."
    };
  }

  return {
    status: "Strong",
    explanation: "Capital structure shows positive residual value and stronger projected common equity returns."
  };
}

function calculateCapitalStack() {
  const purchasePrice = Number(document.getElementById("purchasePrice").value);
  const improvementBudget = Number(document.getElementById("improvementBudget").value);
  const softCosts = Number(document.getElementById("softCosts").value);
  const exitValue = Number(document.getElementById("exitValue").value);
  const holdYears = Number(document.getElementById("holdYears").value);
  const sellingCostPercent = Number(document.getElementById("sellingCostPercent").value) / 100;

  const seniorDebt = Number(document.getElementById("seniorDebt").value);
  const seniorRate = Number(document.getElementById("seniorRate").value) / 100;
  const mezzDebt = Number(document.getElementById("mezzDebt").value);
  const mezzRate = Number(document.getElementById("mezzRate").value) / 100;
  const prefEquity = Number(document.getElementById("prefEquity").value);
  const prefReturn = Number(document.getElementById("prefReturn").value) / 100;
  const commonEquity = Number(document.getElementById("commonEquity").value);

  if (!purchasePrice || !exitValue || !holdYears || !commonEquity) {
    document.getElementById("results").innerHTML = "<p>Please complete the core project and equity fields.</p>";
    return;
  }

  const totalProjectCost = purchasePrice + improvementBudget + softCosts;
  const totalCapital = seniorDebt + mezzDebt + prefEquity + commonEquity;
  const capitalGap = totalProjectCost - totalCapital;

  const ltc = (seniorDebt + mezzDebt) / totalProjectCost;
  const ltv = (seniorDebt + mezzDebt) / exitValue;

  const seniorAnnualInterest = seniorDebt * seniorRate;
  const mezzAnnualInterest = mezzDebt * mezzRate;
  const seniorTotalInterest = seniorAnnualInterest * holdYears;
  const mezzTotalInterest = mezzAnnualInterest * holdYears;

  const prefReturnTotal = prefEquity * prefReturn * holdYears;
  const sellingCosts = exitValue * sellingCostPercent;
  const netExitValue = exitValue - sellingCosts;

  const seniorPayoff = seniorDebt;
  const mezzPayoff = mezzDebt;
  const prefPayoff = prefEquity + prefReturnTotal;

  const residualToCommon = netExitValue - seniorPayoff - mezzPayoff - prefPayoff;
  const equityMultiple = residualToCommon / commonEquity;
  const simpleAnnualizedReturn = ((residualToCommon - commonEquity) / commonEquity) / holdYears;
  const estimatedIrr = Math.pow(residualToCommon / commonEquity, 1 / holdYears) - 1;

  const totalDebtService = seniorTotalInterest + mezzTotalInterest;
  const profitAfterCapitalClaims = residualToCommon - commonEquity;

  const risk = getRiskStatus(ltc, ltv, equityMultiple, estimatedIrr, residualToCommon);

  document.getElementById("results").innerHTML = `
    <div class="result-grid">
      <div><span>Total Project Cost</span><strong>${currency(totalProjectCost)}</strong></div>
      <div><span>Total Capital Sources</span><strong>${currency(totalCapital)}</strong></div>
      <div><span>Capital Gap / Surplus</span><strong>${currency(capitalGap)}</strong></div>
      <div><span>Loan-to-Cost</span><strong>${percent(ltc)}</strong></div>
      <div><span>Loan-to-Exit Value</span><strong>${percent(ltv)}</strong></div>
      <div><span>Net Exit Value</span><strong>${currency(netExitValue)}</strong></div>
      <div><span>Senior Annual Interest</span><strong>${currency(seniorAnnualInterest)}</strong></div>
      <div><span>Mezz Annual Interest</span><strong>${currency(mezzAnnualInterest)}</strong></div>
      <div><span>Total Debt Interest During Hold</span><strong>${currency(totalDebtService)}</strong></div>
      <div><span>Preferred Equity Return</span><strong>${currency(prefReturnTotal)}</strong></div>
      <div><span>Residual to Common Equity</span><strong>${currency(residualToCommon)}</strong></div>
      <div><span>Common Equity Profit</span><strong>${currency(profitAfterCapitalClaims)}</strong></div>
      <div><span>Equity Multiple</span><strong>${equityMultiple.toFixed(2)}x</strong></div>
      <div><span>Simple Annualized Return</span><strong>${percent(simpleAnnualizedReturn)}</strong></div>
      <div><span>Estimated IRR</span><strong>${percent(estimatedIrr)}</strong></div>
    </div>

    <div class="stack-visual">
      <h3>Capital Stack</h3>
      <div class="bar senior" style="width:${Math.max((seniorDebt / totalCapital) * 100, 5)}%">Senior Debt: ${currency(seniorDebt)}</div>
      <div class="bar mezz" style="width:${Math.max((mezzDebt / totalCapital) * 100, 5)}%">Mezz Debt: ${currency(mezzDebt)}</div>
      <div class="bar pref" style="width:${Math.max((prefEquity / totalCapital) * 100, 5)}%">Preferred Equity: ${currency(prefEquity)}</div>
      <div class="bar common" style="width:${Math.max((commonEquity / totalCapital) * 100, 5)}%">Common Equity: ${currency(commonEquity)}</div>
    </div>

    <div class="deal ${risk.status.toLowerCase()}">
      <h3>Capital Stack Status: ${risk.status}</h3>
      <p>${risk.explanation}</p>
    </div>
  `;
}

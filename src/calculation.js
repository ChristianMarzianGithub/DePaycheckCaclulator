const TAX_CLASS_RATES = {
  I: 0.2,
  II: 0.18,
  III: 0.15,
  IV: 0.2,
  V: 0.25,
  VI: 0.3,
};

const CHURCH_TAX_RATES = {
  Bayern: 0.08,
  "Baden-Württemberg": 0.08,
};

const KV_CONTRIBUTION_CAP = 4987.5; // monthly cap
const RV_CONTRIBUTION_CAP = 7300; // monthly cap
const AV_CONTRIBUTION_CAP = 7100; // monthly cap

function normalizeNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function getIncomeTaxRate(taxClass) {
  return TAX_CLASS_RATES[taxClass] ?? TAX_CLASS_RATES.I;
}

function getChurchTaxRate(state, inChurch) {
  if (!inChurch) return 0;
  return CHURCH_TAX_RATES[state] ?? 0.09;
}

function calculateSocialContributions({
  monthlyGross,
  healthInsuranceType,
  healthAdditionalRate,
  pensionInsured,
  unemploymentInsured,
  age,
}) {
  const cappedGrossKV = Math.min(monthlyGross, KV_CONTRIBUTION_CAP);
  const cappedGrossRV = Math.min(monthlyGross, RV_CONTRIBUTION_CAP);
  const cappedGrossAV = Math.min(monthlyGross, AV_CONTRIBUTION_CAP);

  const normalizedAdditional = normalizeNumber(healthAdditionalRate) / 100;

  let healthInsurance = 0;
  if (healthInsuranceType === "gesetzlich" || healthInsuranceType === "freiwillig") {
    const baseRate = 0.073; // employee share of 14.6%
    healthInsurance = cappedGrossKV * (baseRate + normalizedAdditional);
  } else if (healthInsuranceType === "privat") {
    // For private insurance we can't know the exact premium; use a modest placeholder share
    healthInsurance = monthlyGross * 0.05;
  }

  // Age-based reduction: pensioners typically do not pay unemployment insurance
  const eligibleForUnemployment = age < 67 && unemploymentInsured;
  const eligibleForPension = age < 67 && pensionInsured;

  const pension = eligibleForPension ? cappedGrossRV * 0.093 : 0;
  const unemployment = eligibleForUnemployment ? cappedGrossAV * 0.015 : 0;

  return {
    healthInsurance,
    pension,
    unemployment,
  };
}

function calculateNetPay({
  grossPay,
  benefit = 0,
  period = "monthly", // "monthly" | "yearly"
  taxFreeAllowanceAnnual = 0,
  taxClass = "I",
  inChurch = false,
  state = "",
  age = 30,
  hasChildren = false,
  healthInsuranceType = "gesetzlich",
  healthAdditionalRate = 0,
  pensionInsured = true,
  unemploymentInsured = true,
  year = new Date().getFullYear(),
}) {
  const grossInput = normalizeNumber(grossPay);
  const benefitInput = normalizeNumber(benefit);
  const allowanceAnnual = normalizeNumber(taxFreeAllowanceAnnual);
  const childAllowance = hasChildren ? 200 * (period === "yearly" ? 12 : 1) : 0;

  const monthlyGross = (grossInput + benefitInput) / (period === "yearly" ? 12 : 1);
  const allowanceMonthly = (allowanceAnnual + childAllowance) / 12;

  const taxableMonthly = Math.max(monthlyGross - allowanceMonthly, 0);
  const incomeTaxRate = getIncomeTaxRate(taxClass);
  const incomeTax = taxableMonthly * incomeTaxRate;

  const churchTaxRate = getChurchTaxRate(state, inChurch);
  const churchTax = incomeTax * churchTaxRate;

  const social = calculateSocialContributions({
    monthlyGross,
    healthInsuranceType,
    healthAdditionalRate,
    pensionInsured,
    unemploymentInsured,
    age,
  });

  const totalDeductionsMonthly = incomeTax + churchTax + social.healthInsurance + social.pension + social.unemployment;
  const netMonthly = Math.max(monthlyGross - totalDeductionsMonthly, 0);
  const factor = period === "yearly" ? 12 : 1;
  const netPeriod = netMonthly * factor;

  return {
    year,
    period,
    monthlyGross,
    monthlyNet: netMonthly,
    periodNet: netPeriod,
    breakdown: {
      incomeTax,
      churchTax,
      healthInsurance: social.healthInsurance,
      pension: social.pension,
      unemployment: social.unemployment,
    },
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { calculateNetPay, calculateSocialContributions, normalizeNumber };
} else {
  window.calculateNetPay = calculateNetPay;
  window.calculateSocialContributions = calculateSocialContributions;
  window.normalizeNumber = normalizeNumber;
}

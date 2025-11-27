const assert = require('assert');
const { test, describe, it } = require('node:test');
const { calculateNetPay, calculateSocialContributions, normalizeNumber } = require('../src/calculation.js');

describe('normalizeNumber', () => {
  it('returns parsed number or fallback', () => {
    assert.strictEqual(normalizeNumber('10.5'), 10.5);
    assert.strictEqual(normalizeNumber('not a number', 5), 5);
  });
});

describe('calculateSocialContributions', () => {
  it('applies statutory health insurance with additional rate', () => {
    const result = calculateSocialContributions({
      monthlyGross: 4000,
      healthInsuranceType: 'gesetzlich',
      healthAdditionalRate: 1.6,
      pensionInsured: true,
      unemploymentInsured: true,
      age: 30,
    });
    // base 7.3% + 1.6% additional = 8.9%
    assert.ok(result.healthInsurance > 350 && result.healthInsurance < 360);
  });

  it('skips pension and unemployment when age is above threshold', () => {
    const result = calculateSocialContributions({
      monthlyGross: 4000,
      healthInsuranceType: 'privat',
      healthAdditionalRate: 0,
      pensionInsured: true,
      unemploymentInsured: true,
      age: 70,
    });
    assert.strictEqual(result.pension, 0);
    assert.strictEqual(result.unemployment, 0);
  });
});

describe('calculateNetPay', () => {
  it('calculates monthly period correctly', () => {
    const result = calculateNetPay({
      grossPay: 5000,
      benefit: 200,
      period: 'monthly',
      taxFreeAllowanceAnnual: 12000,
      taxClass: 'I',
      inChurch: true,
      state: 'Bayern',
      age: 32,
      hasChildren: true,
      healthInsuranceType: 'gesetzlich',
      healthAdditionalRate: 1.6,
      pensionInsured: true,
      unemploymentInsured: true,
      year: 2025,
    });

    assert.ok(result.monthlyNet > 2500 && result.monthlyNet < 4000);
    assert.strictEqual(result.period, 'monthly');
    assert.strictEqual(result.year, 2025);
  });

  it('converts yearly input to monthly and back', () => {
    const yearlyResult = calculateNetPay({
      grossPay: 72000,
      benefit: 0,
      period: 'yearly',
      taxFreeAllowanceAnnual: 12000,
      taxClass: 'III',
      inChurch: false,
      state: 'Berlin',
      age: 40,
      hasChildren: false,
      healthInsuranceType: 'privat',
      healthAdditionalRate: 0,
      pensionInsured: true,
      unemploymentInsured: true,
      year: 2025,
    });

    assert.ok(Math.abs(yearlyResult.periodNet - yearlyResult.monthlyNet * 12) < 0.001);
    assert.ok(yearlyResult.monthlyGross > 5000 && yearlyResult.monthlyGross < 7000);
  });
});

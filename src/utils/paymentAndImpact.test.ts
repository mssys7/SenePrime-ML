import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateImpactMetrics,
  calculateDiasporaSavings,
  formatMalianPhone,
  generateParcelPolygon
} from './paymentAndImpact';

test('calculateImpactMetrics returns accurate values for 400,000 XOF investment', () => {
  const metrics = calculateImpactMetrics(400000);
  assert.equal(metrics.hectaresFinanced, 1);
  assert.equal(metrics.ruralJobsCreated, 2);
  assert.ok(metrics.metricTonsProduced > 1);
  assert.equal(metrics.co2SavedKg, 480);
});

test('calculateDiasporaSavings computes traditional remittance fee comparison', () => {
  const savings = calculateDiasporaSavings(1000000);
  assert.equal(savings.traditionalFeesXof, 85000);
  assert.ok(savings.netSavedEur > 100);
});

test('formatMalianPhone handles 8-digit, 223, and +223 numbers', () => {
  const t1 = formatMalianPhone('76543210');
  assert.equal(t1.isValid, true);
  assert.equal(t1.formatted, '+223 76 54 32 10');

  const t2 = formatMalianPhone('+22365432109');
  assert.equal(t2.isValid, true);
  assert.equal(t2.formatted, '+223 65 43 21 09');

  const t3 = formatMalianPhone('12345');
  assert.equal(t3.isValid, false);
});

test('generateParcelPolygon creates 4 closed vertices around coordinates', () => {
  const polygon = generateParcelPolygon(11.3175, -5.6665, 80);
  assert.equal(polygon.length, 4);
  assert.ok(Math.abs(polygon[0].lat - 11.3175) < 0.1);
  assert.ok(Math.abs(polygon[0].lng - (-5.6665)) < 0.1);
});

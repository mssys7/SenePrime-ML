import test from 'node:test';
import assert from 'node:assert/strict';
import { 
  formatAmount, 
  calculateExpectedReturn, 
  calculateTontineContribution, 
  getGoogleMapsNavigationUrl, 
  getWhatsAppShareUrl,
  getRegionWeather,
  DEFAULT_RATES
} from './investmentCalc';

test('formatAmount formats XOF correctly', () => {
  const result = formatAmount(50000, 'XOF');
  assert.ok(result.includes('XOF'));
  assert.ok(result.includes('50'));
});

test('formatAmount converts to EUR correctly', () => {
  const result = formatAmount(655957, 'EUR');
  assert.ok(result.includes('€'));
  assert.ok(result.includes('1'));
});

test('calculateExpectedReturn returns accurate profit and total return', () => {
  const { profit, totalReturn } = calculateExpectedReturn(100000, 20);
  assert.equal(profit, 20000);
  assert.equal(totalReturn, 120000);
});

test('calculateTontineContribution returns valid pot and duration', () => {
  const { totalPot, durationMonths } = calculateTontineContribution(50000, 10);
  assert.equal(totalPot, 500000);
  assert.equal(durationMonths, 10);
});

test('getGoogleMapsNavigationUrl creates valid destination URL', () => {
  const url = getGoogleMapsNavigationUrl(11.3175, -5.6665);
  assert.equal(url, 'https://www.google.com/maps/dir/?api=1&destination=11.3175,-5.6665');
});

test('getWhatsAppShareUrl generates valid WhatsApp link with project info', () => {
  const url = getWhatsAppShareUrl('Ferme Sikasso', 'Sikasso', 11.3175, -5.6665, 25000);
  assert.ok(url.startsWith('https://wa.me/?text='));
  assert.ok(url.includes('Ferme%20Sikasso') || url.includes('Ferme+Sikasso') || decodeURIComponent(url).includes('Ferme Sikasso'));
});

test('getRegionWeather returns appropriate weather data for Malian regions', () => {
  const sikasso = getRegionWeather('Région de Sikasso');
  assert.equal(sikasso.temp, 31);
  assert.ok(sikasso.humidity > 50);

  const mopti = getRegionWeather('Mopti');
  assert.equal(mopti.temp, 34);
});

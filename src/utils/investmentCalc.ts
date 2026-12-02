export interface CurrencyRates {
  XOF: number;
  EUR: number;
  USD: number;
}

export const DEFAULT_RATES: CurrencyRates = {
  XOF: 1,
  EUR: 1 / 655.957,
  USD: 1 / 600,
};

export const CURRENCY_SYMBOLS: Record<'XOF' | 'EUR' | 'USD', string> = {
  XOF: 'FCFA',
  EUR: '€',
  USD: '$',
};

/**
 * Format currency amount with currency code/symbol
 */
export function formatAmount(
  amountInXof: number,
  currency: 'XOF' | 'EUR' | 'USD' = 'XOF',
  rates: CurrencyRates = DEFAULT_RATES
): string {
  const rate = rates[currency] || 1;
  const converted = amountInXof * rate;
  if (currency === 'XOF') {
    return `${Math.round(amountInXof).toLocaleString('fr-FR')} XOF`;
  }
  return `${converted.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${CURRENCY_SYMBOLS[currency]}`;
}

/**
 * Calculate estimated ROI return amount
 */
export function calculateExpectedReturn(
  investedAmount: number,
  expectedRoiPercent: number
): { profit: number; totalReturn: number } {
  const profit = Math.round(investedAmount * (expectedRoiPercent / 100));
  const totalReturn = investedAmount + profit;
  return { profit, totalReturn };
}

/**
 * Calculate tontine turn distribution
 */
export function calculateTontineContribution(
  monthlyContribution: number,
  membersCount: number
): { totalPot: number; durationMonths: number } {
  const totalPot = monthlyContribution * membersCount;
  const durationMonths = membersCount;
  return { totalPot, durationMonths };
}

/**
 * Generate Google Maps navigation URL
 */
export function getGoogleMapsNavigationUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

/**
 * Generate WhatsApp share text for parcel coordinates
 */
export function getWhatsAppShareUrl(
  projectName: string,
  location: string,
  lat: number,
  lng: number,
  sharePrice: number
): string {
  const text = encodeURIComponent(
    `🚜 Découvre cette exploitation agricole sur SenePrime ML :\n*${projectName}*\n📍 Localisation : ${location}\n🌐 Coordonnées GPS : ${lat.toFixed(5)}, ${lng.toFixed(5)}\n💰 Part d'investissement : ${sharePrice.toLocaleString()} XOF\n🗺️ Voir l'itinéraire Google Maps : ${getGoogleMapsNavigationUrl(lat, lng)}`
  );
  return `https://wa.me/?text=${text}`;
}

/**
 * Weather simulation for Malian agricultural regions
 */
export function getRegionWeather(region: string): {
  temp: number;
  condition: string;
  season: string;
  humidity: number;
} {
  const r = region.toLowerCase();
  if (r.includes('sikasso')) {
    return { temp: 31, condition: 'Ensoleillé & Climat Humide', season: 'Période optimale', humidity: 62 };
  }
  if (r.includes('ségou') || r.includes('niono') || r.includes('office du niger')) {
    return { temp: 33, condition: 'Chaleur Douce & Canaux Irrigués', season: 'Irrigation continue', humidity: 48 };
  }
  if (r.includes('mopti')) {
    return { temp: 34, condition: 'Climat Sahélien & Pâturages', season: 'Saison sèche favorable', humidity: 40 };
  }
  if (r.includes('koulikoro') || r.includes('kati')) {
    return { temp: 32, condition: 'Climat Soudano-Sahélien', season: 'Activité maraîchère active', humidity: 55 };
  }
  return { temp: 32, condition: 'Climat Tropical Sahélien', season: 'Cycle régulier', humidity: 50 };
}

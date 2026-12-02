/**
 * Financial calculations, impact metrics, and payment gateway simulations
 * for SenePrime ML
 */

export interface ImpactMetrics {
  hectaresFinanced: number;
  ruralJobsCreated: number;
  metricTonsProduced: number;
  co2SavedKg: number;
}

/**
 * Calculate rural impact metrics based on total invested capital in XOF
 */
export function calculateImpactMetrics(totalInvestedXof: number): ImpactMetrics {
  // Every 100,000 XOF finances approx 0.25 hectares of managed irrigated farm
  const hectaresFinanced = Number((totalInvestedXof / 400000).toFixed(2));
  // Every 150,000 XOF supports 1 seasonal or permanent rural agricultural worker
  const ruralJobsCreated = Math.max(1, Math.floor(totalInvestedXof / 150000));
  // Estimated bio crop yield: ~1.8 metric tons per 500,000 XOF invested
  const metricTonsProduced = Number(((totalInvestedXof / 500000) * 1.8).toFixed(1));
  // Solar irrigation and bio practices save approx 120 kg CO2 per 100,000 XOF invested
  const co2SavedKg = Math.round((totalInvestedXof / 100000) * 120);

  return {
    hectaresFinanced: Math.max(0.1, hectaresFinanced),
    ruralJobsCreated,
    metricTonsProduced: Math.max(0.2, metricTonsProduced),
    co2SavedKg: Math.max(25, co2SavedKg),
  };
}

/**
 * Calculate remittance savings compared to traditional Western Union / MoneyGram
 * (Standard fee ~7.5% + 2% FX margin = 9.5% vs 0% on SenePrime ML)
 */
export function calculateDiasporaSavings(amountInXof: number): {
  traditionalFeesXof: number;
  traditionalFeesEur: number;
  netSavedEur: number;
} {
  const rateEur = 1 / 655.957;
  const traditionalFeesXof = Math.round(amountInXof * 0.085);
  const traditionalFeesEur = Number((traditionalFeesXof * rateEur).toFixed(2));
  const netSavedEur = traditionalFeesEur;

  return {
    traditionalFeesXof,
    traditionalFeesEur,
    netSavedEur,
  };
}

/**
 * Validate and clean Malian / West African phone numbers
 */
export function formatMalianPhone(input: string): { isValid: boolean; formatted: string } {
  const cleaned = input.replace(/\s+/g, '').replace(/-/g, '');
  // Matches +223XXXXXXXX or 223XXXXXXXX or 8 digits (e.g. 76543210)
  const regex = /^(?:\+223|223)?([5-9][0-9]{7})$/;
  const match = cleaned.match(regex);

  if (!match) {
    return { isValid: false, formatted: input };
  }

  const nationalNumber = match[1];
  const formatted = `+223 ${nationalNumber.slice(0, 2)} ${nationalNumber.slice(2, 4)} ${nationalNumber.slice(4, 6)} ${nationalNumber.slice(6, 8)}`;
  return { isValid: true, formatted };
}

/**
 * Generate geodesic polygon boundary coordinates around a center point (in degrees)
 * to represent actual parcel dimensions (e.g. 50-120 hectares)
 */
export function generateParcelPolygon(
  centerLat: number,
  centerLng: number,
  sizeHectares: number = 80
): Array<{ lat: number; lng: number }> {
  // Approximate conversion: 1 hectare is approx 100m x 100m
  // 1 degree latitude ~ 111,000 meters
  // 1 degree longitude ~ 111,000 * cos(lat) meters
  const sideMeters = Math.sqrt(sizeHectares * 10000);
  const deltaLat = (sideMeters / 111000) / 2;
  const deltaLng = (sideMeters / (111000 * Math.cos((centerLat * Math.PI) / 180))) / 2;

  // Add realistic organic angles to look like an authentic rural cadastral parcel
  return [
    { lat: Number((centerLat - deltaLat * 0.85).toFixed(6)), lng: Number((centerLng - deltaLng * 0.95).toFixed(6)) },
    { lat: Number((centerLat + deltaLat * 0.95).toFixed(6)), lng: Number((centerLng - deltaLng * 0.75).toFixed(6)) },
    { lat: Number((centerLat + deltaLat * 1.05).toFixed(6)), lng: Number((centerLng + deltaLng * 0.85).toFixed(6)) },
    { lat: Number((centerLat - deltaLat * 0.75).toFixed(6)), lng: Number((centerLng + deltaLng * 1.05).toFixed(6)) },
  ];
}

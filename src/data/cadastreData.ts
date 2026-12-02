export interface ParcelBoundary {
  projectId: string;
  projectName: string;
  areaHectares: number;
  cadastralRef: string;
  soilType: string;
  irrigationSource: string;
  coordinates: Array<{ lat: number; lng: number }>;
  weather: {
    temperature: number; // °C
    condition: string;
    conditionIcon: string;
    humidity: number; // %
    rainfallMm: number; // mm dans les 7 derniers jours
    windKmH: number; // km/h
    solarRadiation: string; // ex: "5.8 kWh/m²/j"
    soilMoisture: number; // %
    ndviScore: number; // 0.00 à 1.00 (indice de végétation)
    ndviStatus: 'Critique' | 'Moyen' | 'Bon' | 'Optimal';
    agriAdvice: string;
  };
  timelapsePhases: Array<{
    id: string;
    phaseTitle: string;
    date: string;
    photoUrl: string;
    droneAltitude: string;
    agronomistNotes: string;
    verified: boolean;
  }>;
}

export const CADASTRE_DATA: Record<string, ParcelBoundary> = {
  'proj-1': {
    projectId: 'proj-1',
    projectName: 'Hub de Transformation de Mangues de Sikasso',
    areaHectares: 85,
    cadastralRef: 'SK-2024-CAD-88412',
    soilType: 'Sols ferrugineux tropicaux profonds (riches en matière organique)',
    irrigationSource: 'Bassin de retenue collinéaire & Forages solaires',
    coordinates: [
      { lat: 11.3195, lng: -5.6685 },
      { lat: 11.3202, lng: -5.6635 },
      { lat: 11.3155, lng: -5.6628 },
      { lat: 11.3142, lng: -5.6678 }
    ],
    weather: {
      temperature: 31,
      condition: 'Ensoleillé & Climat Humide',
      conditionIcon: '☀️',
      humidity: 62,
      rainfallMm: 34,
      windKmH: 12,
      solarRadiation: '6.1 kWh/m²/j',
      soilMoisture: 58,
      ndviScore: 0.84,
      ndviStatus: 'Optimal',
      agriAdvice: 'Période de maturation optimale des mangues Kent & Amélie. Aucune alerte fongique détectée.'
    },
    timelapsePhases: [
      {
        id: 'phase-1',
        phaseTitle: 'Phase 1 : Taille & Fumure Organique',
        date: '15 Janvier 2026',
        photoUrl: '/assets/images/sikasso_mango_plant_1793751941497.jpg',
        droneAltitude: '45m AGL',
        agronomistNotes: 'Taille d’éclaircie terminée sur 4 200 manguiers. Apport de compost bio certifié.',
        verified: true
      },
      {
        id: 'phase-2',
        phaseTitle: 'Phase 2 : Floraison & Nouaison',
        date: '28 Février 2026',
        photoUrl: '/assets/images/sikasso_mango_plant_1793751941497.jpg',
        droneAltitude: '60m AGL',
        agronomistNotes: 'Taux de nouaison exceptionnel supérieur à 78%. Pièges à mouches de fruits posés.',
        verified: true
      },
      {
        id: 'phase-3',
        phaseTitle: 'Phase 3 : Calibrage & Pré-Récolte',
        date: '20 Mars 2026',
        photoUrl: '/assets/images/sikasso_mango_plant_1793751941497.jpg',
        droneAltitude: '30m AGL',
        agronomistNotes: 'Fruits de calibre export A (350g-450g). Démarrage de l’unité de pressage.',
        verified: true
      }
    ]
  },

  'proj-2': {
    projectId: 'proj-2',
    projectName: 'Culture Rizicole de l’Office du Niger (Niono)',
    areaHectares: 120,
    cadastralRef: 'ON-NIO-2024-CAS-009',
    soilType: 'Sols alluviaux hydromorphes argileux (Delta Central)',
    irrigationSource: 'Canal de dérivation du barrage de Markala (irrigation gravitaire continue)',
    coordinates: [
      { lat: 14.2530, lng: -5.9960 },
      { lat: 14.2545, lng: -5.9890 },
      { lat: 14.2470, lng: -5.9880 },
      { lat: 14.2460, lng: -5.9950 }
    ],
    weather: {
      temperature: 33,
      condition: 'Ciel Dégagé & Forte Luminosité',
      conditionIcon: '🌤️',
      humidity: 48,
      rainfallMm: 12,
      windKmH: 15,
      solarRadiation: '6.4 kWh/m²/j',
      soilMoisture: 82,
      ndviScore: 0.89,
      ndviStatus: 'Optimal',
      agriAdvice: 'Lame d’eau maintenue à 10 cm dans les casiers. Tallage actif du riz Gambiaka.'
    },
    timelapsePhases: [
      {
        id: 'phase-1',
        phaseTitle: 'Phase 1 : Travail du Sol & Mise en Eau',
        date: '10 Janvier 2026',
        photoUrl: '/assets/images/office_du_niger_rice_1793751941001.jpg',
        droneAltitude: '80m AGL',
        agronomistNotes: 'Planage au laser des 120 ha de casiers rizicoles. Remplissage par les canaux.',
        verified: true
      },
      {
        id: 'phase-2',
        phaseTitle: 'Phase 2 : Repiquage en Lignes Serrées',
        date: '05 Février 2026',
        photoUrl: '/assets/images/office_du_niger_rice_1793751941001.jpg',
        droneAltitude: '50m AGL',
        agronomistNotes: 'Repiquage motorisé terminé. Densité conforme de 25 plants par m².',
        verified: true
      },
      {
        id: 'phase-3',
        phaseTitle: 'Phase 3 : Épiaison & Gonflement',
        date: '25 Mars 2026',
        photoUrl: '/assets/images/office_du_niger_rice_1793751941001.jpg',
        droneAltitude: '40m AGL',
        agronomistNotes: 'Apport de fumure azotée. Rendement cible projeté à 6,8 tonnes de paddy / ha.',
        verified: true
      }
    ]
  },

  'proj-3': {
    projectId: 'proj-3',
    projectName: 'Ferme Avicole Moderne & Poulets de Chair de Kati',
    areaHectares: 25,
    cadastralRef: 'KT-2024-AVIC-3312',
    soilType: 'Sol sablo-argileux drainé avec rideau brise-vent d’eucalyptus',
    irrigationSource: 'Château d’eau de 30m³ alimenté par 3 forages photovoltaïques',
    coordinates: [
      { lat: 12.7470, lng: -8.0750 },
      { lat: 12.7465, lng: -8.0705 },
      { lat: 12.7420, lng: -8.0710 },
      { lat: 12.7425, lng: -8.0755 }
    ],
    weather: {
      temperature: 29,
      condition: 'Climat Tempéré de Plateau',
      conditionIcon: '⛅',
      humidity: 50,
      rainfallMm: 18,
      windKmH: 14,
      solarRadiation: '5.9 kWh/m²/j',
      soilMoisture: 42,
      ndviScore: 0.72,
      ndviStatus: 'Bon',
      agriAdvice: 'Régulation thermique des bâtiments d’élevage à 24°C par cooling pads évaporatifs.'
    },
    timelapsePhases: [
      {
        id: 'phase-1',
        phaseTitle: 'Phase 1 : Désinfection & Litière Neuf',
        date: '02 Janvier 2026',
        photoUrl: '/assets/images/kati_poultry_farm_1793751941624.jpg',
        droneAltitude: '30m AGL',
        agronomistNotes: 'Vide sanitaire de 21 jours validé par le vétérinaire d’État de Koulikoro.',
        verified: true
      },
      {
        id: 'phase-2',
        phaseTitle: 'Phase 2 : Arrivée des Poussins d’un Jour (Cobb 500)',
        date: '25 Janvier 2026',
        photoUrl: '/assets/images/kati_poultry_farm_1793751941624.jpg',
        droneAltitude: '25m AGL',
        agronomistNotes: 'Lot de 25 000 poussins vaccinés. Taux de viabilité à J+14 de 98.7%.',
        verified: true
      },
      {
        id: 'phase-3',
        phaseTitle: 'Phase 3 : Finition & Poids Cible (2.2 kg)',
        date: '01 Mars 2026',
        photoUrl: '/assets/images/kati_poultry_farm_1793751941624.jpg',
        droneAltitude: '35m AGL',
        agronomistNotes: 'Indice de consommation optimal (1.68). Enlèvement en cours par les grossistes de Bamako.',
        verified: true
      }
    ]
  },

  'proj-4': {
    projectId: 'proj-4',
    projectName: 'Aquaculture Durable & Bassins de Poissons à Mopti',
    areaHectares: 35,
    cadastralRef: 'MOP-2024-PISC-551',
    soilType: 'Argile gonflante imperméable naturelle du delta',
    irrigationSource: 'Prélèvement sécurisé du fleuve Bani avec bassins de décantation',
    coordinates: [
      { lat: 14.4980, lng: -4.1880 },
      { lat: 14.4985, lng: -4.1820 },
      { lat: 14.4930, lng: -4.1825 },
      { lat: 14.4925, lng: -4.1885 }
    ],
    weather: {
      temperature: 34,
      condition: 'Chaleur Sahélienne Sèche',
      conditionIcon: '☀️',
      humidity: 38,
      rainfallMm: 5,
      windKmH: 18,
      solarRadiation: '6.7 kWh/m²/j',
      soilMoisture: 95,
      ndviScore: 0.68,
      ndviStatus: 'Bon',
      agriAdvice: 'Aération oxygène dissous active par roues à aubes solaires. Taux d’ammoniac nul.'
    },
    timelapsePhases: [
      {
        id: 'phase-1',
        phaseTitle: 'Phase 1 : Enrochement des Berges',
        date: '12 Décembre 2025',
        photoUrl: '/assets/images/mopti_fish_farm_1793751956619.jpg',
        droneAltitude: '70m AGL',
        agronomistNotes: 'Consolidation de 12 étangs en terre battue avec moines de vidange.',
        verified: true
      },
      {
        id: 'phase-2',
        phaseTitle: 'Phase 2 : Ensemencement d’Alevins de Tilapia & Silure',
        date: '20 Janvier 2026',
        photoUrl: '/assets/images/mopti_fish_farm_1793751956619.jpg',
        droneAltitude: '50m AGL',
        agronomistNotes: '120 000 alevins Oreochromis niloticus introduits sous suivi biologique.',
        verified: true
      }
    ]
  },

  'proj-5': {
    projectId: 'proj-5',
    projectName: 'Atelier de Karité & Presse Industrielle de Koutiala',
    areaHectares: 60,
    cadastralRef: 'KT-2024-SHEA-901',
    soilType: 'Savane arborée à karité (Butyrospermum parkii) préservée',
    irrigationSource: 'Régénération naturelle assistée & collecte pluviale',
    coordinates: [
      { lat: 12.3940, lng: -5.4670 },
      { lat: 12.3950, lng: -5.4615 },
      { lat: 12.3890, lng: -5.4610 },
      { lat: 12.3885, lng: -5.4665 }
    ],
    weather: {
      temperature: 32,
      condition: 'Saison Sèche Favorable',
      conditionIcon: '🌤️',
      humidity: 45,
      rainfallMm: 8,
      windKmH: 16,
      solarRadiation: '6.2 kWh/m²/j',
      soilMoisture: 40,
      ndviScore: 0.77,
      ndviStatus: 'Bon',
      agriAdvice: 'Séchage solaire des amandes sous abris aérés. Taux d’acidité des noix inférieur à 1%.'
    },
    timelapsePhases: [
      {
        id: 'phase-1',
        phaseTitle: 'Phase 1 : Collecte & Dépulpage par les Coopératives',
        date: '10 Novembre 2025',
        photoUrl: '/assets/images/koutiala_shea_butter_1793751941984.jpg',
        droneAltitude: '40m AGL',
        agronomistNotes: 'Collecte effectuée par 180 productrices certifiées commerce équitable.',
        verified: true
      },
      {
        id: 'phase-2',
        phaseTitle: 'Phase 2 : Pression Mécanique à Froid',
        date: '18 Février 2026',
        photoUrl: '/assets/images/koutiala_shea_butter_1793751941984.jpg',
        droneAltitude: '30m AGL',
        agronomistNotes: 'Production quotidienne de 2,4 tonnes de beurre vierge non raffiné.',
        verified: true
      }
    ]
  },

  'proj-6': {
    projectId: 'proj-6',
    projectName: 'Verger de Papayers "Red Lady" à Koulikoro',
    areaHectares: 40,
    cadastralRef: 'KLK-2024-PAP-1102',
    soilType: 'Alluvions sableuses légères et profondes',
    irrigationSource: 'Réseau goutte-à-goutte automatisé couplé à pompage solaire',
    coordinates: [
      { lat: 12.8655, lng: -7.5620 },
      { lat: 12.8660, lng: -7.5570 },
      { lat: 12.8600, lng: -7.5575 },
      { lat: 12.8595, lng: -7.5625 }
    ],
    weather: {
      temperature: 30,
      condition: 'Soleil Radieux & Brise Fluviale',
      conditionIcon: '☀️',
      humidity: 55,
      rainfallMm: 22,
      windKmH: 11,
      solarRadiation: '6.0 kWh/m²/j',
      soilMoisture: 65,
      ndviScore: 0.92,
      ndviStatus: 'Optimal',
      agriAdvice: 'Floraison hermaphrodite stable. Suivi hydrique automatisé par tensiomètres électroniques.'
    },
    timelapsePhases: [
      {
        id: 'phase-1',
        phaseTitle: 'Phase 1 : Pose du Goutte-à-Goutte & Paillage',
        date: '05 Janvier 2026',
        photoUrl: '/assets/images/sikasso_mango_plant_1793751941497.jpg',
        droneAltitude: '50m AGL',
        agronomistNotes: 'Densité de 1 600 pieds/ha. Économie d’eau estimée à 55% par rapport à l’aspersion.',
        verified: true
      },
      {
        id: 'phase-2',
        phaseTitle: 'Phase 2 : Développement & Premiers Fruits Noués',
        date: '10 Mars 2026',
        photoUrl: '/assets/images/sikasso_mango_plant_1793751941497.jpg',
        droneAltitude: '35m AGL',
        agronomistNotes: 'Hauteur moyenne des troncs : 1,90 m avec 18 à 24 fruits noués par pied.',
        verified: true
      }
    ]
  }
};
